import { leerEstadoAlta } from './estado-alta-registro.js';
import { alcanceLecturaAvisos, proyectarAvisosClub } from './lecturas-avisos-club.js';
import { leerFichasClub } from './lecturas-fichas-club.js';
import { categoriaConvocatoria } from './convocatorias.js';
import { proyectarAsistenciaPropia, proyectarConvocatoriasPropias, leerLigaInternaJugador } from './modulos-jugador-confirmado.js';
import { prepararPartidosJugador } from './partidos-jugador-confirmado.js';
const texto=(v,n=150)=>typeof v==='string'||typeof v==='number'?String(v).slice(0,n):'';
const secciones=new Set(['plantilla','avisos','partidos','premios','liga','asistencia','convocatorias']);
export async function leerEspacioJugador(db,identity,perfilId,seccion){
 if(!secciones.has(seccion))return {error:'seccion'};
 const estado=await leerEstadoAlta(db,identity,perfilId);
 if(estado.error||estado.estado!=='confirmada')return {error:'denegado'};
 const user={uid:identity.uid},alcance=await alcanceLecturaAvisos(db,user,perfilId);
 if(!alcance||alcance.gestion||alcance.categoria!==categoriaConvocatoria(estado.categoria))return {error:'denegado'};
 if(seccion==='plantilla'){
  const r=await leerFichasClub(db,user,perfilId);
  if(r.estado!=='ok'||r.alcance!=='equipo')return {error:'denegado'};
  return {filas:r.plantilla.filter(j=>categoriaConvocatoria(j.categoria)===alcance.categoria).map(j=>({id:j.id,nombre:texto(j.nombre),dorsal:texto(j.dorsal,12),posicion:texto(j.posicion,80)})),cobertura:r.cobertura||null};
 }
 if(seccion==='avisos'){
  const q=await db.collection('avisos').orderBy('createdAt','desc').limit(50).get();
  return {filas:proyectarAvisosClub(q.docs.map(d=>({...d.data(),id:d.id})),alcance),parcial:q.size===50};
 }
 if(seccion==='liga')return leerLigaInternaJugador(db,estado.categoria);
 if(seccion==='asistencia'){
  const q=await db.collection('asistencias_sesiones').where('perfilId','==',perfilId).limit(201).get();
  return {filas:proyectarAsistenciaPropia(q.docs.slice(0,200),perfilId),parcial:q.size>200};
 }
 if(seccion==='partidos'||seccion==='convocatorias'){
  const categorias=[estado.categoria,estado.categoria.replace(/[♂♀]/g,'').trim()];
  if(alcance.categoria==='promocion valenta|f')categorias.push('Valenta','Copa Valenta ♀','Copa Valenta');
  const q=await db.collection('partidos').where('categoria','in',[...new Set(categorias)]).limit(201).get();
  const normalizados=prepararPartidosJugador(q.docs.slice(0,200).map(d=>{const p=d.data();return {...p,idOrigen:p.id,id:d.id};}),estado.categoria);
  if(seccion==='partidos')return {...normalizados,parcial:q.size>200||normalizados.conflictos>0};
  // El correo compartido no concede acceso a convocatorias de otras fichas.
  return db.runTransaction(async tx=>{
   const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(perfilId))).data();
   if(inv?.estado!=='activo'||typeof inv.jugadorId!=='string'||!/^[a-zA-Z0-9_-]{1,180}$/.test(inv.jugadorId))return {error:'denegado'};
   const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(inv.jugadorId))).data();
   if(v?.estado!=='activo'||v.authUid!==identity.uid||v.perfilId!==perfilId)return {error:'denegado'};
   const c=await tx.get(db.collection('convocatorias_club').where('jugadorId','==',inv.jugadorId).limit(201));
   return {filas:proyectarConvocatoriasPropias(c.docs.slice(0,200),inv.jugadorId,normalizados.filas),parcial:c.size>200||q.size>200||normalizados.conflictos>0};
  });
 }
 const inv=(await db.collection('vinculos_convocatorias_perfiles').doc(perfilId).get()).data();
 if(!inv?.jugadorId||inv.estado!=='activo')return {error:'denegado'};
 const v=(await db.collection('vinculos_convocatorias_privados').doc(inv.jugadorId).get()).data();
 if(v?.estado!=='activo'||v.authUid!==identity.uid||v.perfilId!==perfilId)return {error:'denegado'};
 const q=await db.collection('medallas_jugadores').where('jugadorId','==',inv.jugadorId).limit(201).get();
 return {filas:q.docs.slice(0,200).filter(d=>{const m=d.data();return !m.archivado&&!m.retirado&&!m.privado&&m.visible!==false&&m.medallaId}).map(d=>{const m=d.data();return {id:d.id,medallaId:texto(m.medallaId),motivo:texto(m.motivo,1000),temporada:texto(m.temporada,40)}}),parcial:q.size>200};
}
