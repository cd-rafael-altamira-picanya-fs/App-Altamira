import {categoriaEscolar,temporadaEncuentro,claveResultadoInterno} from './resultados-internos.js';

// Datos comprobados públicamente el 29/12/2026. No son un feed en directo.
export const FUENTES_ESCOLARES = Object.freeze([
 {categoria:'benjamin',temporada:'2026/27',fecha:'2026-11-13',hora:'19:30',jornadaFuente:2,local:"S.D. San Pedro Pascual 'A'",visitante:'C.D. Juan Comenius',golesLocal:1,golesVisitante:11,fuente:'Futbuteo',fuenteUrl:'https://futbuteo.com/valencia/partido/509730'},
 {categoria:'benjamin',temporada:'2026/27',fecha:'2026-11-14',hora:'09:00',jornadaFuente:2,local:"Edelweiss School 'A'",visitante:"C.E. La Anunciación 'A'",golesLocal:6,golesVisitante:4,fuente:'Futbuteo',fuenteUrl:'https://futbuteo.com/valencia/partido/509727'},
 {categoria:'alevin',temporada:'2026/27',fecha:'2026-11-13',hora:'18:30',jornadaFuente:2,local:"S.D. San Pedro Pascual 'A'",visitante:"C.D. Juan Comenius 'A'",golesLocal:7,golesVisitante:3,fuente:'Futbuteo',fuenteUrl:'https://futbuteo.com/valencia/partido/509666'},
 {categoria:'alevin',temporada:'2026/27',fecha:'2026-11-21',hora:'10:45',jornadaFuente:3,local:"C.D. Rafael Altamira Picanya 'A'",visitante:"S.D. San Pedro Pascual 'A'",golesLocal:2,golesVisitante:9,fuente:'Futbuteo',fuenteUrl:'https://futbuteo.com/valencia/partido/833062'},
 {categoria:'benjamin',temporada:'2026/27',fecha:'2026-11-21',hora:'12:00',jornadaFuente:3,local:'C.D. Rafael Altamira Picanya',visitante:"S.D. San Pedro Pascual 'A'",golesLocal:2,golesVisitante:12,fuente:'Futbuteo',fuenteUrl:'https://futbuteo.com/valencia/partido/833126'}
]);
const normal=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const equipo=v=>normal(v).replace(/^(cdrafaelaltamirapicanya)a$/,'$1');
function fecha(v){
 const s=String(v??'').trim();
 const iso=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T| )/.exec(s);
 const eu=/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:$| )/.exec(s);
 if(!iso&&!eu)return '';
 const [y,m,d]=iso?[iso[1],iso[2],iso[3]]:[eu[3],eu[2],eu[1]];
 return y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0');
}
export function propuestasExternas({temporada,categoria,partidos=[],registros=[],fuentes=FUENTES_ESCOLARES}){
 const cat=categoriaEscolar(categoria);
 if(temporada!=='2026/27'||!cat)return [];
 return fuentes.filter(f=>f.temporada===temporada&&f.categoria===cat).map(f=>{
  const c=partidos.filter(p=>temporadaEncuentro(p)===temporada&&(!p.categoria||categoriaEscolar(p.categoria)===cat)&&fecha(p.fecha||p.fechaPartido||p.fechaHora||p.fechaISO)===f.fecha&&equipo(p.local)===equipo(f.local)&&equipo(p.visitante)===equipo(f.visitante)&&['jugado','jugados','finalizado','disputado'].includes(normal(p.estado))&&!p.estadoFederativoEspecial&&Number.isSafeInteger(Number(p.jornada))&&Number(p.jornada)>0);
  // Nunca se fuerza una jornada externa ni se reutiliza el resultado de otra categoría.
  if(c.length!==1)return {...f,estado:c.length?'ambigua':'sin-coincidencia',fila:null};
  const p=c[0],fila={jornada:Number(p.jornada),local:p.local,visitante:p.visitante,golesLocal:f.golesLocal,golesVisitante:f.golesVisitante,fuente:f.fuente,fuenteUrl:f.fuenteUrl,fechaFuente:f.fecha};
  const previo=registros.find(r=>claveResultadoInterno(r)===claveResultadoInterno(fila));
  return {...f,estado:previo?(previo.golesLocal===fila.golesLocal&&previo.golesVisitante===fila.golesVisitante?'registrada':'conflicto'):'disponible',fila};
 });
}

export function fuenteExternaValida(fila,categoria,temporada){
 if(!fila.fuente)return true;
 return FUENTES_ESCOLARES.some(f=>f.categoria===categoriaEscolar(categoria)&&f.temporada===temporada&&f.fuente===fila.fuente&&f.fuenteUrl===fila.fuenteUrl&&f.fecha===fila.fechaFuente&&equipo(f.local)===equipo(fila.local)&&equipo(f.visitante)===equipo(fila.visitante)&&f.golesLocal===fila.golesLocal&&f.golesVisitante===fila.golesVisitante);
}
