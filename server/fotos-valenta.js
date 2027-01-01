import { categoriaConvocatoria } from './convocatorias.js';
import { posicionesCapturasFfcv, aliasConfirmadoPlantilla } from '../src/posiciones-plantilla.js';
import { createHash } from 'node:crypto';
export const COLECCION_FOTOS='fotos_perfiles_privadas';
export const LOTE_VALENTA='valenta-2026-27';
export const LOTE_JUVENIL='juvenil-2026-27';
export const LOTE_ALEVIN='alevin-2026-27';
export const LOTE_BENJAMIN='benjamin-2026-27';
export function esBenjamin(c){return categoriaConvocatoria(c)==='benjamin|m';}
export function esAlevin(c){return categoriaConvocatoria(c)==='alevin|m';}
export function esJuvenil(c){return categoriaConvocatoria(c)==='juvenil|m';}
export function grupoFotos(c){return esValenta(c)?'valenta':esJuvenil(c)?'juvenil':esAlevin(c)?'alevin':esBenjamin(c)?'benjamin':null;}
export function loteFotos(g){return g==='valenta'?LOTE_VALENTA:g==='juvenil'?LOTE_JUVENIL:g==='alevin'?LOTE_ALEVIN:g==='benjamin'?LOTE_BENJAMIN:null;}
export function nombreFoto(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
export function dorsalFoto(d){const s=String(d??'').trim();return !s||s==='0'?'':/^\d{1,3}$/.test(s)?String(Number(s)):null;}
export function esValenta(c){return categoriaConvocatoria(c)==='promocion valenta|f';}
export function fotoValentaValida(f){
 if(typeof f!=='string'||f.length>21000||!/^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(f))return false;
 const b=Buffer.from(f.slice(23),'base64');
 return b.length>=30&&b.length<=15000&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'&&b.readUInt32LE(4)===b.length-8;
}
export function prepararLoteValenta(datos,grupo='valenta'){
 if(!Array.isArray(datos)||!datos.length||datos.length>60)throw Error('Lote de fotos no válido.');
 const ids=new Set(),dorsales=new Set(),nombres=new Set();
 return datos.map(r=>{
  const nombre=String(r?.nombre||'').trim(),alternativo=String(r?.nombreFederativo||'').trim(),dorsal=dorsalFoto(r?.dorsal);
  const alias=[...new Set([nombreFoto(nombre),nombreFoto(alternativo)])].filter(Boolean).sort();
  const pendiente=grupo==='alevin'&&r?.pendienteIdentidad===true&&Boolean(dorsal)&&alias.length===1&&alias[0].split(' ').length===1;
  if(nombre.length>140||alternativo.length>140||!alias.length||(!pendiente&&alias.some(a=>a.split(' ').length<2))||dorsal===null||!fotoValentaValida(r?.foto))throw Error('Registro de foto no válido.');
  if(alias.some(a=>nombres.has(a))||dorsal&&dorsales.has(dorsal))throw Error('Datos duplicados en el lote.');
  alias.forEach(a=>nombres.add(a));if(dorsal)dorsales.add(dorsal);
  const id=createHash('sha256').update(alias.join('|')+'|'+dorsal).digest('hex').slice(0,32);
  if(ids.has(id))throw Error('Identidad repetida.');
  ids.add(id);return {id,nombre,nombreFederativo:alternativo,alias,dorsal,foto:r.foto,activa:true,...(pendiente?{nombreParcial:true}:{})};
 });
}
function jugadorValenta(j,grupo='valenta'){
 return Boolean(grupo&&grupoFotos(j?.categoria)===grupo)&&!(/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(j?.rol||'')));
}
function nombreAbreviadoValenta(r){
 const partes=String(r?.nombreFederativo||'').split(',');
 if(!r?.dorsal||partes.length!==2)return '';
 const apellidos=nombreFoto(partes[0]),nombres=nombreFoto(partes[1]);
 if(!apellidos||!nombres||nombreFoto(r.nombre)!==nombres+' '+apellidos)return '';
 return nombres.split(' ')[0]+' '+apellidos.split(' ')[0];
}
function primerNombreFoto(nombre){const partes=String(nombre||'').split(',');return nombreFoto(partes.length===2?partes[1]:nombre).split(' ')[0];}
export function coincideFotoValenta(registro,jugador,grupo='valenta'){
 const nombre=nombreFoto(jugador?.nombre);
 return Boolean(nombre&&registro?.activa===true&&registro?.pendienteIdentidad!==true&&jugadorValenta(jugador,grupo)&&registro.dorsal===dorsalFoto(jugador?.dorsal)&&(registro.nombreParcial===true?(grupo==='alevin'&&Boolean(registro.dorsal)&&registro.alias?.length===1&&registro.alias[0]===primerNombreFoto(jugador.nombre)):(registro.alias?.includes(nombre)||nombreAbreviadoValenta(registro)===nombre)));
}
export function fotoUnicaValenta(registros,jugador,plantilla,grupo='valenta'){
 const candidatos=(registros||[]).filter(r=>coincideFotoValenta(r,jugador,grupo));
 if(candidatos.length!==1)return null;
 const r=candidatos[0], roster=plantilla||[];
 if(r.dorsal&&roster.filter(j=>jugadorValenta(j,grupo)&&dorsalFoto(j.dorsal)===r.dorsal).length!==1)return null;
 return roster.filter(j=>coincideFotoValenta(r,j,grupo)).length===1?r.foto:null;
}

