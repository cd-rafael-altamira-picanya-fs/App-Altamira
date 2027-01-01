import {createHash,createHmac,timingSafeEqual} from 'node:crypto';
import {clavesPremiosActa,esMedallaDeTrayectoria,claveMedallaPeriodo,hitosAutomaticosActas} from '../src/medallas-automaticas.js';
import {codigoActaMeritos} from './codigo-acta-meritos.js';
import {fechaReto,temporadaReto} from './retos-altamira.js';
import {extraerEvidenciaRecord} from './records-altamira.js';
import {categoriaConvocatoria} from './convocatorias.js';
import {coincideEquipoFederativoFfcv} from '../src/identidad-ffcv.js';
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
  if(d.soloParticipacionEscolar===true){
    const cat=categoriaConvocatoria(categoria).split('|')[0];
    if(!['benjamin','alevin'].includes(cat)||marcador(d.resultado)!=='0-0'||d.goleadores!==null||marcador(m.resultadoCalendario)!=='0-0')return null;
    p.goleadoresContrastadosFfcv=false;
    p.criterioClubEscolar=d.criterioClubEscolar===true;
    const e=extraerEvidenciaRecord(p,cat,temporadaReto(fecha),fecha,null,{soloParticipacionEscolar:true});
    return e?.soloParticipacion?p:null;
  }
  return golesParaEstadisticas(p)?p:null;
}

// Solo se llama tras contrastar el acta con el calendario oficial del club.
// La alineación escolar puede ser acreditable aunque falte el marcador real,
// la cronología de goles o parte del acta rival.
export function datosEscolaresParaFirma(codigoActa,lectura,metadatosVerificados){
  if(!metadatosVerificados||marcador(metadatosVerificados.resultadoCalendario)!=='0-0'||!/^\d{1,20}$/.test(String(codigoActa)))return null;
  if(lectura.resultado&&marcador(lectura.resultado)!=='0-0')return null;
  const d={version:1,codigoActa:String(codigoActa),equiposOficiales:lectura.equiposOficiales,resultado:'0-0',goleadores:null,actaLocal:lectura.actaLocal||null,actaVisitante:lectura.actaVisitante||null,metadatos:metadatosVerificados,soloParticipacionEscolar:true,criterioClubEscolar:true};
  return partidoDesdeActaFirmada(d)?d:null;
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
      if (!id || d.version!==1 || (d.soloParticipacionEscolar===true?!partidoDesdeActaFirmada(d):!d.actaLocal||!d.actaVisitante)) continue;
      if (firmadas.has(id) && firmadas.get(id).datos!==e.datos) conflictos.add(id);
      firmadas.set(id,{datos:e.datos,d});
    }
  }
  const existentes=new Set(docs.map(doc=>codigoActaMeritos(doc.data())).filter(Boolean));
  const partidos=docs.map(doc=>{
    const original=doc.data(), codActa=codigoActaMeritos(original);
    const p={...original,codActa};
    // La autorización solo procede de una evidencia del servidor, no de documentos existentes.
    delete p.criterioClubEscolar;
    const d=firmadas.get(codActa)?.d;
    if (!d || conflictos.has(codActa)) return p;
    if(d.soloParticipacionEscolar===true){
      const verificado=partidoDesdeActaFirmada(d);
      if(!verificado||categoriaConvocatoria(p.categoria)!==categoriaConvocatoria(verificado.categoria)||fechaReto(p.fecha||p.fechaPartido||p.fechaISO)!==verificado.fecha||
        marcador(p.resultado)!=='0-0'||String(p.condicion||'').trim().toLowerCase()!==verificado.condicion||!['jugado','jugados'].includes(p.estado)||p.estadoFederativoEspecial||/descansa|aplaz|suspend|cancel|anulad/i.test(String(p.estadoFederativoOriginal||'')+' '+String(p.rival||''))||
        (p.jornada&&Number(p.jornada)!==Number(verificado.jornada))||
        (p.local&&!coincideEquipoFederativoFfcv(p.local,verificado.local))||(p.visitante&&!coincideEquipoFederativoFfcv(p.visitante,verificado.visitante))||
        (p.rival&&!coincideEquipoFederativoFfcv(p.rival,verificado.rival)))return p;
      return {...p,criterioClubEscolar:verificado.criterioClubEscolar,fuenteActa:verificado.fuenteActa,actaLocal:verificado.actaLocal,actaVisitante:verificado.actaVisitante,goleadores:null,goleadoresContrastadosFfcv:false,actaMarcadorConsultado:'0-0'};
    }
    if(p.fuenteActa==='Acta oficial FFCV' && golesParaEstadisticas(p))return p;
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

// Dorsal de partido, no identificador permanente. Un nombre incompleto
// nunca se convierte por sí solo en una identidad de otra convocatoria.
export function nombreCompletoActas(nombre){
  const tokens=nombreGoleadorNormalizado(nombre).split(' ').filter(Boolean);
  return tokens.length>=2&&tokens.every(t=>t.length>1);
}
export function separarNombresDorsal(nombres){
  const unico=nombreUnicoActas(nombres);
  if(unico)return [{nombre:unico,exacto:false}];
  const completos=new Map();
  for(const n of nombres){
    if(!nombreCompletoActas(n))return [];
    completos.set(nombreGoleadorNormalizado(n),n);
  }
  const lista=[...completos.values()];
  if(lista.some((n,i)=>lista.some((otro,j)=>i!==j&&nombreAbreviadoCompatible(n,otro))))return [];
  return lista.map(nombre=>({nombre,exacto:true}));
}
export function dorsalExactoEnActa(p,nombre){
  if(!nombreCompletoActas(nombre))return {estado:'sin-coincidencia'};
  const n=nombreGoleadorNormalizado(nombre), candidatos=candidatosActa(p);
  const coincidencias=candidatos.filter(c=>nombreGoleadorNormalizado(c.nombre)===n);
  if(!coincidencias.length)return {estado:'sin-coincidencia'};
  const numeros=[...new Set(coincidencias.map(c=>c.dorsal))];
  if(numeros.length!==1||candidatos.some(c=>c.dorsal===numeros[0]&&nombreGoleadorNormalizado(c.nombre)!==n))return {estado:'ambiguo'};
  return {estado:'exacto',dorsal:numeros[0]};
}

// La consulta respeta el orden del nombre. Para los nuevos documentos elegimos
// siempre la misma clave, incluso si otra acta trae los apellidos delante.
export function prepararPremiosActa(nombre,categoria,dorsal){
  const claves=clavesPremiosActa(nombre,categoria,dorsal);
  const playerKey=claves[0];
  const claveNuevosHitos=[...claves].sort()[0];

  function calcularReconocimientos({temporada,evidencias,repetidas,historicas}){
    const actas=[...evidencias].filter(([a])=>!repetidas.has(a)).map(([,e])=>e)
      .concat(historicas.filter(e=>!repetidas.has(e.acta)));
    return hitosAutomaticosActas(actas,temporada).map(h=>{
      const periodo=esMedallaDeTrayectoria(h.medallaId)?'trayectoria':temporada;
      const clave=JSON.stringify([claveNuevosHitos,periodo,claveMedallaPeriodo(h)]);
      const id='auto-ffcv-'+createHash('sha256').update(clave).digest('hex').slice(0,32);
      return {...h,temporada:h.temporada||temporada,origen:'automatico',
        jugadorNombre:nombre,categoria,dorsal,soloLectura:true,playerKey,id};
    });
  }
  return {claves,playerKey,calcularReconocimientos};
}
