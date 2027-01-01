// Política común del formulario y del servidor. Los premios de valoración humana
// no se infieren de estadísticas. Los reconocimientos históricos no se modifican.
export const MEDALLAS_AUTOMATICAS=Object.freeze([
  'compromiso','constancia','siempre-presente','primer-partido','debut','primer-gol',
  'goleador-5','goleador-10','goleador-15','goleador-20',
  'hat-trick','porteria-cero','partidos-10','partidos-25','partidos-50','partidos-100',
  'legendario-tres-hattricks','legendario-cinco-temporadas','legendario-debut-gol','tres-temporadas',
  'sorpresa-relampago','sorpresa-decisivo'
]);
export const esMedallaAutomatica=id=>MEDALLAS_AUTOMATICAS.includes(id);
export const esMedallaAutomaticaPorActa=id=>['sorpresa-relampago','sorpresa-decisivo'].includes(id);
export function claveMedallaPeriodo(m){
  const id=String(m?.medallaId||''),acta=String(m?.periodo||m?.codActa||'');
  return esMedallaAutomaticaPorActa(id)&&/^\d{1,20}$/.test(acta)?id+'@'+acta:id;
}

// Las actas pueden poner los apellidos delante. Solo se mueve el bloque
// completo, sin inventar iniciales ni buscar coincidencias por dorsal.
export function clavesPremiosActa(nombre,categoria,dorsal){
  const slug=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
  const partes=slug(nombre).split('_'), fin=':'+slug(categoria)+':'+String(Number(dorsal));
  const claves=new Set(['jugador:'+partes.join('_')+fin]);
  if(partes.length<=12 && partes.every(t=>t.length>1) && Number(dorsal)>0){
    for(let i=1;i<partes.length;i++)claves.add('jugador:'+partes.slice(i).concat(partes.slice(0,i)).join('_')+fin);
  }
  return [...claves];
}

// Solo se aplica después de filtrar por identidad y visibilidad.
export function premiosUnicosDeFicha(premios){
  const ids=new Set(),hitos=new Set();
  return premios.filter(p=>{
    if(p.id && ids.has(p.id))return false;
    if(p.id)ids.add(p.id);
    if(!p.temporada || !esMedallaAutomatica(p.medallaId) || p.origen==='manual')return true;
    const tipo=claveMedallaPeriodo(p);
    if(esMedallaAutomaticaPorActa(p.medallaId)&&tipo===p.medallaId)return true;
    const clave=(esMedallaDeTrayectoria(p.medallaId)?'trayectoria':p.temporada)+'|'+tipo;
    if(hitos.has(clave))return false;
    hitos.add(clave);
    return true;
  });
}
export const esMedallaDeTrayectoria=id=>['debut','partidos-10','partidos-25','partidos-50','partidos-100','legendario-tres-hattricks','legendario-cinco-temporadas','legendario-debut-gol','tres-temporadas'].includes(id);

// Las sesiones recibidas ya han sido validadas y deduplicadas por el servidor.
export function hitosAutomaticosAsistencia({total,asistio}={}){
  if(!Number.isSafeInteger(total)||!Number.isSafeInteger(asistio)||total<0||asistio<0||asistio>total)return [];
  const hitos=[];
  if(asistio>=10)hitos.push({medallaId:'compromiso',motivo:'Ha alcanzado 10 asistencias reales y únicas en esta temporada.'});
  if(total>=10&&asistio/total>=.9)hitos.push({medallaId:'constancia',motivo:'Ha conseguido al menos un 90% de asistencia con un mínimo de 10 sesiones únicas registradas.'});
  if(total>=10&&asistio===total)hitos.push({medallaId:'siempre-presente',motivo:'Ha asistido a todas las sesiones registradas de la temporada, con un mínimo de 10 sesiones reales y únicas.'});
  return hitos;
}

