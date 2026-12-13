#!/bin/sh
# Mix an affirmation voice file over a music track.
# Usage: scripts/mix_affirmation_music.sh VOICE.m4a MUSIC.mp3 OUT.m4a
# Recipe (Dec 2026): music from 0 s at a constant 18 % (about -14 dB under the voice), voice starts at 3.0 s,
# then 1 s of music at the same level and a 3 s fade-out. Voice silence is trimmed so it starts exactly at 3.0 s.
# Total length = 3 + voice + 4 s. The voice file is already about -20.5 LUFS, so it gets no extra gain.
set -e
VOICE="$1"; MUSIC="$2"; OUT="$3"
TMP=$(mktemp -d)
ffmpeg -y -v error -i "$VOICE" -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" -ar 48000 "$TMP/voice.wav"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP/voice.wav")
T=$(echo "$D + 7" | bc)       # total length
FST=$(echo "$D + 4" | bc)     # fade-out starts 1 s after the voice ends
ffmpeg -y -v error -i "$TMP/voice.wav" -i "$MUSIC" -filter_complex "
[1:a]atrim=0:$T,asetpts=PTS-STARTPTS,loudnorm=I=-17:TP=-2:LRA=11,aformat=channel_layouts=stereo,volume=0.18,afade=t=out:st=$FST:d=3[m];
[0:a]adelay=3000|3000,aformat=channel_layouts=stereo[v];
[m][v]amix=inputs=2:normalize=0:duration=longest,atrim=0:$T,alimiter=limit=0.89[o]" -map "[o]" -ar 44100 -c:a aac -b:a 128k "$OUT"
rm -rf "$TMP"
echo "$OUT"
