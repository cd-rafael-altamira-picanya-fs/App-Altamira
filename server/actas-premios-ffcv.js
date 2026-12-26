import {createHmac,timingSafeEqual} from 'node:crypto';
import {codigoActaMeritos} from './codigo-acta-meritos.js';
import {fechaReto} from './retos-altamira.js';
import {golesParaEstadisticas} from '../src/estadisticas-ffcv.js';
import {dorsalGoleadorNormalizado,nombreGoleadorNormalizado,nombreAbreviadoCompatible} from './hitos-goleadores.js';

const marcador = s => String(s||'').replace(/\s/g,'').replace(/[–—:]/g,'-');
const club = s => /\brafael\s+altamira\b/.test(String(s||'').toLowerCase());

// Las copias del navegador solo completan un encuentro del calendario del servidor.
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
  return docs.map(doc=>{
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
