const VACIO=Object.freeze({plantilla:Object.freeze([]),perfiles:Object.freeze([]),alcance:''});
export function fichasDeAlcance(lectura,clave){
  return clave&&lectura?.clave===clave&&lectura.estado==='ok'&&Array.isArray(lectura.plantilla)&&Array.isArray(lectura.perfiles)?lectura:VACIO;
}
export async function consultarFichasSeguras({usuario,perfilId='',signal,fetchImpl=fetch}){
  if(!usuario?.uid)throw new Error('Inicia sesión con tu cuenta verificada.');
  const token=await usuario.getIdToken();
  if(signal?.aborted)throw new Error('Consulta cancelada.');
  const res=await fetchImpl('/api/historial-jugadores?tipo=fichas-club-seguras&perfilId='+encodeURIComponent(String(perfilId)),{
    method:'GET',credentials:'same-origin',cache:'no-store',signal,headers:{Authorization:'Bearer '+token}
  });
  const cuerpo=await res.json().catch(()=>({}));
  if(signal?.aborted)throw new Error('Consulta cancelada.');
  if(res.status===403)throw new Error('No tienes permiso para consultar esta ficha.');
  if(res.status===409)throw new Error('El listado requiere paginación.');
  if(!res.ok||cuerpo.ok!==true||!['gestion','equipo','propio'].includes(cuerpo.alcance)||!Array.isArray(cuerpo.plantilla)||!Array.isArray(cuerpo.perfiles))throw new Error('No se pudieron consultar las fichas del club.');
  if(cuerpo.alcance==='propio'&&cuerpo.plantilla.length!==0)throw new Error('Respuesta de fichas no válida.');
  return {alcance:cuerpo.alcance,plantilla:cuerpo.plantilla,perfiles:cuerpo.perfiles};
}
