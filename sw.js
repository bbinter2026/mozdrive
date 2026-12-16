// Moz DriveAcademy · service worker
// HTML, JS, CSS e manifest: REDE PRIMEIRO (sempre a versão nova do GitHub; a cache só serve offline).
// Imagens, ícones e bibliotecas CDN (versões fixas): cache primeiro (rápido, e nunca mudam).
// Já NÃO é preciso mudar nada aqui a cada publicação.
var APP='mozdrive-app-v7',DADOS='mozdrive-conteudo-v2';
var BASE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'],
CDN=['https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
var ESPERA=4000; // ms à espera da rede antes de usar a cópia guardada (redes lentas)

self.addEventListener('install',function(e){e.waitUntil(caches.open(APP).then(function(c){
 return c.addAll(BASE.map(function(u){return new Request(u,{cache:'reload'})})).then(function(){
  return Promise.all(CDN.map(function(u){return c.add(u).catch(function(){})}))})}).then(function(){return self.skipWaiting()}))});

// apaga TODAS as caches antigas (incluindo a antiga 'mozdrive-conteudo', que ficava presa para sempre)
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==APP&&n!==DADOS}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});

function meu(q){return caches.open(DADOS).then(function(c){return c.match(q)}).then(function(h){return h||caches.open(APP).then(function(c){return c.match(q)})})}
function guardar(k,res){var cp=res.clone();caches.open(DADOS).then(function(c){c.put(k,cp)}).catch(function(){})}

function redePrimeiro(r,nav){
 var key=nav?new Request(new URL('index.html',self.registration.scope).href):r;
 var net=fetch(new Request(nav?key:r,{cache:'no-cache'})).then(function(res){if(res&&res.ok)guardar(key,res);return res}).catch(function(){return null});
 var tempo=new Promise(function(ok){setTimeout(function(){ok(null)},ESPERA)});
 return Promise.race([net,tempo]).then(function(res){
  if(res)return res;
  return meu(key).then(function(hit){return hit||net.then(function(x){return x||Response.error()})})})}

function cachePrimeiro(r){
 return meu(r).then(function(hit){return hit||fetch(r).then(function(res){if(res.ok||res.type==='opaque')guardar(r,res);return res})})}

self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 var local=u.origin===location.origin,fora=/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname);
 if(!local&&!fora)return;            // Supabase e outros dados vão sempre à rede
 if(u.searchParams.has('_'))return;  // verificação de versão do index.html: nunca guardar
 var nav=local&&r.mode==='navigate';
 var fresco=local&&(nav||/(\/|\.html|\.js|\.css|\.webmanifest|\.json)$/.test(u.pathname));
 e.respondWith(fresco?redePrimeiro(r,nav):cachePrimeiro(r))});
