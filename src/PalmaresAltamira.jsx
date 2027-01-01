import ClubDate from './components/ClubDate.jsx';
import ClubSelect from './components/ClubSelect.jsx';
import React,{useState} from 'react';
import {auth} from './firebase';
import {CATEGORIAS_RETOS,temporadaValidaReto,temporadaReto} from '../server/retos-altamira.js';
const campo={display:'block',width:'100%',boxSizing:'border-box',padding:9,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8};
async function consultar(datos,post=false){
 const token=await auth.currentUser?.getIdToken();
 if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const r=await fetch('/api/historial-jugadores'+(post?'':'?'+new URLSearchParams({tipo:'palmares-altamira',...datos})),{method:post?'POST':'GET',cache:'no-store',credentials:'same-origin',headers:{Authorization:'Bearer '+token,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:JSON.stringify({action:'registrar-titulo-altamira',...datos})}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar el palmarés.');return d;
}
export default function PalmaresAltamira({temporadaActual='2026/27',puedeGestionar=false}){
 const [temporada,setTemporada]=useState(temporadaActual),[categoria,setCategoria]=useState('todas'),[tipo,setTipo]=useState('liga'),[competicion,setCompeticion]=useState(''),[fecha,setFecha]=useState(''),[referencia,setReferencia]=useState(''),[registros,setRegistros]=useState(null),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const consultarTemporada=async()=>{if(ocupado)return;setOcupado(true);setMensaje('');try{const d=await consultar({temporada});setRegistros(d.registros||[]);}catch(e){setRegistros(null);setMensaje(e.message);}finally{setOcupado(false);}};
 const guardar=async e=>{e.preventDefault();if(ocupado||!puedeGestionar||categoria==='todas')return;setOcupado(true);setMensaje('');try{await consultar({temporada,categoria,tipo,competicion,fecha,referencia},true);setCompeticion('');setReferencia('');setFecha('');setMensaje('Título registrado.');try{const d=await consultar({temporada});setRegistros(d.registros||[]);}catch(e){setRegistros(null);setMensaje('Título registrado. No se pudo actualizar: '+e.message);}}catch(e){setMensaje(e.message);}finally{setOcupado(false);}};
 const visibles=(registros||[]).filter(r=>categoria==='todas'||r.categoria===categoria).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
 return <div id="premios-palmares" data-hall-destino tabIndex={-1} className="card premios-no-print" style={{padding:14,marginTop:12,background:'#102b55',border:'1px solid #caaa35',color:'#fff'}}>
  <h3 style={{color:'#f4d36a'}}>🏆 Palmarés histórico del club</h3><p style={{fontSize:13}}>Títulos y torneos registrados por Directiva con referencia documental. No se deducen de la clasificación.</p>
  <label>Temporada (desde 2026/27)<input value={temporada} disabled={ocupado} onChange={e=>{setTemporada(e.target.value);setRegistros(null);setMensaje('');}} maxLength={7} style={campo}/></label>
  <label>Categoría<ClubSelect value={categoria} disabled={ocupado} onChange={e=>setCategoria(e.target.value)}><option value="todas">Todas las categorías</option>{Object.entries(CATEGORIAS_RETOS).map(([id,n])=><option key={id} value={id}>{n}</option>)}</ClubSelect></label>
  <button type="button" disabled={ocupado||!temporadaValidaReto(temporada)} onClick={consultarTemporada} style={{...campo,margin:'10px 0',borderColor:'#caaa35'}}>Consultar títulos</button>
  {registros!==null&&<><p style={{fontSize:13}}>{visibles.length} título(s) registrado(s)</p>{visibles.map(t=><article key={t.id} style={{padding:10,marginBottom:8,background:'#193c65',border:'1px solid #caaa35',borderRadius:8,overflowWrap:'anywhere'}}><strong style={{color:'#f4d36a'}}>🏆 {t.competicion}</strong><div>{CATEGORIAS_RETOS[t.categoria]} · {t.tipo} · {t.fecha}</div><small>Referencia: {t.referencia}</small></article>)}{Object.keys(CATEGORIAS_RETOS).filter(k=>categoria==='todas'||k===categoria).map(k=>{const n=registros.filter(t=>t.categoria===k).length;return <p key={k} style={{fontSize:12}}>{CATEGORIAS_RETOS[k]}: {n} título(s){n>=3?' · 👑 Triple corona documental registrada':''}</p>;})}</>}
  {puedeGestionar&&<details><summary style={{color:'#f4d36a'}}>Registrar título acreditado</summary><form onSubmit={guardar} style={{display:'grid',gap:7,marginTop:9}}>
   <small>Selecciona una categoría concreta. Introduce solo información oficial de la competición, sin nombres ni datos privados.</small>
   <label>Tipo<ClubSelect value={tipo} onChange={e=>setTipo(e.target.value)} disabled={ocupado}><option value="liga">Liga</option><option value="copa">Copa</option><option value="torneo">Torneo</option></ClubSelect></label>
   <label>Competición<input required value={competicion} onChange={e=>setCompeticion(e.target.value)} minLength={3} maxLength={120} disabled={ocupado} style={campo}/></label>
   <label>Fecha del título<ClubDate required value={fecha} onChange={e=>setFecha(e.target.value)} disabled={ocupado}/></label>
   <label>Referencia oficial del título (acta, resolución o documento)<textarea required value={referencia} onChange={e=>setReferencia(e.target.value)} minLength={12} maxLength={250} disabled={ocupado} style={campo}/></label>
   <button type="submit" disabled={ocupado||categoria==='todas'||temporadaReto(fecha)!==temporada||competicion.trim().length<3||referencia.trim().length<12} style={campo}>Registrar título</button>
  </form></details>}
  {mensaje&&<p role="status">{mensaje}</p>}<small>La referencia se registra según la declaración de Directiva; el sistema no comprueba externamente el documento ni certifica títulos por sí solo. Consulta bajo demanda.</small>
 </div>;
}
