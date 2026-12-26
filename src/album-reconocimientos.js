export function albumReconocimientos(premios=[]){
 const grupos=new Map(),vistos=new Set();
 for(const p of premios){
  if(!p?.id||!/^20\d{2}\/\d{2}$/.test(String(p.temporada||''))||p.archivado||p.retirado||p.privado||p.visible===false||p.premioPersistido===false||vistos.has(p.id))continue;
  vistos.add(p.id);const t=String(p.temporada);
  if(!grupos.has(t))grupos.set(t,[]);
  grupos.get(t).push(p);
 }
 return [...grupos].sort(([a],[b])=>b.localeCompare(a)).map(([temporada,premios])=>({temporada,premios:premios.sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')))}));
}
