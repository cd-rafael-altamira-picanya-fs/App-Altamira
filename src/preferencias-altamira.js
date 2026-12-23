export const CLAVE_PREFERENCIAS='altamira_preferencias_dispositivo_v2';
export const CLAVE_ANTERIOR='altamira_preferencias_dispositivo_v1';
export const EVENTO_PREFERENCIAS='altamira-preferencias-cambio';
export const PREFERENCIAS_INICIALES=Object.freeze({texto:100,contraste:false,reducirMovimiento:false});
export const ACCESOS_ALTAMIRA=Object.freeze([
 {id:'partidos',titulo:'Partidos'},{id:'marcadores',titulo:'Resultados'},{id:'calendario',titulo:'Calendario'},{id:'liga',titulo:'Clasificación'},{id:'avisos',titulo:'Noticias'},{id:'plantilla',titulo:'Plantilla'},{id:'premios',titulo:'Premios'},{id:'perfil',titulo:'Mi perfil'},{id:'patrocinadores',titulo:'Colaboradores'}
].map(a=>Object.freeze(a)));
export const ACCESOS_INICIALES=Object.freeze(['partidos','marcadores','calendario','avisos']);
export function validarPreferencias(p){
 return {texto:[100,115,130,150].includes(p?.texto)?p.texto:100,contraste:p?.contraste===true,reducirMovimiento:p?.reducirMovimiento===true};
}
export function validarAccesos(ids,permitidos=ACCESOS_ALTAMIRA.map(a=>a.id)){
 return [...new Set((Array.isArray(ids)?ids:[]).filter(id=>typeof id==='string'&&permitidos.includes(id)))].slice(0,8);
}
export function leerPreferencias(storage){
 try{const actual=storage.getItem(CLAVE_PREFERENCIAS);if(actual)return validarPreferencias(JSON.parse(actual));const anterior=JSON.parse(storage.getItem(CLAVE_ANTERIOR)||'{}');return validarPreferencias(anterior?.accesibilidad);}catch{return validarPreferencias(null);}
}
export function guardarPreferencias(storage,datos){
 try{storage.setItem(CLAVE_PREFERENCIAS,JSON.stringify(validarPreferencias(datos)));return true;}catch{return false;}
}
// Sólo preferencias no sensibles; el identificador de almacenamiento se deriva de la identidad activa, no de nombres/correos.
export async function claveFavoritos(uid,perfil,calcular=async texto=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(texto))),v=>v.toString(16).padStart(2,'0')).join('')){
 if(typeof uid!=='string'||!uid||uid.length>128||typeof perfil!=='string'||!perfil||perfil.length>100)return '';
 return 'altamira_favoritos_v2_'+await calcular(JSON.stringify([uid,perfil]));
}
export function leerFavoritos(storage,clave,permitidos){
 try{const raw=clave&&storage.getItem(clave);return validarAccesos(raw?JSON.parse(raw):ACCESOS_INICIALES,permitidos);}catch{return validarAccesos(ACCESOS_INICIALES,permitidos);}
}
export function guardarFavoritos(storage,clave,ids,permitidos){
 if(!clave)return false;try{storage.setItem(clave,JSON.stringify(validarAccesos(ids,permitidos)));return true;}catch{return false;}
}
