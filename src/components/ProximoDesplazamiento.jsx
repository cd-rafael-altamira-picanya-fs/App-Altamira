import React from 'react';

export default function ProximoDesplazamiento({ partidos = [], ahora = Date.now() }) {
 const lista=Array.isArray(partidos)?partidos:[];
 const siguiente=lista.filter(p=>p && p.estado==='pendiente' && p.esVisitante===true && typeof p.fechaHora==='string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(p.fechaHora) && Date.parse(p.fechaHora)>=ahora).sort((a,b)=>Date.parse(a.fechaHora)-Date.parse(b.fechaHora))[0];
 const direccion=siguiente && [siguiente.pabellon,siguiente.direccion,siguiente.localidad].filter(v=>typeof v==='string' && v.trim()).join(', ');
 const destino=direccion && 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(direccion);
 return <section aria-label="Próximo desplazamiento" style={{padding:16,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
  <h3 style={{color:'#d4af37'}}>🚌 Próximo desplazamiento</h3>
  {!siguiente ? <p>No hay desplazamientos pendientes confirmados.</p> : <>
   <h4>{siguiente.rival || 'Rival pendiente de confirmar'}</h4>
   {siguiente.categoria && <p>{siguiente.categoria}</p>}
   <p><time dateTime={siguiente.fechaHora}>{new Intl.DateTimeFormat('es-ES',{dateStyle:'full',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(siguiente.fechaHora))}</time></p>
   <p>{direccion || 'Ubicación pendiente de confirmar'}</p>
   {siguiente.horaConvocatoria && <p>Convocatoria: {siguiente.horaConvocatoria}</p>}
   {destino && <a href={destino} target="_blank" rel="noopener noreferrer" style={{color:'#93c5fd'}}>Pínchame aquí y te guío al encuentro</a>}
  </>}
 </section>;
}
