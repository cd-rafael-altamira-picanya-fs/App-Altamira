import {resolverIdentidadJugador,tokensIdentidad} from './identidad-jugador.js';
import {claveMedallaPeriodo,esMedallaDeTrayectoria} from './medallas-automaticas.js';

const numero=v=>String(v??'').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
const nombre=v=>tokensIdentidad(v).sort().join(' ');
const slug=v=>tokensIdentidad(v).join('_');
export function fichaPremios(m,plantilla,normalizar) {
  const origen={nombre:m.jugadorNombre||m.nombre,categoria:m.categoria,dorsal:numero(m.dorsal),jugadorId:m.jugadorId};
  const {jugador,motivo}=resolverIdentidadJugador(origen,plantilla,normalizar);
  if(jugador && (m.jugadorId || !origen.dorsal || numero(jugador.dorsal)===origen.dorsal))return jugador;
  if(motivo==='ambiguo'||m.jugadorId||!m.playerKey||!normalizar(origen.categoria)||
    !/^\d{1,3}$/.test(origen.dorsal)||tokensIdentidad(origen.nombre).length<2)return null;
  return {...origen,soloActa:true,id:'acta:'+JSON.stringify([normalizar(origen.categoria),origen.dorsal,tokensIdentidad(origen.nombre).sort()])};
}

export function evidenciasPremios(resultados,normalizar,categoria) {
  const unicas=new Map();
  let bytes=0;
  for(const [key,jornada] of Object.entries(resultados||{})){
    const cat=key.split('-')[0];
    if(categoria && !(cat==='copa'&&normalizar(categoria)==='copa valenta') && normalizar(cat)!==normalizar(categoria) && !(cat==='copa'&&normalizar(categoria)==='promocion valenta'))continue;
    for(const p of jornada?.partidos||[]){
      const e=p?.evidenciaFirmada;
      if(typeof e?.datos!=='string'||typeof e.firma!=='string'||unicas.has(e.firma))continue;
      const n=new TextEncoder().encode(JSON.stringify({datos:e.datos,firma:e.firma})).length;
      if(n>250000||bytes+n>2900000||unicas.size>=100)continue;
      bytes+=n;
      unicas.set(e.firma,{datos:e.datos,firma:e.firma});
    }
  }
  return [...unicas.values()];
}

// Proyección de lectura para actas que solo están disponibles en este dispositivo.
// Nunca se envían estos totales al servidor para conceder medallas.
export function hitosLocales(j,goles,temporada,previos,normalizar,permitidos=[1,5,10,15,20]) {
  const dorsal=numero(j.dorsal),categoria=normalizar(j.categoria);
  if(!Number.isSafeInteger(goles)||goles<1||!categoria||!temporada||!Array.isArray(permitidos)||
    !/^\d{1,3}$/.test(dorsal)||tokensIdentidad(j.nombre).filter(t=>t.length>1).length<2||
    j.motivoIdentidadDeportiva==='ambiguo')return [];
  const playerKey='jugador:'+slug(j.nombre)+':'+slug(categoria)+':'+dorsal;
  const existentes=new Set(previos.filter(m=>m.temporada===temporada&&(m.playerKey===playerKey||
    (normalizar(m.categoria)===categoria&&nombre(m.jugadorNombre||m.nombre)===nombre(j.nombre)&&
      (!m.dorsal||numero(m.dorsal)===dorsal)))).map(m=>m.medallaId));
  return [1,5,10,15,20].filter(n=>n<=goles&&permitidos.includes(n)).map(n=>{
    const medallaId=n===1?'primer-gol':'goleador-'+n;
    return {id:['local',playerKey,temporada,medallaId].join('|'),playerKey,medallaId,temporada,
      jugadorNombre:j.nombre,categoria:j.categoria,dorsal,origen:'automatico',soloLectura:true,
      calculadoLocal:true,premioPersistido:false,motivo:'Calculado con las actas de este dispositivo. Pendiente de confirmación en el servidor.'};
  }).filter(m=>!existentes.has(m.medallaId));
}

export function integrarFicha(prev,j,nuevas,normalizar){
  const ids=new Set(nuevas.map(m=>m.id));
  const mantener=m=>!ids.has(m.id)&&!(m.soloLectura&&String(m.jugadorId||'')===String(j.id))&&
    !(!m.jugadorId&&m.playerKey&&normalizar(m.categoria)===normalizar(j.categoria)&&
      numero(m.dorsal)===numero(j.dorsal)&&nombre(m.jugadorNombre||m.nombre)===nombre(j.nombre)&&
      !m.archivado&&!m.retirado&&!m.privado&&m.visible!==false);
  return {...prev,registros:[...prev.registros.filter(mantener),...nuevas.filter(m=>m.origen!=='automatico')],
    automaticas:[...prev.automaticas.filter(mantener),...nuevas.filter(m=>m.origen==='automatico')]};
}

export function conservarPendientes(anteriores,data,normalizar){
  const guardadas=[...data.registros,...data.automaticas];
  const pendientes=anteriores.filter(m=>m.premioPersistido===false&&m.temporada===data.temporadaActual&&
    !guardadas.some(p=>claveMedallaPeriodo(p)===claveMedallaPeriodo(m)&&(p.temporada===m.temporada||esMedallaDeTrayectoria(m.medallaId))&&
      (p.playerKey===m.playerKey||normalizar(p.categoria)===normalizar(m.categoria)&&
        nombre(p.jugadorNombre||p.nombre)===nombre(m.jugadorNombre||m.nombre))));
  return [...data.automaticas,...pendientes];
}
