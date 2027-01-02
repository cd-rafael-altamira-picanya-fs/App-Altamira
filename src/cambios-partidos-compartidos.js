import {CATEGORIAS_TECNICAS} from './trabajo-tecnico.js';
const etiquetas={fecha:'Fecha',hora:'Hora',pabellon:'Pabellón'};
const texto=(v,max)=>typeof v==='string'&&v.trim()&&v.length<=max&&!/[\x00-\x1f]/.test(v)?v.trim():'';
export function normalizarCambioCompartido(a){
 if(!a||!CATEGORIAS_TECNICAS.includes(a.categoria)||typeof a.id!=='string'||!a.id.startsWith(a.categoria+'|')||!texto(a.id,200)||!Array.isArray(a.cambios)||a.cambios.length<1||a.cambios.length>3)return null;
 const rival=texto(a.rival,120);if(!rival)return null;
 const vistos=new Set(),cambios=[];
 for(const x of a.cambios){if(!Object.hasOwn(etiquetas,x?.campo)||vistos.has(x.campo))return null;const antes=texto(x.antes,300),despues=texto(x.despues,300);if(!antes||!despues||antes===despues)return null;vistos.add(x.campo);cambios.push({campo:x.campo,etiqueta:etiquetas[x.campo],antes,despues});}
 cambios.sort((a,b)=>Object.keys(etiquetas).indexOf(a.campo)-Object.keys(etiquetas).indexOf(b.campo));
 return {id:a.id,categoria:a.categoria,rival,cambios};
}
export function firmaCambio(a){const n=normalizarCambioCompartido(a);return n?JSON.stringify([n.id,n.cambios.map(c=>[c.campo,c.antes,c.despues])]):'';}
export function mezclarCambiosHistorial(prev,nuevos,ahora=new Date().toISOString()){
 const mapa=new Map();
 for(const a of [...(nuevos||[]),...(prev||[])]){const n=normalizarCambioCompartido(a),firma=firmaCambio(a);if(!n||!firma)continue;const anterior=mapa.get(firma);mapa.set(firma,{...n,fechaDeteccion:anterior?.fechaDeteccion||a.fechaDeteccion||ahora,sincronizado:anterior?.sincronizado===true||a.sincronizado===true});}
 return [...mapa.values()].slice(0,100);
}
export function marcarCambiosSincronizados(prev,firmas){const set=new Set(firmas);return prev.map(a=>set.has(firmaCambio(a))?{...a,sincronizado:true}:a);}
export async function sincronizarCambiosCompartidos(historial,enviar,calcularHash=async firma=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(firma))),b=>b.toString(16).padStart(2,'0')).join('')){
 const firmas=[];let fallos=0,motivo='';
 for(const a of (historial||[]).filter(a=>!a.sincronizado).slice(0,10)){try{const n=normalizarCambioCompartido(a),firma=firmaCambio(a);if(!n||!firma)throw Error();const id='cambio_'+await calcularHash(firma);const r=await enviar({accion:'registrar_cambio_partido',id,categoria:n.categoria,encuentroId:n.id,rival:n.rival,cambios:n.cambios});if(r?.ok!==true)throw Error();firmas.push(firma);}catch(error){fallos++;motivo ||= motivoFalloCambio(error);}}
 return motivo ? {firmas,fallos,motivo} : {firmas,fallos};
}

export function motivoFalloCambio(error){
 const motivo=String(error?.message||'');
 if(/^(Consulta limitada|Registro limitado|Publicación limitada) a gestión de pruebas/.test(motivo))
   return 'La gestión compartida solo está habilitada en el entorno de pruebas autorizado.';
 if(/^(Debes validar|Sesión individual|Sesión de gestión|La sesión ha cambiado|Debes iniciar sesión)/.test(motivo))
   return 'Vuelve a validar tu perfil de gestión y repite la operación.';
 if(motivo.startsWith('Solo la cuenta verificada'))return 'Se necesita la cuenta de gestión verificada del club.';
 if(error instanceof TypeError || error?.code==='auth/network-request-failed')return 'Comprueba la conexión e inténtalo de nuevo.';
 return 'El servidor no ha confirmado la operación. Inténtalo más tarde.';
}
