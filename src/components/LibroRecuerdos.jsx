import ClubSelect from './ClubSelect.jsx';
import React, {useState} from 'react';

function fotoSegura(valor) {
 if(typeof valor !== 'string' || !valor.trim()) return null;
 try { const u=new URL(valor,window.location.origin); return u.protocol==='https:' || (u.protocol==='http:' && u.origin===window.location.origin) ? u.href : null; } catch {return null;}
}
function Recuerdo({r}) {
 const [error,setError]=useState(false);
 const foto=r.fotoAutorizada===true ? fotoSegura(r.imagen) : null;
 return <article style={{border:'1px solid #d4af3760',borderRadius:12,padding:12,background:'#142740',color:'#fff'}}>
  {foto && !error && <img src={foto} alt={r.titulo || 'Recuerdo del club'} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setError(true)} style={{width:'100%',maxHeight:280,objectFit:'contain',borderRadius:8}}/>}
  <h4 style={{color:'#d4af37'}}>{r.titulo || 'Recuerdo Altamira'}</h4>
  {r.fecha && <time dateTime={r.fecha}>{r.fecha}</time>}
  {r.textoPublicable && <p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{r.textoPublicable}</p>}
 </article>;
}
export default function LibroRecuerdos({ recuerdos = [] }) {
 const [temporada,setTemporada]=useState('');
 const lista=Array.isArray(recuerdos)?recuerdos.filter(r=>r && r.publicacionAutorizada===true && r.retirado!==true):[];
 const temporadas=[...new Set(lista.map(r=>r.temporada).filter(t=>typeof t==='string' && t.trim()))].sort().reverse();
 const visibles=lista.filter(r=>!temporada || r.temporada===temporada).sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||'')));
 return <section aria-label="Libro de recuerdos">
  <h3 style={{color:'#d4af37'}}>📖 Nuestra historia Altamira</h3>
  <p>Momentos que nos unen como equipo y como club.</p>
  {temporadas.length>1 && <label>Temporada <ClubSelect value={temporada} onChange={e=>setTemporada(e.target.value)}><option value="">Todas</option>{temporadas.map(t=><option key={t}>{t}</option>)}</ClubSelect></label>}
  <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12,marginTop:12}}>{visibles.map((r,i)=><Recuerdo key={r.id || i} r={r}/>)}</div>
  {!visibles.length && <p>No hay recuerdos autorizados disponibles.</p>}
 </section>;
}
