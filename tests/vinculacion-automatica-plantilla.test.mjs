import test from 'node:test';
import assert from 'node:assert/strict';
import {confirmarInscripcionInterna,emitirInvitacionAlta} from '../server/prevalidacion-plantilla.js';
import {leerEspacioJugador} from '../server/espacio-jugador-confirmado.js';
import {leerEstadoAlta} from '../server/estado-alta-registro.js';
const id='alta_'+'a'.repeat(64),identity={uid:'uid1',email:'familia@example.invalid',email_verified:true};
const original={nombre:'Jugador Ejemplo Completo',rol:'Jugador',categoria:'Juvenil ♂',dorsal:'96',correo:identity.email,posicion:'Cierre'};
const perfil={nombre:'Completo Jugador Ejemplo',rol:'Jugador',authUid:'uid1',correo:identity.email,categoria:'',dorsal:''};
const acta={estado:'jugado',fuenteActa:'Acta oficial FFCV',fecha:'2026-12-01',categoria:'Juvenil ♂',local:'CD Rafael Altamira',visitante:'Rival',actaLocal:{plantillaFederativa:[{nombre:original.nombre,dorsal:'96',posicion:'Cierre'}]}};
const body={perfilId:id,categoria:'Juvenil ♂',dorsal:'96',posicion:'Cierre'};
function fake(extra={},falloArchivo=false){
 const data=new Map(Object.entries({['perfiles/'+String(id)]:perfil,'plantilla/oficial':original,'partidos/a1':acta,...extra}));let serial=0;
 const doc=(path)=>({id:path.split('/').pop(),exists:data.has(path),data:()=>data.get(path)});
 const collection=col=>{const query=(f=()=>true)=>({limit:n=>({get:async()=>{if(falloArchivo&&col==='partidos')throw Error('offline');const docs=[...data.keys()].filter(k=>k.startsWith(col+'/')&&f(data.get(k))).slice(0,n).map(doc);return {docs,size:docs.length};}})});return {orderBy:()=>query(),doc:(key='audit'+(++serial))=>({path:col+'/'+key,get:async()=>doc(col+'/'+key)}),where:(k,op,v)=>query(x=>op==='in'?v.includes(x[k]):x[k]===v),limit:n=>query().limit(n)}};
 const db={data,collection,runTransaction:async fn=>{const writes=[];const tx={get:async r=>r.path?doc(r.path):r.get(),set:(r,v)=>writes.push(['set',r.path,v]),update:(r,v)=>writes.push(['update',r.path,v]),create:(r,v)=>writes.push(['create',r.path,v])};const out=await fn(tx);for(const [op,p,v] of writes){if(op==='create'&&data.has(p))throw Error('exists');data.set(p,op==='update'?{...data.get(p),...v}:v)}return out;}};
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

test('alta sin correo mediante invitación individual, de un solo uso, sin sustituir un contacto previo',async()=>{
 const db=fake({'plantilla/oficial':{...original,correo:''}});
 assert.equal((await confirmarInscripcionInterna(db,identity,body,()=>1,{})).estado,'no-confirmada');
 assert.equal((await emitirInvitacionAlta(db,{uid:'staff',management:{profileId:'dani'}},{...body,confirmacion:true},()=>1)).estado,'denegada');
 const inv=await emitirInvitacionAlta(db,{uid:'staff',management:{profileId:'directiva'}},{...body,confirmacion:true},()=>1);
 assert.equal(inv.estado,'emitida');assert.notEqual(db.data.get('invitaciones_alta_privadas/'+id).hash,inv.codigo);
 assert.equal((await confirmarInscripcionInterna(db,identity,{...body,codigoInvitacion:'0'.repeat(32)},()=>1,{})).estado,'no-confirmada');
 assert.equal((await confirmarInscripcionInterna(db,identity,{...body,codigoInvitacion:inv.codigo},()=>1,{})).estado,'confirmada');
 assert.equal(db.data.get('plantilla/oficial').correo,identity.email);
 assert.equal(db.data.get('invitaciones_alta_privadas/'+id).estado,'consumida');
 assert.equal((await leerEstadoAlta(db,identity,id)).estado,'confirmada');
});
test('invitación caducada o ficha con un correo distinto no concede acceso',async()=>{
 for(const data of [{...original,correo:''},{...original,correo:'otro@example.invalid'}]){
  const db=fake({'plantilla/oficial':data});const inv=await emitirInvitacionAlta(db,{uid:'staff',management:{profileId:'directiva'}},{...body,confirmacion:true},()=>1,data.correo?Date.now():0);
  assert.equal((await confirmarInscripcionInterna(db,identity,{...body,codigoInvitacion:inv.codigo},()=>1,{})).estado,'no-confirmada');
 }
});

test('catálogo sin ficha previa: crea una única ficha solo con invitación válida y coincidencia deportiva',async()=>{
 const db=fake({'plantilla/oficial':{...original,nombre:'Otra Persona',dorsal:'95'}});
 const inv=await emitirInvitacionAlta(db,{uid:'staff',management:{profileId:'directiva'}},{...body,confirmacion:true},()=>1);
 assert.equal((await confirmarInscripcionInterna(db,identity,{...body,codigoInvitacion:inv.codigo},()=>1,{})).estado,'confirmada');
 const link=db.data.get('vinculos_convocatorias_perfiles/'+id);
 assert.match(link.jugadorId,/^catalogo_/);
 assert.equal(db.data.get('plantilla/'+link.jugadorId).correo,identity.email);
 assert.equal((await leerEstadoAlta(db,identity,id)).estado,'confirmada');
});
test('espacio confirmado no entrega datos privados o de terceros',async()=>{
 const db=fake({'avisos/a':{titulo:'Equipo',categoria:original.categoria,mensaje:'Entrenamiento',correo:'privado'},'avisos/b':{titulo:'Otro',categoria:'Alevín ♂'},'medallas_jugadores/a':{jugadorId:'oficial',medallaId:'debut',correo:'privado'},'medallas_jugadores/b':{jugadorId:'otro',medallaId:'gol'}});
 assert.equal((await leerEspacioJugador(db,identity,id,'avisos')).error,'denegado');
 await confirmarInscripcionInterna(db,identity,body,()=>1,{});
 const a=await leerEspacioJugador(db,identity,id,'avisos');assert.equal(a.filas.length,1);assert.equal(a.filas[0].correo,undefined);
 const m=await leerEspacioJugador(db,identity,id,'premios');assert.equal(m.filas.length,1);assert.equal(m.filas[0].medallaId,'debut');assert.equal(m.filas[0].correo,undefined);
 assert.equal((await leerEspacioJugador(db,{...identity,uid:'otro'},id,'premios')).error,'denegado');
});
