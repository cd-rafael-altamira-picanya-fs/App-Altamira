import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buzonEnviadosCumpleanos} from '../server/avisos-cumpleanos.js';
import {estadoCalendarioPropio} from '../server/calendario-cumpleanos.js';
const ahora=new Date('2026-12-29T12:00:00Z'),dia='2026-12-29';
const hash=id=>createHash('sha256').update(JSON.stringify([id,dia])).digest('hex');
function fixture(){
 const m=new Map(Object.entries({
 'perfiles/b':{rol:'Jugador',authUid:'uid-b',nombre:'Compañero B',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true},
 'fechas_nacimiento_privadas/b':{authUid:'uid-b',fechaNacimiento:'1990-12-29'},
 'perfiles/c':{rol:'Jugador',authUid:'uid-c',nombre:'Privado C',consentimientoCumpleanos:false},
 'fechas_nacimiento_privadas/c':{authUid:'uid-c',fechaNacimiento:'2000-12-29'},
 'felicitaciones_cumpleanos/1':{emisor:'a',destinatario:'b',dia,mensaje:'Feliz cumpleaños',estado:'visible',reaccion:'👏'},
 'felicitaciones_cumpleanos/2':{emisor:'a',destinatario:'c',dia,mensaje:'Felicidades',estado:'pendiente_moderacion'},
 'felicitaciones_cumpleanos/3':{emisor:'otro',destinatario:'b',dia,mensaje:'Ajeno',estado:'visible'},
 ['agradecimientos_cumpleanos/'+hash('b')]:{destinatario:'b',dia,mensaje:'Gracias'},
 ['agradecimientos_cumpleanos/'+hash('c')]:{destinatario:'c',dia,mensaje:'Gracias'}
 }));
 const snap=k=>({id:k.split('/').at(-1),exists:m.has(k),data:()=>m.get(k)});
 const db={collection:c=>({doc:id=>({key:c+'/'+id,get:async()=>snap(c+'/'+id)}),where:(k,op,v)=>({limit:()=>({get:async()=>{const docs=[...m.keys()].filter(x=>x.startsWith(c+'/')&&m.get(x)[k]===v).map(snap);return {docs,size:docs.length};}})})}),getAll:async(...refs)=>refs.map(r=>snap(r.key)),runTransaction:async fn=>fn({get:async r=>snap(r.key)})};
 return {m,db};
}
test('buzón solo devuelve envíos propios y agradecimientos realmente visibles',async()=>{
 const {db}=fixture(),r=await buzonEnviadosCumpleanos(db,'a',ahora);
 assert.equal(r.enviadas.length,2);assert.equal(r.avisos.length,1);assert.equal(r.avisos[0].nombre,'Compañero B');
 assert.equal(r.enviadas.find(x=>x.id==='2').nombre,'Compañero del club');
 assert.equal(JSON.stringify(r).includes('fechaNacimiento'),false);
});
test('retirar privacidad oculta nombre sin borrar agradecimiento',async()=>{
 const {db,m}=fixture();m.get('perfiles/b').consentimientoCumpleanos=false;
 const r=await buzonEnviadosCumpleanos(db,'a',ahora);assert.equal(r.avisos[0].nombre,null);
});
test('estado calendario personal distingue visible, privado, falta de fecha y permiso de menor',async()=>{
 const {db,m}=fixture();
 assert.equal((await estadoCalendarioPropio(db,'b','uid-b',ahora)).estado,'visible');
 assert.equal((await estadoCalendarioPropio(db,'b','otra',ahora)).estado,'sin_fecha');
 m.get('perfiles/b').consentimientoCalendarioCumpleanos=false;
 assert.deepEqual(await estadoCalendarioPropio(db,'b','uid-b',ahora),{estado:'privado',activable:true});
 m.get('fechas_nacimiento_privadas/b').fechaNacimiento='2011-12-29';
 assert.deepEqual(await estadoCalendarioPropio(db,'b','uid-b',ahora),{estado:'permiso_pendiente',activable:false});
});


test('adulto sin preferencia aparece por defecto, puede ocultarse y gestión también',async()=>{
 const {db,m}=fixture();
 delete m.get('perfiles/b').consentimientoCumpleanos;
 delete m.get('perfiles/b').consentimientoCalendarioCumpleanos;
 assert.equal((await estadoCalendarioPropio(db,'b','uid-b',ahora)).estado,'visible');
 m.get('perfiles/b').consentimientoCalendarioCumpleanos=false;
 assert.equal((await estadoCalendarioPropio(db,'b','uid-b',ahora)).estado,'privado');
 m.set('gestion_seguridad/nacimiento_directiva',{fechaNacimiento:'1980-01-01'});
 assert.equal((await estadoCalendarioPropio(db,'gestion:directiva','uid',ahora)).estado,'visible');
 m.get('gestion_seguridad/nacimiento_directiva').consentimientoCalendarioCumpleanos=false;
 assert.equal((await estadoCalendarioPropio(db,'gestion:directiva','uid',ahora)).estado,'privado');
});
