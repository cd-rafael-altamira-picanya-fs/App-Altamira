// Presentación exclusivamente. No modifica ni completa artificialmente las actas.
export function fechaOficialIso(valor) {
  const s=String(valor??'').trim();
  const iso=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);
  const local=s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  const [y,m,d]=iso?iso.slice(1).map(Number):local?[Number(local[3]),Number(local[2]),Number(local[1])]:[];
  if(!Number.isInteger(y)||y<1900||y>9999||m<1||m>12||d<1||d>31)return '';
  const fecha=new Date(Date.UTC(y,m-1,d));
  if(fecha.getUTCFullYear()!==y||fecha.getUTCMonth()!==m-1||fecha.getUTCDate()!==d)return '';
  return [y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-');
}
export function prepararResultadosVisuales(partidos) {
  const grupo=new Map(), conflictos=new Set();
  for(const p of Array.isArray(partidos)?partidos:[]){
    if(!p?.id||p.oficial!==true||p.disputado!==true||!Number.isSafeInteger(p.golesFavor)||p.golesFavor<0||!Number.isSafeInteger(p.golesContra)||p.golesContra<0)continue;
    const clave=JSON.stringify([p.categoria||'',String(p.id)]);
    const fecha=fechaOficialIso(p.fecha);
    const registro={...p,fechaIso:fecha,mes:fecha.slice(0,7)};
    const previo=grupo.get(clave);
    if(!previo){grupo.set(clave,registro);continue;}
    if(previo.golesFavor!==p.golesFavor||previo.golesContra!==p.golesContra){conflictos.add(clave);continue;}
    // Si dos copias discrepan en fecha, rival o condición no atribuir ese dato.
    const conflictoFecha=previo.conflictoFecha||Boolean(previo.fechaIso&&fecha&&previo.fechaIso!==fecha);
    const fechaIso=conflictoFecha?'':previo.fechaIso||fecha;
    const conflictoLocal=previo.conflictoLocal||(typeof previo.esLocal==='boolean'&&typeof p.esLocal==='boolean'&&previo.esLocal!==p.esLocal);
    const conflictoRival=previo.conflictoRival||Boolean(previo.rival&&p.rival&&previo.rival!==p.rival)||Boolean(previo.rivalCodigo&&p.rivalCodigo&&String(previo.rivalCodigo)!==String(p.rivalCodigo));
    grupo.set(clave,{...previo,fechaIso,mes:fechaIso.slice(0,7),conflictoFecha,
      esLocal:conflictoLocal?undefined:typeof previo.esLocal==='boolean'?previo.esLocal:p.esLocal,conflictoLocal,
      rival:conflictoRival?'':previo.rival||p.rival,rivalCodigo:conflictoRival?undefined:previo.rivalCodigo||p.rivalCodigo,conflictoRival});
  }
  return {partidos:[...grupo].filter(([clave])=>!conflictos.has(clave)).map(([,p])=>p),conflictos:conflictos.size};
}
export function resumirResultadosVisuales(partidos) {
  const l=(Array.isArray(partidos)?partidos:[]).filter(p=>p&&Number.isSafeInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isSafeInteger(p.golesContra)&&p.golesContra>=0);
  let v=0,e=0,gf=0,gc=0,porteriasCero=0,marcando=0,maxGF=0;
  for(const p of l){
    if(p.golesFavor>p.golesContra)v++;
    if(p.golesFavor===p.golesContra)e++;
    gf+=p.golesFavor;gc+=p.golesContra;
    if(p.golesContra===0)porteriasCero++;
    if(p.golesFavor>0)marcando++;
    maxGF=Math.max(maxGF,p.golesFavor);
  }
  return {pj:l.length,v,e,d:l.length-v-e,gf,gc,porteriasCero,marcando,maxGF,porcentajeVictoria:l.length?Math.round(v/l.length*100):null};
}
export function evolucionMensual(partidos) {
  const meses=new Map();
  for(const p of Array.isArray(partidos)?partidos:[]){if(!p?.mes)continue;if(!meses.has(p.mes))meses.set(p.mes,[]);meses.get(p.mes).push(p);}
  return [...meses].sort(([a],[b])=>a.localeCompare(b)).map(([mes,lista])=>({mes,...resumirResultadosVisuales(lista)}));
}
export function ultimosResultadosVisuales(partidos,limite=5) {
  return (Array.isArray(partidos)?partidos:[]).filter(p=>p?.fechaIso).sort((a,b)=>b.fechaIso.localeCompare(a.fechaIso)||String(a.id).localeCompare(String(b.id))).slice(0,limite);
}
