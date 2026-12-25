// Cálculo puro de hitos: no crea cuentas ni escribe en Firebase.
export function calcularHitosGoleadores(registros) {
  const jugadores = new Map(), conflictos = new Set();
  for (const r of registros || []) {
    if (!r?.identidad?.clave || !r.temporada || !r.acta || !Number.isInteger(r.goles) || r.goles < 0) continue;
    const clave = JSON.stringify([r.temporada, r.identidad.clave]);
    if (!jugadores.has(clave)) jugadores.set(clave, {identidad:r.identidad, temporada:r.temporada, actas:new Map()});
    const grupo = jugadores.get(clave);
    const acta = String(r.acta);
    if (grupo.actas.has(acta) && grupo.actas.get(acta) !== r.goles) conflictos.add(clave);
    grupo.actas.set(acta,r.goles);
  }
  return [...jugadores].filter(([clave])=>!conflictos.has(clave)).map(([,g])=>{
    const goles = [...g.actas.values()].reduce((a,b)=>a+b,0);
    return {identidad:g.identidad,temporada:g.temporada,goles,actas:g.actas.size,hitos:[1,5,10,15,20].filter(n=>goles>=n)};
  });
}
