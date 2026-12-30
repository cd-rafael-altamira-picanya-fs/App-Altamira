// Registro de idempotencia para operaciones de envío. Sin llamadas al importar.
export async function reservarEnvioComunica({db,operacionId,actorUid,huella,previstos,ahora=Date.now()}){
  if(!db||typeof db.runTransaction!=='function')throw Error('Registro no disponible');
  if(typeof operacionId!=='string'||!/^[a-zA-Z0-9_-]{20,100}$/.test(operacionId))throw Error('Operación inválida');
  if(typeof actorUid!=='string'||!actorUid||actorUid.length>128)throw Error('Actor inválido');
  if(typeof huella!=='string'||!/^[a-f0-9]{64}$/.test(huella))throw Error('Huella inválida');
  if(!Number.isInteger(previstos)||previstos<1||previstos>100)throw Error('Recuento inválido');
  const ref=db.collection('comunica_envios_privados').doc(operacionId);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    if(snap.exists)return {reservado:false};
    // Bloqueo persistente por contenido: no repetir operaciones con resultado incierto.
    const bloqueo=db.collection('comunica_bloqueos_privados').doc('bloqueo_'+huella);
    const previo=await tx.get(bloqueo);
    if(previo.exists)return {reservado:false};
    tx.create(bloqueo,{operacionId,huella,estado:'bloqueo',creadoEn:new Date(ahora)});
    tx.create(ref,{actorUid,huella,previstos,estado:'reservado',creadoEn:new Date(ahora)});
    return {reservado:true};
  });
}
export async function finalizarEnvioComunica({db,operacionId,actorUid,huella,resultado,ahora=Date.now()}){
  if(typeof operacionId!=='string'||!/^[a-zA-Z0-9_-]{20,100}$/.test(operacionId))throw Error('Operación inválida');
  const campos=['previstos','enviados','rechazados','inciertos','noIntentados'];
  if(!resultado||!campos.every(k=>Number.isInteger(resultado[k])&&resultado[k]>=0&&resultado[k]<=100)||resultado.previstos<1||resultado.previstos!==resultado.enviados+resultado.rechazados+resultado.inciertos+resultado.noIntentados)throw Error('Resultado incoherente');
  const ref=db.collection('comunica_envios_privados').doc(operacionId);
  return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);
    const d=snap.data();
    if(!snap.exists||d.estado!=='reservado'||d.actorUid!==actorUid||d.huella!==huella||d.previstos!==resultado.previstos)throw Error('Reserva no válida');
    const estado=resultado.inciertos?'incierto':resultado.enviados===resultado.previstos?'completo':resultado.enviados?'parcial':'interrumpido';
    const bloqueo=db.collection('comunica_bloqueos_privados').doc('bloqueo_'+huella);
    const previo=await tx.get(bloqueo);
    if(!previo.exists||previo.data()?.operacionId!==operacionId)throw Error('Bloqueo no válido');
    if(!resultado.inciertos&&!resultado.enviados)tx.delete(bloqueo);
    else tx.update(bloqueo,{estado:'bloqueo',resultadoEstado:estado});
    tx.update(ref,{estado,resultado:Object.fromEntries(campos.map(k=>[k,resultado[k]])),finalizadoEn:new Date(ahora)});
    return {estado};
  });
}
