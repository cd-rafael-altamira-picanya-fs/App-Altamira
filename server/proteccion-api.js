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
