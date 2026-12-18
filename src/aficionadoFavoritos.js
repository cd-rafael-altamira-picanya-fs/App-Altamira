// Preferencias locales; no conceden acceso a datos privados ni crean cuentas.
export const equiposFavoritosDisponibles=Object.freeze(["Benjamín","Alevín","Juvenil","Valenta"]);
export function normalizarFavoritos(favoritos=[]){
 if(!Array.isArray(favoritos))throw new Error("Preferencias no válidas.");
 return equiposFavoritosDisponibles.filter(e=>favoritos.includes(e));
}
export function alternarFavorito(favoritos,equipo){
 if(!equiposFavoritosDisponibles.includes(equipo))throw new Error("Equipo no válido.");
 const actuales=normalizarFavoritos(favoritos);
 return normalizarFavoritos(actuales.includes(equipo)?actuales.filter(e=>e!==equipo):[...actuales,equipo]);
}
// Recibe exclusivamente partidos procedentes de una fuente pública autorizada.
export function filtrarPartidosPublicos(partidosPublicos,favoritos){
 const equipos=normalizarFavoritos(favoritos);
 return partidosPublicos.filter(p=>equipos.includes(p.categoria)).map(p=>({id:p.id,categoria:p.categoria,local:p.local,visitante:p.visitante,fecha:p.fecha,estado:p.estado}));
}
