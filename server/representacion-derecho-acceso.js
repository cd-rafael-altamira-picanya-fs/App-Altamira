// Validación específica para el artículo 15. No concede acceso directo a datos.
// Todos los registros, salvo el UID autenticado, deben proceder del servidor.
export function representanteAccesoValido({uid,perfil,edad,autorizacion,ahora=Date.now()}={}){
 if(typeof uid!=='string'||!uid||perfil?.rol!=='Jugador'||!perfil.authUid||perfil.authUid===uid||perfil.gestionProfileId)return false;
 if(!Number.isInteger(edad)||edad<0||edad>=18)return false;
 return Boolean(autorizacion?.finalidad==='derecho_acceso_art15'&&
 autorizacion.estado==='vigente'&&autorizacion.representanteUid===uid&&
 autorizacion.jugadorUid===perfil.authUid&&autorizacion.perfilId===perfil.id&&
 typeof autorizacion.revisionId==='string'&&autorizacion.revisionId.length>0&&
 Number.isSafeInteger(autorizacion.caducaEnMs)&&autorizacion.caducaEnMs>ahora);
}
