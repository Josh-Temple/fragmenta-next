#!/bin/sh
# Rebuild the local module without shipping npm or relying on a runtime CDN.
set -eu
dest="$(cd "$(dirname "$0")/../../atlas/07g1" && pwd)"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
npm install --no-audit --no-fund three@0.172.0 esbuild@0.25.0
cat >entry.js <<'JS'
export {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {WebGLRenderer,AnimationMixer,LoopOnce,Vector3,PerspectiveCamera,Scene,ShaderMaterial,DoubleSide} from 'three';
JS
cp node_modules/three/LICENSE "$dest/THREE-LICENSE.txt"
node_modules/.bin/esbuild entry.js --bundle --minify --format=esm --outfile="$dest/three.js"
sed -i 's/[[:blank:]]*$//' "$dest/three.js"
