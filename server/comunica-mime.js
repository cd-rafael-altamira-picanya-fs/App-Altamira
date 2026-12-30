// Transporte aislado de Comunica. No se ejecuta al importar ni habilita rutas.
import {createHash} from 'node:crypto';
const CUENTA='texterdgc@gmail.com';
const correoValido=v=>typeof v==='string'&&v.length<=254&&/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v)&&!/[\r\n]/.test(v);
export function prepararMimeComunica({correo,asunto,texto,html}){
  if(!correoValido(correo))throw Error('Destinatario inválido');
  if(typeof asunto!=='string'||!asunto.trim()||asunto.length>150||/[\r\n\x00-\x1f\x7f]/.test(asunto))throw Error('Asunto inválido');
  if(typeof texto!=='string'||!texto.trim()||Buffer.byteLength(texto,'utf8')>50000)throw Error('Mensaje inválido');
  const palabras=Array.from(asunto.trim());
  const bloques=[];let bloque='';
  for(const letra of palabras){
    if(Buffer.byteLength(bloque+letra,'utf8')>42){bloques.push(bloque);bloque='';}
    bloque+=letra;
  }
  if(bloque)bloques.push(bloque);
  const subject=bloques.map(v=>'=?UTF-8?B?'+Buffer.from(v,'utf8').toString('base64')+'?=').join('\r\n ');
  const cuerpo=Buffer.from(texto,'utf8').toString('base64').match(/.{1,76}/g).join('\r\n');
  if(html!==undefined){
    if(typeof html!=='string'||!html.trim()||Buffer.byteLength(html,'utf8')>100000)throw Error('HTML inválido');
    const boundary='altamira_'+createHash('sha256').update(texto).update(html).digest('hex').slice(0,32);
    const html64=Buffer.from(html,'utf8').toString('base64').match(/.{1,76}/g).join('\r\n');
    return Buffer.from(['From: C.D. Rafael Altamira Picanya <'+CUENTA+'>','To: '+correo,'Subject: '+subject,'MIME-Version: 1.0','Content-Type: multipart/alternative; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',cuerpo,'--'+boundary,'Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',html64,'--'+boundary+'--',''].join('\r\n'),'utf8').toString('base64url');
  }
  return Buffer.from(['From: C.D. Rafael Altamira Picanya <'+CUENTA+'>','To: '+correo,'Subject: '+subject,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',cuerpo,''].join('\r\n'),'utf8').toString('base64url');
}
export function prepararLoteComunica({correos,asunto,texto,html}){
  if(!Array.isArray(correos)||!correos.length||correos.length>100)throw Error('Lote inválido');
  const unicos=new Set();
  for(const valor of correos){
    if(typeof valor!=='string'||!correoValido(valor.trim()))throw Error('Destinatario inválido');
    unicos.add(valor.trim().toLowerCase());
  }
  return [...unicos].map(correo=>prepararMimeComunica({correo,asunto,texto,html}));
}
