mkdir -p dist/server
set -e
bin=node_modules/.bin/esbuild
$bin app.jsx --bundle --minify --outfile=dist/app.js
cp dist/app.js dist/app.js.txt
$bin worker.js --bundle --format=esm --loader:.html=text --loader:.css=text --outfile=dist/server/index.js
rm dist/app.js.txt
