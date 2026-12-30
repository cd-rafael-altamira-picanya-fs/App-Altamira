import { categoriaConvocatoria } from './convocatorias.js';
import { COLECCION_FOTOS,loteFotos,registrosFotosValenta } from './fotos-valenta.js';
import { normalizarDorsalActaFfcv,normalizarPosicionActaFfcv } from '../src/actas-ffcv.js';
import { tokensIdentidad } from '../src/identidad-jugador.js';
import { posicionesCapturasFfcv } from '../src/posiciones-plantilla.js';
import { createHash } from 'node:crypto';

const CATS={'benjamin':'Benjamín ♂','alevin':'Alevín ♂','juvenil':'Juvenil ♂','valenta':'Promoción Valenta ♀'};
const catKey=c=>Object.keys(CATS).find(k=>categoriaConvocatoria(CATS[k])===(String(c||'').includes('|')?c:categoriaConvocatoria(c)));
const nom=v=>tokensIdentidad(v).sort().join(' ');
const club=v=>/rafael\s+altamira/i.test(String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
const actual=p=>{
 const f=String(p.fechaISO||p.fechaPartido||p.fecha||'').trim();
 const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f);
 const iso=m?m[3]+'-'+m[2]+'-'+m[1]:f.slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(iso)&&iso>='2026-07-01'&&iso<='2027-06-30';
};
const esJugador=p=>!p?.gestionProfileId&&!/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(p?.rol||''));

