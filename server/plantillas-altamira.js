import { categoriaConvocatoria } from './convocatorias.js';
import { COLECCION_FOTOS,loteFotos,registrosFotosValenta } from './fotos-valenta.js';
import { normalizarDorsalActaFfcv,normalizarPosicionActaFfcv,funcionesJugadorActaFfcv } from '../src/actas-ffcv.js';
import { tokensIdentidad } from '../src/identidad-jugador.js';
import { posicionesCapturasFfcv,aliasConfirmadoPlantilla } from '../src/posiciones-plantilla.js';
import { createHash } from 'node:crypto';
import { fechaIsoValida } from '../src/fecha-altamira.js';

const CATS={'benjamin':'Benjamín ♂','alevin':'Alevín ♂','juvenil':'Juvenil ♂','valenta':'Promoción Valenta ♀'};
const catKey=c=>Object.keys(CATS).find(k=>categoriaConvocatoria(CATS[k])===categoriaConvocatoria(c));
const grupoActa=c=>categoriaConvocatoria(c)==='copa valenta|f'?'valenta':catKey(c);
const filas=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];
const nom=v=>tokensIdentidad(v).sort().join(' ');
const club=v=>/rafael\s+altamira/i.test(String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
const actual=p=>{
 const f=String(p.fechaISO||p.fechaPartido||p.fecha||'').trim();
 const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(f);
 const iso=m?m[3]+'-'+m[2]+'-'+m[1]:f.slice(0,10);
 return fechaIsoValida(iso,'2026-07-01','2027-06-30');
};
const dorsalCanonico=v=>{const d=normalizarDorsalActaFfcv(v);return d!==''?String(Number(d)):''};
const posicionCanonica=v=>{const p=normalizarPosicionActaFfcv(v),k=nom(p).replace(/ /g,'');return ({portero:'Portero/a',portera:'Portero/a',porteroa:'Portero/a',aportero:'Portero/a',guardameta:'Portero/a',ala:'Ala',cierre:'Cierre',pivot:'Pivot'})[k]||'';};
const esJugador=p=>Boolean(p&&typeof p==='object')&&!p.gestionProfileId&&!/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(p?.rol||''));

