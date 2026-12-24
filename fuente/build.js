const fs=require('fs'),{execSync}=require('child_process');
// control de calidad de los bancos: si falla, no se construye nada
try{execSync('node --no-warnings check-banks.mjs && node --no-warnings check-aprender.mjs',{stdio:'inherit'})}catch(e){console.error('\nBuild detenido: corrige los errores del banco.');process.exit(1)}
// fuera la compilación anterior: si algo falla, que no se publique la vieja por error
fs.rmSync(process.env.FAKE_FB?'dist/test-fake.html':'dist/geo-logic-hub.html',{force:true});
if(!process.env.FAKE_FB)for(const f of ['dist/app-web.js','dist/firebase.js'])fs.rmSync(f,{force:true});
// nombres sin definir (un import olvidado deja la pantalla en blanco): si hay alguno, no se construye
try{execSync('npx --no-install eslint src',{stdio:'inherit'})}catch(e){console.error('\nBuild detenido: hay nombres sin definir (o falta "npm ci").');process.exit(1)}
// bancos de preguntas: se vuelcan como JSON (bloques <script type="application/json">) y se leen al usarlos
const banks=JSON.parse(execSync('node --no-warnings -e "import(\'./src/banks.js\').then(m=>process.stdout.write(JSON.stringify(m.QBANK)))"',{maxBuffer:1<<28}).toString());
const QCOUNT=Object.fromEntries(Object.entries(banks).map(([g,r])=>[g,r.length]));
const lazyBanks={name:'lazy-banks',setup(b){b.onResolve({filter:/\/banks\.js$/},a=>({path:'lazy-banks',namespace:'lb'}));
  b.onLoad({filter:/.*/,namespace:'lb'},()=>({loader:'js',contents:`const C={};export const QCOUNT=${JSON.stringify(QCOUNT)};export const QBANK={};
for(const g of Object.keys(QCOUNT))Object.defineProperty(QBANK,g,{enumerable:true,get(){return C[g]||(C[g]=window.__BANKS?window.__BANKS[g]:JSON.parse(document.getElementById('qb-'+g).textContent))}});`}))}};
const bankTags=Object.entries(banks).map(([g,r])=>`<script type="application/json" id="qb-${g}">${JSON.stringify(r).replace(/</g,'\\u003c')}</script>`).join('');
(async()=>{const opciones={entryPoints:['src/main.jsx'],plugins:[lazyBanks],bundle:true,minify:!process.env.NOMIN,outfile:'dist/app.js',loader:{'.js':'jsx','.webp':'dataurl','.png':'dataurl'},jsx:'automatic',alias:process.env.FAKE_FB?{'firebase/app':require('path').join(__dirname,'tests/fake/firebase-fake.js'),'firebase/auth':require('path').join(__dirname,'tests/fake/firebase-fake.js'),'firebase/database':require('path').join(__dirname,'tests/fake/firebase-fake.js')}:undefined,define:{'process.env.NODE_ENV':'"production"',__BUILD__:JSON.stringify(new Date().toISOString())},external:['*.css']};
await require('esbuild').build(opciones);
// para la web publicada (publicar.mjs): la misma app sin el SDK de Firebase, y el SDK aparte (solo lo usa el modo online)
if(!process.env.FAKE_FB){
  const sinFirebase={name:'sin-firebase',setup(b){b.onResolve({filter:/^firebase\/(app|auth|database)$/},a=>({path:a.path,namespace:'nf'}));b.onLoad({filter:/.*/,namespace:'nf'},()=>({loader:'js',contents:'module.exports={}'}))}};
  await require('esbuild').build({...opciones,plugins:[lazyBanks,sinFirebase],outfile:'dist/app-web.js'});
  await require('esbuild').build({stdin:{contents:"import * as app from 'firebase/app';import * as auth from 'firebase/auth';import * as db from 'firebase/database';window.__FB=[app,auth,db];",resolveDir:__dirname},bundle:true,minify:opciones.minify,format:'iife',define:opciones.define,outfile:'dist/firebase.js'});
}
execSync('npx tailwindcss -i src/styles.css -o dist/app.css --minify',{stdio:'pipe'});
const flagsZ=require('zlib').deflateSync(Buffer.from(JSON.stringify(JSON.parse(fs.readFileSync(require('path').join(__dirname,'assets/flags.json'),'utf8')))),{level:9}).toString('base64');
const esc=s=>s.replace(/<\/script/gi,'<\\/script');
const html=`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#FFF3D6"><meta name="description" content="Sabelotodos: trivia, banderas, ojímetro y juegos de lógica. Juega solo o con amigos online."><link rel="icon" type="image/png" href="data:image/png;base64,${fs.readFileSync('assets/icon-64.png').toString('base64')}"><title>Sabelotodos · trivia, mapas y lógica</title>
<script>try{performance.mark('html-start')}catch(e){}</script>
<script>try{var s=JSON.parse(localStorage.getItem('geo-logic-hub:v1')||'{}');if(s.skin&&s.theme==='dark')document.documentElement.classList.add('dark')}catch(e){}</script>
<style>${fs.readFileSync('dist/app.css','utf8')}</style><script>try{performance.mark('css-done')}catch(e){}</script></head><body><div id="root"></div>
${bankTags}
<script>window.__FLAGSZ="${flagsZ}";</script>
<script>${esc(fs.readFileSync('dist/app.js','utf8'))}</script></body></html>`;
fs.writeFileSync(process.env.FAKE_FB?'dist/test-fake.html':'dist/geo-logic-hub.html',html);console.log('OK',(html.length/1048576).toFixed(2),'MB');
})().catch(e=>{console.error(e);process.exit(1)});
