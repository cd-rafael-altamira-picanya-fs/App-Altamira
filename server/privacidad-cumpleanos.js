import {nacimientoValido,fechaMadrid} from '../src/fecha-altamira.js';
export function puedeCompartirCumpleanos(perfil,privado,ahora=new Date(),autorizacion=null){
 if(!perfil?.authUid||privado?.authUid!==perfil.authUid||!nacimientoValido(privado.fechaNacimiento,ahora)||perfil.consentimientoCumpleanos!==true)return false;
 const hoy=fechaMadrid(ahora),f=privado.fechaNacimiento;
 const edad=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0);
 // Hasta disponer de autorización verificable del representante, no publicar menores.
 return edad>=18 || (privado.fechaVerificada===privado.fechaNacimiento && autorizacion?.estado==='vigente' && autorizacion?.finalidad==='felicitaciones_cumpleanos' && autorizacion?.authUid===perfil.authUid && autorizacion?.fechaNacimientoVerificada===privado.fechaNacimiento && autorizacion?.evidenciaVerificada===true && autorizacion?.fechaCaducidad>=hoy && autorizacion?.fechaConsentimiento<=hoy);
}