/** Proyección deportiva; no crea cuentas, no concede permisos ni modifica fichas. */
export function consolidarPlantillasAltamira({fichas=[],lotes={},partidos=[],categoria=null,incluirFichas=false}={}){
 const limite=categoria?catKey(categoria):null;
 if(categoria&&!limite)return incluirFichas?fichas:[];
 const porNombre=new Map(), existentes=fichas.filter(esJugador);
 const incluir=(grupo,nombre,dorsal,posicion,fuente,revision=false)=>{
  if(!CATS[grupo]||(limite&&grupo!==limite))return;
  nombre=String(nombre||'').trim().slice(0,150);
  const d=dorsalCanonico(dorsal),p=posicionCanonica(posicion);
  nombre=aliasConfirmadoPlantilla(grupo,d,nombre)||nombre;
  const n=nom(nombre);
  if(!n||!d)return;
  // No se equiparan nombres parciales a identidades completas ni dorsales a personas.
  const key=grupo+'|'+n;
  if(!porNombre.has(key))porNombre.set(key,{grupo,nombre,n,dorsales:new Set(),posiciones:new Set(),fuentes:new Set()});
  const r=porNombre.get(key);r.dorsales.add(d);if(p)r.posiciones.add(p);r.fuentes.add(fuente);if(revision)r.posicionEnRevision=true;
 };
 for(const [grupo,d,n,p] of posicionesCapturasFfcv)incluir(grupo,n,d,p,'captura-club');
 for(const [grupo,registros] of Object.entries(lotes))for(const r of filas(registros)){
  if(r.activa===true&&r.pendienteIdentidad!==true)incluir(grupo,r.nombre||r.nombreFederativo,r.dorsal,'','lote-club');
 }
 for(const p of partidos){
  if(!p||p.fuenteActa!=='Acta oficial FFCV'||!actual(p))continue;
  const grupo=grupoActa(p.categoria);
  const lado=club(p.local)&&!club(p.visitante)?'local':club(p.visitante)&&!club(p.local)?'visitante':'';
  if(!lado)continue;
  const acta=lado==='local'?p.actaLocal:p.actaVisitante;
  // Titularidad y posición son independientes. No se atribuye participación por
  // incluir una fila sin clasificar; solo se recupera información deportiva explícita.
  const incluirActa=(j,fuente)=>{
   const p=posicionCanonica(j.posicion),f=funcionesJugadorActaFfcv(j);
   const conflicto=j.posicionEnRevision===true||f.funcionesEnRevision?.includes('portero')||(f.portero===true&&p&&p!=='Portero/a');
   incluir(grupo,j.nombre,j.dorsal,conflicto?'':p||(f.portero===true?'Portero/a':''),fuente,Boolean(conflicto));
  };
  for(const j of filas(acta?.plantillaFederativa))incluirActa(j,'plantilla-acta');
  for(const j of [...filas(acta?.titulares),...filas(acta?.suplentes)])incluirActa(j,'convocatoria');
  for(const j of filas(acta?.sinClasificar))incluirActa(j,'acta-sin-clasificar');
 }
 // Los alias completos y federativos de los lotes autorizados identifican
 // a la misma persona solo cuando coinciden categoría y dorsal.
 for(const [grupo,registros] of Object.entries(lotes)){
  for(const r of filas(registros)){
   if(r.activa!==true||r.pendienteIdentidad===true||r.nombreParcial===true)continue;
   const d=dorsalCanonico(r.dorsal);
   const nombres=new Set([r.nombre,r.nombreFederativo,...(Array.isArray(r.alias)?r.alias:[])].map(v=>nom(aliasConfirmadoPlantilla(grupo,d,v)||v)).filter(n=>n&&n.split(' ').length>=2));
   if(!d||!nombres.size)continue;
   const candidatos=[...porNombre.values()].filter(o=>o.grupo===grupo&&o.dorsales.size===1&&o.dorsales.has(d)&&nombres.has(o.n));
   if(!candidatos.length)continue;
   const principal=candidatos.find(o=>o.n===nom(r.nombre))||candidatos[0];
   // El lote puede acreditar un alias de una única ficha del catálogo.
   principal.aliasConfirmados=new Set([...(principal.aliasConfirmados||[]),...nombres]);
   for(const otro of candidatos){
    if(otro===principal)continue;
    for(const p of otro.posiciones)principal.posiciones.add(p);
    if(otro.posicionEnRevision)principal.posicionEnRevision=true;
    for(const f of otro.fuentes)principal.fuentes.add(f);
    principal.aliasConfirmados=new Set([...(principal.aliasConfirmados||[]),otro.n,...(otro.aliasConfirmados||[])]);
    porNombre.delete(grupo+'|'+otro.n);
   }
  }
 }
 const lista=[...porNombre.values()];
 const coincide=(r,j)=>catKey(j.categoria)===r.grupo&&(nom(aliasConfirmadoPlantilla(r.grupo,j.dorsal,j.nombre)||j.nombre)===r.n||(r.dorsales.size===1&&r.dorsales.has(dorsalCanonico(j.dorsal))&&r.aliasConfirmados?.has(nom(j.nombre))));
 const conflictoDorsal=r=>r.dorsales.size!==1||lista.some(o=>o!==r&&o.grupo===r.grupo&&[...r.dorsales].some(d=>o.dorsales.has(d)))||existentes.some(j=>catKey(j.categoria)===r.grupo&&r.dorsales.has(dorsalCanonico(j.dorsal))&&!coincide(r,j));
 // Puede quedar una fila antigua sin dorsal junto a la ficha con posición.
 // Conservar los dos registros para gestión. Solo la lista deportiva y su
 // contador usan la referencia confirmada, sin copiar datos de otra cuenta.
 const presentacion=new Map();
 for(const r of lista){
  const [numero]=r.dorsales;
  const nombre=aliasConfirmadoPlantilla(r.grupo,numero,r.nombre);
  if(!nombre||conflictoDorsal(r)||r.posicionEnRevision||r.posiciones.size!==1)continue;
  const [posicion]=r.posiciones;
  const candidatas=existentes.filter(j=>coincide(r,j));
  if(candidatas.length<1||candidatas.length>2||candidatas.some(j=>
    j.identidadPendiente||j.posicionEnRevision||j.dorsal&&dorsalCanonico(j.dorsal)!==numero||
    posicionCanonica(j.posicion)&&posicionCanonica(j.posicion)!==posicion))continue;
  const conDatos=candidatas.filter(j=>j.dorsal||posicionCanonica(j.posicion)||j.authUid||j.correo||j.telefono||j.goles);
  if(candidatas.length===2&&conDatos.length!==1)continue;
  const principal=conDatos[0]||candidatas[0];
  if(!principal.dorsal)presentacion.set(principal,{datosListado:{nombre,dorsal:numero,posicion}});
  for(const j of candidatas)if(j!==principal)presentacion.set(j,{repetidaEnListado:true});
 }
 const registradas=incluirFichas?fichas.map(j=>{
  if(!esJugador(j))return j;
  if(presentacion.has(j))return {...j,...presentacion.get(j)};
  const grupo=catKey(j.categoria),d=dorsalCanonico(j.dorsal);
  if(!grupo||(limite&&grupo!==limite)||d==='')return j;
  const candidatos=lista.filter(r=>coincide(r,j));
  if(!candidatos.length)return j;
  const r=candidatos[0],actual=posicionCanonica(j.posicion),candidata=r.posiciones.size===1?[...r.posiciones][0]:'';
  const fichaUnica=existentes.filter(o=>catKey(o.categoria)===grupo&&(coincide(r,o)||dorsalCanonico(o.dorsal)===d)).length===1;
  const seguro=candidatos.length===1&&fichaUnica&&!conflictoDorsal(r)&&r.dorsales.has(d)&&tokensIdentidad(j.nombre).length>=2&&!tokensIdentidad(j.nombre).some(t=>t.length===1);
  if(!seguro||r.posicionEnRevision||r.posiciones.size>1||actual&&candidata&&actual!==candidata)return {...j,posicionEnRevision:true};
  if(actual||!candidata)return j;
  return {...j,posicion:candidata,posicionOrigen:'catalogo-altamira'};
 }):[];
 const extras=lista.filter(r=>{
  // Si el jugador ya figura, su ficha de cuenta tiene precedencia en la interfaz.
  return !existentes.some(j=>coincide(r,j));
 }).map(r=>{
  const dorsales=[...r.dorsales],posiciones=[...r.posiciones];
  const conflicto=conflictoDorsal(r);
  const parcial=tokensIdentidad(r.nombre).length<2||tokensIdentidad(r.nombre).some(t=>t.length===1);
  return {id:'catalogo_'+createHash('sha256').update(r.grupo+'|'+r.n).digest('hex').slice(0,24),nombre:r.nombre,categoria:CATS[r.grupo],dorsal:conflicto?'':dorsales[0],posicion:!r.posicionEnRevision&&posiciones.length===1?posiciones[0]:'',rol:'Jugador',soloCatalogo:true,identidadPendiente:parcial||conflicto||Boolean(r.posicionEnRevision)||posiciones.length>1,posicionEnRevision:Boolean(r.posicionEnRevision)||posiciones.length>1,fuentes:[...r.fuentes]};
 }).sort((a,b)=>a.categoria.localeCompare(b.categoria,'es')||Number(a.dorsal||999)-Number(b.dorsal||999)||a.nombre.localeCompare(b.nombre,'es'));
 return [...registradas,...extras];
}

