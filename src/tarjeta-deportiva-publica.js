// Compartir únicamente datos deportivos colectivos, nunca fichas de menores.
export function textoTarjetaDeportiva({categoria,logro,temporada}={}){
 const categorias=['Benjamín','Alevín','Juvenil','Promoción Valenta','Copa Valenta'];
 const logros={victoria:'¡Victoria del equipo!',compromiso:'¡Seguimos creciendo juntos!',esfuerzo:'¡Orgullo de equipo!',racha:'¡Una gran racha de equipo!'};
 if(!categorias.includes(categoria)||!Object.hasOwn(logros,logro)||typeof temporada!=='string'||!/^20\d{2}\/20\d{2}$/.test(temporada))throw new Error('Tarjeta deportiva no válida.');
 return ['C.D. Rafael Altamira Picanya',categoria+' · '+temporada,logros[logro],'¡Vamos Altamira!'].join('\n');
}
