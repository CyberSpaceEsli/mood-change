"""Generate the love-affirmation audio with ElevenLabs, one line at a time, with exact silences between lines.

Usage:
  ELEVENLABS_KEY_FILE=~/.elevenlabs-key VOICE_ID=<id> NAME=<label> python3 scripts/affirmation_tts.py OUT_DIR eleven_v4
Optional env: SETTINGS='{"stability":0.8,"similarity_boost":0.7,"style":0,"speed":0.85}'  (omit for default voice settings)
Writes OUT_DIR/love-affirmations-<NAME>.m4a (mono AAC 128 kbps, about -20.5 LUFS). Needs ffmpeg.
The API key file is never committed (*.key is ignored; keep the key outside the repo)."""
import json, os, subprocess, sys, urllib.request, urllib.error

KEY = open(os.path.expanduser(os.environ.get("ELEVENLABS_KEY_FILE", "~/.elevenlabs-key"))).read().strip()
OUT, MODEL = sys.argv[1], sys.argv[2]
VOICE_ID = os.environ["VOICE_ID"]
SETTINGS = json.loads(os.environ.get("SETTINGS", "null"))
NAME = os.environ.get("NAME", "take")
PAUSE, LEAD, TAIL = 2.5, 0.8, 0.5   # seconds between lines, before the first line, after the last
# Each line is generated alone (punctuation shapes the intonation); the pauses are exact silence added here.
LINES = ["Love does not blame.", "Love takes nothing personally.", "Love is patient,", "and I choose love over ego."]

os.makedirs(OUT, exist_ok=True)


def ff(*a):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *a], check=True)


def sil(name, sec):
    p = f"{OUT}/{name}.wav"
    ff("-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(sec), p)
    return p


parts = [sil("lead", LEAD)]
for i, t in enumerate(LINES):
    body = {"text": t, "model_id": MODEL}
    if SETTINGS:
        body["voice_settings"] = SETTINGS
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": KEY, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with urllib.request.urlopen(req) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code}: {e.read().decode()[:300]}")
    mp3 = f"{OUT}/line{i}.mp3"
    open(mp3, "wb").write(data)
    w = f"{OUT}/line{i}.wav"   # trim the silence ElevenLabs adds at both ends
    ff("-i", mp3, "-ar", "44100", "-ac", "1", "-af",
       "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse", w)
    parts += [w, sil(f"pause{i}", PAUSE if i < len(LINES) - 1 else TAIL)]

lst = f"{OUT}/list.txt"
open(lst, "w").write("".join(f"file '{os.path.abspath(p)}'\n" for p in parts))
joined = f"{OUT}/joined.wav"
ff("-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined)
final = f"{OUT}/love-affirmations-{NAME}.m4a"
ff("-i", joined, "-af", "loudnorm=I=-20.5:TP=-2:LRA=7", "-ar", "44100", "-ac", "1", "-c:a", "aac", "-b:a", "128k", final)
print(final)
