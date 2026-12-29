import {nacimientoValido,fechaMadrid,fechaIsoValida} from '../src/fecha-altamira.js';
export function puedeCompartirCumpleanos(perfil,privado,ahora=new Date(),autorizacion=null){
 if(!perfil?.authUid||privado?.authUid!==perfil.authUid||!nacimientoValido(privado.fechaNacimiento,ahora)||perfil.consentimientoCumpleanos!==true)return false;
 const hoy=fechaMadrid(ahora),f=privado.fechaNacimiento;
 const edad=Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0);
 // Los menores requieren autorización específica, verificada y vigente; no se reutiliza la de mentoría.
 if(edad>=18&&perfil.celebraContratoAdulto!==true)return perfil.celebraContratoFamiliar!==true;
 if(edad>=18&&(autorizacion?.firmante!=='titular_adulto'||autorizacion?.origen!=='contrato_papel_club'))return false;
 return (privado.fechaVerificada===privado.fechaNacimiento && autorizacion?.estado==='vigente' && autorizacion?.finalidad==='felicitaciones_cumpleanos' && autorizacion?.authUid===perfil.authUid && autorizacion?.fechaNacimientoVerificada===privado.fechaNacimiento && autorizacion?.evidenciaVerificada===true && fechaIsoValida(autorizacion?.fechaCaducidad,hoy) && fechaIsoValida(autorizacion?.fechaConsentimiento,undefined,hoy) && autorizacion.fechaConsentimiento<=autorizacion.fechaCaducidad);
}

export function puedeCompartirCalendario(perfil,privado,ahora=new Date(),autorizacion=null){
 if(perfil?.consentimientoCalendarioCumpleanos!==true)return false;
 if(autorizacion?.finalidad!=='calendario_cumpleanos')autorizacion=null;
 return puedeCompartirCumpleanos(perfil,privado,ahora,autorizacion?{...autorizacion,finalidad:'felicitaciones_cumpleanos'}:null);
}
