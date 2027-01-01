import {categoriaConvocatoria} from '../server/convocatorias.js';
import {tokensIdentidad} from './identidad-jugador.js';
import {premiosCatalogoConfirmados} from './plantilla-integral.js';
import {fechaPremiosISO} from './premios-colectivos.js';
import {clavesPremiosActa, esMedallaAutomatica, premiosUnicosDeFicha} from './medallas-automaticas.js';

const nombre = valor => tokensIdentidad(valor).sort().join(' ');
const dorsal = valor => String(valor ?? '').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
const categoria = valor => {
  const clave = categoriaConvocatoria(valor);
  return clave === 'copa valenta|f' ? 'promocion valenta|f' : clave;
};

// La selección es temporal. Al recargar se vuelve a comprobar la identidad con
// la lista autorizada de la sesión, sin almacenar una copia de los premios.
export function seleccionDiplomas(j) {
  return {
    id: j.soloActa || j.soloCatalogo ? '' : String(j.id || ''),
    catalogoId: j.soloCatalogo ? String(j.id || '') : '',
    soloActa: Boolean(j.soloActa || j.soloCatalogo),
    pendiente: Boolean(j.identidadPendiente || j.dorsalAmbiguo || j.motivoIdentidadDeportiva==='ambiguo'),
    nombre: j.nombre, dorsal: j.dorsal,
    categoria: categoriaConvocatoria(j.categoria)==='copa valenta|f'?'Promoción Valenta ♀':j.categoria
  };
}

export function premiosParaDiploma(registros,seleccion,lista) {
  if(!seleccion || seleccion.pendiente || !categoria(seleccion.categoria))return [];
  const cat=categoria(seleccion.categoria), n=nombre(seleccion.nombre), d=dorsal(seleccion.dorsal);
  const visibles=registros.filter(m=>m?.id && m.medallaId && !m.archivado && !m.retirado && !m.privado &&
    m.visible!==false && !m.calculadoLocal && m.premioPersistido!==false &&
    (!m.soloLectura || m.premioPersistido===true) && categoria(m.categoria)===cat);
  let elegidos;
  if(seleccion.id){
    elegidos=visibles.filter(m=>String(m.jugadorId||'')===seleccion.id);
  }else{
    if(!seleccion.soloActa || !/^\d{1,3}$/.test(d) || n.split(' ').filter(t=>t.length>1).length<2)return [];
    const posibles=lista.filter(j=>categoria(j.categoria)===cat && (dorsal(j.dorsal)===d || nombre(j.nombre)===n));
    if(posibles.length>1)return [];
    const j=posibles[0];
    if(seleccion.catalogoId && String(j?.id||'')!==seleccion.catalogoId)return [];
    if(j){
      if(!j.soloCatalogo || j.identidadPendiente || nombre(j.nombre)!==n || dorsal(j.dorsal)!==d)return [];
      elegidos=premiosCatalogoConfirmados(visibles.filter(m=>!m.jugadorId||String(m.jugadorId)===String(j.id)),j,lista);
    }else{
      elegidos=visibles.filter(m=>!m.jugadorId && m.playerKey && nombre(m.jugadorNombre||m.nombre)===n && dorsal(m.dorsal)===d);
      const claves=new Set(elegidos.map(m=>m.playerKey));
      if(claves.size>1){
        const validas=clavesPremiosActa(seleccion.nombre,seleccion.categoria,d);
        if([...claves].some(k=>!validas.includes(k)))return [];
      }
    }
  }
  // El panel agrupa por clave deportiva y filtra por la etiqueta literal de categoría.
  return premiosUnicosDeFicha(elegidos).map(m=>({...m,categoria:seleccion.categoria}));
}

// Agrupación de la vista, sin cambiar las referencias guardadas ni vincular cuentas.
export function fichasDeReconocimiento(activos){
  const fichas=new Map();
  for(const p of activos){
    if(!p || p.archivado || p.retirado || p.privado || p.visible===false)continue;
    const texto=p.jugadorNombre||p.nombre||'', cat=categoria(p.categoria);
    const d=dorsal(p.dorsal), n=nombre(texto), id=String(p.jugadorId||'');
    const original=String(p.playerKey||id||texto);
    if(!original)continue;
    const completa=cat && /^[1-9]\d{0,2}$/.test(d) && n.includes(' ') && n.split(' ').every(t=>t.length>1);
    const key=JSON.stringify([cat||p.categoria,...(id?['id',id]:completa?['deporte',n,d]:['clave',original,d])]);
    if(!fichas.has(key))fichas.set(key,{key,nombre:texto||'Jugador/a',categoria:p.categoria||'Sin categoría',premios:[]});
    const ficha=fichas.get(key);
    ficha.premios.push(p.playerKey||id ? {...p,claveFicha:key} : p);
  }
  return [...fichas.values()].map(f=>({...f,premios:premiosUnicosDeFicha(f.premios)}));
}

const enTemporada=(f,t)=>f && f>=t.slice(0,4)+'-07-01' && f<=(Number(t.slice(0,4))+1)+'-06-30';

