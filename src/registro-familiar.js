const correoNormal=v=>String(v||'').trim().toLowerCase();
export function fichasPropiasPorId(lista,usuario){
 if(!Array.isArray(lista)||!usuario?.uid||!correoNormal(usuario.email))return [];
 const mapa=new Map(),conflictos=new Set();
 for(const p of lista){
  if(!p||typeof p.id!=='string'||!/^[a-zA-Z0-9_-]{1,180}$/.test(p.id)||p.authUid!==usuario.uid||correoNormal(p.correo)!==correoNormal(usuario.email)||p.rol!=='Jugador'||p.gestionProfileId||p.esReservaDirectiva)continue;
  if(mapa.has(p.id)){conflictos.add(p.id);continue;}
  mapa.set(p.id,p);
 }
 return [...mapa].filter(([id])=>!conflictos.has(id)).map(([,p])=>p);
}
export async function autenticarAlta({correo,clave,existente,crear,entrar,recargar}){
 if(existente){
  const c=await entrar(correo,clave);await recargar(c.user);return c;
 }
 try{return await crear(correo,clave);}
 catch(error){
  if(error?.code!=='auth/email-already-in-use')throw error;
  const c=await entrar(correo,clave);await recargar(c.user);return c;
 }
}
export async function reenviarVerificacionCuenta({correo,clave,entrar,recargar,enviar,salir}){
 let credencial;
 try{
  credencial=await entrar(correo,clave);
  await recargar(credencial.user);
  if(credencial.user.emailVerified)return 'verificado';
  await enviar(credencial.user);
  return 'solicitado';
 }finally{
  if(credencial?.user)await salir().catch(()=>{});
 }
}

// No confundir la prueba aislada con el piloto real. El interruptor del
// navegador no autoriza escrituras: el servidor debe confirmar el destino.
export function modoRegistroCliente(env,proyecto){
 if(env.VITE_ALTAMIRA_FIREBASE_AISLADO==='true')return proyecto==='altamira-pruebas'?'aislado':null;
 if(env.VITE_ALTAMIRA_REGISTRO_REAL_HABILITADO==='true'&&env.VITE_VERCEL_ENV==='preview'&&env.VITE_VERCEL_GIT_COMMIT_REF==='pruebas'&&proyecto==='cd-rafael-altamira-picanya-fs')return 'real-autorizado';
 return null;
}
export function disponibilidadRegistroCompatible({estadoOk,disponibilidad,proyecto,modo}){
 return estadoOk===true&&Boolean(modo)&&disponibilidad?.disponible===true&&disponibilidad.proyecto===proyecto&&disponibilidad.modo===modo;
}

// Las altas nuevas permanecen pendientes hasta implementar y verificar
// la aprobación de Directiva por ficha; nunca se deduce de su categoría.
export const esAltaPendiente = id => typeof id === 'string' && /^alta_[a-f0-9]{64}$/.test(id);

// Solo una confirmación recibida del servidor para la ficha y cuenta activas
// permite abandonar el formulario de alta. No se guarda en el navegador.
export function altaConfirmadaParaPerfil(estado,perfil,usuario){
 return Boolean(estado?.ok===true&&estado.estado==='confirmada'&&esAltaPendiente(perfil?.id)&&estado.id===perfil.id&&usuario?.emailVerified===true&&usuario.uid&&perfil.authUid===usuario.uid&&perfil.rol==='Jugador'&&!perfil.gestionProfileId&&!perfil.esReservaDirectiva&&correoNormal(perfil.correo)===correoNormal(usuario.email)&&correoNormal(usuario.email)&&estado.categoria&&estado.dorsal);
}
