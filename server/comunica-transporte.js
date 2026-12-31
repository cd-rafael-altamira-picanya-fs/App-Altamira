// Transporte Gmail de Comunica: solo se invoca desde una operación autorizada.
import {prepararLoteComunica} from './comunica-mime.js';
export async function transportarComunica({correos,asunto,texto,html,accessToken,autorizado=false,fetchImpl=fetch}){
  if(autorizado!==true)throw Error('Envío no autorizado');
  if(typeof accessToken!=='string'||!accessToken.trim()||/[\r\n]/.test(accessToken))throw Error('Acceso OAuth inválido');
  const mensajes=prepararLoteComunica({correos,asunto,texto,html});
  const resultado={previstos:mensajes.length,enviados:0,rechazados:0,inciertos:0,noIntentados:mensajes.length};
  // Secuencial, sin reintentos automáticos: un timeout puede haber sido aceptado por Gmail.
  // Presupuesto total conservador: no iniciar otra entrega si queda poco tiempo.
  const limite=Date.now()+25000;
  for(const raw of mensajes){
    const restante=limite-Date.now();
    if(restante<1000)break;
    const c=new AbortController();
    const timer=setTimeout(()=>c.abort(),Math.min(10000,restante));
    resultado.noIntentados--;
    try{
      const r=await fetchImpl('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},body:JSON.stringify({raw}),signal:c.signal,redirect:'error'});
      if(!r.ok){
        if(r.status>=500||r.status===408)resultado.inciertos++;
        else resultado.rechazados++;
        break;
      }
      const d=await r.json();
      if(typeof d?.id!=='string'||!d.id){resultado.inciertos++;break;}
      resultado.enviados++;
    }catch{resultado.inciertos++;break;}
    finally{clearTimeout(timer);}
  }
  return resultado;
}
