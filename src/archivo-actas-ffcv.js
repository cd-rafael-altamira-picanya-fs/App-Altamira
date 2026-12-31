import {fechaPremiosISO, EQUIPOS_PREMIOS_2026} from './premios-colectivos.js';
import {evidenciaReutilizable} from './premios-federativos.js';
import {ladoClubPichichi} from './pichichi-actas.js';
import {categoriaFederativaFfcv,identidadCompatibleEncuentroFfcv} from './identidad-ffcv.js';
import {estadoEspecialEncuentroFfcv,conservarMetadatosActaFfcv} from './metadatos-ffcv.js';
import {golesCoincidenMarcadorFfcv,reconciliarGolesActaFfcv} from './actas-ffcv.js';

const competiciones={...EQUIPOS_PREMIOS_2026,copa:{nombre:'Copa Valenta ♀',equipo:'26848',jornadas:5}};
const nombre=cat=>cat==='valenta'?'Promoción Valenta':competiciones[cat]?.nombre.replace(/[♂♀]/g,'').trim();
const codigoValido=v=>typeof v==='string'&&/^[1-9]\d{0,19}$/.test(v);
export const marcadorArchivo=v=>String(v||'').replace(/\s/g,'').replace(/[:–—]/g,'-');
export function partidoDelClub(p,cat){
  return Boolean(ladoClubPichichi(p,competiciones[cat]?.equipo))&&!estadoEspecialEncuentroFfcv(p)
    &&['jugado','jugados','finalizado','disputado'].includes(String(p.estado||'').toLowerCase());
}

export function evidenciaArchivo(p,cat,jornada){
  const codigo=String(p?.codActa||'');
  const fecha=fechaPremiosISO(p?.fecha);
  const e=p?.evidenciaFirmada;
  if(!codigoValido(codigo)||!competiciones[cat]||jornada<1||jornada>competiciones[cat].jornadas||
     (p.jornada&&Number(p.jornada)!==jornada)||!partidoDelClub(p,cat)||
     (p.categoria&&categoriaFederativaFfcv(p.categoria)!==categoriaFederativaFfcv(nombre(cat)))||
     !fecha||fecha<'2026-07-01'||fecha>'2027-06-30'||
     !evidenciaReutilizable(e,{...p,fecha,codigo,jornada,categoria:nombre(cat)}))return null;
  const d=JSON.parse(e.datos);
  if(d.soloParticipacionEscolar===true){
    if(!competiciones[cat].escolar||marcadorArchivo(d.metadatos.resultadoCalendario)!=='0-0'||d.goleadores!==null)return null;
  }else if(!golesCoincidenMarcadorFfcv(d.goleadores,d.resultado))return null;
  return {datos:e.datos,firma:e.firma};
}

// Las páginas se aplican juntas. Si una falla no se reemplaza una parte de la copia local.
export async function leerArchivoLiga(pedir){
  const porCodigo=new Map();
  let cursor=null,omitidas=0;
  for(let n=0;n<50;n++){
    const pagina=await pedir({action:'leer-archivo-actas-ffcv',cursor});
    if(pagina?.ok!==true||!Array.isArray(pagina.evidencias)||pagina.evidencias.length>20||
        !Number.isInteger(pagina.omitidas)||pagina.omitidas<0||pagina.omitidas+pagina.evidencias.length>20)
      throw Error('Página de archivo incompleta.');
    omitidas+=pagina.omitidas;
    for(const e of pagina.evidencias){
      let d;
      try{d=JSON.parse(e.datos);}catch{omitidas++;continue;}
      const cat=Object.keys(competiciones).find(k=>categoriaFederativaFfcv(nombre(k))===categoriaFederativaFfcv(e.categoria));
      const m=d?.metadatos||{},jornada=Number(m.jornada),codigo=String(d?.codigoActa||'');
      const p={codActa:codigo,categoria:e.categoria,estado:'jugados',jornada,fecha:fechaPremiosISO(m.fecha),
        local:d?.equiposOficiales?.local,visitante:d?.equiposOficiales?.visitante,resultado:d?.resultado,
        evidenciaFirmada:{datos:e.datos,firma:e.firma}};
      if(!Number.isInteger(jornada)||!evidenciaArchivo(p,cat,jornada)){omitidas++;continue;}
      if(porCodigo.has(codigo))throw Error('Acta repetida en el archivo.');
      porCodigo.set(codigo,{cat,clave:cat+'-'+jornada,p,d});
    }
    if(pagina.cursor===null)return {porCodigo,omitidas};
    if(!codigoValido(pagina.cursor)||(cursor!==null&&pagina.cursor<=cursor))throw Error('Cursor de archivo inválido.');
    cursor=pagina.cursor;
  }
  throw Error('Archivo incompleto.');
}

