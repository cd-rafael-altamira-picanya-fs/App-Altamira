// Distinciones verificadas con actas guardadas; criterios explícitos y conservadores.
export const LEGENDARIOS=Object.freeze({
 'legendario-tres-hattricks':'Tres hat-tricks en tres actas distintas de la temporada.',
 'legendario-debut-gol':'Debut acreditado por Directiva y gol propio verificado en el acta.',
 'legendario-cinco-temporadas':'Cinco temporadas distintas con reconocimiento de temporada completada.'
});
export const SORPRESAS=Object.freeze({
 'sorpresa-relampago':'Gol propio en los dos primeros minutos.',
 'sorpresa-decisivo':'Gol propio que rompe el empate, desde el minuto 35, en una victoria federada por un gol.',
 'sorpresa-union':'Acción de unión acreditada por el responsable.',
 'sorpresa-recuperacion':'Mejora deportiva acreditada por el responsable, sin datos de salud.',
 'sorpresa-precision':'Acción técnica de precisión acreditada por el responsable, sin inventar estadísticas.'
});
const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').trim().split(/\s+/).sort().join(' ');
export function secuenciaGolesOficial(p,evidencia){
 if(!evidencia||!Array.isArray(p?.goleadores?.local)||!Array.isArray(p?.goleadores?.visitante))return null;
 const lado=String(p.condicion||'').toLowerCase(),eventos=[];
 for(const origen of ['local','visitante'])for(const g of p.goleadores[origen]){
  if(!g||!normal(g.nombre))return null;
  const marcas=String(g.minutos||'').split(',').map(m=>m.trim().replace(/['’′]$/,''));
  if(marcas.some(m=>!/^\d{1,2}$/.test(m)||Number(m)>120))return null;
  const favor=g.ownGoal?origen!==lado:origen===lado;
  for(const m of marcas)eventos.push({minuto:Number(m),favor,propio:!g.ownGoal&&origen===lado,nombre:normal(g.nombre)});
 }
 if(eventos.filter(g=>g.favor).length!==evidencia.gf||eventos.filter(g=>!g.favor).length!==evidencia.gc)return null;
 return eventos.sort((a,b)=>a.minuto-b.minuto);
}
export function sorpresaVerificada(id,p,evidencia,jugador){
 if(!evidencia||!jugador||evidencia.participacion==='no_disputada')return false;
 if(['sorpresa-union','sorpresa-recuperacion','sorpresa-precision'].includes(id))return evidencia.participacion==='confirmada';
 const eventos=secuenciaGolesOficial(p,evidencia),nombre=normal(jugador.nombre);
 if(!eventos||!nombre||!Number.isInteger(evidencia.goles)||evidencia.goles<1)return false;
 if(id==='sorpresa-relampago')return eventos.some(g=>g.propio&&g.nombre===nombre&&g.minuto<=2);
 if(id==='sorpresa-decisivo'){
  if(!['juvenil','valenta'].includes(evidencia.categoria)||evidencia.gf-evidencia.gc!==1||eventos.some(g=>g.minuto>40))return false;
  const ultimo=eventos.at(-1);
  return Boolean(ultimo&&ultimo.minuto>=35&&ultimo.propio&&ultimo.nombre===nombre&&eventos.filter(g=>g.minuto===ultimo.minuto).length===1);
 }
 return false;
}
