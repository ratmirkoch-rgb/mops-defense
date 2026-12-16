#!/usr/bin/env bash
# From the project root: bash trailer/render.sh
# Requires ffmpeg (x264 + AAC), Node with @napi-rs/canvas and Python with numpy/scipy.
set -euo pipefail
cd "$(dirname "$0")/.."
export RENDER_DIR="$(pwd)/build/trailer-${TRAILER_LANGUAGE:-ru}"
mkdir -p "$RENDER_DIR/frames"
source_video=downloads/yandex/Mops-Gameplay.mp4
if [[ "${TRAILER_LANGUAGE:-ru}" == en ]]; then source_video=downloads/yandex/Pug-Gameplay-EN.mp4; fi
ffmpeg -v error -y -i "${1:-$source_video}" -fps_mode passthrough -start_number 0 -compression_level 1 "$RENDER_DIR/frames/%03d.png"
(cd "$RENDER_DIR" && OPENBLAS_NUM_THREADS=1 python3 ../../trailer/music.py)
node trailer/movie.js movie | ffmpeg -y -hide_banner -loglevel warning -f rawvideo -pixel_format rgba -video_size 1280x720 -framerate 48 -i pipe:0 -i "$RENDER_DIR/theme.wav" -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 3 -profile:v high -level:v 3.2 -preset veryfast -crf 17 -maxrate 5200k -bufsize 7100k -g 96 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -af 'volume=-1.9dB' -movflags +faststart -metadata title="Мопс на страже" "$RENDER_DIR/Mops-Trailer.mp4"
