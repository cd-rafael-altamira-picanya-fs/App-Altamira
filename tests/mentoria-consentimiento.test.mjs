import test from 'node:test';
import assert from 'node:assert/strict';
import { consentimientoMentoriaVigente as validar } from '../api/_mentoria-consentimiento.mjs';
function caso(){
 const id='a'.repeat(64), revisionId='R'.repeat(20), huella='b'.repeat(64);
 return {hoy:'2026-12-17',temporada:'2026/27',huellaContactoActual:huella,
 perfil:{rol:'Jugador',authUid:'uid-prueba'},
 revision:{id:revisionId,estado:'revision_documental_registrada',contactoId:'principal',huellaContacto:huella},
 solicitud:{id,revisionId,contactoId:'principal',estado:'aprobada_sin_acceso',finalidad:'mentoria_deportiva'},
 consentimiento:{authUid:'uid-prueba',estado:'vigente',finalidad:'mentoria_deportiva',versionProtocolo:'1',temporada:'2026/27',solicitudId:id,revisionId,huellaContacto:huella,evidenciaVerificada:true,participacionVoluntaria:true,fechaConsentimiento:'2026-12-01',fechaCaducidad:'2027-06-30'}};
}
test('consentimiento completo y vigente',()=>assert.equal(validar(caso()),true));
for(const [nombre, modificar] of [
 ['sin consentimiento',x=>delete x.consentimiento],
 ['solicitud revocada',x=>x.solicitud.estado='revocada'],
 ['consentimiento revocado',x=>x.consentimiento.revocadoEn='2026-12-16'],
 ['caducado',x=>x.consentimiento.fechaCaducidad='2026-12-16'],
 ['fecha futura',x=>x.consentimiento.fechaConsentimiento='2026-12-18'],
 ['fecha inexistente',x=>x.consentimiento.fechaConsentimiento='2026-11-31'],
 ['otra temporada',x=>x.temporada='2027/28'],
 ['otra finalidad',x=>x.solicitud.finalidad='derechos_imagen'],
 ['otra cuenta',x=>x.perfil.authUid='otra'],
 ['otro rol',x=>x.perfil.rol='Entrenador'],
 ['representante modificado',x=>x.huellaContactoActual='c'.repeat(64)],
 ['sin evidencia',x=>x.consentimiento.evidenciaVerificada=false],
 ['sin voluntad',x=>x.consentimiento.participacionVoluntaria=false],
 ['otra revisión',x=>x.revision.id='X'.repeat(20)],
 ['protocolo distinto',x=>x.consentimiento.versionProtocolo='2']
]) test(nombre,()=>{const x=caso();modificar(x);assert.equal(validar(x),false);});
