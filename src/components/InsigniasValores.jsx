import React from 'react';

const catalogo = {
 respeto:['🛡️','Respeto','Respeta a compañeros, rivales y árbitros.'],
 companerismo:['🤝','Compañerismo','Ayuda y apoya al equipo.'],
 esfuerzo:['💪','Esfuerzo','Demuestra dedicación y superación.'],
 juegoLimpio:['🌟','Juego limpio','Actúa con deportividad.'],
 compromiso:['❤️','Compromiso','Contribuye al equipo con responsabilidad.'],
 solidaridad:['🙌','Solidaridad','Apoya a quienes lo necesitan.']
};
export default function InsigniasValores({ jugadorId, insignias = [] }) {
 const lista = jugadorId != null && Array.isArray(insignias) ? insignias.filter(i=>i && i.jugadorId===jugadorId && i.validado===true && i.retirado!==true && Object.hasOwn(catalogo,i.tipo)) : [];
 const unicas = [...new Map(lista.map(i=>[i.tipo,i])).values()];
 return <section aria-label="Insignias por valores">
  <h3 style={{color:'#d4af37'}}>Insignias de valores Altamira</h3>
  <p>Los valores también hacen grande a nuestro equipo.</p>
  {unicas.length ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(135px,1fr))',gap:10}}>
   {unicas.map(i=>{const [icono,nombre,descripcion]=catalogo[i.tipo];return <article key={i.tipo} style={{padding:14,textAlign:'center',border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}>
    <span aria-hidden="true" style={{fontSize:32}}>{icono}</span><h4 style={{color:'#d4af37',margin:'8px 0'}}>{nombre}</h4><p>{descripcion}</p>
   </article>;})}
  </div> : <p>Aún no hay insignias concedidas.</p>}
  <small>Solo se muestran insignias validadas y vigentes. Sin clasificaciones negativas ni comparaciones entre menores.</small>
 </section>;
}
