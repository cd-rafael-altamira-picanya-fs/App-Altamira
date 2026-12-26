export function reconocimientosColectivos(premios=[]){
 const grupos=new Map(),vistos=new Set();
 for(const p of premios){
  if(!p?.id||!p.categoria||p.archivado||p.retirado||p.privado||p.visible===false||p.premioPersistido===false||vistos.has(p.id))continue;
  vistos.add(p.id);
  const categoria=String(p.categoria);
  const g=grupos.get(categoria)||{categoria,total:0};
  g.total++;grupos.set(categoria,g);
 }
 return [...grupos.values()].sort((a,b)=>a.categoria.localeCompare(b.categoria,'es'));
}
