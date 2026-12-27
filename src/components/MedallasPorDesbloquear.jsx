import React from 'react';
import {esMedallaAutomatica} from '../medallas-automaticas.js';
const OBJETIVOS=['primer-gol','debut','primer-partido','superacion','compromiso','constancia','respeto','juego-limpio','mejor-companero'];
export default function MedallasPorDesbloquear({premios=[],catalogo=[],participacionesConfirmadas=0}){
  const obtenidas=new Set((Array.isArray(premios)?premios:[]).filter(p=>p&&!p.retirado&&!p.archivado&&!p.privado&&p.visible!==false&&p.premioPersistido!==false).map(p=>p.medallaId));
  const pendientes=(Array.isArray(catalogo)?catalogo:[]).filter((m,i,lista)=>m&&OBJETIVOS.includes(m.id)&&!obtenidas.has(m.id)&&lista.findIndex(x=>x?.id===m.id)===i);
  if(!pendientes.length)return null;
  return <details style={{border:'1px solid #d4af37',borderRadius:12,padding:12,margin:'12px 0',color:'inherit'}}>
    <summary style={{color:'#f4d36a',cursor:'pointer'}}>Medallas por descubrir · {pendientes.length}</summary>
    <p>Objetivos para seguir creciendo. Cada jugador tiene su propio camino.</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8}}>
      {pendientes.map(m=><div key={m.id} style={{textAlign:'center',padding:10,border:'1px solid #64748b',borderRadius:10}}><div aria-hidden="true" style={{fontSize:28,filter:'grayscale(1)',opacity:.65}}>{m.icono||'🏅'}</div><small>{m.nombre}</small><div style={{fontSize:12}}>{participacionesConfirmadas>0&&m.id==='primer-partido'?'⏳ Participación acreditada · actualizar reconocimientos':participacionesConfirmadas>0&&m.id==='debut'?'⏳ Participación acreditada · actualizar reconocimientos':esMedallaAutomatica(m.id)?'🔒 Por conseguir · automática':'🔒 Pendiente de valoración o validación'}</div></div>)}
    </div>
  </details>;
}
