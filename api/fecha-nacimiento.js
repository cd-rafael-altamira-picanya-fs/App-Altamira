import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  if(req.method !== 'POST') return res.status(405).end();
  try {
    const token = String(req.headers.authorization || '').match(/^Bearer (.+)$/)?.[1];
    if(!token) return res.status(401).end();
    const app = getApps()[0] || initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
    const user = await getAuth(app).verifyIdToken(token);
    const {perfilId,fechaNacimiento} = req.body || {};
    if(typeof perfilId !== 'string' || !perfilId || perfilId.includes('/') || typeof fechaNacimiento !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fechaNacimiento)) return res.status(400).end();
    const date = new Date(fechaNacimiento+'T00:00:00Z');
    if(!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10)!==fechaNacimiento || date>new Date()) return res.status(400).end();
    const db = getFirestore(app);
    const perfil = await db.collection('perfiles').doc(perfilId).get();
    if(!perfil.exists || perfil.data().authUid !== user.uid || perfil.data().rol !== 'Jugador') return res.status(403).end();
    await db.collection('fechas_nacimiento_privadas').doc(perfilId).set({fechaNacimiento,authUid:user.uid},{merge:true});
    return res.status(200).json({ok:true});
  } catch { return res.status(500).json({error:'No se pudo guardar la fecha.'}); }
}
