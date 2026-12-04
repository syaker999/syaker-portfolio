#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")/.."

MASTER="assets/brand/logo-master.png"
OUTPUT="public/images/og-image.jpg"

if [[ ! -f "$MASTER" ]]; then
    echo "ERROR: Master logo not found."
    exit 1
fi

mkdir -p public/images

magick -size 1200x630 xc:"#05080F" \
    -fill "#0D1B2A" \
    -draw "rectangle 0,0 1200,630" \
    -fill "#05080F" \
    -draw "rectangle 20,20 1180,610" \
    -stroke "#102B38" \
    -strokewidth 1 \
    -draw "line 0,105 1200,105
           line 0,210 1200,210
           line 0,315 1200,315
           line 0,420 1200,420
           line 0,525 1200,525
           line 200,0 200,630
           line 400,0 400,630
           line 600,0 600,630
           line 800,0 800,630
           line 1000,0 1000,630" \
    -fill none \
    -stroke "#164E63" \
    -strokewidth 2 \
    -draw "rectangle 30,30 1170,600" \
    -draw "circle 910,310 910,75" \
    -stroke "#00E5FF" \
    -draw "circle 910,310 910,100" \
    \( "$MASTER" -resize 360x360 \) \
    -gravity northwest \
    -geometry +730+130 \
    -compose over -composite \
    -stroke none \
    -gravity northwest \
    -fill "#00E5FF" \
    -font Adwaita-Mono \
    -pointsize 18 \
    -annotate +70+65 "SYSTEM ONLINE" \
    -fill "#E6F1FF" \
    -font AvantGarde-Demi \
    -pointsize 100 \
    -annotate +60+130 "SYAKER." \
    -fill "#00E5FF" \
    -font Adwaita-Sans \
    -pointsize 34 \
    -annotate +70+255 "Cybersecurity Engineer" \
    -fill "#94A3B8" \
    -font Adwaita-Mono \
    -pointsize 19 \
    -annotate +70+315 "ENGINEER / DEVELOPER / BUILDER" \
    -stroke "#164E63" \
    -strokewidth 2 \
    -draw "line 70,375 600,375" \
    -stroke none \
    -fill "#E6F1FF" \
    -font Adwaita-Sans \
    -pointsize 32 \
    -annotate +70+410 "Build. Secure. Automate." \
    -fill "#00E5FF" \
    -font Adwaita-Mono \
    -pointsize 22 \
    -annotate +70+540 "SYAKER.COM" \
    -pointsize 15 \
    -annotate +790+65 "SYAKER // CORE" \
    -fill "#94A3B8" \
    -annotate +790+550 "IDENTITY INITIALIZED" \
    -strip \
    -sampling-factor 4:4:4 \
    -quality 90 \
    "$OUTPUT"

echo "Social sharing image generated successfully."

magick identify "$OUTPUT"
ls -lh "$OUTPUT"
