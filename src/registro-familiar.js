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
