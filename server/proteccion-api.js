// Respuestas de API de gestión: nunca se almacenan en cachés compartidas.
export function protegerRespuestaApi(res){
 res.setHeader('Cache-Control','private, no-store, max-age=0');
 res.setHeader('Vary','Cookie, Authorization');
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
}
// No registrar mensajes, pilas, credenciales ni datos de solicitudes.
export function codigoErrorSeguro(error){
 const code=typeof error?.code==='string'?error.code:'';
 return /^(auth\/[a-z-]{1,60}|[A-Z_]{1,50})$/.test(code)?code:'ERROR_INTERNO';
}

// Defensa adicional de navegador. Las credenciales y los permisos siguen
// siendo obligatorios; los clientes no navegador conservan su autenticación.
export function solicitudMutacionPermitida(req){
 const method=String(req.method||'').toUpperCase();
 if(!['POST','PUT','PATCH','DELETE'].includes(method))return true;
 const h=req.headers||{};
 const site=h['sec-fetch-site'];
 if(site!==undefined&&site!=='same-origin'&&site!=='none')return false;
 if(h.origin!==undefined){
  if(typeof h.origin!=='string'||typeof h.host!=='string')return false;
  try{
   const origen=new URL(h.origin),destino=new URL('https://'+h.host);
   if(!['http:','https:'].includes(origen.protocol)||origen.origin!==h.origin||origen.host!==destino.host)return false;
   if(origen.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(origen.hostname))return false;
  }catch{return false;}
 }
 return true;
}
