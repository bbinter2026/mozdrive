// Muda automaticamente a cada nova versão do app
var APP='mozdrive-app-8bf5e5cf5f',DADOS='mozdrive-conteudo';
var BASE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'],CDN=['https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(APP).then(function(c){
 return c.addAll(BASE.map(function(u){return new Request(u,{cache:'reload'})})).then(function(){
  return Promise.all(CDN.map(function(u){return c.add(u).catch(function(){})}))})}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('mozdrive-app-')===0&&n!==APP}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 var local=u.origin===location.origin,fora=/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(u.hostname);
 if(!local&&!fora)return; // Supabase e outros dados vão sempre à rede
 var nav=local&&r.mode==='navigate';
 e.respondWith(meu(nav?'index.html':r).then(function(hit){return hit||fetch(r).then(function(res){
  if(res.ok||res.type==='opaque'){var cp=res.clone();caches.open(DADOS).then(function(c){c.put(r,cp)})}return res})}))});
// procura apenas nos ficheiros guardados pelo Moz, nunca nos de outros apps
function meu(q){return caches.open(APP).then(function(c){return c.match(q)}).then(function(h){return h||caches.open(DADOS).then(function(c){return c.match(q)})})}