export function restaurarArchivoLiga(resultados,archivo,cat,fusionarEquipo){
  const nuevos={...resultados},conflictos=new Set();
  const ubicaciones=new Map();
  for(const [k,item] of Object.entries(resultados)){
    for(const partido of Array.isArray(item?.partidos)?item.partidos:[]){
      const id=String(partido?.codActa||'');
      if(id)ubicaciones.set(id,ubicaciones.has(id)?null:k);
    }
  }
  for(const [id,entrada] of archivo.porCodigo){
    if(entrada.cat!==cat)continue;
    const {clave,p,d}=entrada;
    const item=nuevos[clave]||{};
    const lista=Array.isArray(item.partidos)?[...item.partidos]:[];
    const indice=lista.findIndex(x=>String(x?.codActa)===id);
    const previo=lista[indice];
    if((ubicaciones.has(id)&&ubicaciones.get(id)!==clave)||(previo&&(
       !partidoDelClub(previo,cat)||!identidadCompatibleEncuentroFfcv(previo,p)||
       marcadorArchivo(previo.resultado)!==marcadorArchivo(p.resultado)||
       (previo.fecha&&fechaPremiosISO(previo.fecha)!==p.fecha)))){
      conflictos.add(id);
      continue;
    }
    if(previo&&evidenciaArchivo(previo,cat,p.jornada)&&previo.evidenciaFirmada.datos!==p.evidenciaFirmada.datos){
      conflictos.add(id);
      continue;
    }
    const goles=d.soloParticipacionEscolar
      ? {goleadoresContrastadosFfcv:false,criterioClubEscolar:true}
      : reconciliarGolesActaFfcv(d,previo,p.resultado,true);
    const restaurado={...p,...previo,fecha:previo?.fecha||p.fecha,evidenciaFirmada:p.evidenciaFirmada,
      fuenteActa:'Acta oficial FFCV',actaMarcadorConsultado:p.resultado,...goles,
      metadatosActa:conservarMetadatosActaFfcv(d.metadatos,previo?.metadatosActa),
      actaLocal:fusionarEquipo(d.actaLocal,previo?.actaLocal),
      actaVisitante:fusionarEquipo(d.actaVisitante,previo?.actaVisitante)};
    if(indice<0)lista.push(restaurado);else lista[indice]=restaurado;
    nuevos[clave]={...item,partidos:lista};
  }
  return {nuevos,conflictos};
}

function validarConfirmaciones(respuesta,lote){
  const estados=respuesta?.confirmaciones;
  if(respuesta?.ok!==true||respuesta.soloConsulta!==false||!estados)throw Error('Sin confirmación de escritura.');
  const esperados=new Set(lote.map(x=>x.id));
  const contadores={archivadas:'archivadas',reutilizadas:'reutilizadasArchivo',conflictos:'conflictosArchivo'};
  for(const [k,campo] of Object.entries(contadores)){
    if(!Array.isArray(estados[k])||estados[k].length!==respuesta[campo]||estados[k].some(id=>!esperados.delete(id)))
      throw Error('Confirmación de archivo incoherente.');
  }
  return estados;
}

