// Service worker simples: sempre tenta a rede primeiro (conteúdo sempre atualizado).
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>new Response('<meta charset=utf-8><body style="font-family:sans-serif;padding:24px"><h2>Sem internet</h2><p>Conecte-se para ver as peças da Magical Mystery Beads.</p>',{headers:{'Content-Type':'text/html'}})))});
