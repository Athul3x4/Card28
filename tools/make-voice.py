"""Records every line in js/lang.js into voice/friends.bin. Run it again after changing what the friends say.

    pip install piper-tts sherpa-onnx numpy
    python3 tools/make-voice.py <folder with ml_IN-arjun-medium.onnx> [folder with the speech checker]

Voice:   github.com/k2-fsa/sherpa-onnx/releases  tts-models/vits-piper-ml_IN-arjun-medium.tar.bz2
Checker: same place, asr-models/sherpa-onnx-omnilingual-asr-1600-languages-300M-ctc-int8-2025-11-12.tar.bz2
         (optional: picks the clearest of several takes). Also needs node and ffmpeg.

friends.bin: 4-byte length, JSON index {"seat|text": [start, bytes, seconds]}, then the MP3 clips end to end.
"""
import difflib, glob, json, struct, subprocess, sys, unicodedata
from pathlib import Path
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
RATE, TAKES, MOST = 22050, 5, 25  # unclear lines get more tries
# One speaker, three men: pitch moves the whole voice, pace is how slowly he talks.
FRIENDS = {1: dict(pitch=0.96, pace=0.95), 2: dict(pitch=0.86, pace=1.08), 3: dict(pitch=1.13, pace=0.92)}

# Written laughs sound wrong when read out, so only the bubble shows them.
SAY_AS = {'വെട്ടി! ഹ ഹ!': 'വെട്ടി!'}

lines = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', "import {allClips} from './js/lang.js'; console.log(JSON.stringify(allClips()))"], cwd=ROOT))
voice = PiperVoice.load(glob.glob(sys.argv[1] + '/*.onnx')[0])
asr = None
if len(sys.argv) > 2:
    import sherpa_onnx
    d = sys.argv[2]
    asr = sherpa_onnx.OfflineRecognizer.from_omnilingual_asr_ctc(model=f'{d}/model.int8.onnx', tokens=f'{d}/tokens.txt', num_threads=2)

letters = lambda t: ''.join(c for c in t if unicodedata.category(c)[0] in 'LM')

def take(text, pitch, pace):
    cfg = SynthesisConfig(length_scale=pace * pitch, noise_scale=0.75, noise_w_scale=0.8)
    a = np.concatenate([c.audio_float_array for c in voice.synthesize(text, cfg)])
    loud = np.flatnonzero(np.abs(a) > 0.02 * np.abs(a).max())
    a = a[max(0, loud[0] - 400):loud[-1] + 1200]
    a = np.interp(np.arange(0, len(a) - 1, pitch), np.arange(len(a)), a)  # play back slower or faster: shifts pitch
    n = 200; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n)
    rms = np.sqrt((a[np.abs(a) > 0.02] ** 2).mean())
    return np.tanh(a * 0.16 / rms).astype(np.float32)  # same loudness for all, no clipping

def hear(a):
    s = asr.create_stream(); s.accept_waveform(RATE, np.pad(a, 8000)); asr.decode_stream(s)
    return s.result.text

index, data = {}, b''
for seat, text in lines:
    words = SAY_AS.get(text, text)
    best = None
    for n in range(MOST if asr else 1):
        if n >= TAKES and best[0] >= 0.88: break
        a = take(words, **FRIENDS[seat])
        got = hear(a) if asr else ''
        score = difflib.SequenceMatcher(None, letters(words), letters(got)).ratio()
        if best is None or score > best[0]: best = (score, a, got)
        if score == 1: break
    score, a, got = best
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '40k',
                          '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=a.tobytes(), stdout=subprocess.PIPE, check=True).stdout
    index[f'{seat}|{text}'] = [len(data), len(mp3), round(len(a) / RATE, 2)]
    data += mp3
    print(f'{score:.2f} {len(a) / RATE:.2f}s {seat} {text} => {got}', flush=True)
head = json.dumps(index, ensure_ascii=False, separators=(',', ':')).encode()
(ROOT / 'voice').mkdir(exist_ok=True)
(ROOT / 'voice/friends.bin').write_bytes(struct.pack('<I', len(head)) + head + data)
print(len(index), 'clips', len(data) // 1024, 'KB', round(sum(v[2] for v in index.values())), 's')
