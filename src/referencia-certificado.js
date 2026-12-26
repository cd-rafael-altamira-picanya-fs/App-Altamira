// Referencia del registro, no firma digital ni prueba de autenticidad.
export function referenciaCertificado(premio){
 if(!premio?.id||premio.archivado||premio.retirado||premio.privado||premio.visible===false||premio.premioPersistido===false||premio.calculadoLocal)return null;
 const id=String(premio.id);
 if(!/^[a-zA-Z0-9_-]{1,180}$/.test(id))return null;
 return id;
}
