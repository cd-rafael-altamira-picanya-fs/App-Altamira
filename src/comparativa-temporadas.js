// Solo partidos identificados y disputados; no extrapola temporadas incompletas.
export function compararTemporadas(partidos,temporadas,categoria){
 const normal=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const salida=temporadas.map(temporada=>({temporada,partidos:0,victorias:0,empates:0,derrotas:0,golesFavor:0,golesContra:0,omitidos:0}));
 for(const fila of salida){
  if(!/^20\d{2}\/20\d{2}$/.test(fila.temporada)||Number(fila.temporada.slice(0,4))<2026)throw new Error('Temporada no admitida.');
  const grupos=new Map();
  for(const p of partidos||[]){
   if(normal(p?.categoria)!==normal(categoria)||temporadaPartido(p)!==fila.temporada)continue;
   if(!['jugado','jugados','finalizado','disputado'].includes(normal(p.estado))||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad/i.test(p.estadoFederativoOriginal||''))continue;
   const id=String(p.codActa||'');
   if(!/^\d+$/.test(id)){fila.omitidos++;continue;}
   const grupo=grupos.get(id)||[];grupo.push(p);grupos.set(id,grupo);
  }
  for(const grupo of grupos.values()){
   const firmas=new Set(grupo.map(p=>normal(p.condicion)+'|'+String(p.resultado||'').replace(/\s/g,'').replace(/[–—:]/g,'-')));
   if(firmas.size!==1){fila.omitidos++;continue;}
   const p=grupo[0],m=String(p.resultado||'').replace(/\s/g,'').replace(/[–—:]/g,'-').match(/^(\d{1,3})-(\d{1,3})$/),lado=normal(p.condicion);
   if(!m||!['local','visitante'].includes(lado)){fila.omitidos++;continue;}
   const gf=Number(m[lado==='local'?1:2]),gc=Number(m[lado==='local'?2:1]);
   fila.partidos++;fila.golesFavor+=gf;fila.golesContra+=gc;
   fila[gf>gc?'victorias':gf===gc?'empates':'derrotas']++;
  }
 }
 return salida.map(f=>({...f,porcentajeVictorias:f.partidos?Math.round(100*f.victorias/f.partidos):null}));
}

export function temporadaPartido(p){
 const t=String(p?.temporada||'').trim().replace('-','/');
 const m=t.match(/^(20\d{2})\/(20\d{2}|\d{2})$/);
 if(m){const inicio=Number(m[1]),fin=m[2].length===2?Number(m[1].slice(0,2)+m[2]):Number(m[2]);return fin===inicio+1?inicio+'/'+fin:null;}
 if(t)return null;
 const fecha=String(p?.fecha||'').trim();
 const iso=fecha.match(/^(20\d{2})-(\d{2})-(\d{2})(?:T.*)?$/);
 const es=fecha.match(/^(\d{1,2})\/(\d{1,2})\/(20\d{2})$/);
 if(!iso&&!es)return null;
 const y=Number(iso?iso[1]:es[3]),mes=Number(iso?iso[2]:es[2]),dia=Number(iso?iso[3]:es[1]);
 const d=new Date(Date.UTC(y,mes-1,dia));
 if(d.getUTCFullYear()!==y||d.getUTCMonth()!==mes-1||d.getUTCDate()!==dia)return null;
 const inicio=mes>=7?y:y-1;
 return inicio+'/'+(inicio+1);
}
