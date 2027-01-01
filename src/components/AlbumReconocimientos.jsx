import React from 'react';
import {albumReconocimientos} from '../album-reconocimientos.js';
import MedallaCertificable from './MedallaCertificable.jsx';
export default function AlbumReconocimientos({premios=[],catalogo=[],nombre,categoria}){
 const album=albumReconocimientos(premios);
 const pendientes=premios.filter(p=>p?.id&&p.premioPersistido===false&&!p.archivado&&!p.retirado&&!p.privado&&p.visible!==false);
 return <details className="altamira-album-reconocimientos" style={{border:'1px solid #d4af37',borderRadius:12,padding:12,margin:'12px 0',background:'#102747',color:'#fff'}}><summary style={{color:'#f4d36a',fontWeight:700}}>📖 Álbum de reconocimientos</summary><style>{`
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details {
   box-sizing: border-box;
   width: 100%;
   min-width: 0;
   border: 1px solid #d4af37 !important;
   border-radius: 12px !important;
   padding: 12px !important;
   margin: 12px 0 !important;
   background: #102747 !important;
   color: #fff !important;
 }
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details > summary {
   box-sizing: border-box;
   display: flex !important;
   align-items: center;
   justify-content: space-between;
   gap: 12px;
   width: 100%;
   min-width: 0;
   min-height: 44px;
   list-style: none;
   padding: 8px 0 !important;
   margin: 0 !important;
   color: #fff !important;
   -webkit-text-fill-color: #fff !important;
   font-weight: 700 !important;
   line-height: 1.4;
   cursor: pointer;
   overflow-wrap: anywhere;
 }
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details > summary::-webkit-details-marker {
   display: none;
 }
 /* La flecha depende del apartado, aunque el equipo y la ficha estén abiertos. */
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details > summary::after {
   content: "";
   box-sizing: border-box;
   flex: 0 0 10px;
   height: 10px;
   margin: 0 4px 0 auto;
   border: solid #f4d36a;
   border-width: 0 2px 2px 0;
   transform: translateY(-2px) rotate(45deg);
 }
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details[open] > summary::after {
   transform: translateY(2px) rotate(225deg);
 }
 html body #root details[data-ficha-deportiva] div:has(> details.altamira-album-reconocimientos) > details > summary:focus-visible {
   outline: 2px solid #f4d36a;
   outline-offset: 3px;
   border-radius: 4px;
 }
 `}</style>{!album.length&&<p>No hay reconocimientos guardados todavía.</p>}{album.map(a=><section key={a.temporada}><h4>{a.temporada} · {a.premios.length} reconocimientos</h4><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8}}>{a.premios.map(p=>{const info=catalogo.find(m=>m.id===p.medallaId);return <div key={p.id} style={{textAlign:'center',border:'1px solid #d4af37',borderRadius:8,padding:8}}><MedallaCertificable premio={p} info={info} nombre={nombre} categoria={categoria} style={{fontSize:28,border:'1px solid #d4af37',borderRadius:12,padding:8,background:'#102747',boxShadow:'none',appearance:'none'}}/><div>{info?.nombre||'Reconocimiento'}</div>{p.alcance==='partido'&&/^\d{4}-\d{2}-\d{2}$/.test(String(p.fechaPartido||''))&&<small style={{display:'block',marginTop:4,color:'#dbeafe'}}>{p.fechaPartido.split('-').reverse().join('/')}{p.rival&&<span style={{display:'block',marginTop:3}}>Contra: {p.rival}</span>}</small>}</div>;})}</div></section>)}{pendientes.length>0&&<section><h4>Pendientes de confirmación · {pendientes.length}</h4><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8}}>{pendientes.map(p=>{const info=catalogo.find(m=>m.id===p.medallaId);return <div key={p.id} style={{textAlign:'center',border:'1px dashed #64748b',borderRadius:8,padding:8}}><div aria-hidden="true" style={{fontSize:28}}>{info?.icono||'🏅'}</div><div>{info?.nombre||'Reconocimiento'}</div><small>⏳ Pendiente de guardar</small>{p.fechaPartido&&<small>{p.fechaPartido.split('-').reverse().join('/')}{p.rival&&<span style={{display:'block'}}>Contra: {p.rival}</span>}</small>}</div>})}</div></section>}</details>;
}
