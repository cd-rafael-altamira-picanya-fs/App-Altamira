// Opciones cerradas: no chat privado, nombres libres ni datos médicos.
export const SUEÑOS_ALTAMIRA=Object.freeze({tecnica:'Mejorar mi técnica',equipo:'Ayudar al equipo',confianza:'Ganar confianza',habitos:'Cuidar mis hábitos'});
export const ETAPAS_ALTAMIRA=Object.freeze({promesa:'Nace una promesa',guerrero:'Guerrero',estrella:'Estrella',orgullo:'Orgullo',campeon:'Campeón de corazón',leyenda:'Leyenda'});
export const GRATITUD_ALTAMIRA=Object.freeze({ayuda:'Gracias por ayudarme a mejorar',animo:'Gracias por animar al equipo',inclusion:'Gracias por incluir a todos',ejemplo:'Gracias por dar ejemplo de respeto'});
export const ARENGAS_ALTAMIRA=Object.freeze({confianza:'Confiad en vuestro trabajo. Jugad juntos y respetad al rival. ¡Vamos, Altamira!',union:'Cada compañero cuenta. Apoyémonos desde el primer minuto hasta el último.',coraje:'Coraje, concentración y cabeza. Competimos para mejorar, juntos y con respeto.'});
export const MENTORIA_ALTAMIRA=Object.freeze({bienvenida:'Bienvenida en grupo',habilidad:'Compartir una habilidad en entrenamiento supervisado',ejemplo:'Actividad grupal de juego limpio'});
export const tieneOpcion=(catalogo,id)=>typeof id==='string'&&Object.hasOwn(catalogo,id);
export function transicionVoluntaria(estado,accion){
 return accion==='solicitar'?(!estado||estado==='retirado'||estado==='cerrado'):accion==='retirar'?['solicitado','validado'].includes(estado):accion==='validar'?estado==='solicitado':accion==='cerrar'?['solicitado','validado'].includes(estado):false;
}
