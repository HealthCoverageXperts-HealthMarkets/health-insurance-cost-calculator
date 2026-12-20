#!/usr/bin/env bash
# Builds assets/social-preview.jpg (1200x630) from the supplied background, the approved logo mark and live text.
# Needs ImageMagick 7 (magick) with the Noto Sans fonts. Run from the repo root: bash scripts/make-social-preview.sh
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

magick assets/share-preview-background.jpg -resize 1200x630^ -gravity center -extent 1200x630 "$tmp/bg.png"
magick -background none -density 1200 assets/hcx-logo-mark.svg -resize 92x92 "$tmp/mark.png"

magick "$tmp/bg.png" \
  "$tmp/mark.png" -gravity northwest -geometry +64+56 -composite \
  -font Noto-Sans-Bold -pointsize 17 -fill '#354d5e' -annotate +166+66 'Health Coverage' \
  -font Noto-Sans-Bold -pointsize 50 -fill '#0065bd' -kerning -2 -annotate +164+84 'Xperts' \
  +gravity -fill '#009639' -annotate +316+119 '.' -gravity northwest -kerning 0 \
  -font Noto-Sans-Regular -pointsize 17 -fill '#4a5d6b' -annotate +66+156 'Thrifty Insurance Services Inc.' \
  -font Noto-Sans-Bold -pointsize 30 -fill '#007c30' -annotate +64+236 'HCX Insurance Cost Explorer' \
  -font Noto-Sans-Bold -pointsize 54 -fill '#003c71' -interline-spacing -6 -annotate +62+286 $'Compare two health\nplans\' yearly costs' \
  -font Noto-Sans-Regular -pointsize 26 -fill '#263746' -annotate +64+452 'Free, step-by-step educational tool' \
  -quality 82 -strip -sampling-factor 4:2:0 assets/social-preview.jpg

identify assets/social-preview.jpg
