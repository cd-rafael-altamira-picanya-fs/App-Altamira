import test from 'node:test';
import assert from 'node:assert/strict';
import {prepararAltaJugador,guardarAltaJugador} from '../server/alta-jugador.js';
import {prepararAltaDeportiva,guardarAltaDeportiva} from '../server/alta-deportiva-segura.js';
import {leerEstadoAlta} from '../server/estado-alta-registro.js';
import {leerPerfilesRegistroPropios} from '../server/perfiles-registro-propios.js';
import {permitirRutaClubEnPiloto} from '../server/acceso-registro-pendiente.js';

function memoria(){
 const datos=new Map();let seq=0;
 const snap=(id,key)=>({id,exists:datos.has(key),data:()=>datos.get(key)});
 const consultar=async r=>{
  if(!r.query)return snap(r.id,r.c+'/'+r.id);
  const docs=[...datos.keys()].filter(k=>k.startsWith(r.c+'/')).map(k=>snap(k.slice(r.c.length+1),k)).filter(d=>!r.filtro||d.data()[r.filtro[0]]===r.filtro[1]).slice(0,r.limite);
  return {docs,size:docs.length};
 };
 const collection=c=>({doc:(id='auto'+(++seq))=>({c,id,get(){return consultar(this);}}),limit:limite=>({c,query:true,limite,get(){return consultar(this);}}),where:(k,op,v)=>({limit:limite=>({c,query:true,filtro:[k,v],limite,get(){return consultar(this);}})})});
 const tx={get:consultar,create:(r,v)=>{const k=r.c+'/'+r.id;assert(!datos.has(k));datos.set(k,v);},update:(r,v)=>{const k=r.c+'/'+r.id;assert(datos.has(k));datos.set(k,{...datos.get(k),...v});}};
 return {db:{collection,runTransaction:async f=>f(tx)},datos};
}
const identidad=(uid,email,verificado)=>({uid,email,email_verified:verificado,firebase:{sign_in_provider:'password'}});
const cuerpo=nombre=>({nombre,telefono:'600000000',fechaNacimiento:'2014-06-15'});
const marca=()=>123;
test('flujo completo con dos cuentas familiares: alta, verificación, selector, aprobación individual y revocación',async()=>{
 const {db,datos}=memoria();
 const a=identidad('a','familia@example.com',false),av={...a,email_verified:true},b=identidad('b','otra@example.com',true);
 const alta1=prepararAltaJugador(a,cuerpo('Ana Sol'));
 assert.equal((await guardarAltaJugador(db,alta1,marca)).ok,true);
 assert.equal((await leerPerfilesRegistroPropios(db,a)).error,'verificacion');
 assert.equal((await leerEstadoAlta(db,a,alta1.id)).error,'denegado');
 assert.equal(await permitirRutaClubEnPiloto(db,av),false);
 const alta2=prepararAltaJugador(av,cuerpo('Luz Sol')),alta3=prepararAltaJugador(b,cuerpo('Ana Sol'));
 assert.equal((await guardarAltaJugador(db,alta2,marca)).ok,true);
 assert.equal((await guardarAltaJugador(db,alta3,marca)).ok,true);
 assert.deepEqual((await leerPerfilesRegistroPropios(db,av)).perfiles.map(p=>p.id),[alta1.id,alta2.id]);
 assert.deepEqual((await leerPerfilesRegistroPropios(db,b)).perfiles.map(p=>p.id),[alta3.id]);
 assert.equal((await leerEstadoAlta(db,b,alta1.id)).error,'denegado');
 const op=prepararAltaDeportiva({uid:'gestion',management:{profileId:'directiva'}},{action:'alta-deportiva-segura',perfilId:alta1.id,categoria:'Alevín ♂',dorsal:'7',confirmacion:true});
 const resultado=await guardarAltaDeportiva(db,op,async()=>({uid:a.uid,email:a.email,emailVerified:true}),marca,{real:true});
 assert.equal(resultado.estado,'creada');
 assert.deepEqual(await leerEstadoAlta(db,av,alta1.id),{id:alta1.id,nombre:'Ana Sol',estado:'confirmada',categoria:'Alevín ♂',dorsal:'7'});
 assert.equal((await leerEstadoAlta(db,av,alta2.id)).estado,'pendiente');
 assert.equal((await leerEstadoAlta(db,b,alta3.id)).estado,'pendiente');
 assert.equal(await permitirRutaClubEnPiloto(db,av),false);
 const llave='vinculos_convocatorias_privados/'+resultado.jugadorId;
 datos.set(llave,{...datos.get(llave),estado:'revocado'});
 assert.equal((await leerEstadoAlta(db,av,alta1.id)).estado,'pendiente');
});