// Proyección para el álbum y la trayectoria. No altera la concesión ni
// sustituye un hito anterior por otro posterior si falta alguna jornada.
export function fechasDeportivas(premios,estadistica,temporada) {
  const goles=(estadistica?.detallesGoles||[]).map(g=>({...g,fecha:fechaPremiosISO(g.fecha)}))
    .filter(g=>enTemporada(g.fecha,temporada)).sort((a,b)=>a.fecha.localeCompare(b.fecha));
  const gol=goles[0];
  const mismoDia=gol?goles.filter(g=>g.fecha===gol.fecha):[];
  const datosGol=gol && new Set(mismoDia.map(g=>g.codActa||g.rival)).size===1 ? gol : {fecha:gol?.fecha};
  const fecha=fechaPremiosISO(estadistica?.primerPartidoFecha);
  const partido=enTemporada(fecha,temporada) && (!gol || fecha<=gol.fecha)
    ? {fecha,rival:estadistica.primerPartidoRival,codActa:estadistica.primerPartidoActa,jornada:estadistica.primerPartidoJornada}
    : datosGol;
  return premios.map(m=>{
    if(m.origen!=='automatico'||m.temporada!==temporada||!['primer-gol','primer-partido','debut'].includes(m.medallaId))return m;
    const hito=m.medallaId==='primer-gol'?datosGol:partido;
    const anterior=fechaPremiosISO(m.fechaPartido);
    if(!hito?.fecha || (anterior && anterior<hito.fecha))return m;
    if(anterior===hito.fecha && m.rival)return m;
    const acta=String(hito.codActa||'');
    return {...m,alcance:'partido',fechaPartido:hito.fecha,rival:hito.rival||'',
      codActa:acta,periodo:acta,jornada:String(hito.jornada||'')};
  });
}

// Recibe los premios ya vinculados a una sola ficha, también si procede del acta.
// Cada concesión conserva su identificador, incluso dos goles relámpago en partidos distintos.
const tiposHito = new Map([
  ['primer-gol','primerGol'], ['primer-partido','primerPartido'], ['debut','debut'], ['superacion','superacion']
]);
export function hitosDeFicha(guardados,jugadorId,catalogo,temporada,primerGol) {
  if(!jugadorId || !Array.isArray(guardados))return [];
  const vistos=new Set(),hitos=[];
  for(const m of guardados){
    if(!m?.id || vistos.has(m.id) || m.archivado || m.retirado || m.privado || m.visible===false ||
       m.calculadoLocal || m.premioPersistido===false || (m.soloLectura && m.premioPersistido!==true))continue;
    const info=catalogo.find(item=>item.id===m.medallaId);
    if(!info)continue;
    const tipo=tiposHito.get(m.medallaId);
    const deportivo=info.familia==='Hitos' || (esMedallaAutomatica(m.medallaId) && info.familia!=='Compromiso');
    if(!tipo && !deportivo)continue;
    const fechaPartido=fechaPremiosISO(m.fechaPartido);
    const fechaLogro=fechaPartido || (tipo==='primerGol' && m.temporada===temporada ? fechaPremiosISO(primerGol) : '');
    vistos.add(m.id);
    hitos.push({id:m.id,jugadorId,validado:true,tipo:tipo||'deportivo',nombre:info.nombre,icono:info.icono,
      fecha:m.fecha,fechaEsConcesion:true,fechaLogro,rival:m.rival,temporada:m.temporada});
  }
  return hitos;
}

export function resumenActualizacionFicha(estadistica,datos) {
  const partes=[];
  const total=Number.isSafeInteger(estadistica?.goles)?estadistica.goles:null;
  const partidos=Number.isSafeInteger(estadistica?.partidos)?estadistica.partidos:null;
  if(total!==null)partes.push('Goles en la ficha: '+total+'.');
  if(partidos!==null && estadistica.actas>0)partes.push('Partidos con participación confirmada: '+partidos+'.');
  if(!datos.identidadAcreditada)return partes.join(' ');
  const revisados=datos.actas>0 && Number.isSafeInteger(datos.goles)?datos.goles:null;
  const jugados=datos.participacionesConfirmadas;
  if(revisados!==null && revisados!==total)partes.push('Goles validados para premios: '+revisados+'.');
  if(Number.isSafeInteger(jugados) && jugados!==partidos)partes.push('Participaciones validadas para premios: '+jugados+'.');
  const porGol=[...new Set((datos.fechasParticipacionPorGol||[]).map(fechaPremiosISO).filter(Boolean))].sort();
  if(porGol.length){
    if(revisados===total && revisados!==null && jugados===partidos && partidos!==null){
      partes.length=0;
      partes.push('La ficha y los premios coinciden en '+revisados+(revisados===1?' gol':' goles')+' y '+jugados+(jugados===1?' partido.':' partidos.'));
    }
    const dias=porGol.map(f=>f.split('-').reverse().join('/'));
    partes.push('Participación confirmada por gol el '+new Intl.ListFormat('es').format(dias)+'.');
  }
  const fechas=[...new Set((datos.fechasParticipacionContradictoria||[]).map(fechaPremiosISO).filter(Boolean))].sort();
  if(fechas.length)partes.push('Pendiente de revisión para premios. El acta atribuye un gol y marca que no participó el '+
    fechas.map(f=>f.split('-').reverse().join('/')).join(', ')+'.');
  else if((total!==null && revisados!==null && total!==revisados) ||
    (partidos!==null && Number.isSafeInteger(jugados) && partidos!==jugados))
    partes.push('Los datos de la ficha y los validados para premios aún difieren.');
  return partes.join(' ');
}