// Se reciben actas verificadas por el servidor, no totales del cliente.
// Un acta contradictoria se descarta. La participación se resuelve en servidor según las actas del club.
export function hitosAutomaticosActas(registros,temporada){
  const vistos=new Map(),conflictos=new Set();
  for(const e of registros||[]){
    if(!e||!/^\d{1,20}$/.test(String(e.acta||''))||!/^20\d{2}\/\d{2}$/.test(String(e.temporada||''))||e.temporada<'2026/27'||e.temporada>temporada)continue;
    const k=String(e.acta),firma=JSON.stringify([e.temporada,e.fecha,e.rival||'',e.gf,e.gc,e.participacion,e.goles,e.porteroConfirmado===true,Array.isArray(e.sorpresas)?[...e.sorpresas].sort():[]]);
    if(vistos.has(k)&&vistos.get(k).firma!==firma)conflictos.add(k);
    else vistos.set(k,{e,firma});
  }
  const historial=[...vistos].filter(([k])=>!conflictos.has(k)).map(([,v])=>v.e);
  const filas=historial.filter(e=>e.temporada===temporada);
  const propias=filas.filter(e=>e.participacion!=='no_disputada'&&Number.isSafeInteger(e.goles)&&e.goles>=0);
  const jugo=e=>e.participacion==='confirmada'||e.participacion!=='no_disputada'&&Number.isSafeInteger(e.goles)&&e.goles>0;
  const partidos=filas.filter(jugo),partidosTrayectoria=historial.filter(jugo);
  const goles=propias.reduce((n,e)=>n+e.goles,0),resultado=[];
  const agregar=(medallaId,motivo)=>resultado.push({medallaId,motivo});
  const primerPartido=actas=>{
    const fechas=actas.filter(e=>/^\d{4}-\d{2}-\d{2}$/.test(String(e.fecha||''))).sort((a,b)=>a.fecha.localeCompare(b.fecha)||String(a.acta).localeCompare(String(b.acta)));
    if(!fechas.length)return null;
    const primera=fechas[0],mismoDia=fechas.filter(e=>e.fecha===primera.fecha);
    // Si hay dos encuentros el mismo día y no consta su orden, no elegir rival arbitrariamente.
    const detalle={alcance:'partido',fechaPartido:primera.fecha,rival:mismoDia.length===1?String(primera.rival||''):'',jornada:mismoDia.length===1?String(primera.jornada||''):'',codActa:mismoDia.length===1?String(primera.acta):'',periodo:mismoDia.length===1?String(primera.acta):'',temporada:primera.temporada};
    return {primera,detalle,unica:mismoDia.length===1};
  };
  const primero=primerPartido(partidos),debut=primerPartido(partidosTrayectoria);
  if(primero)resultado.push({medallaId:'primer-partido',motivo:primero.primera.criterioParticipacion==='convocatoria-club'?'Primer partido oficial de la temporada '+temporada+' según convocatoria del acta y criterio de participación del club (minutos no certificados por FFCV).':'Primer partido oficial acreditado mediante acta FFCV en la temporada '+temporada+'.',...primero.detalle});
  if(debut){
    resultado.push({medallaId:'debut',motivo:debut.primera.criterioParticipacion==='convocatoria-club'?'Debut según convocatoria del acta y criterio de participación del club (minutos no certificados por FFCV).':'Debut acreditado en el historial disponible del club desde 2026/27.',...debut.detalle});
    if(debut.unica&&Number.isSafeInteger(debut.primera.goles)&&debut.primera.goles>0)resultado.push({medallaId:'legendario-debut-gol',motivo:'Gol propio acreditado en el primer partido oficial del historial disponible del club.',...debut.detalle});
  }
  for(const n of [1,5,10,15,20])if(goles>=n)agregar(n===1?'primer-gol':'goleador-'+n,n===1?'Ha marcado su primer gol oficial con el C.D. Rafael Altamira en la temporada '+temporada+'.':'Ha alcanzado '+n+' goles oficiales con el C.D. Rafael Altamira en la temporada '+temporada+'.');
  if(filas.some(e=>e.porteroConfirmado===true&&e.gc===0&&e.participacion==='confirmada'))agregar('porteria-cero','Participación acreditada como portero/a en un partido oficial en el que el equipo no recibió goles.');
  for(const e of propias){
    if(e.goles<1||!Array.isArray(e.sorpresas))continue;
    for(const id of ['sorpresa-relampago','sorpresa-decisivo'])if(e.sorpresas.includes(id))resultado.push({
      medallaId:id,alcance:'partido',periodo:String(e.acta),codActa:String(e.acta),fechaPartido:e.fecha,rival:e.rival||'',jornada:e.jornada||'',
      motivo:id==='sorpresa-relampago'?'Gol propio en los dos primeros minutos acreditado mediante la cronología oficial.':'Gol propio decisivo desde el minuto 35 acreditado mediante la cronología oficial.'
    });
  }
  const triples=propias.filter(e=>e.goles>=3).length;
  if(triples>=1)agregar('hat-trick','Tres o más goles propios en un mismo partido oficial, acreditados mediante acta FFCV.');
  if(triples>=3)agregar('legendario-tres-hattricks','Tres hat-tricks en tres partidos oficiales diferentes de la temporada, acreditados por actas FFCV.');
  // Trayectoria acumulada desde la primera temporada con actas disponibles.
  for(const n of [10,25,50,100])if(partidosTrayectoria.length>=n)agregar('partidos-'+n,partidosTrayectoria.some(e=>e.criterioParticipacion==='convocatoria-club')?n+' partidos según actas oficiales y criterio de participación del club; los minutos de algunas convocatorias escolares no están certificados por FFCV.':n+' partidos realmente disputados y acreditados mediante actas FFCV en el historial disponible desde 2026/27.');
  return resultado;
}
