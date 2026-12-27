"""Mixes the sounds of the game out of free recordings (see README.md for where they come from).

    python3 docs/sounds/mix.py <folder with the recordings> public/sounds

Each sound is a list of layers: (file, when it starts, how loud, from, how long, fade in, fade out, speed).
"""
import subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
R, C, T = '80_CC0_RPG_SFX_0.zip/', '100_CC0_SFX_0.zip/', 'sfx_100_v2.zip/sfx100v2_'
RP, V, H = 'rpg/RPG Sound Pack/', 'vc/', 'michelbaradari_human.7z/player/'
BEAST, SW = '80_CC0_creature_sfx_2.zip/', 'sword_clash___starninjas_0.zip/sword_clash.'


def L(file, at=0.0, gain=1.0, start=0.0, dur=30.0, fin=0.0, fout=0.05, speed=1.0):
    return file, at, gain, start, dur, fin, fout, speed


STEPS = [L(T + f'footstep_0{1 + k % 2}.ogg', k * 0.27 + d, g, speed=s) for k in range(4) for d, g, s in [(0, 1, 0.9), (0.035, 0.6, 1.05), (0.07, 0.5, 0.8)]]
WINGS = [L(RP + 'inventory/cloth-heavy.wav', 0.1 + k * 0.34, 0.8, speed=0.75) for k in range(9)]

