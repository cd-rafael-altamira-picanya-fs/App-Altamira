import {createHmac,timingSafeEqual} from 'node:crypto';
import {partidoDesdeActaFirmada} from './actas-premios-ffcv.js';

const coleccion='actas_ffcv_archivo_pruebas';
const codigoValido=id=>typeof id==='string' && /^[1-9]\d{0,19}$/.test(id);

export function claveArchivoPruebas(env){
  return env.VERCEL_ENV==='preview' && env.VERCEL_GIT_COMMIT_REF==='pruebas' &&
    env.FFCV_EVIDENCIA_SECRET?.length>=32 ? env.FFCV_EVIDENCIA_SECRET : null;
}

// También se verifican los documentos antiguos antes de devolverlos a Liga o Premios.
function verificarDocumento(doc,clave){
  try{
    const {datos,firma,codigoActa}=doc.data();
    if(!codigoValido(doc.id)||doc.id!==codigoActa||typeof datos!=='string'||Buffer.byteLength(datos)>250000||
      typeof firma!=='string'||!/^[a-f0-9]{64}$/.test(firma)||
      !timingSafeEqual(createHmac('sha256',clave).update(datos).digest(),Buffer.from(firma,'hex')))return null;
    const d=JSON.parse(datos);
    if(d?.version!==1||String(d.codigoActa)!==doc.id||(!d.soloParticipacionEscolar&&(!d.actaLocal||!d.actaVisitante)))return null;
    const partido=partidoDesdeActaFirmada(d);
    return partido?{datos,firma,categoria:partido.categoria}:null;
  }catch{return null;}
}

export async function leerPaginaArchivo(db,clave,cursor=null){
  if(!clave||cursor!==null&&!codigoValido(cursor))throw Error('Archivo o cursor no válido.');
  let consulta=db.collection(coleccion).orderBy('codigoActa').limit(20);
  if(cursor)consulta=consulta.startAfter(cursor);
  const snap=await consulta.get();
  const evidencias=[];
  let bytes=0,omitidas=0,ultimo=cursor;
  for(const doc of snap.docs){
    const codigo=doc.data().codigoActa;
    if(!codigoValido(codigo)||ultimo!==null&&codigo<=ultimo)throw Error('Secuencia de archivo no válida.');
    const e=verificarDocumento(doc,clave);
    if(e){
      const size=Buffer.byteLength(JSON.stringify(e));
      if(bytes+size>2900000)return {evidencias,omitidas,cursor:ultimo};
      bytes+=size;
      evidencias.push(e);
    }else omitidas++;
    ultimo=codigo;
  }
  return {evidencias,omitidas,cursor:snap.size===20?ultimo:null};
}

// Un único lote atómico de actas ya verificadas. No modificar una versión previa.
export async function guardarActasVerificadas(db,clave,actas){
  const estados={archivadas:[],reutilizadas:[],conflictos:[]};
  if(!actas.length)return estados;
  if(!clave||actas.some(([id])=>!codigoValido(id)))throw Error('Archivo no válido.');
  const refs=actas.map(([id])=>db.collection(coleccion).doc(id));
  return db.runTransaction(async tx=>{
    const respuesta={archivadas:[],reutilizadas:[],conflictos:[]};
    const previos=await tx.getAll(...refs);
    for(const [i,[id,datos]] of actas.entries()){
      const previo=previos[i];
      if(previo.id!==id)throw Error('Documento inesperado.');
      if(previo.exists){
        const coincide=verificarDocumento(previo,clave)?.datos===datos;
        respuesta[coincide?'reutilizadas':'conflictos'].push(id);
      }else{
        tx.create(refs[i],{codigoActa:id,datos,firma:createHmac('sha256',clave).update(datos).digest('hex'),guardadoEn:new Date().toISOString()});
        respuesta.archivadas.push(id);
      }
    }
    return respuesta;
  });
}

// El archivo y el dispositivo pueden aportar la misma acta. La identidad se
// comprueba por contenido firmado. Dos versiones válidas distintas quedan en
// manos de partidosParaPremios, que excluye las actas contradictorias.
export async function combinarArchivoPremios(db,clave,entradas,admitir){
  const unicas=new Map();
  let bytes=0,cursor=null;
  function agregar(e){
    if(typeof e?.datos!=='string'||typeof e.firma!=='string'||!admitir(e))return;
    if(unicas.get(e.firma)?.datos===e.datos)return;
    if(unicas.has(e.firma)||unicas.size>=100||(bytes+=Buffer.byteLength(e.datos))>3000000)
      throw Error('Evidencias incompatibles o demasiado amplias.');
    unicas.set(e.firma,{datos:e.datos,firma:e.firma});
  }
  if(clave){
    for(let n=0;n<50;n++){
      const pagina=await leerPaginaArchivo(db,clave,cursor);
      if(pagina.omitidas)throw Error('Archivo incompleto.');
      pagina.evidencias.forEach(agregar);
      cursor=pagina.cursor;
      if(!cursor)break;
    }
    if(cursor)throw Error('Archivo demasiado amplio.');
  }
  if(Array.isArray(entradas))entradas.forEach(agregar);
  return [...unicas.values()];
}
