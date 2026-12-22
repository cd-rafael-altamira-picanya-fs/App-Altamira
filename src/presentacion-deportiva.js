// Presentación deportiva: sólo fechas y resultados ya cargados, sin acceso a red.
const zona = 'Europe/Madrid';
const formato = new Intl.DateTimeFormat('en-GB',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function partesMadrid(ms){
  return Object.fromEntries(formato.formatToParts(new Date(ms)).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
}
export function fechaEncuentro(valor){
  const texto=String(valor||'').trim();
  const iso=texto.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:T.*)?$/);
  const local=texto.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if(!iso&&!local)return null;
  const [y,m,d]=iso?iso.slice(1).map(Number):[Number(local[3]),Number(local[2]),Number(local[1])];
  if(y<2000||y>2100||m<1||m>12||d<1||d>31)return null;
  const fecha=new Date(Date.UTC(y,m-1,d));
  return fecha.getUTCFullYear()===y&&fecha.getUTCMonth()===m-1&&fecha.getUTCDate()===d?{y,m,d,utc:fecha.getTime()}:null;
}
export function instanteEncuentro(partido){
  if(!partido||String(partido.estadoFederativoEspecial||'').trim()||/aplazad|suspendid|cancelad|anulad/i.test(String(partido.estadoFederativoOriginal||'')))return null;
  const f=fechaEncuentro(partido.fecha);
  const h=String(partido.hora||'').trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  if(!f||!h)return null;
  const hora=Number(h[1]),min=Number(h[2]);
  const pared=f.utc+hora*3600000+min*60000;
  let candidato=pared;
  for(let i=0;i<3;i++){
    const p=partesMadrid(candidato);
    const diferencia=pared-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);
    if(!diferencia){
      const mismaHora=ms=>{const q=partesMadrid(ms);return Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute)===pared;};
      if(mismaHora(candidato-3600000)||mismaHora(candidato+3600000))return null;
      return candidato;
    }
    candidato+=diferencia;
  }
  return null; // No inventar una hora inexistente por cambio horario.
}
export function siguienteEncuentro(partidos,ahora=Date.now(),aceptar=()=>true){
  const hoy=partesMadrid(ahora);
  const diaActual=Date.UTC(hoy.year,hoy.month-1,hoy.day);
  return (Array.isArray(partidos)?partidos:[]).flatMap(p=>{
    if(!p||!aceptar(p)||!['por-jugar','pendiente','programado','por disputar','por jugar'].includes(String(p.estado||'').trim().toLowerCase())||!String(p.rival||'').trim()||/descans|por confirmar/i.test([p.rival,p.condicion,p.local,p.visitante].join(' '))||String(p.estadoFederativoEspecial||'').trim()||/aplazad|suspendid|cancelad|anulad/i.test(String(p.estadoFederativoOriginal||'')))return [];
    const fecha=fechaEncuentro(p.fecha);if(!fecha||fecha.utc<diaActual)return [];
    const instante=instanteEncuentro(p);
    if(instante!==null&&instante<=ahora)return [];
    return [{partido:p,fecha,instante,orden:instante??(fecha.utc+86400000-1)}];
  }).sort((a,b)=>a.orden-b.orden)[0]||null;
}
export function restanteEncuentro(instante,ahora=Date.now()){
  if(!Number.isFinite(instante)||instante<=ahora)return null;
  const minutos=Math.ceil((instante-ahora)/60000);
  return {dias:Math.floor(minutos/1440),horas:Math.floor(minutos%1440/60),minutos:minutos%60};
}
export function rachaNormalizada(texto){
  const t=String(texto||'').trim();
  if(!t)return null;
  const equivalencias={G:'V',V:'V',W:'V',GANADO:'V',GANADA:'V',VICTORIA:'V',WIN:'V',E:'E',EMPATE:'E',EMPATADO:'E',EMPATADA:'E',DRAW:'E',D:'D',P:'D',L:'D',PERDIDO:'D',PERDIDA:'D',DERROTA:'D',LOSS:'D','—':'—','-':'—'};
  let tokens=t.toUpperCase().split(/[\s,;|/·]+/).filter(Boolean);
  if(tokens.length===1&&/^[GVWEDPL]{2,}$/.test(tokens[0]))tokens=t.toUpperCase().split('');
  if(!tokens.every(x=>Object.hasOwn(equivalencias,x)))return null;
  return tokens.map(x=>equivalencias[x]);
}
