// El alcance es solo una clave de interfaz. La autorización se comprueba en el servidor.
export function claveLecturaAvisos(usuario, perfil, iniciada) {
  if (!iniciada || !usuario?.uid || (!perfil?.id && !perfil?.gestionProfileId)) return '';
  return JSON.stringify([usuario.uid, String(perfil.gestionProfileId||''), String(perfil.id||'')]);
}
export function avisosDeAlcance(lectura, clave) {
  return clave && lectura?.clave===clave && lectura.estado==='ok' && Array.isArray(lectura.avisos) ? lectura.avisos : [];
}
export async function consultarAvisosSeguros({usuario,perfilId='',signal,fetchImpl=fetch}) {
  if (!usuario?.uid) throw new Error('Inicia sesión con tu cuenta verificada.');
  const token=await usuario.getIdToken();
  if (signal?.aborted) throw new Error('Consulta cancelada.');
  const res=await fetchImpl('/api/historial-jugadores?tipo=avisos-club-seguros&perfilId='+encodeURIComponent(String(perfilId)), {
    method:'GET', credentials:'same-origin', cache:'no-store',signal,
    headers:{Authorization:'Bearer '+token}
  });
  const cuerpo=await res.json().catch(()=>({}));
  if(res.status===403) throw new Error('Noticias reservadas a fichas vinculadas y gestión autorizada.');
  if(!res.ok||cuerpo.ok!==true||!Array.isArray(cuerpo.avisos)) throw new Error('No se pudieron consultar los avisos del club.');
  return cuerpo.avisos;
}

export async function escribirAvisoSeguro({usuario,datos,fetchImpl=fetch}) {
  if (!usuario?.uid) throw new Error('Inicia sesión con tu cuenta de gestión.');
  const token=await usuario.getIdToken();
  const res=await fetchImpl('/api/historial-jugadores',{
    method:'POST', credentials:'same-origin', cache:'no-store',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
    body:JSON.stringify({...datos,action:'guardar-aviso-club-seguro'})
  });
  const cuerpo=await res.json().catch(()=>({}));
  if(!res.ok||cuerpo.ok!==true||cuerpo.correoEnviado!==false||!['creado','editado','duplicado'].includes(cuerpo.estado))throw new Error(cuerpo.error||'El servidor no ha confirmado el guardado del aviso.');
  return cuerpo;
}
