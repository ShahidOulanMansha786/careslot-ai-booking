#!/usr/bin/env bash
# Records the live site and renders the demo. Runs inside the Playwright image, so the host needs only Docker:
#   docker run --rm --ipc=host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/work -w /work \
#     mcr.microsoft.com/playwright:v1.66.1-noble bash make-video.sh
set -euo pipefail
npm install --no-audit --no-fund
node sfx/make-sfx.mjs
node record.mjs
for clip in desktop mobile; do
  npx remotion ffmpeg -y -loglevel error -i "public/rec/$clip.webm" \
    -r 30 -c:v libx264 -crf 14 -preset slow -pix_fmt yuv420p "public/rec/$clip.mp4"
done
npx remotion render src/index.ts Demo out/careslot-demo.mp4 --concurrency=2 --crf=18
