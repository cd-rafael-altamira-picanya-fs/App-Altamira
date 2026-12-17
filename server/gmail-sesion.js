import {createHmac} from 'node:crypto';
import {readManagementCookie,readSignedManagementToken} from './management-session.js';
const ROLES=Object.freeze({directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'});
const claveEstado=secret=>createHmac('sha256',secret).update('altamira:gmail-oauth:state:v1').digest();
export function leerSesionGmail(req,secret){return readManagementCookie(req,secret,ROLES);}
export function crearEstadoGmail(session,secret){
 if(!secret||!session||!Object.hasOwn(ROLES,session.profileId)||session.rol!==ROLES[session.profileId])throw new Error('Sesión de gestión no válida.');
 const payload=Buffer.from(JSON.stringify({profileId:session.profileId,rol:session.rol,uid:session.uid,sessionVersion:session.sessionVersion,exp:Math.floor(Date.now()/1000)+600})).toString('base64url');
 return payload+'.'+createHmac('sha256',claveEstado(secret)).update(payload).digest('base64url');
}
export function leerEstadoGmail(state,secret){return secret?readSignedManagementToken(state,claveEstado(secret),ROLES):null;}
export function sesionGmailVigente(session,record){return Boolean(session&&record&&record.mustChangePassword===false&&(record.sessionVersion||0)===session.sessionVersion);}
