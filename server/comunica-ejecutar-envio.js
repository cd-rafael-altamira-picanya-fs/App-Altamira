// Orquestación aislada. La ruta HTTP debe autenticar al actor y resolver correos en servidor.
import {createHash} from 'node:crypto';
import {prepararLoteComunica} from './comunica-mime.js';
import {transportarComunica} from './comunica-transporte.js';
import {reservarEnvioComunica,finalizarEnvioComunica} from './comunica-registro-envios.js';
export async function ejecutarEnvioComunica({db,actorUid,operacionId,correos,asunto,texto,html,accessToken,autorizado=false,env=process.env,fetchImpl=fetch}){
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||env.COMUNICA_ENVIO_HABILITADO!=='true')throw Error('Envío deshabilitado');
  if(autorizado!==true)throw Error('Confirmación requerida');
  if(typeof accessToken!=='string'||!accessToken.trim()||/[\r\n]/.test(accessToken))throw Error('Acceso OAuth inválido');
  const mensajes=prepararLoteComunica({correos,asunto,texto,html});
  const huella=createHash('sha256').update(JSON.stringify([...mensajes].sort())).digest('hex');
  const reserva=await reservarEnvioComunica({db,operacionId,actorUid,huella,previstos:mensajes.length});
  if(!reserva.reservado)return {estado:'duplicado',envioIntentado:false};
  let resultado;
  try{
    resultado=await transportarComunica({correos,asunto,texto,html,accessToken,autorizado:true,fetchImpl});
  }catch{
    // No sabemos si el transporte alcanzó Gmail: conservar la reserva y no repetir.
    return {estado:'registro_incierto',envioIntentado:true,registroConfirmado:false};
  }
  try{
    const final=await finalizarEnvioComunica({db,operacionId,actorUid,huella,resultado});
    return {...final,resultado,envioIntentado:true,registroConfirmado:true};
  }catch{
    // La reserva permanece: nunca volver a enviar automáticamente tras un fallo de registro.
    return {estado:'registro_incierto',resultado,envioIntentado:true,registroConfirmado:false};
  }
}
