// Semana natural en la zona del club, sin crear ni modificar premios.
const formato=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'});
function diaLocal(fecha){
  if(typeof fecha==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(fecha)){
    const d=new Date(fecha+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===fecha?fecha:null;
  }
  if(fecha==null||fecha==='')return null;
  const d=fecha?.toDate?fecha.toDate():new Date(fecha);
  if(!Number.isFinite(+d))return null;
  const p=Object.fromEntries(formato.formatToParts(d).map(v=>[v.type,v.value]));
  return p.year+'-'+p.month+'-'+p.day;
}
export function reconocimientosSemana(premios=[],ahora=new Date()){
  const hoy=diaLocal(ahora);if(!hoy)return [];
  const inicio=new Date(hoy+'T00:00:00Z');inicio.setUTCDate(inicio.getUTCDate()-((inicio.getUTCDay()+6)%7));
  const lunes=inicio.toISOString().slice(0,10);
  const vistos=new Set();
  return premios.filter(p=>{
    if(!p||p.retirado||p.archivado||p.privado||p.visible===false||p.premioPersistido===false)return false;
    const dia=diaLocal(p.fecha);if(!dia||dia<lunes||dia>hoy)return false;
    const clave=p.id||[p.jugadorId||p.jugadorNombre||p.nombre,p.categoria,p.medallaId,dia].join('|');
    if(vistos.has(clave))return false;vistos.add(clave);return true;
  }).sort((a,b)=>diaLocal(b.fecha).localeCompare(diaLocal(a.fecha)));
}
