"""Builds every clip in /audio from tools/clips.json, in the Kokoro "af_heart" voice.

Usage: node tools/export_list.js && python3 tools/build_audio.py /path/to/kokoro_dir
  kokoro_dir holds kokoro-v1.0.onnx and voices-v1.0.bin (github.com/thewh1teagle/kokoro-onnx, model-files-v1.0).
  Needs: pip install kokoro-onnx soundfile numpy, and ffmpeg.
  Records what's missing and deletes recordings the game no longer uses. To record a clip again, delete it first,
  then change AUDIO in sw.js and VOICE in js/audio.js so no phone keeps the old one.

Letter sounds can't be read reliably by any text-to-speech voice on their own, so each one is cut out of a
clearly spoken donor word (/θ/ from "thin", /iː/ from "seat") and then shaped the way phonics teachers say it:
continuous consonants (mmm, sss, thhh) are held for about half a second with a time-stretch (never by repeating a
slice, which stutters), vowels are said by the voice from their phonetic spelling, and
stop sounds (b, d, t...) keep only the burst and a sliver of the next vowel, so "b" not "buh".
"""
import json, os, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro

KD = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get("AUDIO_OUT") or os.path.join(ROOT, "audio"); os.makedirs(OUT, exist_ok=True)
K = Kokoro(os.path.join(KD, "kokoro-v1.0.onnx"), os.path.join(KD, "voices-v1.0.bin"))
VOICE, SR = "af_heart", 24000
want = lambda name: not os.path.exists(os.path.join(OUT, name + ".mp3"))
F = 240   # 10 ms frames

def tts(text, speed=0.92):
    for carrier, need in (("Okay... ", 12), ("Alright then... ", 12), ("Okay... ", 7), ("Okay. ", 7)):
        try: return _tts(carrier, text, speed, need)
        except RuntimeError: pass
    print("  no pause found, kept as is:", text, flush=True)
    return K.create(text, voice=VOICE, speed=speed, lang="en-us")[0].astype(np.float64)

def _tts(carrier, text, speed, need):
    """Kokoro adds a stray "uh" syllable before short inputs, so every clip is said after a pause
    ("Okay... cat.") and only what follows the pause is kept."""
    x, sr = K.create(carrier + text, voice=VOICE, speed=speed, lang="en-us")
    assert sr == SR
    x = x.astype(np.float64)
    db = 20 * np.log10(rms(x) + 1e-9); quiet = db < db.max() - 35; run = 0
    for i, q in enumerate(quiet):
        run = run + 1 if q and not quiet[:i].all() else 0         # silence before the lead-in doesn't count
        if i * F > SR * 1.2: break                                # the lead-in is over by now: a later pause is inside the text
        if run >= need and not quiet[i + 1:].all():               # the first real pause with speech after it
            start = next(j for j in range(i, len(quiet)) if not quiet[j])
            return x[max(start - 2, 0) * F:]
    raise RuntimeError(f"no pause found before {text!r}")

def rms(x): return np.array([np.sqrt(np.mean(x[i:i + F] ** 2)) for i in range(0, max(1, len(x) - F), F)])
def periodic(x):
    """per 10 ms frame: is it voiced (periodic)?"""
    out = []
    for i in range(0, max(1, len(x) - 2 * F), F):
        y = x[i:i + 2 * F]; y = y - y.mean(); ac = np.correlate(y, y, "full")[len(y) - 1:]
        out.append(ac[0] > 1e-9 and ac[60:400].max() / ac[0] > .45)
    return np.array(out)

def clean(x, lead=.02):
    """trim silence at both ends"""
    e = rms(x); m = e.max() or 1
    on = next((i for i, v in enumerate(e) if v > m * lead), 0)
    end = len(e) - next((i for i, v in enumerate(e[::-1]) if v > m * .02), 0)
    return x[max(0, on - 2) * F: min(len(x), (end + 3) * F)]

def fade(x, a=.008, b=.03):
    x = x.copy(); na, nb = min(int(SR * a), len(x) // 3), min(int(SR * b), len(x) // 3)
    if na: x[:na] *= np.linspace(0, 1, na) ** 2
    if nb: x[-nb:] *= np.linspace(1, 0, nb) ** 2
    return x

def loud(x, target=.1):
    r = np.sqrt(np.mean(x ** 2)) or 1; y = x * (target / r); pk = np.abs(y).max()
    return y * (.92 / pk) if pk > .92 else y

def save(name, x, quiet=None):
    x = np.concatenate([np.zeros(int(SR * .02)), loud(x, quiet or .1), np.zeros(int(SR * .05))])
    p = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-codec:a", "libmp3lame", "-b:a", "56k", os.path.join(OUT, name + ".mp3")], input=np.clip(x, -1, 1).astype(np.float32).tobytes())
    assert p.returncode == 0

# ---------- letter sounds ----------
def stretch(seg, secs=.55):
    """hold a sound for about `secs` with ffmpeg's atempo time-stretch: no pitch change, and its overlaps are lined up
    with the waveform, so the sound stays smooth. (Looping a slice of the sound made "nnn" flutter like "no-no-no".)"""
    assert len(seg) > SR * .03, f"cut came out too short ({len(seg)} samples)"
    t, chain = len(seg) / (SR * (secs + .1)), []
    while t < .5: chain.append("atempo=0.5"); t /= .5
    chain.append(f"atempo={t:.4f}")
    p = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", ",".join(chain), "-f", "f64le", "-"],
                       input=seg.astype(np.float64).tobytes(), capture_output=True)
    assert p.returncode == 0, p.stderr
    return fade(np.frombuffer(p.stdout, np.float64)[: int(SR * secs)], .04, .09)

