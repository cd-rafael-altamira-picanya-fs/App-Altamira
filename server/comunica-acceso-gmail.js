// Renovación OAuth exclusivamente para operaciones de Comunica ya autorizadas.
export async function accesoGmailComunica({db,env=process.env,fetchImpl=fetch}){
 if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||env.COMUNICA_ENVIO_HABILITADO!=='true')throw Error('Envío deshabilitado');
 const clientId=env.GMAIL_OAUTH_CLIENT_ID,clientSecret=env.GMAIL_OAUTH_CLIENT_SECRET;
 if(!clientId||!clientSecret)throw Error('OAuth no configurado');
 const snap=await db.collection('configuracion_privada').doc('gmail_oauth').get();
 const d=snap.data();
 if(!snap.exists||d?.conectado!==true||typeof d.refreshToken!=='string'||!d.refreshToken||String(d.email||'').trim().toLowerCase()!=='texterdgc@gmail.com')throw Error('Conexión no disponible');
 const c=new AbortController();const timer=setTimeout(()=>c.abort(),10000);
 try{
  const r=await fetchImpl('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,refresh_token:d.refreshToken,grant_type:'refresh_token'}),signal:c.signal,redirect:'error'});
  if(!r.ok)throw Error('OAuth no disponible');
  const t=await r.json();
  if(typeof t?.access_token!=='string'||!t.access_token.trim()||/[\r\n]/.test(t.access_token)||String(t.token_type||'').toLowerCase()!=='bearer')throw Error('Acceso OAuth inválido');
  if(typeof t.scope==='string'&&!t.scope.split(/\s+/).includes('https://www.googleapis.com/auth/gmail.send'))throw Error('Permiso de envío no disponible');
  return t.access_token;
 }catch{throw Error('No se pudo renovar el acceso de Gmail');}
 finally{clearTimeout(timer);}
}
