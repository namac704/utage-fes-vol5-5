const CACHE='utage55-v1.0';
const ROOT=new URL('./',self.location.href), INDEX=new URL('index.html',ROOT).href;
const ASSETS=["index.html","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png"].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})));const page=await c.match(INDEX);if(!page||!(await page.text()).includes('id="version">v1.0 '))throw Error('shell version mismatch');await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const k of await caches.keys())if(k.startsWith('utage55-')&&k!==CACHE)await caches.delete(k);})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==ROOT.origin)return;
if(e.request.mode==='navigate'&&[ROOT.pathname,new URL(INDEX).pathname].includes(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE),ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),2000);try{const r=await fetch(e.request,{cache:'no-store',signal:ctl.signal});if(!r.ok)throw Error('HTTP');const text=await r.clone().text();if(text.includes('id="version">v1.0 '))await c.put(INDEX,r.clone());return r;}catch(err){return await c.match(INDEX)||Response.error();}finally{clearTimeout(timer);}})());return;}
if(ASSETS.includes(u.href)&&u.href!==INDEX)e.respondWith((async()=>await caches.match(e.request)||fetch(e.request))());});
