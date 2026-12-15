#!/usr/bin/env bash
set -euo pipefail
# Reproduce upstream's pinned Emscripten toolchain, without modifying HELIOS files.
REV=e7ed3c82f3deefc22fc9ad830c0b03f18cfb7c10
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
git clone --no-checkout https://github.com/Stellarium/stellarium-web-engine.git "$TMP/upstream"
git -C "$TMP/upstream" checkout --detach "$REV"
# The pinned Emscripten image uses Debian Buster, now moved to the official
# signed archive. Keep the original compiler and do not disable signature checks.
cat > "$TMP/Dockerfile.helios" <<'DOCKER'
FROM emscripten/emsdk:1.39.17
RUN printf '%s\n' 'deb http://archive.debian.org/debian buster main' > /etc/apt/sources.list \
    && rm -f /etc/apt/sources.list.d/*.list \
    && apt-get -o Acquire::Check-Valid-Until=false update \
    && apt-get install -y --no-install-recommends wget build-essential apt-transport-https scons \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
DOCKER
docker build -f "$TMP/Dockerfile.helios" -t helios-swe:"$REV" "$TMP/upstream/apps/web-frontend"
docker run --rm -v "$TMP/upstream:/app" -w /app helios-swe:"$REV" /bin/bash -lc 'source /emsdk/emsdk_env.sh && make js'
OUT="$TMP/output"
mkdir -p "$OUT/fonts"
cp "$TMP/upstream/build/stellarium-web-engine.js" "$TMP/upstream/build/stellarium-web-engine.wasm" "$OUT/"
cp -a "$TMP/upstream/apps/test-skydata" "$OUT/skydata"
cp "$TMP/upstream/apps/web-frontend/public/fonts/Roboto-Regular.ttf" "$TMP/upstream/apps/web-frontend/public/fonts/Roboto-Bold.ttf" "$OUT/fonts/"
cp "$TMP/upstream/LICENSE-AGPL-3.0.txt" "$OUT/"
# Preserve original notices, license files, and an exact source archive.
git -C "$TMP/upstream" archive --format=tar.gz -o "$OUT/upstream-source.tar.gz" "$REV"
python3 - "$OUT" "$REV" <<'PY'
import hashlib, json, pathlib, sys
root=pathlib.Path(sys.argv[1])
wasm=root/'stellarium-web-engine.wasm'
assert wasm.read_bytes()[:4] == b'\x00asm', 'Invalid wasm'
assert (root/'skydata/stars/properties').is_file(), 'Missing stellar catalogue'
assert (root/'skydata/skycultures/western/index.json').is_file(), 'Missing sky culture'
for p in root.rglob('*'):
    if p.is_file() and p.stat().st_size > 95*1024*1024:
        raise RuntimeError(f'File too large for GitHub: {p}')
files={}
for name in ('stellarium-web-engine.js','stellarium-web-engine.wasm','upstream-source.tar.gz'):
    files[name]=hashlib.sha256((root/name).read_bytes()).hexdigest()
(root/'manifest.json').write_text(json.dumps({'revision':sys.argv[2], 'catalogues':'upstream test-skydata','sha256':files},indent=2)+'\n')
PY
mkdir -p "$ROOT/stellarium-engine"
cp -a "$OUT/." "$ROOT/stellarium-engine/"