// Las actas ya archivadas en Altamira y los lotes del club son las únicas fuentes.
// Caché en memoria acotada para evitar volver a leer todas las actas por cada sesión.
const cache=new WeakMap();
const TTL=5*60*1000;
async function leerActas(db){
 const previo=cache.get(db);
 if(previo&&Date.now()-previo.at<TTL)return previo.promise;
 const promise=(async()=>{
  const col=db.collection('partidos');
  if(typeof col.where!=='function')throw Error('Archivo de actas no disponible');
  const s=await col.where('estado','in',['jugado','jugados']).limit(201).get();
  return {partidos:s.docs.slice(0,200).map(d=>d.data()),estado:s.size>200?'parcial':'consultado',consultadoEn:new Date().toISOString()};
 })();
 cache.set(db,{at:Date.now(),promise});
 try{return await promise}catch(e){cache.delete(db);throw e}
}
export async function leerCatalogoPlantillas(db,fichas,categoria=null,env=process.env,{incluirFichas=false,conCobertura=false}={}){
 const grupos=Object.keys(CATS).filter(k=>!categoria||catKey(categoria)===k);
 const lotes={},estadoLotes={};
 await Promise.all(grupos.map(async g=>{
  try{const d=await db.collection(COLECCION_FOTOS).doc(loteFotos(g)).get();lotes[g]=registrosFotosValenta(d.data()?.registros,env,g);estadoLotes[g]=d.exists===false?'sin-lote':'consultado'}catch{estadoLotes[g]='no-disponible'}
 }));
 let archivo={partidos:[],estado:'no-disponible'};try{if(grupos.length)archivo=await leerActas(db)}catch{}
 const plantilla=consolidarPlantillasAltamira({fichas,lotes,partidos:archivo.partidos,categoria,incluirFichas});
 if(!conCobertura)return plantilla;
 const categorias=grupos.map(g=>{
  const filas=plantilla.filter(j=>esJugador(j)&&catKey(j.categoria)===g&&!j.repetidaEnListado).map(j=>j.datosListado||j);
  const completas=filas.filter(j=>dorsalCanonico(j.dorsal)!==''&&posicionCanonica(j.posicion)&&!j.identidadPendiente&&!j.posicionEnRevision&&tokensIdentidad(j.nombre).length>=2&&!tokensIdentidad(j.nombre).some(t=>t.length===1));
  return {categoria:CATS[g],fichas:filas.length,catalogo:filas.filter(j=>j.soloCatalogo).length,datosCompletos:completas.length,pendientes:filas.length-completas.length,lote:estadoLotes[g],actas:archivo.estado};
 });
 return {plantilla,cobertura:{categorias,actas:archivo.estado,consultadoEn:archivo.consultadoEn||null}};

}


