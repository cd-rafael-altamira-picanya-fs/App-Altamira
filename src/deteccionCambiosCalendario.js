// Comparación de solo lectura. Recibir instantáneas oficiales previamente validadas.
// La ausencia de un partido en una descarga nunca implica cancelación.
export const camposCalendario=Object.freeze(["fecha","hora","pabellon","estado"]);
export function detectarCambiosCalendario(anteriores,actuales){
 const indexar=lista=>{
 if(!Array.isArray(lista))throw new Error("Calendario no válido.");
 const mapa=new Map();
 for(const p of lista){
 if(!p||typeof p.id!=="string"||!p.id.trim()||mapa.has(p.id))throw new Error("Partido inválido o duplicado.");
 mapa.set(p.id,p);
 }
 return mapa;
 };
 const previo=indexar(anteriores),nuevo=indexar(actuales),cambios=[];
 for(const [id,p] of nuevo){
 const anterior=previo.get(id);
 if(!anterior)continue;
 const diferencias=[];
 for(const campo of camposCalendario){
 if(typeof p[campo]!=="string"||!p[campo].trim()||typeof anterior[campo]!=="string")continue;
 const antes=anterior[campo].trim(),despues=p[campo].trim();
 if(antes!==despues)diferencias.push({campo,antes,despues});
 }
 if(diferencias.length)cambios.push({partidoId:id,diferencias,estado:"pendiente_revision"});
 }
 return {cambios,ausentes:[...previo.keys()].filter(id=>!nuevo.has(id)),nuevos:[...nuevo.keys()].filter(id=>!previo.has(id))};
}
