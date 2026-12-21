import React from 'react';

const escapar = v => String(v ?? '').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
const fechaICS = d => new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
function fechaValida(v) {return typeof v==='string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v));}
export function generarEncuentroICS(partido) {
 if(!partido || partido.estado!=='pendiente' || !fechaValida(partido.fechaHora) || !partido.id) throw new Error('Encuentro sin fecha o identificador confirmado.');
 const inicio=Date.parse(partido.fechaHora);
 const fin=fechaValida(partido.fechaFin) && Date.parse(partido.fechaFin)>inicio ? Date.parse(partido.fechaFin) : null;
 const lineas=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Altamira//Calendario//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+escapar(encodeURIComponent(String(partido.id)))+'@altamira','DTSTAMP:'+fechaICS(Date.now()),'DTSTART:'+fechaICS(inicio),'SUMMARY:'+escapar('Altamira - '+(partido.rival || 'Encuentro')), 'LOCATION:'+escapar([partido.pabellon,partido.direccion,partido.localidad].filter(Boolean).join(', ')), 'DESCRIPTION:'+escapar(partido.categoria || '')];
 if(fin!==null) lineas.push('DTEND:'+fechaICS(fin));
 lineas.push('END:VEVENT','END:VCALENDAR');
 const encoder=new TextEncoder();
 return lineas.map(linea=>{let salida='',bytes=0;for(const c of linea){const n=encoder.encode(c).length;if(bytes+n>75){salida+='\r\n ';bytes=1;}salida+=c;bytes+=n;}return salida;}).join('\r\n')+'\r\n';
}
export default function AnadirCalendario({partido}) {
 const [error,setError]=React.useState('');
 const disponible=partido && partido.estado==='pendiente' && partido.id && fechaValida(partido.fechaHora);
 function descargar(){try{const blob=new Blob([generarEncuentroICS(partido)],{type:'text/calendar;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='altamira-encuentro.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);setError('');}catch(e){setError('No se pudo preparar el archivo de calendario.');}}
 return <div><button type="button" disabled={!disponible} onClick={descargar} style={{padding:10,borderRadius:8,border:'1px solid #d4af37',background:'#142740',color:'#d4af37'}}>📅 Añadir al calendario</button>{error && <p role="alert">{error}</p>}<small style={{display:'block'}}>Abre el archivo .ics con tu aplicación de calendario para confirmar el evento. Los cambios posteriores no se sincronizan automáticamente.</small></div>;
}
