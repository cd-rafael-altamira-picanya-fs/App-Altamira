import React,{useState} from 'react';
export default function MisCumpleanos({usuario,perfil}){
 const [datos,setDatos]=useState(null),[cargando,setCargando]=useState(false),[error,setError]=useState('');
 async function cargar(){
  if(!usuario||!perfil?.id||cargando)return;
  setCargando(true);setError('');
  try{
   const token=await usuario.getIdToken();
   const r=await fetch('/api/historial-jugadores?'+new URLSearchParams({tipo:'mis-cumpleanos',perfilId:String(perfil.id)}),{cache:'no-store',headers:{Authorization:'Bearer '+token}});
   const d=await r.json();if(!r.ok||!d.ok)throw Error();setDatos(d);
  }catch{setError('No se pudo consultar el historial.');}finally{setCargando(false);}
 }
 return <section className="card" style={{border:'1px solid #CAAA35',padding:16}}>
 <h3 style={{color:'#f4d36a'}}>🎂 Mis cumpleaños</h3>
 <button type="button" className="btn-rsvp" onClick={cargar} disabled={cargando}>{cargando?'Consultando…':'Ver mis felicitaciones'}</button>
 {error&&<p role="alert">{error}</p>}
 {datos?.cumpleanos?.length===0&&<p>Aún no tienes felicitaciones.</p>}
 {datos?.limiteAlcanzado&&<p>Historial parcial: límite de consulta alcanzado.</p>}
 {datos?.cumpleanos?.map(g=><article key={g.dia}><h4>{g.dia.slice(0,4)} · {g.total} felicitaciones</h4><button type="button" className="btn-rsvp" onClick={()=>{const mensaje='¡Muchas gracias, familia Altamira, por todas vuestras felicitaciones! 💙💛';window.open('https://wa.me/?text='+encodeURIComponent(mensaje),'_blank','noopener,noreferrer');}}>Compartir agradecimiento por WhatsApp</button><p>{Object.entries(g.reacciones).map(([r,n])=>r+' '+n).join(' · ')}</p>{g.mensajes.map((m,i)=><p key={i}>{m.reaccion} {m.mensaje}</p>)}</article>)}
 </section>;
}
