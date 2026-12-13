import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME='cdra_gestion_session';
const ESTADOS=new Set(['pendiente','en_contacto','aceptada','descartada']);
function db(){const raw=process.env.FIREBASE_SERVICE_ACCOUNT;if(!raw)throw new Error('Servicio de datos no configurado.');const app=getApps()[0]||initializeApp({credential:cert(JSON.parse(raw))});return getFirestore(app);}
function directiva(req){
 const secret=process.env.GESTION_SESSION_SECRET;if(!secret||secret.length<32)return false;
 const cookie=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE_NAME+'='));if(!cookie)return false;
 try{const token=decodeURIComponent(cookie.slice(COOKIE_NAME.length+1));const [payload,signature]=token.split('.');if(!payload||!signature)return false;
 const expected=Buffer.from(createHmac('sha256',secret).update(payload).digest('base64url'));const actual=Buffer.from(signature);
 if(expected.length!==actual.length||!timingSafeEqual(expected,actual))return false;
 const s=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return s.profileId==='directiva'&&s.rol==='Directiva'&&Number(s.exp)>Math.floor(Date.now()/1000);
 }catch{return false;}
}
const clean=(v,n)=>String(v??'').trim().replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,n);
function serializar(doc){const d=doc.data();return {id:doc.id,...d,creadoEn:d.creadoEn?.toDate?d.creadoEn.toDate().toISOString():null,actualizadoEn:d.actualizadoEn?.toDate?d.actualizadoEn.toDate().toISOString():null};}
async function notificar(s){
 const store=db();const snap=await store.collection('configuracion_privada').doc('gmail_oauth').get();const c=snap.exists?snap.data():null;
 if(!c?.conectado||!c?.refreshToken||String(c.email||'').toLowerCase()!=='texterdgc@gmail.com')throw new Error('Gmail no está conectado.');
 const id=process.env.GMAIL_OAUTH_CLIENT_ID,secret=process.env.GMAIL_OAUTH_CLIENT_SECRET;if(!id||!secret)throw new Error('OAuth no configurado.');
 const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,client_secret:secret,refresh_token:c.refreshToken,grant_type:'refresh_token'})});
 const td=await tr.json().catch(()=>({}));if(!tr.ok||!td.access_token)throw new Error('No se pudo renovar Gmail.');
 const plain=['Nueva solicitud de inscripción','', 'Jugador/a: '+s.nombreCompleto,'Fecha de nacimiento: '+s.fechaNacimiento,'Categoría: '+s.categoria+' · '+s.genero,'Teléfono: '+s.telefono,'Correo: '+s.email,'Tutor/a: '+(s.tutorNombre||'No indicado'),'Contacto de emergencia: '+s.emergenciaNombre+' · '+s.emergenciaTelefono,'','La solicitud completa está disponible en el panel privado de Directiva.'].join('\n');
 const esc=x=>String(x||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const html='<h2>Nueva solicitud de inscripción</h2><p><b>Jugador/a:</b> '+esc(s.nombreCompleto)+'</p><p><b>Categoría:</b> '+esc(s.categoria)+' · '+esc(s.genero)+'</p><p><b>Contacto:</b> '+esc(s.telefono)+' · '+esc(s.email)+'</p><p>Consulta los datos completos desde el panel privado de Directiva.</p>';
 const b64=x=>Buffer.from(x,'utf8').toString('base64').replace(/.{1,76}/g,'$&\r\n');
 const mime=['From: C.D. Rafael Altamira Picanya <texterdgc@gmail.com>','To: altamirafutbolsala@gmail.com','Subject: =?UTF-8?B?'+Buffer.from('Nueva inscripción de jugador/a').toString('base64')+'?=','MIME-Version: 1.0','Content-Type: multipart/alternative; boundary="altamira-inscripcion"','','--altamira-inscripcion','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(plain),'--altamira-inscripcion','Content-Type: text/html; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(html),'--altamira-inscripcion--',''].join('\r\n');
 const sent=await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+td.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(mime).toString('base64url')})});
 const result=await sent.json().catch(()=>({}));if(!sent.ok||!result.id)throw new Error('Gmail no pudo enviar el aviso.');
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store, private');res.setHeader('Vary','Cookie');
 try{
  const store=db();
  if(req.method==='POST'){
   const b=req.body||{};if(clean(b.website,200))return res.status(200).json({ok:true});
   const names=['nombre','apellido1','apellido2','fechaNacimiento','nacionalidad','dni','direccion','codigoPostal','localidad','telefono','email','categoria','genero','posicion','experiencia','clubAnterior','tallaCamiseta','tallaPantalon','tallaSudadera','tutorNombre','tutorDni','tutorParentesco','tutorTelefono','tutorEmail','emergenciaNombre','emergenciaParentesco','emergenciaTelefono','emergenciaTelefono2','observaciones'];
   const data=Object.fromEntries(names.map(k=>[k,clean(b[k],k==='observaciones'?1500: k==='direccion'?180:160)]));
   const required=['nombre','apellido1','fechaNacimiento','direccion','codigoPostal','localidad','telefono','email','categoria','genero','emergenciaNombre','emergenciaParentesco','emergenciaTelefono'];
   if(required.some(k=>!data[k]))return res.status(400).json({error:'Completa todos los campos obligatorios.'});
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))return res.status(400).json({error:'Introduce un correo electrónico válido.'});
   if(data.telefono.replace(/\D/g,'').length<6||data.emergenciaTelefono.replace(/\D/g,'').length<6)return res.status(400).json({error:'Comprueba los teléfonos de contacto.'});
   const nacimiento=new Date(data.fechaNacimiento+'T00:00:00');if(Number.isNaN(nacimiento.getTime())||nacimiento>new Date())return res.status(400).json({error:'La fecha de nacimiento no es válida.'});
   let edad=new Date().getFullYear()-nacimiento.getFullYear();const mm=new Date().getMonth()-nacimiento.getMonth();if(mm<0||(mm===0&&new Date().getDate()<nacimiento.getDate()))edad--;
   if(edad<18&&(!data.tutorNombre||!data.tutorTelefono||!data.tutorEmail||!data.tutorParentesco))return res.status(400).json({error:'Para menores de edad son obligatorios los datos del padre, madre o tutor legal.'});
   if(!['Benjamín','Alevín','Juvenil','Valenta','Otra / Por determinar'].includes(data.categoria)||!['Masculino','Femenino'].includes(data.genero))return res.status(400).json({error:'Selecciona una categoría y equipo válidos.'});
   if(b.permisoEntrenamientos!==true||b.permisoPartidos!==true||b.permisoDesplazamientos!==true||b.aceptaNormas!==true||b.aceptaPrivacidad!==true)return res.status(400).json({error:'Debes aceptar las autorizaciones obligatorias y la información de privacidad.'});
   const secret=process.env.GESTION_SESSION_SECRET;if(!secret||secret.length<32)throw new Error('Servicio de recepción no configurado.');
   const ip=String(req.headers['x-forwarded-for']||req.headers['x-real-ip']||'unknown').split(',')[0].trim();const ipHash=createHmac('sha256',secret).update(ip).digest('hex');
   const rateRef=store.collection('solicitudes_inscripcion_limites').doc(ipHash);const now=Date.now();
   const allowed=await store.runTransaction(async tx=>{const snap=await tx.get(rateRef);const d=snap.exists?snap.data():{};const start=Number(d.inicio||0);const count=now-start<3600000?Number(d.count||0):0;if(count>=5)return false;tx.set(rateRef,{inicio:count?start:now,count:count+1,actualizadoEn:FieldValue.serverTimestamp()});return true;});
   if(!allowed)return res.status(429).json({error:'Has enviado varias solicitudes en poco tiempo. Inténtalo más tarde.'});
   const solicitud={...data,nombreCompleto:[data.nombre,data.apellido1,data.apellido2].filter(Boolean).join(' '),esMenor:edad<18,permisoEntrenamientos:true,permisoPartidos:true,permisoDesplazamientos:true,permisoImagenes:b.permisoImagenes===true,aceptaNormas:true,aceptaPrivacidad:true,estado:'pendiente',origen:'formulario_publico',notificacionEnviada:false,creadoEn:FieldValue.serverTimestamp()};
   const ref=await store.collection('solicitudes_inscripcion_jugadores').add(solicitud);
   let notificacionEnviada=false;try{await notificar(solicitud);notificacionEnviada=true;await ref.update({notificacionEnviada:true});}catch(error){await ref.update({notificacionEnviada:false,errorNotificacion:clean(error.message,160)});}
   return res.status(200).json({ok:true,notificacionEnviada});
  }
  if(!directiva(req))return res.status(403).json({error:'Solo la Directiva puede consultar y gestionar las inscripciones.'});
  if(req.method==='GET'){const snap=await store.collection('solicitudes_inscripcion_jugadores').orderBy('creadoEn','desc').limit(200).get();return res.status(200).json({ok:true,solicitudes:snap.docs.map(serializar)});}
  if(req.method==='PATCH'){
   const id=clean(req.body?.id,150),estado=clean(req.body?.estado,30),observaciones=clean(req.body?.observaciones,2000);
   if(!id||id.includes('/')||!ESTADOS.has(estado))return res.status(400).json({error:'Solicitud o estado no válido.'});
   const ref=store.collection('solicitudes_inscripcion_jugadores').doc(id);const snap=await ref.get();if(!snap.exists)return res.status(404).json({error:'La solicitud ya no existe.'});
   await ref.update({estado,observaciones,actualizadoEn:FieldValue.serverTimestamp(),actualizadoPor:'directiva'});return res.status(200).json({ok:true,solicitud:serializar(await ref.get())});
  }
  res.setHeader('Allow','GET, POST, PATCH');return res.status(405).json({error:'Método no permitido.'});
 }catch(error){console.error('inscripciones-jugadores:',error);return res.status(500).json({error:'No se pudo procesar la solicitud.'});}
}
