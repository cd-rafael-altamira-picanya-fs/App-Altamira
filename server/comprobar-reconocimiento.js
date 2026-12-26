import {extraerReferenciaReconocimiento,estadoReconocimientoRegistrado} from '../src/comprobar-referencia-reconocimiento.js';
export async function comprobarReconocimiento(db,valor,puedeConsultar){
 const referencia=extraerReferenciaReconocimiento(valor);
 if(!referencia||typeof puedeConsultar!=='function')return {estado:'no-verificable'};
 const snap=await db.collection('medallas_jugadores').doc(referencia).get();
 if(!snap.exists)return {estado:'no-verificable'};
 const registro=snap.data();
 if(estadoReconocimientoRegistrado(registro)!=='registrado'||!(await puedeConsultar(registro)))return {estado:'no-verificable'};
 return {estado:'registrado'};
}
