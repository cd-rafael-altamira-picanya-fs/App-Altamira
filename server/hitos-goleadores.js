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


// Solo nombres oficiales incluidos en la evidencia firmada; no usar etiquetas del cliente.
export function ladoAltamiraEvidencia(evidencia) {
  const normal = v => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const esClub = v => /\brafael altamira picanya\b/.test(normal(v));
  const local = esClub(evidencia?.equiposOficiales?.local);
  const visitante = esClub(evidencia?.equiposOficiales?.visitante);
  return local === visitante ? null : local ? 'local' : 'visitante';
}


// Extraer exclusivamente los goles propios del lado acreditado.
export function golesAltamiraEvidencia(evidencia) {
  const lado = ladoAltamiraEvidencia(evidencia);
  if (!lado || !Array.isArray(evidencia?.goleadores?.[lado])) return [];
  return evidencia.goleadores[lado].filter(g=>g && typeof g.nombre==='string' && g.nombre.trim() && !g.ownGoal);
}


// Clave de comparación de nombres oficiales, sin depender de tildes ni orden.
export function nombreGoleadorNormalizado(nombre) {
  return String(nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean).sort().join(' ');
}


// Obtener candidatos de la alineación oficial; nunca resolver por dorsal solo.
export function candidatosAlineacionEvidencia(evidencia) {
  const lado = ladoAltamiraEvidencia(evidencia);
  if (!lado) return [];
  const equipo = lado === 'local' ? evidencia.actaLocal : evidencia.actaVisitante;
  return ['titulares','suplentes'].flatMap(k=>Array.isArray(equipo?.[k])?equipo[k]:[]).filter(p=>p && nombreGoleadorNormalizado(p.nombre));
}


// Coincidencia conservadora: cada inicial consume un token distinto y exige un apellido/nombre completo común.
export function nombreAbreviadoCompatible(a,b) {
  const x=nombreGoleadorNormalizado(a).split(' ').filter(Boolean);
  const y=nombreGoleadorNormalizado(b).split(' ').filter(Boolean);
  if(x.length<2||y.length<2||!x.some(t=>t.length>1&&y.includes(t)))return false;
  const [corto,largo]=x.length<=y.length?[x,y]:[y,x];
  const disponibles=[...largo];
  for(const t of [...corto].sort((a,b)=>b.length-a.length)){
    const i=disponibles.findIndex(v=>v===t||(t.length===1&&v.startsWith(t))||(v.length===1&&t.startsWith(v)));
    if(i<0)return false;
    disponibles.splice(i,1);
  }
  return true;
}


// Dorsal oficial canónico; no inferirlo de nombres ni de posiciones.
export function dorsalGoleadorNormalizado(valor) {
  const texto=String(valor??'').trim().replace(/^#/,'').trim();
  return /^\d{1,3}$/.test(texto)?String(Number(texto)):'';
}


// Resolver únicamente coincidencias inequívocas de nombre y dorsal oficial.
export function vincularGoleadorAlineacion(gol, candidatos) {
  const nombre=nombreGoleadorNormalizado(gol?.nombre), dorsal=dorsalGoleadorNormalizado(gol?.dorsal);
  if(!nombre)return null;
  const compatibles=(candidatos||[]).filter(p=>{
    const d=dorsalGoleadorNormalizado(p.dorsal);
    return d!==''&&(!dorsal||d===dorsal)&&nombreAbreviadoCompatible(gol.nombre,p.nombre);
  });
  const exactos=compatibles.filter(p=>nombreGoleadorNormalizado(p.nombre)===nombre);
  const seleccion=exactos.length?exactos:compatibles;
  return seleccion.length===1?seleccion[0]:null;
}


// Identidad provisional independiente de cuentas, dentro de una categoría acreditada.
export function identidadGoleadorOficial(jugador,categoria) {
  const nombre=nombreGoleadorNormalizado(jugador?.nombre);
  const dorsal=dorsalGoleadorNormalizado(jugador?.dorsal);
  const cat=String(categoria||'').trim();
  if(!['benjamin','alevin','juvenil','valenta','copa'].includes(cat)||nombre.split(' ').filter(t=>t.length>1).length<2||!dorsal)return null;
  return {clave:JSON.stringify(['acta',cat,nombre,dorsal]),nombre:jugador.nombre,dorsal,categoria:cat};
}
