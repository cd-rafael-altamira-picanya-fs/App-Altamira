const ESCUDO_CLUB="/escudo.png?v=2a6508965b22";
const CACHE_NAME="altamira-fs-cache-v13-"+ESCUDO_CLUB.split("=")[1];
const BASE=["/manifest.json",ESCUDO_CLUB];
const ESTATICO=/^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|ttf)$/i;
const esShell=url=>url.pathname==="/"||url.pathname==="/index.html";
function solicitudCacheable(request,url){
 if(request.method!=="GET"||url.origin!==self.location.origin||request.headers.has("Authorization"))return false;
 if(url.search)return url.pathname+url.search===ESCUDO_CLUB;
 return ESTATICO.test(url.pathname)&&["script","style","font"].includes(request.destination)||["/manifest.json","/escudo.png"].includes(url.pathname);
}
function respuestaCacheable(response){
 return response?.status===200&&!response.redirected&&response.type!=="opaque"&&!/(?:private|no-store)/i.test(response.headers.get("cache-control")||"")&&!response.headers.has("set-cookie")&&!/(?:^|,)\s*\*\s*(?:,|$)/.test(response.headers.get("vary")||"");
}
function tipoEstaticoCorrecto(url,response){
 const tipo=(response.headers.get("content-type")||"").toLowerCase();
 if(url.pathname.endsWith(".js"))return /javascript|ecmascript/.test(tipo);
 if(url.pathname.endsWith(".css"))return tipo.includes("text/css");
 if(url.pathname.endsWith(".json"))return tipo.includes("json");
 if(/\.(woff2?|ttf)$/i.test(url.pathname))return /font|octet-stream/.test(tipo);
 return tipo.startsWith("image/");
}
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const html=await fetch("/index.html",{cache:"reload",credentials:"omit"});
  if(!respuestaCacheable(html)||!(html.headers.get("content-type")||"").includes("text/html"))throw Error("No se pudo preparar la pantalla offline.");
  const texto=await html.clone().text();
  await cache.put("/index.html",html);
  const recursos=[...texto.matchAll(/(?:src|href)=["'](\/assets\/[^"'?#]+\.(?:js|css))["']/g)].map(m=>m[1]).filter(p=>ESTATICO.test(p));
  await Promise.all([...new Set([...BASE,...recursos])].map(async p=>{
   const request=new Request(new URL(p,self.location.origin),{cache:"reload",credentials:"omit"}),r=await fetch(request);
   if(!respuestaCacheable(r)||!tipoEstaticoCorrecto(new URL(request.url),r))throw Error("Recurso estático no válido.");
   await cache.put(request,r);
  }));
  await self.skipWaiting();
 })());
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{try{const keys=await caches.keys();await Promise.allSettled(keys.filter(k=>k.startsWith("altamira-fs-cache-")&&k!==CACHE_NAME).map(k=>caches.delete(k)));}catch{}await self.clients.claim();})());
});
self.addEventListener("fetch",event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=="GET"||url.origin!==self.location.origin||request.headers.has("Authorization"))return;
 if(url.pathname==="/api"||url.pathname.startsWith("/api/"))return;
 if(solicitudCacheable(request,url)){
  event.respondWith((async()=>{
   // Las pantallas anteriores aún pueden pedir el PNG sin versión.
   // Resolver ambas rutas con una sola copia, también sin conexión.
   const recurso=url.pathname==="/escudo.png"&&!url.search
    ? new Request(new URL(ESCUDO_CLUB,self.location.origin),{credentials:"omit"}) : request;
   let cache;
   try{cache=await caches.open(CACHE_NAME);const guardado=await cache.match(recurso);if(guardado)return guardado;}catch{}
   const r=await fetch(recurso);if(cache&&respuestaCacheable(r)&&tipoEstaticoCorrecto(url,r)){try{await cache.put(recurso,r.clone());}catch{}}
   return r;
  })());return;
 }
 if(request.mode!=="navigate"||!esShell(url))return;
 event.respondWith((async()=>{
  try{
   const r=await fetch(request,{cache:"no-store"});
   if(!url.search&&respuestaCacheable(r)&&(r.headers.get("content-type")||"").includes("text/html")){
    try{const cache=await caches.open(CACHE_NAME);await cache.put("/index.html",r.clone());}catch{}
   }
   return r;
  }catch{
   try{const cache=await caches.open(CACHE_NAME);const guardado=await cache.match("/index.html");if(guardado)return guardado;}catch{}
   return new Response("Sin conexión. Vuelve a intentarlo cuando recuperes Internet.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
  }
 })());
});