def lowness(x):
    """per 10 ms frame: mid-band (500-2500 Hz) energy over low-band (80-400 Hz) energy, in dB. Nasals and other
    voiced consonants sit far below the vowel that follows them (about -25 dB against 0 dB for "n" in "nap")."""
    out = []
    for i in range(0, max(1, len(x) - F), F):
        y = x[i:i + 2 * F]; X = np.abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2; f = np.fft.rfftfreq(len(y), 1 / SR)
        out.append(10 * np.log10((X[(f > 500) & (f < 2500)].sum() + 1e-12) / (X[(f > 80) & (f < 400)].sum() + 1e-12)))
    return np.array(out)

def first_voiced(x, start=0):
    v = periodic(x); e = rms(x); m = e.max()
    for i in range(start, len(v) - 3):
        if v[i] and v[i + 1] and v[i + 2] and e[i] > m * .15: return i
    return None

def unvoiced_onset(word, secs=.55):
    """s, f, sh, th: the hiss before the vowel starts, from the word said slowly"""
    x = clean(tts(word, .55)); vs = first_voiced(x)
    return stretch(x[F: max(vs - 1, 5) * F], secs)

def voiced_onset(word, secs=.55):
    """m, n, l, v, z, r: the consonant before the vowel, cut where the sound jumps up into the vowel's frequencies"""
    x = clean(tts(word, .55)); e = rms(x); m = e.max(); r = lowness(x)[: len(e)]
    on = next(i for i, v in enumerate(e) if v > m * .1)
    base = np.median(r[on: on + 5])
    end = next(i for i in range(on + 3, len(r)) if r[i] > base + 7)
    return stretch(x[(on + 1) * F: (end - 1) * F], secs)

def longest_run(mask, gap=2):
    """(start, end) frames of the longest run of True, bridging gaps of up to `gap` frames"""
    best, start, miss = (0, 0), None, 0
    for i, on in enumerate(list(mask) + [False] * (gap + 1)):
        if on:
            if start is None: start = i
            miss = 0; end = i + 1
            if end - start > best[1] - best[0]: best = (start, end)
        elif start is not None:
            miss += 1
            if miss > gap: start = None
    return best

def vowel_ph(ph):
    """a vowel said on its own by the voice model from its phonetic spelling ("æ", "eɪ"), after the same pause trick as tts().
    Long vowels say their name (ai = "A", igh = "I"); cutting them out of words and looping them lost the glide, so "ai" came out "eh"."""
    x, sr = K.create("oʊkˈeɪ... " + ph + ".", voice=VOICE, speed=.8, lang="en-us", is_phonemes=True)
    x = x.astype(np.float64); db = 20 * np.log10(rms(x) + 1e-9); quiet = db < db.max() - 35; run = 0
    for i, q in enumerate(quiet):
        run = run + 1 if q and not quiet[:i].all() else 0
        if run >= 12 and not quiet[i + 1:].all():
            start = next(j for j in range(i, len(quiet)) if not quiet[j])
            return fade(clean(x[max(start - 2, 0) * F:]), .01, .06)
    raise RuntimeError(f"no pause found before /{ph}/")

def nasal_coda(word):
    """ng: the humming stretch at the end of "sing", where the sound sinks lowest (the vowel before it sits higher)"""
    x = clean(tts(word, .55)); e = rms(x); m = e.max(); r = lowness(x)[: len(e)]
    a, b = longest_run((e > m * .3) & (r < -14))
    return x[(a + 1) * F: (b - 1) * F]

def coda(word):
    """x: the sound after the vowel's loud part (box)"""
    x = clean(tts(word, .75)); e = rms(x); m = e.max()
    peak = int(np.argmax(e)); end = next((i for i in range(peak, len(e)) if e[i] < m * .35), len(e) - 1)
    return x[end * F:]

def stop(word, vowel_ms=20, minlen=.09, maxlen=.24):
    """b, d, p, t, k, j, ch...: from the release to just after the vowel starts, with as little vowel as can still be heard,
    so it's "p", not "puh" (w, y and qu are glides and need a bit more)"""
    x = clean(tts(word, .8)); e = rms(x); m = e.max()
    on = next(i for i, v in enumerate(e) if v > m * .04)
    vs = first_voiced(x, on + 1) or on + 6
    end = vs * F + int(SR * vowel_ms / 1000)
    seg = x[on * F: min(max(end, on * F + int(SR * minlen)), on * F + int(SR * maxlen))]
    return fade(seg, .003, .04)

