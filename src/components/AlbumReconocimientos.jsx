import React from 'react';
import {albumReconocimientos} from '../album-reconocimientos.js';
import MedallaCertificable from './MedallaCertificable.jsx';
export default function AlbumReconocimientos({premios=[],catalogo=[],nombre,categoria}){
 const album=albumReconocimientos(premios);
 if(!album.length)return null;
 return <details style={{border:'1px solid #d4af37',borderRadius:12,padding:12,margin:'12px 0',background:'#102747',color:'#fff'}}><summary style={{color:'#f4d36a',fontWeight:700}}>📖 Álbum de reconocimientos</summary>{album.map(a=><section key={a.temporada}><h4>{a.temporada} · {a.premios.length} reconocimientos</h4><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8}}>{a.premios.map(p=>{const info=catalogo.find(m=>m.id===p.medallaId);return <div key={p.id} style={{textAlign:'center',border:'1px solid #d4af37',borderRadius:8,padding:8}}><MedallaCertificable premio={p} info={info} nombre={nombre} categoria={categoria} style={{fontSize:28,border:'1px solid #d4af37',borderRadius:12,padding:8,background:'#102747',boxShadow:'none',appearance:'none'}}/><div>{info?.nombre||'Reconocimiento'}</div></div>;})}</div></section>)}</details>;
}