/** Paquete privado de la vista previa; no se incluye en el cliente ni se escribe en Firebase. */
export function registrosFotosValenta(almacenados,env=process.env,grupo='valenta'){
 const existentes=Array.isArray(almacenados)?almacenados:[];
 const raw=grupo==='valenta'?env.ALTAMIRA_VALENTA_FOTOS_PRIVADAS:grupo==='juvenil'?env.ALTAMIRA_JUVENIL_FOTOS_PRIVADAS:grupo==='alevin'?env.ALTAMIRA_ALEVIN_FOTOS_PRIVADAS:grupo==='benjamin'?env.ALTAMIRA_BENJAMIN_FOTOS_PRIVADAS:null;
 if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||!raw)return existentes;
 let nuevas;
 try{
  const p=JSON.parse(raw);
  if(p.formato!==('altamira-fotos-'+grupo+'-v1'))return existentes;
  nuevas=prepararLoteValenta(p.registros,grupo);
 }catch{return existentes;}
 const conflictos=(a,r)=>a.id===r.id||Boolean(r.dorsal&&r.dorsal===a.dorsal)||r.alias.some(n=>a.alias?.includes(n));
 return [...existentes,...nuevas.filter(r=>!existentes.some(a=>conflictos(a,r)))].slice(0,Math.max(60,existentes.length));
}

/** Fotografías para estadísticas de Directiva; no vincula cuentas ni modifica fichas. */
export function fotosGoleadoresPrivadas(registros,plantilla,grupo){
 const activos=(registros||[]).filter(r=>r?.activa===true&&r?.pendienteIdentidad!==true&&fotoValentaValida(r.foto));
 const candidatos=new Map();
 function agregar(clave,r){
  if(!candidatos.has(clave))candidatos.set(clave,new Map());
  candidatos.get(clave).set(r.id,r.foto);
 }
 for(const r of activos){
  if(r.dorsal&&activos.filter(x=>x.dorsal===r.dorsal).length!==1)continue;
  if(r.nombreParcial!==true){
   for(const alias of r.alias||[]){
    if(alias.split(' ').length<2)continue;
    agregar(alias+'|'+r.dorsal,r);agregar(alias+'|',r);
   }
  }
  for(const j of plantilla||[]){
   if(!coincideFotoValenta(r,j,grupo)||!fotoUnicaValenta(activos,j,plantilla,grupo))continue;
   agregar(nombreFoto(j.nombre)+'|'+r.dorsal,r);
  }
 }
 return [...candidatos].filter(([,v])=>v.size===1).map(([id,v])=>({id,foto:[...v.values()][0]}));
}

// Solo para la plantilla privada. Una ficha del club puede tener dorsal y
// nombre de pila antes del alta. No se crean alias sin dorsal ni se vinculan cuentas.
export function fotosCatalogoPlantilla(registros,plantilla,grupo){
 const fotos=fotosGoleadoresPrivadas(registros,plantilla,grupo);
 const oficiales=posicionesCapturasFfcv.filter(([categoria])=>categoria===grupo);
 const inscritos=plantilla.filter(j=>jugadorValenta(j,grupo));
 for(const [,numero,nombre] of oficiales){
  const clave=nombreFoto(nombre), dorsal=dorsalFoto(numero);
  const confirmado=aliasConfirmadoPlantilla(grupo,dorsal,nombre);
  if((!confirmado&&!/^[a-z]{2,}$/.test(clave))||!(Number(dorsal)>0))continue;
  if(oficiales.filter(([,d])=>dorsalFoto(d)===dorsal).length!==1)continue;
  const titulares=inscritos.filter(j=>dorsalFoto(j.dorsal)===dorsal);
  const coincide=n=>confirmado?aliasConfirmadoPlantilla(grupo,dorsal,n)===confirmado:primerNombreFoto(n)===clave;
  if(titulares.length>1||titulares.some(j=>!coincide(j.nombre)))continue;
  const candidatas=registros.filter(r=>r?.activa===true&&dorsalFoto(r.dorsal)===dorsal);
  if(candidatas.length!==1)continue;
  const r=candidatas[0];
  if(r.pendienteIdentidad===true||!fotoValentaValida(r.foto))continue;
  const nombreClub=String(r.nombreFederativo||'').includes(',')?r.nombreFederativo:r.nombre;
  if(!coincide(nombreClub)||confirmado&&r.nombreParcial)continue;
  const id=(confirmado?nombreFoto(confirmado):clave)+'|'+dorsal;
  if(!fotos.some(f=>f.id===id))fotos.push({id,foto:r.foto});
 }
 return fotos;
}
