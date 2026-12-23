"""Record the narrator: python record.py <folder of models> <public/voice> [en|ru] [ids or beginnings of ids]

Needs ffmpeg, and Python 3.11 with kokoro-onnx, piper-tts and soundfile. The lines are in lines.json: English in ordinary
spelling with IPA in [brackets] for the names, Russian with the stress marked. The parts of a line are read with a pause between.
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
models, out = Path(sys.argv[1]), Path(sys.argv[2])
langs = [a for a in sys.argv[3:] if a in ('en', 'ru')] or ['en', 'ru']
only = tuple(a for a in sys.argv[3:] if a not in ('en', 'ru'))
lines = json.loads((HERE / 'lines.json').read_text())
RATE = 44100


def ffmpeg(x, rate, chain, to=RATE):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-af', chain, '-f', 'f32le', '-ar', str(to), '-ac', '1', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32)


def lower(x, rate, k):
    """Lower the pitch and the size of the voice, at the same pace."""
    return ffmpeg(x, rate, f'asetrate={round(rate * k)},aresample={RATE},atempo={1 / k:.4f}')


def trim(x):
    loud = np.where(np.abs(x) > 0.012 * np.abs(x).max())[0]
    return x[max(0, loud[0] - 400):loud[-1] + 1200]


def hall(x, echo):
    """The stone hall: a dark tail of 2.2 seconds, a little behind the voice."""
    n = int(RATE * 2.2)
    t = np.arange(n) / RATE
    noise = np.random.default_rng(793).normal(0, 1, n)
    dark = np.convolve(noise, np.hanning(24) / 12, 'same')
    ir = dark * np.exp(-t * 3.1)
    ir[:int(RATE * 0.035)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    wet = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:len(x) + n]
    return np.concatenate([x, np.zeros(n)]) + echo * wet


def epic(x, rate, k, body, echo):
    voice, under = lower(x, rate, k), lower(x, rate, k * 0.76)
    n = min(len(voice), len(under))
    y = trim(voice[:n] + body * under[:n])
    y = ffmpeg(y / np.abs(y).max() * 0.7, RATE, 'highpass=f=55,bass=g=4:f=120,equalizer=f=350:t=q:w=1:g=-2,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3.5:attack=8:release=160')
    # Level the words themselves, so that short names and long lines are equally loud.
    frames = y[:len(y) // 1024 * 1024].reshape(-1, 1024)
    rms = np.sqrt((frames ** 2).mean(1))
    y = hall(y * 0.17 / np.sqrt((rms[rms > rms.max() * 0.15] ** 2).mean()), echo)
    y = np.tanh(y * 1.05)
    end = np.where(np.abs(y) > 0.004)[0][-1]
    y = y[:end]
    fade = min(len(y), int(RATE * 0.4))
    y[-fade:] *= np.linspace(1, 0, fade) ** 2
    return np.concatenate([np.zeros(int(RATE * 0.03)), y])


def english():
    from kokoro_onnx import Kokoro
    k = Kokoro(str(models / 'kokoro.onnx'), str(models / 'voices.bin'))

    def say(text, short):
        ph = ''.join(s[1:-1] if s.startswith('[') else re.sub(r'(\S)$', r'\1', k.tokenizer.phonemize(s, 'en-gb')) + (' ' if s.endswith(' ') else '')
                     if s.strip(' .,;:') else s for s in re.split(r'(\[[^\]]+\])', text) if s)
        x, rate = k.create(ph + ('' if ph[-1] in '.!?' else '.'), voice='bm_lewis', speed=0.78 if short else 0.86, is_phonemes=True)
        return trim(x), rate
    return say, (0.94, 0.22, 0.3)


def russian():
    from piper import PiperVoice, SynthesisConfig
    v = PiperVoice.load(str(models / 'dmitri.onnx'))

    def say(text, short):
        c = list(v.synthesize(text if text[-1] in '.!?' else text + '.', SynthesisConfig(length_scale=1.35 if short else 1.2, noise_scale=0.5)))
        gap = np.zeros(int(c[0].sample_rate * 0.3), np.float32)
        return trim(np.concatenate([a for s in c for a in (s.audio_float_array, gap)])), c[0].sample_rate
    return say, (0.76, 0.06, 0.1)


for lang in langs:
    say, sound = english() if lang == 'en' else russian()
    for name, parts in lines.items():
        if only and not name.startswith(only):
            continue
        short = name.startswith('god/')
        # A god's name and title are read in one breath: on their own, such short words come out blurred.
        said = [say(p, short) for p in ([', '.join(parts[lang])] if short else parts[lang])]
        rate = said[0][1]
        gap = np.zeros(int(rate * 0.6), np.float32)
        x = np.concatenate([a for s, _ in said for a in (s / np.abs(s).max(), gap)][:-1])
        k, body, echo = sound
        # Names need to be clear above all: less of the lower voice and the hall.
        y = epic(x, rate, k, body * 0.4, echo * 0.5) if short and lang == 'en' else epic(x, rate, *sound)
        to = out / lang / f'{name}.m4a'
        to.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'aac', '-b:a', '56k', '-movflags', '+faststart', str(to)],
                       input=y.astype(np.float32).tobytes(), check=True)
        print(lang, name, f'{len(y) / RATE:.1f}s', flush=True)