# name: (peak level, length, layers)
SOUNDS = {
    'click': (0.35, 0.25, [L(R + 'item_wood_02.ogg')]),
    'turn': (0.5, 2.2, [L(V + 'HDrumL_Hit_v2_rr1_Sum.wav', 0, 0.8), L(V + 'EWHarp_Normal_D2_v2_RR1.wav', 0.02, 0.8), L(V + 'EWHarp_Normal_D3_v2_RR1.wav', 0.2, 0.7)]),
    'march': (0.5, 1.3, STEPS + [L(RP + 'inventory/chainmail1.wav', 0.1, 0.35), L(RP + 'inventory/chainmail2.wav', 0.55, 0.35)]),
    'sail': (0.5, 2.2, [L(T + 'loop_water_01.ogg', 0, 1, 0, 2.2, 0.3, 1.2), L(C + 'splash_01.ogg', 0.15, 0.6), L(C + 'wooden_01.ogg', 0.5, 0.35, speed=0.7)]),
    **{f'clash{i + 1}': (0.6, 1.0, [L(SW + f'{n}.ogg')]) for i, n in enumerate((1, 3, 4, 8, 10))},
    'arrow1': (0.55, 0.8, [L('Archers_shooting.flac/f.flac', dur=0.75, fout=0.2)]),
    'arrow2': (0.55, 0.7, [L('Archers_shooting.flac/f.flac', dur=0.7, fout=0.2, speed=1.12), L(RP + 'battle/swing2.wav', 0.05, 0.5)]),
    'hit1': (0.6, 0.5, [L(C + 'hit_01.ogg'), L(T + 'hit_03.ogg', 0.01, 0.6)]),
    'hit2': (0.6, 0.5, [L(C + 'hit_03.ogg')]),
    'hit3': (0.6, 0.5, [L(C + 'hit_04.ogg')]),
    'death1': (0.55, 1.1, [L(H + 'die1.wav')]),
    'death2': (0.55, 1.2, [L(H + 'die2.wav')]),
    'death3': (0.55, 0.9, [L(H + 'deathh.wav')]),
    'death4': (0.55, 0.8, [L(H + 'pain5.wav')]),
    'beast1': (0.55, 1.1, [L(R + 'creature_die_01.ogg')]),
    'beast2': (0.55, 0.9, [L(BEAST + 'die_04.ogg')]),
    'spell1': (0.5, 1.7, [L('magical_1_0.ogg/f.ogg', fout=0.3)]),
    'spell2': (0.5, 1.9, [L('magical_3.ogg/f.ogg', fout=0.3)]),
    'spell3': (0.5, 1.6, [L('magical_7_0.ogg/f.ogg', fout=0.3)]),
    'heal': (0.45, 2.6, [L(V + 'BellTree_Stroke_4_Mid.wav', 0, 0.35)] + [L(V + f'EWHarp_Normal_{n}_v2_RR1.wav', k * 0.11, 0.9) for k, n in enumerate(('C3', 'E3', 'C4', 'E4'))]),
    'coins1': (0.85, 1.7, [L(R + 'item_coins_04.ogg')]),
    'coins2': (0.5, 1.9, [L('gold_sack.wav/f.wav', start=0.12)]),
    'build': (0.5, 1.7, [L(V + 'Anvil_Hit1_v2_rr1_Mid.wav', 0, 0.35), L(T + 'wood_hit_01.ogg', 0.32, 1), L(T + 'wood_hit_03.ogg', 0.62, 1), L(V + 'Anvil_Hit2_v2_rr1_Mid.wav', 0.9, 0.35)]),
    # A horn on the hill: the call and its fifth.
    'horn': (0.55, 3.0, [L(V + 'MOHorn_sus_D2_v3_1.wav', 0, 0.9, 0, 0.75, 0.01, 0.2), L(V + 'MOHorn_sus_A2_v3_1.wav', 0.62, 1, 0, 2.1, 0.02, 0.9), L(V + 'susvib_D2_v1_1.wav', 0.6, 0.25, 0, 2.2, 0.3, 0.9)]),
    'victory': (0.6, 2.0, [L(V + 'HDrumL_Hit_v3_rr1_Sum.wav', 0, 0.9), L(V + 'HDrumL_Hit_v3_rr2_Sum.wav', 0.26, 1)]),
    'defeat': (0.6, 3.5, [L(V + 'BDrumNew_hit_v7_rr1_Sum.wav', 0, 1, 0, 3.4, 0, 1.5), L(V + 'gong_p.wav', 0.05, 0.4, 0, 3.4, 0, 1.8)]),
    'conquest': (0.55, 2.0, [L(V + 'HDrumL_Hit_v3_rr2_Sum.wav')]),
    'war': (0.6, 3.7, [L('horde_war_drums_by_william_hector.wav/f.wav', 0, 1, 0, 3.7, 0, 0.8)]),
    'thunder': (0.7, 5.2, [L(T + 'thunder_01.ogg', fout=1)]),
    # A fallen hero is fetched. Wingbeats, a far horn, and the light widening above.
    'valkyrie': (0.55, 4.6, WINGS + [
        L(V + 'MOHorn_sus_D2_v4_1.wav', 0.1, 0.35, 0, 0.8, 0.05, 0.3), L(V + 'MOHorn_sus_A2_v2_1.wav', 0.75, 0.5, 0, 2.4, 0.1, 1.2)]
        + [L(V + f'VlnEns_susVib_{n}_v1.wav', a, 0.7, 0, 4.4 - a, 1.0, 1.2) for n, a in (('D3', 0.8), ('A3', 1.3), ('Fs3', 1.8))]),
    # Little bells on the harness, a flute and a harp.
    'freyja': (0.5, 4.4, [L(V + 'sleighbell1_shake1.wav', 0, 0.3, 0, 3.0, 0.1, 1), L(V + 'susvib_D2_v1_1.wav', 0.4, 0.3, 0, 3.8, 0.8, 1.2)]
        + [L(V + f'TenRecorder_SusVib_{n}_rr1_Main.wav', 0.4 + k * 0.46, 0.8, 0, d, 0.02, 0.18) for k, (n, d) in enumerate((('D3', 0.5), ('E3', 0.5), ('G3', 0.5), ('Fs3', 0.5), ('B3', 1.7)))]
        + [L(V + f'EWHarp_Normal_{n}_v2_RR1.wav', 0.4 + k * 0.92, 0.7) for k, n in enumerate(('D2', 'D3', 'E3'))]),
    # The earth splits, and something breathes below; then it closes.
    'hel': (0.6, 4.6, [L(R + 'stones_03.ogg', 0, 1, speed=0.7), L(R + 'stones_02.ogg', 0.4, 0.7, speed=0.6), L(V + 'susvib_C1_v3_1.wav', 0.2, 0.8, 0, 3.8, 0.6, 1.3),
        L(V + 'Didgeridoo1_Sus2_Main.wav', 0.5, 0.5, 0.5, 3.4, 0.6, 1.2), L(RP + 'NPC/shade/shade9.wav', 0.9, 0.5, speed=0.7), L(V + 'gong_p.wav', 0.3, 0.4, 0, 4, 0.2, 2), L(V + 'BDrumNew_hit_v7_rr1_Sum.wav', 1.6, 1, 0, 2.9, 0, 1.2)]),
    # Stone on stone, three blows on the anvil, low brass; the doors slam.
    'halls': (0.65, 4.6, [L(R + 'stones_03.ogg', 0, 1, speed=0.65)] + [L(V + 'Anvil_Hit1_v3_rr1_Mid.wav', 0.95 + k * 0.42, 0.4, 0, 1.4, 0, 0.7) for k in range(3)]
        + [L(V + 'tenortbn_sus_F1_v1_1.wav', 1.0, 0.7, 0, 3.0, 0.5, 1.2), L(V + 'susvib_F2_v1_1.wav', 1.1, 0.6, 0, 3.0, 0.5, 1.2), L(V + 'tenortbn_sus_C3_v1_1.wav', 1.2, 0.35, 0, 2.8, 0.6, 1.2),
        L(C + 'slam_07.ogg', 2.65, 1, speed=0.7), L(V + 'BDrumNew_hit_v5_rr1_Sum.wav', 2.65, 0.9)]),
}


