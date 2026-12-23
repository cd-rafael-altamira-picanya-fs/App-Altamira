export function resumirRecursos(recursos=[],origen){
 let archivos=0,bytes=0,medibles=0;
 for(const r of recursos){
  try{const u=new URL(r.name);if(u.origin!==origen||!u.pathname.startsWith('/assets/')||!['script','link','css','img','other'].includes(r.initiatorType))continue;
   archivos++;if(Number.isFinite(r.transferSize)&&r.transferSize>0){bytes+=r.transferSize;medibles++;}
  }catch{}
 }
 return {archivos,bytes:medibles?bytes:null,medibles};
}
export function comprobarPantalla({ancho,contenido,online,serviceWorker,recursos=[],origen}){
 return {movil:Number.isFinite(ancho)&&ancho<=768,desbordamiento:Number.isFinite(ancho)&&Number.isFinite(contenido)?Math.max(0,contenido-ancho):null,online:typeof online==='boolean'?online:null,serviceWorker:typeof serviceWorker==='boolean'?serviceWorker:null,...resumirRecursos(recursos,origen)};
}