def build_sounds(names):
    S = {}
    for k, w in [("s", "sat"), ("f", "fat"), ("sh", "shop"), ("th", "thin")]: S[k] = unvoiced_onset(w)
    for k, w in [("m", "mat"), ("n", "nap"), ("l", "lap"), ("v", "van"), ("z", "zip"), ("r", "rat")]: S[k] = voiced_onset(w)
    for k, ph in [("a", "ˈæ"), ("e", "ˈɛ"), ("i", "ˈɪ"), ("o", "ˈɑː"), ("u", "ˈʌʌ"), ("ee", "ˈiː"), ("oo", "ˈuː"), ("ay", "ˈeɪ"), ("igh", "ˈaɪ"),
                  ("oa", "ˈoʊ"), ("ue", "jˈuː"), ("er", "ˈɜːɹ"), ("ar", "ˈɑːɹ"), ("or", "ˈɔːɹ")]: S[k] = vowel_ph(ph)
    # stops come from words with the neutral "uh" vowel, so the sliver of vowel left on is the clipped one teachers use
    for k, w in [("b", "but"), ("d", "dug"), ("g", "gum"), ("p", "pup"), ("t", "tub"), ("c", "cup"), ("k", "cut"), ("j", "jug"), ("ch", "chug"),
                 ("h", "hug"), ("w", "won"), ("y", "yum"), ("qu", "quack")]:
        S[k] = stop(w, *{"w": (70, .11), "y": (70, .11), "qu": (70, .11)}.get(k, (15, .09) if k in ("p", "t", "c", "k", "ch", "h") else (35, .09)),
                    .3 if k in ("qu", "ch", "j") else .2)
    S["ck"] = S["k"]
    S["ng"] = stretch(nasal_coda("sing"), .5)
    S["x"] = fade(coda("box"), .005, .05)
    for k, x in S.items():
        if k in names and want("s_" + k): save("s_" + k, x, .06 if k in ("f", "th", "h") else None)   # soft sounds stay soft

# ---------- sound effects ----------
def build_fx():
    t = lambda secs: np.arange(int(SR * secs)) / SR
    note = lambda f, secs, d=6: np.sin(2 * np.pi * f * t(secs)) * np.exp(-d * t(secs)) + .3 * np.sin(4 * np.pi * f * t(secs)) * np.exp(-2 * d * t(secs))
    def seq(notes, gap, secs=.5):
        out = np.zeros(int(SR * (gap * len(notes) + secs)))
        for i, f in enumerate(notes): n = note(f, secs); a = int(SR * gap * i); out[a:a + len(n)] += n
        return out
    noise = lambda secs: np.random.default_rng(1).normal(size=int(SR * secs))
    glide = lambda f0, f1, secs, d: np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, int(SR * secs))) / SR) * np.exp(-d * t(secs))
    FX = {"yes": seq([659, 988], .09), "no": glide(260, 190, .22, 9), "pop": glide(420, 1150, .11, 16), "tap": note(720, .07, 45), "win": seq([523, 659, 784, 1047], .11, .7),
          "drum": glide(190, 70, .3, 13) + .12 * noise(.3) * np.exp(-60 * t(.3)), "page": np.convolve(noise(.2), np.ones(9) / 9, "same") * np.sin(np.pi * t(.2) / .2) ** 2}
    for k, x in FX.items():
        if want("fx_" + k): save("fx_" + k, fade(x, .002, .02), .06 if k in ("no", "tap", "page") else .09)

def main():
    C = json.load(open(os.path.join(ROOT, "tools", "clips.json")))
    for f in os.listdir(OUT):
        if not f.startswith("fx_") and f[:-4] not in C: os.remove(os.path.join(OUT, f))
    build_fx()
    sounds = {t for c, (kind, t) in C.items() if kind == "sound" and want(c)}
    if sounds: build_sounds(sounds)
    speed = {"word": .85, "letter": .85, "chunk": .8, "sentence": .9, "phrase": .92}
    jobs = [(c, kind, t) for c, (kind, t) in C.items() if kind != "sound" and want(c)]
    for i, (name, kind, text) in enumerate(jobs):
        if text[-1] not in ".!?": text += "."
        save(name, vowel_ph(LETTER_NAMES[text[0]]) if kind == "letter" else clean(tts(text, speed[kind])))
        if i % 100 == 0: print(i, "/", len(jobs), flush=True)

# letter names from their phonetic spelling ("A." is too easily read as "uh")
LETTER_NAMES = dict(a="ˈeɪ", b="bˈiː", c="sˈiː", d="dˈiː", e="ˈiː", f="ˈɛf", g="dʒˈiː", h="ˈeɪtʃ", i="ˈaɪ", j="dʒˈeɪ", k="kˈeɪ", l="ˈɛl", m="ˈɛm", n="ˈɛn", o="ˈoʊ", p="pˈiː", q="kjˈuː",
                    r="ˈɑːɹ", s="ˈɛs", t="tˈiː", u="jˈuː", v="vˈiː", w="dˈʌbəljˌuː", x="ˈɛks", y="wˈaɪ", z="zˈiː")
main()
print("clips:", len(os.listdir(OUT)))
