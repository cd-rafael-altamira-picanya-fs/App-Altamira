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


// El calendario privado del club usa una preferencia por defecto, sin escribir consentimientos.
// Las negativas anteriores permanecen y los menores/contratos documentales mantienen sus comprobaciones.
export function visibilidadGestionCalendario(f,ahora=new Date()){
 if(!nacimientoValido(f?.fechaNacimiento,ahora))return false;
 const hoy=fechaMadrid(ahora),n=f.fechaNacimiento;
 const adulto=Number(hoy.slice(0,4))-Number(n.slice(0,4))-(hoy.slice(5)<n.slice(5)?1:0)>=18;
 return adulto&&[f.consentimientoCumpleanos,f.consentimientoCalendarioCumpleanos].every(v=>v===undefined||v===true);
}
export function visibilidadCalendarioPorDefecto(p,f,ahora=new Date(),calendario=null,felicitaciones=null,registros=[]){
 if(!p?.authUid||f?.authUid!==p.authUid||!nacimientoValido(f.fechaNacimiento,ahora))return false;
 if(![p.consentimientoCumpleanos,p.consentimientoCalendarioCumpleanos].every(v=>v===undefined||v===true))return false;
 if(puedeCompartirCalendario(p,f,ahora,calendario))return true;
 if(registros.some(r=>r?.estado==='revocado'))return false;
 const candidato={...p,consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true};
 // Si existe documentación anterior, no sustituirla por la preferencia por defecto.
 if(registros.some(Boolean)||p.celebraContratoFamiliar===true||p.celebraContratoAdulto===true){
  const hoy=fechaMadrid(ahora),n=f.fechaNacimiento;
  const adulto=Number(hoy.slice(0,4))-Number(n.slice(0,4))-(hoy.slice(5)<n.slice(5)?1:0)>=18;
  const documental={...candidato,celebraContratoAdulto:adulto,celebraContratoFamiliar:!adulto};
  return Boolean(calendario&&felicitaciones&&puedeCompartirCalendario(documental,f,ahora,calendario)&&puedeCompartirCumpleanos(documental,f,ahora,felicitaciones));
 }
 return puedeCompartirCalendario(candidato,f,ahora);
}
