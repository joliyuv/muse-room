// node build.mjs : room.html + room.js + three.js + pictures -> one index.html. Only the weather comes from the network, and the page opens without it
import { build } from 'esbuild';
import fs from 'fs';
const r = await build({
  entryPoints: ['room.js'], bundle: true, minify: true, format: 'esm', write: false, target: 'es2022',
  loader: { '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.mp3': 'dataurl', '.glb': 'dataurl' },
});
const js = r.outputFiles[0].text.replaceAll('</script', '<\\/script');
fs.writeFileSync('index.html', fs.readFileSync('room.html', 'utf8').replace('/*BUNDLE*/', () => js));
console.log('index.html', Math.round(fs.statSync('index.html').size / 1024) + ' KB');
