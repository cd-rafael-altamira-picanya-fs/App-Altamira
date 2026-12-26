import React, {useRef} from 'react';
import {felicitacionReconocimiento} from '../certificados-reconocimientos.js';

export default function CertificadoReconocimiento({titulo, icono='🏅', nombre, categoria, temporada, fecha, onCerrar}) {
  const dialogo=useRef(null);
  React.useEffect(()=>{const d=dialogo.current;if(d&&!d.open)d.showModal();return ()=>{if(d?.open)d.close();};},[]);
  return <dialog ref={dialogo} onCancel={onCerrar} aria-label="Certificado de reconocimiento" style={{width:'min(94vw,760px)',maxHeight:'90vh',padding:12,border:'1px solid #d4af37',borderRadius:12,background:'#102747',color:'#fff'}}>
    <button type="button" onClick={onCerrar} style={{display:'block',margin:'0 0 12px auto'}}>Cerrar ×</button>
    <div style={{background:'#fff',padding:'2.38095%',boxSizing:'border-box',aspectRatio:'210 / 297'}}>
      <section style={{height:'100%',boxSizing:'border-box',background:'#102747',color:'#fff',border:'3px double #d4af37',padding:'6%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'space-between',textAlign:'center',overflowWrap:'anywhere'}}>
        <header><img src="/escudo.png" alt="Escudo del club" style={{width:'18%',minWidth:44,borderRadius:'50%'}}/><h3 style={{color:'#f4d36a'}}>C.D. RAFAEL ALTAMIRA PICANYA</h3><p>{temporada}</p></header>
        <div><h4 style={{color:'#f4d36a'}}>CERTIFICADO DE RECONOCIMIENTO</h4><div style={{fontSize:'clamp(36px,10vw,90px)'}}>{icono}</div><h2 style={{color:'#f4d36a'}}>{titulo}</h2><h3>{nombre}</h3><p>{categoria}</p><p>{felicitacionReconocimiento(titulo)}</p><strong style={{color:'#f4d36a'}}>¡Enhorabuena!</strong></div>
        <footer><p>{fecha}</p><strong style={{color:'#f4d36a'}}>UN ESCUDO · UNA FAMILIA</strong></footer>
      </section>
    </div>
  </dialog>;
}
