import { alcanceLecturaAvisos } from './lecturas-avisos-club.js';
import { categoriaConvocatoria } from './convocatorias.js';

import { leerCatalogoPlantillas } from './plantillas-altamira.js';
const catalogoActivo=()=>process.env.VERCEL_ENV==='preview'&&process.env.VERCEL_GIT_COMMIT_REF==='pruebas';
const conCatalogo=async(db,lista,categoria=null)=>catalogoActivo()?await leerCatalogoPlantillas(db,lista,categoria,process.env,{incluirFichas:true,conCobertura:true}):{plantilla:lista};

const MAX_FICHAS=100;
const idValido=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(v);
const texto=(v,n)=>typeof v==='string'?v.slice(0,n):typeof v==='number'&&Number.isFinite(v)?String(v).slice(0,n):'';
const esJugador=j=>Boolean(j)&&!j.esReservaDirectiva&&!j?.gestionProfileId&&!/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(String(j?.rol||''));

export function proyectarFichaClub(doc,{privada=false,perfil=false,gestion=false}={}){
  const j=doc.data();
  if(!j)return null;
  const salida={id:doc.id,nombre:texto(j.nombre,150),categoria:texto(j.categoria,80),
    dorsal:texto(j.dorsal,12),posicion:texto(j.posicion,80),rol:texto(j.rol,80)||'Jugador'};
  if(!perfil)salida.goles=Number.isFinite(Number(j.goles))?Math.max(0,Number(j.goles)):0;
  if(privada){
    salida.correo=texto(j.correo,254);salida.telefono=texto(j.telefono,40);salida.edad=texto(j.edad,10);
    if(perfil)salida.authUid=texto(j.authUid,128);
  }
  if(gestion&&perfil){
    salida.esReservaDirectiva=j.esReservaDirectiva===true;
    salida.tipoSlot=texto(j.tipoSlot,80);
    salida.gestionProfileId=texto(j.gestionProfileId,80);
  }
  // Ni fechas privadas, ni PIN, ni contraseñas, ni documentos/fotos completas.
  return salida;
}

async function listadoAcotado(db,col){
  const snap=await db.collection(col).limit(MAX_FICHAS+1).get();
  return snap.size>MAX_FICHAS?null:snap.docs;
}

// El llamante debe obtener user mediante el token verificado y la sesión
// individual de gestión; nunca se confía en un rol recibido del formulario.
export async function leerFichasClub(db,user,perfilId){
  if(!user?.uid||user.error)return {estado:'denegado'};
  if(user.management){
    const alcance=await alcanceLecturaAvisos(db,user,perfilId);
    if(!alcance?.gestion)return {estado:'denegado'};
    const [plantilla,perfiles]=await Promise.all([listadoAcotado(db,'plantilla'),listadoAcotado(db,'perfiles')]);
    if(!plantilla||!perfiles)return {estado:'limite'};
    return {estado:'ok',alcance:'gestion',...await conCatalogo(db,plantilla.map(d=>proyectarFichaClub(d,{privada:true})).filter(Boolean)),
      perfiles:perfiles.map(d=>proyectarFichaClub(d,{privada:true,perfil:true,gestion:true})).filter(Boolean)};
  }
  if(!idValido(perfilId))return {estado:'denegado'};
  const doc=await db.collection('perfiles').doc(perfilId).get(),p=doc.data();
  if(!p||p.authUid!==user.uid||p.rol!=='Jugador'||!esJugador(p))return {estado:'denegado'};
  const propio=proyectarFichaClub(doc,{privada:true,perfil:true});
  const alcance=await alcanceLecturaAvisos(db,user,perfilId);
  // Un alta pendiente puede consultar su propia ficha, nunca las de terceros.
  if(!alcance)return {estado:'ok',alcance:'propio',plantilla:[],perfiles:[propio]};
  const lista=await listadoAcotado(db,'plantilla');
  if(!lista)return {estado:'limite'};
  const plantilla=lista.filter(d=>{const j=d.data();return esJugador(j)&&categoriaConvocatoria(j.categoria)===alcance.categoria;})
    .map(d=>proyectarFichaClub(d)).filter(Boolean);
  return {estado:'ok',alcance:'equipo',...await conCatalogo(db,plantilla,alcance.categoria),perfiles:[propio]};
}
