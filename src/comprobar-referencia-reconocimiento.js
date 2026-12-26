export function extraerReferenciaReconocimiento(valor){
 const texto=String(valor??'').trim();
 const referencia=texto.replace(/^ALTAMIRA:RECONOCIMIENTO:/,'');
 return /^[a-zA-Z0-9_-]{1,180}$/.test(referencia)?referencia:null;
}
export function estadoReconocimientoRegistrado(registro){
 if(!registro||registro.archivado||registro.retirado||registro.privado||registro.visible===false||registro.premioPersistido===false||registro.calculadoLocal)return 'no-verificable';
 return 'registrado';
}
