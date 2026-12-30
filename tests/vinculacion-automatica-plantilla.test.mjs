import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmarInscripcionInterna} from '../server/prevalidacion-plantilla.js';
import {leerEstadoAlta} from '../server/estado-alta-registro.js';
const id='alta_'+'a'.repeat(64),identity={uid:'uid1',email:'familia@example.invalid',email_verified:true};
const original={nombre:'Jugador Ejemplo Completo',rol:'Jugador',categoria:'Juvenil ♂',dorsal:'96',correo:identity.email,posicion:'Cierre'};
const perfil={nombre:'Completo Jugador Ejemplo',rol:'Jugador',authUid:'uid1',correo:identity.email,categoria:'',dorsal:''};
const acta={estado:'jugado',fuenteActa:'Acta oficial FFCV',fecha:'2026-12-01',categoria:'Juvenil ♂',local:'CD Rafael Altamira',visitante:'Rival',actaLocal:{plantillaFederativa:[{nombre:original.nombre,dorsal:'96',posicion:'Cierre'}]}};
const body={perfilId:id,categoria:'Juvenil ♂',dorsal:'96',posicion:'Cierre'};
function fake(extra={},falloArchivo=false){
 const data=new Map(Object.entries({['perfiles/'+String(id)]:perfil,'plantilla/oficial':original,'partidos/a1':acta,...extra}));let serial=0;
 const doc=(path)=>({id:path.split('/').pop(),exists:data.has(path),data:()=>data.get(path)});
 const collection=col=>{const query=(f=()=>true)=>({limit:n=>({get:async()=>{if(falloArchivo&&col==='partidos')throw Error('offline');const docs=[...data.keys()].filter(k=>k.startsWith(col+'/')&&f(data.get(k))).slice(0,n).map(doc);return {docs,size:docs.length};}})});return {doc:(key='audit'+(++serial))=>({path:col+'/'+key,get:async()=>doc(col+'/'+key)}),where:(k,op,v)=>query(x=>op==='in'?v.includes(x[k]):x[k]===v),limit:n=>query().limit(n)}};
 const db={data,collection,runTransaction:async fn=>{const writes=[];const tx={get:async r=>r.path?doc(r.path):r.get(),update:(r,v)=>writes.push(['update',r.path,v]),create:(r,v)=>writes.push(['create',r.path,v])};const out=await fn(tx);for(const [op,p,v] of writes){if(op==='create'&&data.has(p))throw Error('exists');data.set(p,op==='update'?{...data.get(p),...v}:v)}return out;}};
 return db;
}
test('confirma automáticamente sin crear ni modificar la ficha deportiva histórica',async()=>{
 const db=fake();
 const r=await confirmarInscripcionInterna(db,identity,body,()=>1,{});
 assert.deepEqual(r,{estado:'confirmada'});
 assert.deepEqual(db.data.get('plantilla/oficial'),original);
 assert.equal(db.data.get('perfiles/'+id).posicion,'Cierre');
 assert.equal(db.data.get('vinculos_convocatorias_privados/oficial').authUid,'uid1');
 assert.equal(db.data.get('vinculos_convocatorias_perfiles/'+id).jugadorId,'oficial');
 const estado=await leerEstadoAlta(db,identity,id);
 assert.equal(estado.estado,'confirmada');assert.equal(estado.vinculacionAutomatica,true);
 const size=db.data.size;assert.equal((await confirmarInscripcionInterna(db,identity,body,()=>2,{})).estado,'confirmada');assert.equal(db.data.size,size);
});
test('no escribe con datos incorrectos, cuenta no verificada, correo ajeno o archivo fallido',async()=>{
 for(const [db,u,b] of [[fake(),identity,{...body,dorsal:'97'}],[fake(),identity,{...body,posicion:'Ala'}],[fake(),{...identity,email_verified:false},body],[fake(),{...identity,email:'otro@example.invalid'},body],[fake({},true),identity,body]]){
  const before=JSON.stringify([...db.data]);assert.notEqual((await confirmarInscripcionInterna(db,u,b,()=>1,{})).estado,'confirmada');assert.equal(JSON.stringify([...db.data]),before);
 }
});
test('no sustituye vínculos ajenos ni duplica perfiles existentes o dorsales ocupados',async()=>{
 for(const extra of [{'vinculos_convocatorias_privados/oficial':{estado:'activo',authUid:'otro'}},{'perfiles/otro':{...perfil,authUid:'otro',categoria:original.categoria,dorsal:'96'}},{'plantilla/otro':{...original,nombre:'Otra Persona'}},{'plantilla/oficial':{...original,authUid:'otro'}}]){
  const db=fake(extra),before=JSON.stringify([...db.data]);assert.equal((await confirmarInscripcionInterna(db,identity,body,()=>1,{})).estado,'no-confirmada');assert.equal(JSON.stringify([...db.data]),before);
 }
});
