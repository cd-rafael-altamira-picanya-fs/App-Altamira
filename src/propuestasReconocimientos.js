// Propuestas privadas para revisión humana. No publica ni concede premios.
// No penaliza ausencias justificadas ni usa datos médicos.
export const criteriosReconocimiento=Object.freeze(["compromiso","esfuerzo","companerismo","evolucion"]);
export function proponerReconocimientos(evaluaciones,{categoria,criterio,minimo=4}={}){
 if(!["Benjamín","Alevín","Juvenil","Valenta"].includes(categoria)||!criteriosReconocimiento.includes(criterio)||!Number.isInteger(minimo)||minimo<1||minimo>5||!Array.isArray(evaluaciones))throw new Error("Configuración no válida.");
 const vistos=new Set(),propuestas=[];
 for(const e of evaluaciones){
 if(e.categoria!==categoria||e.estado!=="validada")continue;
 if(typeof e.jugadorId!=="string"||!e.jugadorId||vistos.has(e.jugadorId))throw new Error("Evaluación inválida o duplicada; selecciona un periodo único.");
 vistos.add(e.jugadorId);
 const valor=e.valoraciones?.[criterio];
 if(!Number.isInteger(valor)||valor<minimo||valor>5)continue;
 propuestas.push({jugadorId:e.jugadorId,categoria,criterio,valor,estado:"pendiente_revision",visibilidad:"privada"});
 }
 return propuestas.sort((a,b)=>b.valor-a.valor||a.jugadorId.localeCompare(b.jugadorId));
}
