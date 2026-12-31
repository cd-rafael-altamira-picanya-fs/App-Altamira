import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
import {resolverIdentidadJugador,tokensIdentidad} from './identidad-jugador.js';
import {claveMedallaPeriodo,esMedallaDeTrayectoria} from './medallas-automaticas.js';
import {coincideEquipoFederativoFfcv} from './identidad-ffcv.js';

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

// Caché de evidencias firmadas, compartida entre fichas del mismo encuentro.
// No es una autorización: el servidor vuelve a validar el HMAC y la identidad.
const CLAVE_CACHE_PREMIOS='cdra_premios_actas_verificadas_v1';
const cacheActasPremios=new Map();
const texto=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const marcador=v=>String(v||'').replace(/\s+/g,'').replace(/[:–—]/g,'-');
const fecha=v=>{const x=String(v||'').trim();const m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(x);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):x.slice(0,10);};
const competicionesPremios={
 'benjamin':['campionat benjami futsal escolar',4],
 'alevin':['campionat alevi futsal escolar',4],
 'juvenil':['2ª juvenil futsal',3],
 'promocion valenta':['lliga promocio valenta futsal',2],
 'copa valenta':['v la nostra copa valenta futsal',2]
};
export function evidenciaReutilizable(e,p){
  try{
    if(!/^[a-f0-9]{64}$/.test(e?.firma||''))return false;
    const d=JSON.parse(e.datos),m=d.metadatos||{},cfg=competicionesPremios[texto(p.categoria)];
    const grupo=/^(?:grup(?:o)?\s*[-:]?\s*)?(\d+)$/.exec(texto(m.grupo));
    const escolar=['benjamin','alevin'].includes(texto(p.categoria))&&marcador(p.resultado)==='0-0';
    const actaCompleta=escolar?d.soloParticipacionEscolar===true&&d.criterioClubEscolar===true&&Boolean(d.actaLocal||d.actaVisitante):Boolean(d.actaLocal&&d.actaVisitante);
    return Boolean(cfg&&d.version===1&&String(d.codigoActa)===p.codigo&&actaCompleta&&
      texto(m.competicion)===cfg[0]&&Number(grupo?.[1])===cfg[1]&&
      Number(m.jornada)===p.jornada&&p.fecha&&fecha(m.fecha)===fecha(p.fecha)&&
      /^\d{1,2}-\d{1,2}$/.test(marcador(p.resultado))&&marcador(d.resultado)===marcador(p.resultado)&&
      (!m.temporada||/^(?:temporada\s+)?2026\s*[-/]\s*(?:20)?27$/.test(texto(m.temporada)))&&coincideEquipoFederativoFfcv(d.equiposOficiales?.local,p.local)&&coincideEquipoFederativoFfcv(d.equiposOficiales?.visitante,p.visitante));
  }catch{return false;}
}
const huellaActa=p=>JSON.stringify([p.categoria,p.jornada,fecha(p.fecha),marcador(p.resultado),texto(p.local),texto(p.visitante),p.revision]);
function cargarCachePremios(storage){
  try{for(const [id,d] of Object.entries(JSON.parse(storage?.getItem(CLAVE_CACHE_PREMIOS)||'{}')))if(d?.huella&&d?.evidencia&&!cacheActasPremios.has(id))cacheActasPremios.set(id,d);}catch{}
}
function guardarCachePremios(storage,p,e){
  cacheActasPremios.delete(p.codigo);cacheActasPremios.set(p.codigo,{huella:huellaActa(p),evidencia:e});
  let bytes=0;const datos={};
  for(const [id,d] of [...cacheActasPremios.entries()].reverse()){
    const n=new TextEncoder().encode(JSON.stringify(d)).length;
    if(bytes+n>1600000||Object.keys(datos).length>=100){cacheActasPremios.delete(id);continue;}
    datos[id]=d;bytes+=n;
  }
  try{storage?.setItem(CLAVE_CACHE_PREMIOS,JSON.stringify(datos));}catch{}
}

