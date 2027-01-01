import { categoriaConvocatoria } from './convocatorias.js';

const categorias = new Map([
 ['benjamin|m','Benjamín ♂'],['alevin|m','Alevín ♂'],['juvenil|m','Juvenil ♂'],['promocion valenta|f','Promoción Valenta ♀']
]);
const idValido=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,180}$/.test(v);

export function prepararEscrituraAviso(user, body) {
  const gestion=user?.management;
  if (!user?.uid||user.error||!['directiva','dani','sergio'].includes(gestion?.profileId)) return {error:'permiso'};
  const {operacion,id,titulo,mensaje,urgente}=body||{};
  if(!['crear','editar'].includes(operacion)||!idValido(id)||
    (operacion==='crear'&&!/^av_[a-f0-9-]{36}$/.test(id))||
    typeof titulo!=='string'||!titulo.trim()||titulo.trim().length>250||
    typeof mensaje!=='string'||!mensaje.trim()||mensaje.trim().length>12000||
    typeof urgente!=='boolean') return {error:'datos'};
  const campos={titulo:titulo.trim(),mensaje:mensaje.trim(),urgente};
  if(operacion==='crear'){
    if(typeof body.categoria!=='string')return {error:'datos'};
    const categoria=body.categoria.trim()?categorias.get(categoriaConvocatoria(body.categoria)):'';
    if(categoria===undefined)return {error:'datos'};
    campos.categoria=categoria;
  } else if(!Number.isSafeInteger(body.revision)||body.revision<0) return {error:'datos'};
  return {operacion,id,campos,revision:body.revision,uid:user.uid,
    actor:{perfilId:gestion.profileId,nombre:String(gestion.nombre||'Gestión del club').slice(0,150),rol:gestion.profileId==='directiva'?'Directiva':'Entrenador'}};
}

export function avisoEditable(data) {
  return (!data.tipo || data.tipo==='aviso-manual') && ['Directiva','Entrenador'].includes(data.rolAutor);
}

export async function guardarAvisoSeguro(db, operacion, timestamp) {
  if(!operacion||operacion.error)return {estado:'rechazado'};
  const {id,campos,actor,uid,revision}=operacion;
  const ref=db.collection('avisos').doc(id);
  return db.runTransaction(async tx=>{
    const previo=await tx.get(ref);
    const data=previo.data()||{};
    if(operacion.operacion==='crear'){
      if(previo.exists){
        const igual=data.creadoPorUid===uid&&data.creadoPorPerfil===actor.perfilId&&Object.entries(campos).every(([k,v])=>data[k]===v);
        return {estado:igual?'duplicado':'conflicto',id};
      }
      tx.create(ref,{...campos,tipo:'aviso-manual',autor:actor.nombre,rolAutor:actor.rol,createdAt:timestamp(),revision:0,creadoPorUid:uid,creadoPorPerfil:actor.perfilId});
      return {estado:'creado',id};
    }
    if(!previo.exists)return {estado:'no-existe'};
    if(!avisoEditable(data))return {estado:'protegido'};
    const actual=Number.isSafeInteger(data.revision)&&data.revision>=0?data.revision:0;
    if(actual!==revision)return {estado:'conflicto'};
    tx.update(ref,{...campos,revision:actual+1,actualizadoEn:timestamp(),modificadoPorUid:uid,modificadoPorPerfil:actor.perfilId});
    return {estado:'editado',id};
  });
}
