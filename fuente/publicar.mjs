// Deja la compilación (dist/geo-logic-hub.html) lista en la web: index.html + datos/ + sw.js.
//   node publicar.mjs                  publica en la carpeta del repo (preguntas y banderas en archivos aparte)
//   node publicar.mjs --un-solo-archivo   como antes: todo dentro de index.html
//   node publicar.mjs --a /tmp/web     prueba en otra carpeta, sin tocar el repo
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.join(aqui, '..');
const args = process.argv.slice(2);
const destino = args.includes('--a') ? path.resolve(args[args.indexOf('--a') + 1]) : raiz;
const junto = args.includes('--un-solo-archivo');

let html = fs.readFileSync(path.join(aqui, 'dist/geo-logic-hub.html'), 'utf8');
const carpeta = path.join(destino, 'datos');
fs.rmSync(carpeta, { recursive: true, force: true });
const datos = [];
if (!junto) {
  fs.mkdirSync(carpeta, { recursive: true });
  const guardar = (nombre, ext, texto) => {
    const ruta = `datos/${nombre}.${crypto.createHash('sha1').update(texto).digest('hex').slice(0, 10)}.${ext}`;
    fs.writeFileSync(path.join(destino, ruta), texto); datos.push(ruta); return ruta;
  };
  const bancos = [];
  html = html.replace(/<script type="application\/json" id="qb-(g\d+)">([\s\S]*?)<\/script>/g, (_, g, json) => { bancos.push(`"${g}":${json}`); return ''; });
  let banderas = null;
  html = html.replace(/<script>window\.__FLAGSZ="([A-Za-z0-9+/=]+)";<\/script>/, (_, z) => { banderas = z; return '<!--datos-->'; });
  if (!bancos.length || !banderas) throw new Error('no encuentro las preguntas o las banderas en la compilación');
  const p = guardar('preguntas', 'json', `{${bancos.join(',')}}`), b = guardar('banderas', 'txt', banderas);
  html = html.replace('<!--datos-->', () => `<script>window.__DATOS={p:"${p}",b:"${b}"}</script>`);
}

const cabecera = '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Sabelotodos">';
const registro = '<script>if("serviceWorker"in navigator&&location.protocol.startsWith("http"))addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})</script>';
html = html.replace('<title>', () => cabecera + '<title>');
const fin = html.lastIndexOf('</body>');
html = html.slice(0, fin) + registro + html.slice(fin);
fs.writeFileSync(path.join(destino, 'index.html'), html);

let sw = fs.readFileSync(path.join(raiz, 'sw.js'), 'utf8');
const v = Number(sw.match(/glh-v(\d+)/)[1]) + 1;
if (!/const DATOS = \[.*?\];/.test(sw)) throw new Error('sw.js no tiene la lista DATOS');
sw = sw.replace(/glh-v\d+/, 'glh-v' + v).replace(/const DATOS = \[.*?\];/, `const DATOS = ${JSON.stringify(datos)};`);
fs.writeFileSync(path.join(destino, 'sw.js'), sw);
console.log(`Publicado en ${destino}: caché glh-v${v}, index.html ${(html.length / 1048576).toFixed(2)} MB${datos.length ? ' + ' + datos.join(', ') : ''}`);
