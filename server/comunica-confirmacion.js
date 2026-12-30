// Confirmaciones firmadas, de corta duración y vinculadas al contenido y destinatarios.
import {createHmac,timingSafeEqual,randomBytes} from 'node:crypto';
const firma=(secret,payload)=>createHmac('sha256',secret).update(payload).digest('base64url');
function validar({secret,actorUid,perfilId,alcance,categoria='',destinatario='',correos,asunto,texto,html}){
 if(typeof secret!=='string'||secret.length<32)throw Error('Firma no disponible');
 if(typeof actorUid!=='string'||!actorUid||actorUid.length>128||perfilId!=='directiva')throw Error('Actor no autorizado');
 if(!['club','categoria','individual'].includes(alcance))throw Error('Alcance inválido');
 if(alcance==='categoria'&&!['Benjamín','Alevín','Juvenil','Valenta'].includes(categoria))throw Error('Categoría inválida');
 if(alcance==='individual'&&(typeof destinatario!=='string'||!/^[a-zA-Z0-9_-]{1,180}$/.test(destinatario)))throw Error('Ficha inválida');
 if(!Array.isArray(correos)||!correos.length||correos.length>100||correos.some(c=>typeof c!=='string'||!c.trim()||c.length>254))throw Error('Destinatarios inválidos');
 if(typeof asunto!=='string'||!asunto.trim()||asunto.length>150||typeof texto!=='string'||!texto.trim()||Buffer.byteLength(texto)>50000)throw Error('Contenido inválido');
 if(html!==undefined&&(typeof html!=='string'||!html.trim()||Buffer.byteLength(html)>100000))throw Error('HTML inválido');
 return firma(secret,JSON.stringify(['comunica-v1',actorUid,perfilId,alcance,alcance==='categoria'?categoria:'',alcance==='individual'?destinatario:'',[...new Set(correos.map(c=>c.trim().toLowerCase()))].sort(),asunto,texto,html??null]));
}
export function emitirConfirmacionComunica(datos,ahora=Date.now()){
 const huella=validar(datos);
 const operacionId=randomBytes(24).toString('base64url');
 const payload=Buffer.from(JSON.stringify({v:1,operacionId,exp:ahora+120000,huella})).toString('base64url');
 return {confirmacion:payload+'.'+firma(datos.secret,payload),venceEn:ahora+120000};
}
export function verificarConfirmacionComunica(datos,confirmacion,ahora=Date.now()){
 try{
  const huella=validar(datos);
  if(typeof confirmacion!=='string'||confirmacion.length>1024)return null;
  const partes=confirmacion.split('.');
  if(partes.length!==2||!partes.every(p=>/^[a-zA-Z0-9_-]+$/.test(p)))return null;
  const [payload,mac]=partes;
  const a=Buffer.from(mac),b=Buffer.from(firma(datos.secret,payload));
  if(a.length!==b.length||!timingSafeEqual(a,b))return null;
  const d=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));
  if(d.v!==1||!Number.isSafeInteger(d.exp)||d.exp<=ahora||d.exp>ahora+120000||d.huella!==huella||typeof d.operacionId!=='string'||!/^[a-zA-Z0-9_-]{32}$/.test(d.operacionId))return null;
  return {operacionId:d.operacionId};
 }catch{return null;}
}
