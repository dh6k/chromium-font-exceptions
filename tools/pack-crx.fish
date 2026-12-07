#!/usr/bin/env fish
# Local CRX packer for Nyarch (fish).
# Mirrors tools/pack.ps1 in dh6k/YTSpoofingStream_v3.
# Usage:
#   fish tools/pack-crx.fish
#   fish tools/pack-crx.fish --chrome-path /path/to/brave-beta
# Run from the repo root. Keep key.pem secret (gitignored).
# Same key => same extension ID => in-place upgrades.

argparse 'h/help' 'chrome-path=' -- $argv
or exit 1

if set -q _flag_help
    echo 'Usage: fish tools/pack-crx.fish [--chrome-path PATH]'
    exit 0
end

if not test -f manifest.json
    echo 'Run from the repo root (where manifest.json lives).'
    exit 1
end

set -l chrome $_flag_chrome_path
if test -z "$chrome"
    for c in brave-beta helium chromium chromium-browser google-chrome google-chrome-stable
        if command -q $c
            set chrome (command -v $c)
            break
        end
    end
end
if test -z "$chrome"; or not test -x "$chrome"
    echo 'No Chromium browser found. Pass --chrome-path.'
    exit 1
end
echo "Using Chromium: $chrome"

rm -rf dist
mkdir -p dist
cp manifest.json background.js content.js dist/

set -l args --pack-extension=(pwd)/dist
if test -f key.pem
    set -a args --pack-extension-key=(pwd)/key.pem
end
set -a args --no-message-box

"$chrome" $args
or exit 1

if not test -f dist.crx
    echo 'dist.crx not produced'
    exit 1
end

set -l ver (node -p "require('./dist/manifest.json').version")
mkdir -p dist-out
mv dist.crx dist-out/font-exceptions-$ver.crx
echo "Packed: dist-out/font-exceptions-$ver.crx"

if not test -f key.pem; and test -f dist.pem
    mv dist.pem key.pem
    echo 'Generated new key.pem - store base64(key.pem) as repo secret CRX_PEM_BASE64.'
end

if test -f key.pem; and command -q node
    set -l id (node tools/extid.js key.pem)
    echo "Extension ID: $id"
    echo 'update/updates.xml appid must match that ID.'
end
