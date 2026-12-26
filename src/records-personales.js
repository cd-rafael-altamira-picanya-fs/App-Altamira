// Recibe estadísticas verificadas de un único jugador, una fila por temporada.
export function recordsPersonales(temporadas=[]){
  const filas=Array.isArray(temporadas)?temporadas:[];
  const resultado=[];
  for(const [campo,titulo,icono] of [['goles','Más goles en una temporada','⚽'],['partidos','Más partidos en una temporada','👟'],['asistencias','Más asistencias en una temporada','🤝']]){
    const validas=filas.filter(f=>f?.temporada&&f[campo]!=null&&f[campo]!==''&&Number.isSafeInteger(Number(f[campo]))&&Number(f[campo])>0);
    if(!validas.length)continue;
    const max=Math.max(...validas.map(f=>Number(f[campo])));
    resultado.push({campo,titulo,icono,valor:max,temporadas:[...new Set(validas.filter(f=>Number(f[campo])===max).map(f=>String(f.temporada)))].sort().reverse()});
  }
  return resultado;
}
