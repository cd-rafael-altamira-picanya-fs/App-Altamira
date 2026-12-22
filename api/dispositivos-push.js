import { createHash } from 'node:crypto';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { protegerRespuestaApi, solicitudMutacionPermitida } from '../server/proteccion-api.js';

export default async function handler(req,res) {
  protegerRespuestaApi(res);
  if(req.method!=='POST') {res.setHeader('Allow','POST');return res.status(405).json({error:'Método no permitido.'});}
  if(!solicitudMutacionPermitida(req) || process.env.VERCEL_ENV!=='preview' ||
     process.env.VERCEL_GIT_COMMIT_REF!=='pruebas' ||
     process.env.ALTAMIRA_PUSH_HABILITADO!=='true')
    return res.status(403).json({error:'Registro push no habilitado.'});
  try {
    const cuenta=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT||'{}');
    if(cuenta.project_id!=='altamira-pruebas') return res.status(403).json({error:'Proyecto no autorizado.'});
    const app=getApps().find(a=>a.name==='altamira-push-pruebas')||initializeApp({credential:cert(cuenta),projectId:'altamira-pruebas'},'altamira-push-pruebas');
    const bearer=req.headers.authorization;
    if(typeof bearer!=='string'||!bearer.startsWith('Bearer '))return res.status(401).json({error:'Inicia sesión.'});
    let usuario;
    try{usuario=await getAuth(app).verifyIdToken(bearer.slice(7),true);}catch{return res.status(401).json({error:'Sesión no válida.'});}
    if(!usuario.uid||usuario.email_verified!==true)return res.status(403).json({error:'Correo no verificado.'});
    const {token,accion,preferencia}=req.body||{};
    if(typeof token!=='string'||!/^[A-Za-z0-9_:\-]{40,4096}$/.test(token)||!['registrar','retirar'].includes(accion)||
       (accion==='registrar'&&!['todas','urgentes'].includes(preferencia)))
      return res.status(400).json({error:'Datos del dispositivo no válidos.'});
    const db=getFirestore(app);
    const ref=db.collection('push_dispositivos_privados').doc(createHash('sha256').update(token).digest('hex'));
    const ok=await db.runTransaction(async tx=>{
      const anterior=await tx.get(ref);
      if(accion==='retirar'){
        if(anterior.exists&&anterior.data().uid!==usuario.uid)return false;
        if(anterior.exists)tx.delete(ref);
      }else{
        if(anterior.exists&&anterior.data().uid!==usuario.uid)return false;
        tx.set(ref,{uid:usuario.uid,token,preferencia,actualizadoEn:FieldValue.serverTimestamp()});
      }
      return true;
    });
    return res.status(ok?200:409).json(ok?{ok:true}:{error:'Dispositivo vinculado a otra cuenta.'});
  }catch{return res.status(503).json({error:'No se pudo confirmar el registro del dispositivo.'});}
}
