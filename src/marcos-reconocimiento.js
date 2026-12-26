// Catálogo visual compartido por la vista A4 y la exportación.
export const MARCOS_RECONOCIMIENTO=Object.freeze([
  {id:'clasico',nombre:'Clásico Altamira',simbolos:[]},
  {id:'deportivo',nombre:'Balones y medallas',simbolos:['⚽','🏅','🏅','⚽']},
  {id:'reconocimiento',nombre:'Estrellas y trofeos',simbolos:['⭐','🏆','🏆','⭐']}
].map(m=>Object.freeze({...m,simbolos:Object.freeze(m.simbolos)})));
export function marcoReconocimiento(id){return MARCOS_RECONOCIMIENTO.find(m=>m.id===id)||MARCOS_RECONOCIMIENTO[0];}
