#!/usr/bin/env bash
# Gera os arquivos de teste: tons de 3 s e 30 s em WAV e um PDF (também disfarçado de .wav).
set -euo pipefail
cd "$(dirname "$0")"
FFMPEG="${FFMPEG_PATH:-../../node_modules/ffmpeg-static/ffmpeg}"

[ -f tone.wav ] || "$FFMPEG" -hide_banner -loglevel error -y -f lavfi -i "sine=frequency=440:duration=3" -ar 44100 -ac 2 tone.wav
[ -f long.wav ] || "$FFMPEG" -hide_banner -loglevel error -y -f lavfi -i "sine=frequency=330:duration=30" -ar 44100 -ac 2 long.wav

if [ ! -f doc.pdf ]; then
  printf '%%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%%%EOF\n' > doc.pdf
fi
[ -f fake.wav ] || cp doc.pdf fake.wav