// Se contabiliza cada código del club una vez. Los partidos entre terceros
// permanecen en el Top 5, sin ocupar el lote privado de Altamira.
export async function confirmarArchivoLiga(resultados,cat,archivo,pedir,conflictosPrevios=[]){
  const candidatas=new Map(),conflictos=new Set(conflictosPrevios),pendientes=new Set();
  const informe={archivadas:0,reutilizadas:0,conflictos:0,pendientes:0,
    lecturaFallida:Boolean(archivo.lecturaFallida),omitidas:archivo.omitidas||0};
  let sinCodigo=0;
  for(const [clave,grupo] of Object.entries(resultados)){
    if(!clave.startsWith(cat+'-'))continue;
    const jornada=Number(clave.split('-')[1]);
    for(const p of Array.isArray(grupo?.partidos)?grupo.partidos:[]){
      if(!p||!partidoDelClub(p,cat))continue;
      const id=String(p.codActa||'');
      if(!codigoValido(id)){sinCodigo++;continue;}
      const e=evidenciaArchivo(p,cat,jornada);
      if(!e){
        if(archivo.porCodigo.has(id))conflictos.add(id);
        else pendientes.add(id);
        continue;
      }
      if(candidatas.has(id)&&candidatas.get(id).datos!==e.datos)conflictos.add(id);
      candidatas.set(id,e);
    }
  }
  let lote=[],bytes=0;
  async function enviar(){
    if(!lote.length)return;
    try{
      const r=await pedir({action:'verificar-evidencias-ffcv',archivar:true,evidencias:lote.map(x=>x.e)});
      const estados=validarConfirmaciones(r,lote);
      informe.archivadas+=estados.archivadas.length;
      informe.reutilizadas+=estados.reutilizadas.length;
      for(const id of [...estados.archivadas,...estados.reutilizadas])pendientes.delete(id);
      for(const id of estados.conflictos)conflictos.add(id);
    }catch{informe.escrituraFallida=true;}
    lote=[];bytes=0;
  }
  const encoder=new TextEncoder();
  for(const [id,e] of candidatas){
    if(pendientes.has(id)){conflictos.add(id);continue;}
    const remoto=archivo.porCodigo.get(id);
    if(remoto){
      if(!conflictos.has(id)&&remoto.cat===cat&&remoto.p.evidenciaFirmada.datos===e.datos&&remoto.p.evidenciaFirmada.firma===e.firma)informe.reutilizadas++;
      else conflictos.add(id);
      continue;
    }
    if(conflictos.has(id))continue;
    pendientes.add(id);
    if(encoder.encode(e.datos).length>250000)continue;
    const n=encoder.encode(JSON.stringify(e)).length;
    if(lote.length>=10||bytes+n>2900000)await enviar();
    lote.push({id,e});bytes+=n;
  }
  await enviar();
  for(const id of conflictos)pendientes.delete(id);
  informe.conflictos=conflictos.size;
  informe.codigosConflicto=[...conflictos];
  informe.pendientes=pendientes.size+sinCodigo;
  return informe;
}

export function textoArchivoLiga(r){
  if(!r)return '';
  return 'Firebase · Nuevas '+r.archivadas+' · Ya guardadas '+r.reutilizadas+' · En conflicto '+r.conflictos+' · Pendientes '+r.pendientes+
    (r.lecturaFallida?' · Lectura incompleta':'')+(r.omitidas?' · '+r.omitidas+' rechazadas al leer':'')+
    (r.escrituraFallida?' · Guardado sin confirmar':'');
}

export function peticionArchivoLiga(usuario,vigente,consultar=fetch){
  return async body=>{
    if(!vigente())throw Error('Sesión cambiada.');
    const token=await usuario.getIdToken();
    if(!vigente())throw Error('Sesión cambiada.');
    const resp=await consultar('/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body),signal:AbortSignal.timeout(25000)});
    if(!resp.ok)throw Error('Archivo remoto no disponible.');
    const data=await resp.json();
    if(!vigente())throw Error('Sesión cambiada.');
    return data;
  };
}

export function recuperarArchivoClub(resultados,archivo,fusionarEquipo){
  let nuevos=resultados;
  const lineas=[],conflictos=new Set();
  for(const cat of Object.keys(competiciones)){
    const r=restaurarArchivoLiga(nuevos,archivo,cat,fusionarEquipo);
    nuevos=r.nuevos;
    for(const id of r.conflictos)conflictos.add(id);
    const actas=[...archivo.porCodigo.values()].filter(e=>e.cat===cat);
    const escolares=actas.filter(e=>e.d.soloParticipacionEscolar).length;
    lineas.push(nombre(cat)+' · '+actas.length+(actas.length===1?' acta':' actas')+(escolares?' ('+escolares+' solo de participación)':'')+
      (r.conflictos.size?' · '+r.conflictos.size+' en conflicto':''));
  }
  if(conflictos.size)lineas.push('Se conserva la versión local de las actas en conflicto. Códigos '+[...conflictos].join(', ')+'.');
  if(archivo.omitidas)lineas.push(archivo.omitidas+' registros sin validar. No se han incorporado.');
  return {nuevos,lineas};
}
