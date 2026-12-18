// Preferencias locales. El envío exige consentimiento, autorización y validación en servidor.
export const categoriasAlertas=Object.freeze(["Benjamín","Alevín","Juvenil","Valenta"]);
export const tiposAlertas=Object.freeze(["partido","resultado","cambio_horario","entrenamiento","evento"]);
export function prepararPreferenciasAlertas(datos={}){
 const seleccionar=(valores,permitidos)=>permitidos.filter(v=>Array.isArray(valores)&&valores.includes(v));
 return {categorias:seleccionar(datos.categorias,categoriasAlertas),tipos:seleccionar(datos.tipos,tiposAlertas),correo:datos.correo===true,movil:datos.movil===true};
}
export function filtrarAlertas(eventosAutorizados,preferencias){
 const p=prepararPreferenciasAlertas(preferencias);
 if(!p.correo&&!p.movil)return [];
 const vistos=new Set();
 return eventosAutorizados.filter(e=>e&&typeof e.id==="string"&&e.id&&p.categorias.includes(e.categoria)&&p.tipos.includes(e.tipo)).filter(e=>{if(vistos.has(e.id))return false;vistos.add(e.id);return true;}).map(e=>({id:e.id,categoria:e.categoria,tipo:e.tipo}));
}
