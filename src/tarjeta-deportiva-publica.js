// Compartir únicamente datos deportivos colectivos, nunca fichas de menores.
export function textoTarjetaDeportiva({categoria,logro,temporada}={}){
 const categorias=['Benjamín','Alevín','Juvenil','Promoción Valenta','Copa Valenta'];
 const logros={victoria:'¡Victoria del equipo!',compromiso:'¡Seguimos creciendo juntos!',esfuerzo:'¡Orgullo de equipo!',racha:'¡Una gran racha de equipo!'};
 if(!categorias.includes(categoria)||!Object.hasOwn(logros,logro)||typeof temporada!=='string'||!/^20\d{2}\/20\d{2}$/.test(temporada))throw new Error('Tarjeta deportiva no válida.');
 return ['C.D. Rafael Altamira Picanya',categoria+' · '+temporada,logros[logro],'¡Vamos Altamira!'].join('\n');
}

export async function generarTarjetaDeportiva(datos){
 const lineas=textoTarjetaDeportiva(datos).split('\n');
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1080;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('No se pudo crear la tarjeta.');
 ctx.fillStyle='#0b1930';ctx.fillRect(0,0,1080,1080);
 ctx.strokeStyle='#d4af37';ctx.lineWidth=5;ctx.strokeRect(45,45,990,990);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#d4af37';ctx.font='bold 38px sans-serif';ctx.fillText(lineas[0],540,170,920);
 ctx.fillStyle='#ffffff';ctx.font='36px sans-serif';ctx.fillText(lineas[1],540,300,920);
 ctx.fillStyle='#d4af37';ctx.font='bold 65px sans-serif';ctx.fillText(lineas[2],540,540,900);
 ctx.fillStyle='#ffffff';ctx.font='bold 48px sans-serif';ctx.fillText(lineas[3],540,850,900);
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG no disponible.')),'image/png'));
 return new File([blob],'altamira-reconocimiento.png',{type:'image/png'});
}

export function descargarTarjetaDeportiva(archivo){
 if(!(archivo instanceof File)||archivo.type!=='image/png'||archivo.name!=='altamira-reconocimiento.png')throw new Error('Archivo no válido.');
 const url=URL.createObjectURL(archivo);
 const enlace=document.createElement('a');
 enlace.href=url;enlace.download=archivo.name;
 document.body.appendChild(enlace);
 try{enlace.click();}finally{enlace.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
export async function compartirTarjetaDeportiva(archivo){
 if(!(archivo instanceof File)||archivo.type!=='image/png'||archivo.name!=='altamira-reconocimiento.png')throw new Error('Archivo no válido.');
 if(typeof navigator.share==='function'&&navigator.canShare?.({files:[archivo]})){
  try{await navigator.share({files:[archivo]});return 'compartida';}
  catch(e){if(e?.name==='AbortError')return 'cancelada';throw e;}
 }
 descargarTarjetaDeportiva(archivo);return 'descarga_solicitada';
}
