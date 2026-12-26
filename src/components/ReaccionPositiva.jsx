import React,{useState} from 'react';
const OPCIONES=[['👏','¡Enhorabuena!'],['💪','¡Sigue así!'],['🤝','¡Gran compañero de equipo!'],['⭐','¡Gran esfuerzo!']];
export default function ReaccionPositiva({nombre,titulo}){
  const [aviso,setAviso]=useState('');
  async function felicitar(mensaje){
    const texto=[mensaje,nombre,titulo,'Un escudo · Una familia'].filter(Boolean).join(' · ');
    try{if(navigator.share){await navigator.share({title:'Felicitación Altamira',text:texto});setAviso('Felicitación compartida');}
    else if(navigator.clipboard){await navigator.clipboard.writeText(texto);setAviso('Felicitación copiada');}
    else setAviso(texto);}catch(e){if(e.name!=='AbortError')setAviso('No se pudo compartir la felicitación.');}
  }
  return <section aria-label="Felicitaciones positivas" style={{margin:'12px 0'}}>
    <strong style={{color:'#f4d36a'}}>Envía una felicitación</strong>
    <div style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>{OPCIONES.map(([icono,mensaje])=><button type="button" key={mensaje} onClick={()=>felicitar(mensaje)} aria-label={mensaje} style={{border:'1px solid #d4af37',borderRadius:10,padding:8,background:'#102747',color:'#fff'}}>{icono} {mensaje}</button>)}</div>
    <small role="status">{aviso}</small>
  </section>;
}
