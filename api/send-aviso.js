import nodemailer from 'nodemailer';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

function getAdminServices() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) throw new Error('Falta configurar FIREBASE_SERVICE_ACCOUNT en Vercel.');
  const serviceAccount = JSON.parse(raw);
  const app = getApps()[0] || initializeApp({ credential: cert(serviceAccount) });
  return { adminAuth: getAuth(app), adminDb: getFirestore(app) };
}

function normalizarCorreo(value) {
  return String(value || '').trim().toLowerCase();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  try {
    const authorization = String(req.headers.authorization || '');
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Debes iniciar sesión para enviar avisos.' });

    const { adminAuth, adminDb } = getAdminServices();
    const decoded = await adminAuth.verifyIdToken(token);
    const perfilSnap = await adminDb.collection('perfiles').where('authUid', '==', decoded.uid).limit(1).get();
    if (perfilSnap.empty) return res.status(403).json({ error: 'No se ha encontrado tu perfil del club.' });

    const perfilAutor = perfilSnap.docs[0].data();
    const rolAutor = String(perfilAutor.rol || '').toLowerCase();
    if (!rolAutor.includes('entrenador') && !rolAutor.includes('directiva')) {
      return res.status(403).json({ error: 'Solo entrenadores y directiva pueden enviar avisos por correo.' });
    }

    const avisoId = String(req.body?.avisoId || '').trim();
    const titulo = String(req.body?.titulo || '').trim().slice(0, 180);
    const mensaje = String(req.body?.mensaje || '').trim().slice(0, 12000);
    const urgente = Boolean(req.body?.urgente);
    if (!avisoId || !titulo || !mensaje) {
      return res.status(400).json({ error: 'Faltan datos del aviso.' });
    }

    const envioRef = adminDb.collection('avisos_envios').doc(avisoId);
    const reserva = await adminDb.runTransaction(async (tx) => {
      const actual = await tx.get(envioRef);
      if (actual.exists && ['enviado', 'enviando'].includes(actual.data().estado)) return false;
      tx.set(envioRef, {
        estado: 'enviando',
        avisoId,
        autorUid: decoded.uid,
        actualizadoEn: FieldValue.serverTimestamp()
      }, { merge: true });
      return true;
    });
    if (!reserva) return res.status(200).json({ ok: true, duplicado: true, destinatarios: 0 });

    const perfilesSnap = await adminDb.collection('perfiles').get();
    // Enviar a todos los perfiles registrados, antiguos y nuevos, sin filtrar por rol.
    // Los perfiles sin correo válido se omiten y las direcciones duplicadas se unifican.
    const destinatarios = [...new Set(perfilesSnap.docs
      .map((doc) => doc.data())
      .map((p) => normalizarCorreo(p.correo))
      .filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))];

    if (!destinatarios.length) {
      await envioRef.set({ estado: 'fallido', motivo: 'Sin destinatarios', actualizadoEn: FieldValue.serverTimestamp() }, { merge: true });
      return res.status(200).json({ ok: true, destinatarios: 0 });
    }

    const usuario = process.env.GMAIL_USER;
    const password = process.env.GMAIL_APP_PASSWORD;
    if (!usuario || !password) throw new Error('Faltan GMAIL_USER o GMAIL_APP_PASSWORD en las variables de Vercel.');

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: usuario, pass: password }
    });
    const lotes = [];
    for (let i = 0; i < destinatarios.length; i += 90) lotes.push(destinatarios.slice(i, i + 90));
    for (const lote of lotes) {
      await transporter.sendMail({
        from: `C.D. Rafael Altamira Picanya <${usuario}>`,
        to: usuario,
        bcc: lote,
        subject: `${urgente ? 'AVISO URGENTE: ' : ''}${titulo}`,
        text: `${titulo}\n\n${mensaje}\n\nPublicado por: ${perfilAutor.nombre || 'Entrenador'}\nC.D. Rafael Altamira Picanya`,
        html: `<h2>${titulo.replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}</h2><p>${mensaje.replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/\n/g, '<br>')}</p><p><small>Publicado por: ${String(perfilAutor.nombre || 'Entrenador').replace(/[&<>"]/g, '')}<br>C.D. Rafael Altamira Picanya</small></p>`
      });
    }

    await envioRef.set({
      estado: 'enviado',
      destinatarios: destinatarios.length,
      actualizadoEn: FieldValue.serverTimestamp()
    }, { merge: true });
    return res.status(200).json({ ok: true, destinatarios: destinatarios.length });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'No se pudo completar el envío.' });
  }
}
