// Cálculo local, sin consultas ni escrituras de datos.
export const NIVELES_RECONOCIMIENTO=Object.freeze([
  {nombre:'Ilusión',minimo:0},
  {nombre:'Bronce',minimo:1},
  {nombre:'Plata',minimo:5},
  {nombre:'Oro',minimo:10},
  {nombre:'Leyenda Altamira',minimo:20}
].map(Object.freeze));

export function progresoReconocimientos(premios=[]){
  const vistos=new Set();
  for(const p of (Array.isArray(premios)?premios:[])){
    if(!p||p.retirado||p.archivado||p.privado||p.visible===false||p.premioPersistido===false||!p.medallaId)continue;
    vistos.add([p.medallaId,p.temporada||''].join('|'));
  }
  const total=vistos.size;
  const indice=NIVELES_RECONOCIMIENTO.reduce((i,n,k)=>total>=n.minimo?k:i,0);
  const nivel=NIVELES_RECONOCIMIENTO[indice];
  const siguiente=NIVELES_RECONOCIMIENTO[indice+1]||null;
  return {total,nivel,siguiente,pendientes:siguiente?siguiente.minimo-total:0,porcentaje:siguiente?Math.round(100*(total-nivel.minimo)/(siguiente.minimo-nivel.minimo)):100};
}
