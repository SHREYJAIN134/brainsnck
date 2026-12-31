#!/bin/sh
# Rebuild the reel: fonts → events → picture (1080x1920, 30 fps) → cover → mix → mux at −14 LUFS → cover on frame 0.
# Needs the Lemo-Opuscar library (core tier) at $LIB, the Bunty voice in bunty.mp3 (ElevenLabs website, one take) and
# timings.js (caption chunk times aligned to Bunty: howzat/engine/align.py, snapped to his pauses). Engine adapted from the
# Chalkboard demo (via ../recharge-28).
set -e
LIB=${LIB:-$HOME/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
PY="$LIB/.venv/bin/python"
GF=https://raw.githubusercontent.com/google/fonts/86aced91de05cd4f96a06838124cca45be337b2b
mkdir -p "$HERE/fonts" "$HERE/out"
[ -s "$HERE/fonts/Kalam-Bold.ttf" ] || curl -fsSL -o "$HERE/fonts/Kalam-Bold.ttf" "$GF/ofl/kalam/Kalam-Bold.ttf"
if [ ! -s "$HERE/fonts/EMSReadability.svg" ]; then          # single-line EMS font (OFL), from the hersheytext npm package
  T=$(mktemp -d); (cd "$T" && npm pack hersheytext@2.0.0 --silent >/dev/null && tar xzf hersheytext-2.0.0.tgz)
  cp "$T/package/svg_fonts/EMSReadability.svg" "$HERE/fonts/"; rm -rf "$T"
fi
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 30 --workers 2 --size 1080x1920 --out "$HERE/out/video.mp4"
node core/render/still.mjs "$HERE" 0 --size 1080x1920 --q 'cover=1' --out "$HERE/out" --prefix cover_
cd "$HERE"
ffmpeg -v error -y -i bunty.mp3 -ac 1 -ar 48000 out/bunty48.wav
"$PY" mix.py
MI=$(ffmpeg -hide_banner -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p' |
  python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -v error -y -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:$MI:linear=true" \
  -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/final.mp4
cp out/cover_0.jpg out/cover.jpg
ffmpeg -v error -y -i out/final.mp4 -i out/cover.jpg -filter_complex "[0:v][1:v]overlay=enable='eq(n,0)'[v]" -map "[v]" -map 0:a \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a copy -movflags +faststart out/post.mp4
python3 - <<'PY'
import json, re
s = open('timings.js').read(); d = json.loads(s[s.index('{'):s.rindex('}') + 1])
ts = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
out = []
for i, L in enumerate(d['lines']):
    txt = ' '.join(c['text'] for c in d['chunks'] if c['line'] == i)
    end = d['lines'][i + 1]['s'] if i + 1 < len(d['lines']) else d['dur'] + .5
    out.append(f"{i + 1}\n{ts(L['s'])} --> {ts(end)}\n{txt}\n")
open('subtitles_hinglish.srt', 'w').write('\n'.join(out))
PY
cp out/cover.jpg poster.jpg
echo "done: out/post.mp4 + out/cover.jpg"
