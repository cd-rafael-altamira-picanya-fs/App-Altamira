// Selección estable para borradores: no depende del orden de la lista.
export function jugadoresCertificables(perfiles){
  if(!Array.isArray(perfiles))return [];
  const elegibles=perfiles.filter(p=>p?.rol==='Jugador'&&!p.gestionProfileId&&typeof p.nombre==='string'&&p.nombre.trim()&&typeof p.id==='string'&&p.id.trim());
  const conteos=new Map();
  for(const p of perfiles){if(typeof p?.id==='string'&&p.id.trim())conteos.set(p.id,(conteos.get(p.id)||0)+1);}
  return elegibles.filter(p=>conteos.get(p.id)===1);
}
export function seleccionarJugadorCertificado(perfiles,id){
  if(typeof id!=='string'||!id.trim())return null;
  return jugadoresCertificables(perfiles).find(p=>p.id===id)||null;
}