def mix(name):
    peak, length, layers = SOUNDS[name]
    ins, chain = [], []
    for i, (f, at, gain, start, dur, fin, fout, speed) in enumerate(layers):
        ins += ['-i', str(SRC / f)]
        n = f'[{i}:a]aresample=44100,asetrate={round(44100 * speed)},aresample=44100,aformat=channel_layouts=stereo:sample_fmts=fltp,atrim={start}:{start + dur},asetpts=PTS-STARTPTS'
        # Every recording is brought to the same loudness first, so that the gains mean something.
        n += f',volume={gain / level(SRC / f):.5f}'
        if fin: n += f',afade=t=in:d={fin}'
        n += f',areverse,afade=t=in:d={fout},areverse'
        chain.append(f'{n},adelay={round(at * 1000)}:all=1[a{i}]')
    chain.append(''.join(f'[a{i}]' for i in range(len(layers))) + f'amix=inputs={len(layers)}:normalize=0:duration=longest,volume=0.2,atrim=0:{length},areverse,afade=t=in:d=0.08,areverse[m]')
    wav = OUT / f'{name}.wav'
    run(ins + ['-filter_complex', ';'.join(chain), '-map', '[m]', '-c:a', 'pcm_f32le', str(wav)])
    # Ringing steel comes out of the encoder louder than it went in, unless the very highest tones are left out.
    ring, rate = ('lowpass=f=11000,', '160k') if name.startswith('clash') else ('', '96k')
    run(['-i', str(wav), '-af', f'{ring}volume={peak / level(wav):.5f}', '-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart', str(OUT / f'{name}.m4a')])
    wav.unlink()
    return name


def run(args): subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], check=True)


def level(f):
    out = subprocess.run(['ffmpeg', '-i', str(f), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return 10 ** (float(out.split('max_volume:')[1].split('dB')[0]) / 20)


if __name__ == '__main__':
    with ThreadPoolExecutor(4) as pool:
        for n in pool.map(mix, SOUNDS): print(n)
