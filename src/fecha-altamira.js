export const fechaIsoLocal = (d = new Date()) => [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function fechaIsoValida(v,min,max) {
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||v.startsWith('0000'))return false;
 const d=new Date(v+'T12:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v&&(!min||v>=min)&&(!max||v<=max);
}
export function fechaMadrid(ahora=new Date()){
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(ahora);
}
export function edadNacimiento(v,ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 if(!fechaIsoValida(v,undefined,hoy))return null;
 const edad=Number(hoy.slice(0,4))-Number(v.slice(0,4))-(hoy.slice(5)<v.slice(5)?1:0);
 return edad>=0&&edad<=120?edad:null;
}

export function nacimientoValido(v,ahora=new Date()){return edadNacimiento(v,ahora)!==null;}
