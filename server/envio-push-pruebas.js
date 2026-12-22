// Solo para invocación interna tras resolver destinatarios autorizados.
export async function enviarPushPruebas({db,messaging,uidsAutorizados,urgente=false,env=process.env}) {
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='pruebas'||env.ALTAMIRA_PUSH_HABILITADO!=='true'||db.projectId!=='altamira-pruebas')
    throw new Error('Entorno push no autorizado.');
  if(!Array.isArray(uidsAutorizados)||uidsAutorizados.length>100||uidsAutorizados.some(uid=>typeof uid!=='string'||!uid||uid.length>128))
    throw new Error('Destinatarios no válidos.');
  const resumen={aceptados:0,fallidos:0,omitidos:0};
  for(const uid of new Set(uidsAutorizados)){
    const dispositivos=await db.collection('push_dispositivos_privados').where('uid','==',uid).limit(21).get();
    if(dispositivos.size>20){resumen.omitidos++;continue;}
    for(const doc of dispositivos.docs){
      const datos=doc.data();
      if(datos.uid!==uid||!['todas','urgentes'].includes(datos.preferencia)||(!urgente&&datos.preferencia==='urgentes')||typeof datos.token!=='string')continue;
      try{
        await messaging.send({token:datos.token,data:{tipo:'aviso_club'},webpush:{headers:{TTL:'300'}}});
        resumen.aceptados++;
      }catch(error){
        resumen.fallidos++;
        if(error?.code==='messaging/registration-token-not-registered'){
          await db.runTransaction(async tx=>{
            const actual=await tx.get(doc.ref);
            if(actual.exists&&actual.data().token===datos.token&&actual.data().uid===uid)tx.delete(doc.ref);
          });
        }
      }
    }
  }
  return resumen;
}
