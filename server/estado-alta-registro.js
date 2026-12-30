import {esAltaPendiente} from '../src/registro-familiar.js';
import {categoriaConvocatoria} from './convocatorias.js';
import {tokensIdentidad} from '../src/identidad-jugador.js';
const correo=v=>String(v||'').trim().toLowerCase();
const nombre=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').toLowerCase();
const dorsal=v=>/^\d{1,3}$/.test(String(v||'').trim())?String(Number(v)):'';
const idValido=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(v);
const jugador=p=>p&&p.rol==='Jugador'&&!p.esReservaDirectiva&&!p.gestionProfileId;
const categoriaValida=c=>['benjamin|m','alevin|m','juvenil|m','promocion valenta|f'].includes(c);

// No confiar en campos publicados por el navegador ni en un vínculo unilateral.
export async function leerEstadoAlta(db,identity,id){
 if(!identity?.uid||identity.email_verified!==true||!correo(identity.email)||!esAltaPendiente(id))return {error:'denegado'};
 return db.runTransaction(async tx=>{
  const p=(await tx.get(db.collection('perfiles').doc(id))).data();
  if(!jugador(p)||p.authUid!==identity.uid||correo(p.correo)!==correo(identity.email))return {error:'denegado'};
  const base={id,nombre:String(p.nombre||'').slice(0,120),estado:'pendiente',categoria:'',dorsal:''};
  const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(id))).data();
  if(inv?.estado!=='activo'||!idValido(inv.jugadorId))return base;
  const [v,j]=await Promise.all([tx.get(db.collection('vinculos_convocatorias_privados').doc(inv.jugadorId)),tx.get(db.collection('plantilla').doc(inv.jugadorId))]);
  const vinculo=v.data(),ficha=j.data(),cat=categoriaConvocatoria(p.categoria);
  if(vinculo?.estado!=='activo'||vinculo.authUid!==identity.uid||vinculo.perfilId!==id||
    !jugador(ficha)||(vinculo.creadoPor==='verificacion-interna'&&(ficha.authUid&&ficha.authUid!==identity.uid||!p.posicion||p.posicion!==vinculo.posicionValidada))||!categoriaValida(cat)||cat!==categoriaConvocatoria(ficha.categoria)||
    !dorsal(p.dorsal)||dorsal(p.dorsal)!==dorsal(ficha.dorsal)||
    !nombre(p.nombre)||(vinculo.creadoPor==='verificacion-interna'?tokensIdentidad(p.nombre).sort().join(' ')!==tokensIdentidad(ficha.nombre).sort().join(' '):nombre(p.nombre)!==nombre(ficha.nombre))||!correo(ficha.correo)||correo(ficha.correo)!==correo(identity.email))return base;
  return {...base,estado:'confirmada',categoria:String(p.categoria).slice(0,80),dorsal:dorsal(p.dorsal),...(vinculo.creadoPor==='verificacion-interna'&&p.posicion===vinculo.posicionValidada?{posicion:String(p.posicion).slice(0,80),vinculacionAutomatica:true}:{})};
 });
}

// Proyección restringida a Directiva. No incluye teléfono, fecha de nacimiento ni UID.
export async function listarAltasPendientes(db,user){
 if(user?.error||!user?.uid||user.management?.profileId!=='directiva')return {error:'denegado'};
 const snap=await db.collection('perfiles').where('rol','==','Jugador').limit(101).get();
 if(snap.docs.length>100)return {error:'limite'};
 const perfiles=snap.docs.flatMap(d=>{const p=d.data();
  return esAltaPendiente(d.id)&&jugador(p)&&p.authUid&&correo(p.correo)&&p.nombre&&!p.categoria&&!p.dorsal?
   [{id:d.id,nombre:String(p.nombre).slice(0,120),correo:correo(p.correo),rol:'Jugador',pendiente:true}]:[];
 });
 return {perfiles};
}
