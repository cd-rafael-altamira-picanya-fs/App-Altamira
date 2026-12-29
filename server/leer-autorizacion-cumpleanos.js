import {createHash} from 'node:crypto';
export async function leerAutorizacionCumpleanos(db,id,leer=ref=>ref.get(),calendario=false){
 const a=(await leer(db.collection(calendario?'autorizaciones_calendario_cumpleanos_privadas':'autorizaciones_cumpleanos_privadas').doc(id))).data();
 if(a?.estado==='vigente'&&a.origen==='contrato_papel_club'&&a.registradoPor==='directiva'&&a.evidenciaVerificada===true&&a.fechaConfirmacionContrato===a.fechaConsentimiento)return a;
 if(a?.estado!=='vigente'||!/^[A-Za-z0-9]{20}$/.test(a.revisionId||''))return null;
 const r=(await leer(db.collection('revisiones_representacion_privadas').doc(id).collection('revisiones').doc(a.revisionId))).data();
 if(r?.estado!=='revision_documental_registrada'||r.huellaContacto!==a.huellaContacto)return null;
 const c=r.contactoId==='principal'?(await leer(db.collection('contactos_tutores_privados').doc(id))).data():(await leer(db.collection('contactos_familiares_adicionales').doc(id))).data()?.contactos?.find(x=>x.id===r.contactoId);
 if(!c?.verificado||!['madre','padre','tutor_legal'].includes(c.relacion)||createHash('sha256').update(JSON.stringify([c.nombre,c.telefono,c.relacion])).digest('hex')!==a.huellaContacto)return null;
 return a;
}
