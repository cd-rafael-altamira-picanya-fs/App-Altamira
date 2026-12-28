export async function enviarFelicitacionAltamira(usuario,perfilId,destinatario,{mensaje,reaccion}){
 if(!usuario||!perfilId||!destinatario)throw Error('Sesión requerida.');
 const token=await usuario.getIdToken();
 const res=await fetch('/api/historial-jugadores',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'felicitar-cumpleanos',perfilId,destinatario,mensaje,reaccion})});
 const data=await res.json();
 if(!res.ok||!data.ok)throw Error('No se pudo enviar la felicitación.');
 return data;
}
