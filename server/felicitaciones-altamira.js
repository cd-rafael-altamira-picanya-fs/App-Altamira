import {contieneInsultosFelicitacion} from '../src/utils/moderacionFelicitaciones.js';
import {fechaLocalAltamira} from '../src/utils/cumpleanosAltamira.js';
export const REACCIONES_CUMPLEANOS=Object.freeze(['🎉','💙','👏','🎂']);
export const MENSAJE_RAPIDO='¡Feliz cumpleaños, compañero! 🎉';
export function prepararFelicitacion(entrada,ahora=new Date()){
  if(!entrada||typeof entrada!=='object')return null;
  const {emisor,destinatario,mensaje=MENSAJE_RAPIDO,reaccion='🎉'}=entrada;
  if(typeof emisor!=='string'||typeof destinatario!=='string'||!emisor||!destinatario||emisor===destinatario||['.','..'].includes(emisor)||['.','..'].includes(destinatario)||emisor.trim()!==emisor||destinatario.trim()!==destinatario||emisor.length>180||destinatario.length>180||/[\/\u0000-\u001f\u007f]/.test(emisor+destinatario))return null;
  if(typeof mensaje!=='string'||!REACCIONES_CUMPLEANOS.includes(reaccion))return null;
  const texto=mensaje.trim();
  if(contieneInsultosFelicitacion(texto)||!texto||texto.length>280||/[\u0000-\u001f\u007f]/.test(texto))return null;
  const dia=fechaLocalAltamira(ahora);
  return {emisor,destinatario,dia,mensaje:texto,reaccion,estado:texto===MENSAJE_RAPIDO?'visible':'pendiente_moderacion'};
}
