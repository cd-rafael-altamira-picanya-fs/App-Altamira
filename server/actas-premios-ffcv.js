import {createHmac,timingSafeEqual} from 'node:crypto';
import {codigoActaMeritos} from './codigo-acta-meritos.js';
import {fechaReto} from './retos-altamira.js';
import {golesParaEstadisticas} from '../src/estadisticas-ffcv.js';
import {dorsalGoleadorNormalizado,nombreGoleadorNormalizado,nombreAbreviadoCompatible} from './hitos-goleadores.js';

const marcador = s => String(s||'').replace(/\s/g,'').replace(/[–—:]/g,'-');
const club = s => /\brafael\s+altamira\b/.test(String(s||'').toLowerCase());

// Solo los metadatos incluidos en una evidencia firmada pueden acreditar un
// encuentro que todavía no está en el calendario compartido. Los grupos se
// corresponden con la configuración oficial de la temporada 2026/27.
const normalTexto=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const gruposOficiales=[
  {competicion:/^campionat benjami futsal escolar$/,grupo:4,categoria:'Benjamín ♂'},
  {competicion:/^campionat alevi futsal escolar$/,grupo:4,categoria:'Alevín ♂'},
  {competicion:/^2ª juvenil futsal$/,grupo:3,categoria:'Juvenil ♂'},
  {competicion:/^lliga promocio valenta futsal$/,grupo:2,categoria:'Promoción Valenta ♀'},
  {competicion:/^v la nostra copa valenta futsal$/,grupo:2,categoria:'Copa Valenta ♀'}
];
export function partidoDesdeActaFirmada(d){
  const m=d?.metadatos,fecha=fechaReto(m?.fecha),competicion=normalTexto(m?.competicion);
  const grupo=/^(?:grup(?:o)?\s*[-:]?\s*)?(\d+)$/.exec(normalTexto(m?.grupo));
  const categoria=gruposOficiales.find(c=>c.competicion.test(competicion)&&c.grupo===Number(grupo?.[1]))?.categoria;
  const jornada=String(m?.jornada||'').trim();
  if(!categoria||!fecha||fecha<'2026-07-01'||fecha>'2027-06-30'||!/^\d{1,2}$/.test(jornada)||Number(jornada)<1)return null;
  if(m?.temporada&&!/^(?:temporada\s+)?2026\s*[-/]\s*(?:20)?27$/.test(normalTexto(m.temporada)))return null;
  const local=d.equiposOficiales?.local,visitante=d.equiposOficiales?.visitante;
  if(!local||!visitante||club(local)===club(visitante))return null;
  const condicion=club(local)?'local':'visitante';
  const p={codActa:String(d.codigoActa),categoria,fecha,jornada,local,visitante,condicion,rival:condicion==='local'?visitante:local,estado:'jugados',fuenteActa:'Acta oficial FFCV',resultado:d.resultado,actaLocal:d.actaLocal,actaVisitante:d.actaVisitante,goleadores:d.goleadores,goleadoresContrastadosFfcv:true,actaMarcadorConsultado:d.resultado};
  return golesParaEstadisticas(p)?p:null;
}

// Las evidencias deben estar firmadas y coincidir con el calendario o acreditar
// inequívocamente la competición, grupo, fecha y equipos en el acta oficial.
export function partidosParaPremios(docs, entradas, clave) {
  const firmadas=new Map(), conflictos=new Set();
  if (clave?.length>=32 && Array.isArray(entradas) && entradas.length<=100) {
    let bytes=0;
    for (const e of entradas) {
      if (typeof e?.datos!=='string' || typeof e.firma!=='string' || !/^[a-f0-9]{64}$/.test(e.firma)) continue;
      const n=Buffer.byteLength(e.datos);
      if (n>250000 || (bytes+=n)>3000000) continue;
      if (!timingSafeEqual(createHmac('sha256',clave).update(e.datos).digest(),Buffer.from(e.firma,'hex'))) continue;
      let d;
      try { d=JSON.parse(e.datos); } catch { continue; }
      const id=codigoActaMeritos({codigoActa:d?.codigoActa});
      if (!id || d.version!==1 || !d.actaLocal || !d.actaVisitante) continue;
      if (firmadas.has(id) && firmadas.get(id).datos!==e.datos) conflictos.add(id);
      firmadas.set(id,{datos:e.datos,d});
    }
  }
  const existentes=new Set(docs.map(doc=>codigoActaMeritos(doc.data())).filter(Boolean));
  const partidos=docs.map(doc=>{
    const original=doc.data(), codActa=codigoActaMeritos(original);
    const p={...original,codActa};
    const d=firmadas.get(codActa)?.d;
    if (!d || conflictos.has(codActa) || (p.fuenteActa==='Acta oficial FFCV' && golesParaEstadisticas(p))) return p;
    const lado=String(p.condicion||'').trim().toLowerCase();
    const rival=lado==='local'?'visitante':'local';
    const fecha=fechaReto(p.fecha||p.fechaPartido||p.fechaISO);
    if (!fecha || !['local','visitante'].includes(lado) || !club(d.equiposOficiales?.[lado]) ||
        !d.equiposOficiales[rival] || club(d.equiposOficiales[rival]) ||
        (d.metadatos?.fecha && fechaReto(d.metadatos.fecha)!==fecha) ||
        marcador(p.resultado)!==marcador(d.resultado)) return p;
    const candidato={...p,fuenteActa:'Acta oficial FFCV',actaLocal:d.actaLocal,actaVisitante:d.actaVisitante,
      goleadores:d.goleadores,goleadoresContrastadosFfcv:true,actaMarcadorConsultado:d.resultado};
    return golesParaEstadisticas(candidato)?candidato:p;
  });
  for(const [id,{d}] of firmadas){
    if(existentes.has(id)||conflictos.has(id))continue;
    const p=partidoDesdeActaFirmada(d);
    if(p)partidos.push(p);
  }
  return partidos;
}

export function candidatosActa(p) {
  const lado=String(p.condicion||'').trim().toLowerCase();
  const equipo=lado==='local'?p.actaLocal:p.actaVisitante;
  const lista=[equipo?.titulares,equipo?.suplentes].filter(Array.isArray).flat();
  const goles=golesParaEstadisticas(p)?.[lado]||[];
  const candidatos=[...lista];
  for (const gol of goles) {
    const dorsal=dorsalGoleadorNormalizado(gol.dorsal);
    if (!gol.ownGoal && dorsal && !lista.some(f=>dorsalGoleadorNormalizado(f?.dorsal)===dorsal)) candidatos.push(gol);
  }
  return candidatos.filter(f=>f?.nombre && dorsalGoleadorNormalizado(f.dorsal)!=='').map(f=>({
    nombre:String(f.nombre).split(',').reverse().join(' ').trim().replace(/\s+/g,' '),
    dorsal:dorsalGoleadorNormalizado(f.dorsal)
  }));
}

// No resolver un dorsal compartido entre dos nombres incompatibles.
export function nombreUnicoActas(nombres) {
  const lista=[...new Set(nombres)].sort((a,b)=>b.length-a.length);
  const completo=lista[0];
  if (!completo || nombreGoleadorNormalizado(completo).split(' ').filter(t=>t.length>1).length<2) return '';
  return lista.every(n=>nombreAbreviadoCompatible(n,completo))?completo:'';
}
