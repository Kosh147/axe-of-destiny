# The narrator

Every recording in `public/voice/<en|ru>/` is a computer-made voice, recorded ahead of time, so it sounds the same for every player.

| Language | Voice | Licence |
|---|---|---|
| English | [Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M), voice `bm_lewis` | Apache 2.0 |
| Russian | [Piper](https://huggingface.co/rhasspy/piper-voices), voice `ru_RU-dmitri-medium` | MIT; trained on CC0 recordings |

- `lines.json` is what is read. English is in ordinary spelling, with names in phonetic letters in `[brackets]`; Russian has its stresses marked. `god/<quest id>` is a god's name and title, `film/…` a line of the opening film. `film/oath-any-…` serves chieftains whose names the player has changed. A modification's film lines begin with its own word: `film/slavic-…`.
- `record.py` reads the lines, deepens the voice, lays a lower one under it and puts it in a stone hall.

To record a line again, or a new one:

```sh
python3.11 -m venv v && v/bin/pip install kokoro-onnx piper-tts soundfile     # and ffmpeg
# in models/: kokoro.onnx (kokoro-v1.0.fp16.onnx) and voices.bin (voices-v1.0.bin) from the kokoro-onnx releases,
#             dmitri.onnx and dmitri.onnx.json (ru_RU-dmitri-medium) from piper-voices
v/bin/python docs/voice/record.py models public/voice en god/aesir.odin
```

A new god or a changed text of the film needs its line changed here and recorded; `src/audio/voice.test.ts` checks that no line is missing.
