import React,{useState} from 'react';
export default function HistorialRivales({partidos=[],puedeVer=false}){
 const [rival,setRival]=useState('');
 if(!puedeVer)return null;
 const datos=[...new Map(partidos.filter(p=>p?.id&&p.rivalId&&p.oficial===true&&p.disputado===true&&Number.isInteger(p.golesFavor)&&p.golesFavor>=0&&Number.isInteger(p.golesContra)&&p.golesContra>=0).map(p=>[p.id,p])).values()];
 const rivales=[...new Map(datos.map(p=>[String(p.rivalId),p.rival])).entries()];
 const lista=datos.filter(p=>String(p.rivalId)===rival).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
 const v=lista.filter(p=>p.golesFavor>p.golesContra).length,e=lista.filter(p=>p.golesFavor===p.golesContra).length;
 return <section style={{background:'#142740',color:'#fff',padding:16,border:'1px solid #d4af37',borderRadius:12}}><h3 style={{color:'#d4af37'}}>Historial de enfrentamientos</h3><label>Rival <select value={rival} onChange={e=>setRival(e.target.value)}><option value="">Seleccionar rival</option>{rivales.map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label><p>{lista.length} partidos · {v} victorias · {e} empates · {lista.length-v-e} derrotas</p>{lista.map(p=><article key={p.id}>{p.fecha} · {p.categoria} · Altamira {p.golesFavor} – {p.golesContra} {p.rival}</article>)}</section>;
}
