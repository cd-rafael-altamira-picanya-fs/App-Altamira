import { leerEstadoAlta } from './estado-alta-registro.js';
import { alcanceLecturaAvisos, proyectarAvisosClub } from './lecturas-avisos-club.js';
import { leerFichasClub } from './lecturas-fichas-club.js';
import { categoriaConvocatoria, convocatoriaCompatible } from './convocatorias.js';
const texto=(v,n=150)=>typeof v==='string'||typeof v==='number'?String(v).slice(0,n):'';
const secciones=new Set(['plantilla','avisos','partidos','premios']);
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
 if(seccion==='partidos'){
  const categorias=[estado.categoria,estado.categoria.replace(/[♂♀]/g,'').trim()];
  if(alcance.categoria==='promocion valenta|f')categorias.push('Valenta','Copa Valenta ♀','Copa Valenta');
  const q=await db.collection('partidos').where('categoria','in',[...new Set(categorias)]).limit(201).get();
  return {filas:q.docs.slice(0,200).map(d=>({id:d.id,...d.data()})).filter(p=>convocatoriaCompatible(p,{categoria:estado.categoria,rol:'Jugador'})).map(p=>({id:p.id,local:texto(p.local),visitante:texto(p.visitante),fecha:texto(p.fechaISO||p.fechaPartido||p.fecha,40),hora:texto(p.hora,20),resultado:texto(p.resultado,30),estado:texto(p.estado,30),categoria:texto(p.categoria,80)})),parcial:q.size>200};
 }
 const inv=(await db.collection('vinculos_convocatorias_perfiles').doc(perfilId).get()).data();
 if(!inv?.jugadorId||inv.estado!=='activo')return {error:'denegado'};
 const v=(await db.collection('vinculos_convocatorias_privados').doc(inv.jugadorId).get()).data();
 if(v?.estado!=='activo'||v.authUid!==identity.uid||v.perfilId!==perfilId)return {error:'denegado'};
 const q=await db.collection('medallas_jugadores').where('jugadorId','==',inv.jugadorId).limit(201).get();
 return {filas:q.docs.slice(0,200).filter(d=>{const m=d.data();return !m.archivado&&!m.retirado&&!m.privado&&m.visible!==false&&m.medallaId}).map(d=>{const m=d.data();return {id:d.id,medallaId:texto(m.medallaId),motivo:texto(m.motivo,1000),temporada:texto(m.temporada,40)}}),parcial:q.size>200};
}
