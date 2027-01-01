import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { ESCUDO_CLUB } from '../src/escudo-club.js';

const archivo = ruta => readFileSync(new URL('../'+ruta, import.meta.url));
const png = archivo('public/escudo.png');

test('la versión de la app, los iconos y las notificaciones corresponde al PNG oficial',()=>{
  const huella=createHash('sha256').update(png).digest('hex').slice(0,12);
  assert.equal(ESCUDO_CLUB,'/escudo.png?v='+huella);
  const iconos=JSON.parse(archivo('public/manifest.json')).icons;
  assert.ok(iconos.length && iconos.every(i=>i.src===ESCUDO_CLUB));
  const html=archivo('index.html').toString();
  for(const rel of ['icon','apple-touch-icon']){
    assert.ok(html.split('\n').some(l=>l.includes('rel="'+rel+'"')&&l.includes('href="'+ESCUDO_CLUB+'"')));
  }
  assert.ok(archivo('public/altamira-push-sw.js').toString().includes(ESCUDO_CLUB));
});

test('la instalación sustituye la caché antigua y permite ambas rutas sin conexión',async()=>{
  const origin='https://club.test', eventos={}, solicitudes=[];
  const clave=r=>new URL(r.url||r,origin).href;
  const anterior='altamira-fs-cache-v12';
  const memoria=new Map([[anterior,new Map([[clave('/escudo.png'),'antiguo']])],['otra-app',new Map()]]);
  const caches={
    keys:async()=>[...memoria.keys()],
    delete:async k=>memoria.delete(k),
    async open(k){
      if(!memoria.has(k))memoria.set(k,new Map());
      const m=memoria.get(k);
      return {put:async(r,v)=>m.set(clave(r),v.clone()),match:async r=>m.get(clave(r))?.clone()};
    }
  };
  let conectado=true;
  const self={location:{origin},addEventListener:(k,fn)=>eventos[k]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
  const fetch=async r=>{
    assert.ok(conectado,'No se debe depender de la red tras instalar el escudo');
    const url=new URL(clave(r)), ruta=url.pathname+url.search;
    solicitudes.push(ruta);
    if(ruta==='/index.html')return new Response('<html></html>',{headers:{'content-type':'text/html'}});
    if(ruta==='/manifest.json')return new Response('{}',{headers:{'content-type':'application/json'}});
    assert.equal(ruta,ESCUDO_CLUB);
    assert.equal(r.cache,'reload');
    return new Response(png,{headers:{'content-type':'image/png'}});
  };
  runInNewContext(archivo('public/sw.js').toString(),{self,caches,fetch,URL,Request,Response});
  for(const evento of ['install','activate']){
    let espera;
    eventos[evento]({waitUntil:p=>{espera=p}});
    await espera;
  }
  assert.equal(memoria.has(anterior),false);
  assert.ok(memoria.has('otra-app'));
  assert.equal(solicitudes.filter(r=>r===ESCUDO_CLUB).length,1);
  conectado=false;
  const pedir=(ruta,opciones)=>{
    let respuesta;
    eventos.fetch({request:new Request(clave(ruta),opciones),respondWith:p=>{respuesta=p}});
    return respuesta;
  };
  for(const ruta of [ESCUDO_CLUB,'/escudo.png']){
    const respuesta=await pedir(ruta);
    assert.deepEqual(Buffer.from(await respuesta.arrayBuffer()),png);
  }
  for(const ruta of [ESCUDO_CLUB+'&otra=1','/escudo.png?v=antiguo','/api/privado','https://rival.test'+ESCUDO_CLUB]){
    assert.equal(pedir(ruta),undefined);
  }
  assert.equal(pedir(ESCUDO_CLUB,{headers:{Authorization:'Bearer prueba'}}),undefined);
});