// Solo en la acción explícita de actualizar una ficha. El dorsal local permite
// elegir qué actas consultar, pero nunca acredita el mérito: lo decide el servidor.
export async function recuperarEvidenciasJugador(resultados,normalizar,jugador,{consultar=fetch,progreso=()=>{},storage=undefined,clubCompleto=false,calendario=[],vigente=()=>true}={}){
  if(storage===undefined){try{storage=globalThis.localStorage;}catch{}}
  cargarCachePremios(storage);
  const origen=jugador?.actaOrigen||jugador||{};
  const dorsal=numero(origen.dorsal??jugador?.dorsal), objetivo=nombre(origen.nombre||jugador?.nombre);
  const cat=normalizar(jugador?.categoria), candidatas=new Map();
  const agrupar=c=>normalizar(c)==='copa'||normalizar(c)==='copa valenta'?'promocion valenta':normalizar(c);
  const club=v=>/\brafael\s+altamira\b|\baltamira\s+picanya\b/i.test(String(v||''));
  const fuentes=Object.entries(resultados||{});
  if(clubCompleto||calendario?.length){
    const prefijos={benjamin:'benjamin',alevin:'alevin',juvenil:'juvenil','promocion valenta':'valenta','copa valenta':'copa'};
    const presentes=new Set(fuentes.flatMap(([,bloque])=>(bloque?.partidos||[]).map(codigoActaMeritos)).filter(Boolean));
    for(const p of calendario||[]){
      const prefijo=prefijos[normalizar(p?.categoria)],codigo=codigoActaMeritos(p);
      if(prefijo&&p?.jornada&&codigo&&!presentes.has(codigo))fuentes.push([prefijo+'-'+p.jornada,{jornada:p.jornada,partidos:[p]}]);
    }
  }
  for(const [key,jornada] of fuentes){
    const prefijo=key.split('-')[0];
    const categoria={benjamin:'Benjamín',alevin:'Alevín',juvenil:'Juvenil',valenta:'Promoción Valenta',copa:'Copa Valenta'}[prefijo];
    if(!categoria||(!clubCompleto&&agrupar(categoria)!==agrupar(cat)))continue;
    for(const p of jornada?.partidos||[]){
      if(!p)continue;
      const codigo=codigoActaMeritos(p);
      const j=Number(p.jornada||jornada.jornada||key.split('-')[1]);
      if(!/^\d{1,20}$/.test(codigo)||!Number.isInteger(j)||j<1||j>40||
        !['jugado','jugados','finalizado','disputado'].includes(p.estado)||p.estadoFederativoEspecial||club(p.local)===club(p.visitante))continue;
      const lado=club(p.local)?'local':'visitante';
      const equipo=lado==='local'?p.actaLocal:p.actaVisitante;
      const fichas=[equipo?.titulares,equipo?.suplentes,equipo?.sinClasificar,p.goleadores?.[lado]].filter(Array.isArray).flat().filter(Boolean);
      // Si aún no hay alineación local, la pertenencia se comprueba al leer el
      // acta oficial. Una lista conocida de otro jugador no activa la consulta.
      if(!clubCompleto&&(!objetivo||!dorsal||fichas.length&&!fichas.some(f=>numero(f.dorsal)===dorsal||nombre(f.nombre)===objetivo)))continue;
      candidatas.set(codigo,{codigo,categoria,jornada:j,fecha:p.fecha||p.fechaPartido||p.fechaISO,resultado:p.resultado,local:p.local,visitante:p.visitante,revision:String(p.actaConsultadaEn||''),evidencia:p.evidenciaFirmada});
    }
  }
  const anteriores=evidenciasPremios(resultados,normalizar,clubCompleto?undefined:jugador?.categoria);
  const porCodigo=new Map();
  for(const e of anteriores)try{const d=JSON.parse(e.datos);if(d.codigoActa)porCodigo.set(String(d.codigoActa),e);}catch{}
  const cola=[];let reutilizadas=0;
  for(const p of candidatas.values()){
    const cache=cacheActasPremios.get(p.codigo);
    const e=cache?.huella===huellaActa(p)&&evidenciaReutilizable(cache.evidencia,p)?cache.evidencia:evidenciaReutilizable(p.evidencia,p)?p.evidencia:null;
    if(e){porCodigo.set(p.codigo,e);reutilizadas++;}else {porCodigo.delete(p.codigo);cola.push(p);}
  }
  const limite=clubCompleto?40:cola.length;
  const pendientesPorLimite=Math.max(0,cola.length-limite);
  const trabajo=cola.slice(0,limite);
  let indice=0,terminadas=0,verificadas=0;
  progreso(0,trabajo.length,reutilizadas);
  async function procesar(){
    while(indice<trabajo.length&&vigente()){
      const p=trabajo[indice++];
      try{
        const q=new URLSearchParams({diagnostico:'ffcv',categoria:p.categoria,jornada:String(p.jornada),codActa:p.codigo,verificarPremios:'1'});
        const r=await consultar('/api/sincronizar-partidos?'+q.toString(),{cache:'no-store',signal:AbortSignal.timeout(35000)});
        const d=await r.json();
        if(!vigente())return;
        if(r.ok&&d.ok&&d.calendarioPremiosVerificado&&String(d.codigoActa)===p.codigo&&typeof d.evidenciaFirmada?.datos==='string'&&typeof d.evidenciaFirmada?.firma==='string'){
          porCodigo.set(p.codigo,d.evidenciaFirmada);verificadas++;
          if(evidenciaReutilizable(d.evidenciaFirmada,p))guardarCachePremios(storage,p,d.evidenciaFirmada);
        }
      }catch{}
      progreso(++terminadas,trabajo.length,reutilizadas);
    }
  }
  await Promise.all(Array.from({length:Math.min(3,trabajo.length)},procesar));
  // Priorizar las actas de la ficha frente a evidencias de otros encuentros.
  const ordenadas=[...porCodigo.entries()].sort((a,b)=>Number(candidatas.has(b[0]))-Number(candidatas.has(a[0])));
  let bytes=0;const evidencias=[];
  for(const [,e] of ordenadas){const n=new TextEncoder().encode(JSON.stringify(e)).length;if(n>250000||bytes+n>2900000||evidencias.length>=100)continue;bytes+=n;evidencias.push(e);}
  return {evidencias,consultadas:terminadas,verificadas,reutilizadas,pendientesPorLimite,sinVerificar:terminadas-verificadas};
}

export function recuperarEvidenciasClub(resultados,normalizar,calendario,opciones={}){
  return recuperarEvidenciasJugador(resultados,normalizar,null,{...opciones,clubCompleto:true,calendario});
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