/** Proyección deportiva; no crea cuentas, no concede permisos ni modifica fichas. */
export function consolidarPlantillasAltamira({fichas=[],lotes={},partidos=[],categoria=null}={}){
 const limite=categoria?catKey(categoria):null;
 if(categoria&&!limite)return [];
 const porNombre=new Map(), existentes=fichas.filter(esJugador);
 const incluir=(grupo,nombre,dorsal,posicion,fuente)=>{
  if(!CATS[grupo]||(limite&&grupo!==limite))return;
  nombre=String(nombre||'').trim().slice(0,150);
  const n=nom(nombre),d=normalizarDorsalActaFfcv(dorsal),p=normalizarPosicionActaFfcv(posicion);
  if(!n||!d)return;
  // No se equiparan nombres parciales a identidades completas ni dorsales a personas.
  const key=grupo+'|'+n;
  if(!porNombre.has(key))porNombre.set(key,{grupo,nombre,n,dorsales:new Set(),posiciones:new Set(),fuentes:new Set()});
  const r=porNombre.get(key);r.dorsales.add(d);if(p)r.posiciones.add(p);r.fuentes.add(fuente);
 };
 for(const [grupo,d,n,p] of posicionesCapturasFfcv)incluir(grupo,n,d,p,'captura-club');
 for(const [grupo,registros] of Object.entries(lotes))for(const r of registros||[]){
  if(r.activa===true&&r.pendienteIdentidad!==true)incluir(grupo,r.nombre||r.nombreFederativo,r.dorsal,'','lote-club');
 }
 for(const p of partidos){
  if(p.fuenteActa!=='Acta oficial FFCV'||!actual(p))continue;
  const grupo=catKey(p.categoria);
  const lado=club(p.local)&&!club(p.visitante)?'local':club(p.visitante)&&!club(p.local)?'visitante':'';
  if(!lado)continue;
  const acta=lado==='local'?p.actaLocal:p.actaVisitante;
  for(const j of acta?.plantillaFederativa||[])incluir(grupo,j.nombre,j.dorsal,j.posicion,'plantilla-acta');
  for(const j of [...(acta?.titulares||[]),...(acta?.suplentes||[])])incluir(grupo,j.nombre,j.dorsal,j.posicion,'convocatoria');
 }
 // Los alias completos y federativos de los lotes autorizados identifican
 // a la misma persona solo cuando coinciden categoría y dorsal.
 for(const [grupo,registros] of Object.entries(lotes)){
  for(const r of registros||[]){
   if(r.activa!==true||r.pendienteIdentidad===true||r.nombreParcial===true)continue;
   const d=normalizarDorsalActaFfcv(r.dorsal);
   const nombres=new Set([r.nombre,r.nombreFederativo,...(r.alias||[])].map(nom).filter(n=>n&&n.split(' ').length>=2));
   if(!d||!nombres.size)continue;
   const candidatos=[...porNombre.values()].filter(o=>o.grupo===grupo&&o.dorsales.size===1&&o.dorsales.has(d)&&nombres.has(o.n));
   if(candidatos.length<2)continue;
   const principal=candidatos.find(o=>o.n===nom(r.nombre))||candidatos[0];
   for(const otro of candidatos){
    if(otro===principal)continue;
    for(const p of otro.posiciones)principal.posiciones.add(p);
    for(const f of otro.fuentes)principal.fuentes.add(f);
    porNombre.delete(grupo+'|'+otro.n);
   }
  }
 }
 // Alias confirmado por el club para la temporada 2026/27.
 // El Rubén del dorsal 7 es otra persona y no participa en esta unión.
 const ruben=nom('Rubén Layunta Ortega');
 const fichaRuben=porNombre.get('alevin|'+ruben);
 if(fichaRuben&&fichaRuben.dorsales.size===1&&fichaRuben.dorsales.has('4')){
  fichaRuben.nombre='Rubén Layunta Ortega';
 }
 const lista=[...porNombre.values()];
 return lista.filter(r=>{
  // Si el jugador ya figura, su ficha de cuenta tiene precedencia en la interfaz.
  return !existentes.some(j=>catKey(j.categoria)===r.grupo&&nom(j.nombre)===r.n);
 }).map(r=>{
  const dorsales=[...r.dorsales],posiciones=[...r.posiciones];
  const conflictoDorsal=dorsales.length!==1||lista.some(o=>o!==r&&o.grupo===r.grupo&&dorsales.some(d=>o.dorsales.has(d)))||existentes.some(j=>catKey(j.categoria)===r.grupo&&dorsales.includes(normalizarDorsalActaFfcv(j.dorsal))&&nom(j.nombre)!==r.n);
  const parcial=tokensIdentidad(r.nombre).length<2||tokensIdentidad(r.nombre).some(t=>t.length===1);
  return {id:'catalogo_'+createHash('sha256').update(r.grupo+'|'+r.n).digest('hex').slice(0,24),nombre:r.nombre,categoria:CATS[r.grupo],dorsal:conflictoDorsal?'':dorsales[0],posicion:posiciones.length===1?posiciones[0]:'',rol:'Jugador',soloCatalogo:true,identidadPendiente:parcial||conflictoDorsal||posiciones.length>1,fuentes:[...r.fuentes]};
 }).sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||Number(a.dorsal||999)-Number(b.dorsal||999)||a.nombre.localeCompare(b.nombre,'es'));
}

// Las actas ya archivadas en Altamira y los lotes del club son las únicas fuentes.
// Caché en memoria acotada para evitar volver a leer todas las actas por cada sesión.
const cache=new WeakMap();
const TTL=60*60*1000;
async function leerActas(db){
 const previo=cache.get(db);
 if(previo&&Date.now()-previo.at<TTL)return previo.promise;
 const promise=(async()=>{
  const col=db.collection('partidos');
  if(typeof col.where!=='function')return [];
  const s=await col.where('estado','in',['jugado','jugados']).limit(201).get();
  if(s.size>200)throw Error('Archivo de actas requiere paginación');
  return s.docs.map(d=>d.data());
 })();
 cache.set(db,{at:Date.now(),promise});
 try{return await promise}catch(e){cache.delete(db);throw e}
}
export async function leerCatalogoPlantillas(db,fichas,categoria=null,env=process.env){
 const grupos=Object.keys(CATS).filter(k=>!categoria||catKey(categoria)===k);
 const lotes={};
 await Promise.all(grupos.map(async g=>{
  try{const d=await db.collection(COLECCION_FOTOS).doc(loteFotos(g)).get();lotes[g]=registrosFotosValenta(d.data()?.registros,env,g)}catch{}
 }));
 let partidos=[];try{partidos=await leerActas(db)}catch{}
 return consolidarPlantillasAltamira({fichas,lotes,partidos,categoria});
}
