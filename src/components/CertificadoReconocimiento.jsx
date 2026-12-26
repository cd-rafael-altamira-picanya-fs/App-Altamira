import {MARCOS_RECONOCIMIENTO,marcoReconocimiento} from '../marcos-reconocimiento.js';
import QRReconocimiento from './QRReconocimiento.jsx';
import ReaccionPositiva from './ReaccionPositiva.jsx';
import {generarTarjetaReconocimiento} from '../tarjeta-reconocimiento.js';
import {generarImagenCertificado} from '../certificado-imagen.js';
import React, {useRef} from 'react';
import {felicitacionReconocimiento} from '../certificados-reconocimientos.js';

export default function CertificadoReconocimiento({titulo, icono='🏅', nombre, categoria, temporada, fecha, mensaje, referencia, onCerrar}) {
  const dialogo=useRef(null);
  const [marco,setMarco]=React.useState('clasico');
  const simbolos=marcoReconocimiento(marco).simbolos;
  const [menuCompartir,setMenuCompartir]=React.useState(false);
  const [aviso,setAviso]=React.useState('');
  const [imagen,setImagen]=React.useState(null);
  const [vistaImagen,setVistaImagen]=React.useState('');
  React.useEffect(()=>{if(!imagen){setVistaImagen('');return;}const url=URL.createObjectURL(imagen);setVistaImagen(url);return ()=>URL.revokeObjectURL(url);},[imagen]);
  React.useEffect(()=>{let activo=true;setImagen(null);generarImagenCertificado({titulo,icono,nombre,categoria,temporada,fecha,referencia,marco}).then(f=>{if(activo)setImagen(f);}).catch(()=>{if(activo)setAviso('No se pudo preparar la imagen. Puedes imprimir el certificado.');});return ()=>{activo=false;};},[titulo,icono,nombre,categoria,temporada,fecha,referencia,marco]);
  const [tarjeta,setTarjeta]=React.useState(null);
  React.useEffect(()=>{let activo=true;setTarjeta(null);generarTarjetaReconocimiento({titulo,icono,nombre,categoria,temporada}).then(f=>{if(activo)setTarjeta(f);}).catch(()=>{if(activo)setAviso('No se pudo preparar la tarjeta social.');});return ()=>{activo=false;};},[titulo,icono,nombre,categoria,temporada]);
  async function compartirTarjeta(){
    if(!tarjeta)return;
    try{if(navigator.canShare?.({files:[tarjeta]})){await navigator.share({files:[tarjeta],title:'Reconocimiento Altamira'});}
    else{const url=URL.createObjectURL(tarjeta);const a=document.createElement('a');a.href=url;a.download=tarjeta.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);setAviso('Tarjeta descargada para compartir.');}}
    catch(e){if(e.name!=='AbortError')setAviso('No se pudo compartir la tarjeta.');}
  }
  function descargar(){
    if(!imagen)return;
    const url=URL.createObjectURL(imagen);const a=document.createElement('a');a.href=url;a.download=imagen.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function compartirImagen(){
    if(!imagen)return;
    try{if(navigator.canShare?.({files:[imagen]})){await navigator.share({files:[imagen],title:'Certificado Altamira'});}else{descargar();setAviso('Imagen descargada. Puedes adjuntarla en WhatsApp.');}}catch(e){if(e.name!=='AbortError')setAviso('No se pudo compartir. Utiliza Descargar imagen.');}
  }
  async function compartir(){
    const texto=[titulo,nombre,categoria,temporada,felicitacionReconocimiento(titulo),'C.D. Rafael Altamira Picanya'].filter(Boolean).join('\n');
    try {
      if(navigator.share){await navigator.share({title:'Reconocimiento Altamira',text:texto});setAviso('Reconocimiento compartido');}
      else if(navigator.clipboard){await navigator.clipboard.writeText(texto);setAviso('Texto copiado para compartir');}
      else setAviso('Utiliza Imprimir / Guardar PDF para compartir el certificado.');
    } catch(e){if(e.name!=='AbortError')setAviso('No se pudo compartir. Puedes guardar el PDF.');}
  }
  React.useEffect(()=>{const d=dialogo.current;if(d&&!d.open)d.showModal();return ()=>{if(d?.open)d.close();};},[]);
  return <dialog className="altamira-certificado-dialogo" ref={dialogo} onCancel={onCerrar} aria-label="Certificado de reconocimiento" style={{width:'min(94vw,760px)',maxHeight:'90vh',padding:12,border:'1px solid #d4af37',borderRadius:12,background:'#102747',color:'#fff'}}>
    <button type="button" onClick={onCerrar} style={{display:'block',margin:'0 0 12px auto'}}>Cerrar ×</button>
    <fieldset className="altamira-selector-marcos"><legend>Elegir marco A4</legend>{MARCOS_RECONOCIMIENTO.map(m=><button type="button" key={m.id} aria-pressed={marco===m.id} onClick={()=>setMarco(m.id)}>{m.simbolos.length?m.simbolos.slice(0,2).join(' '):'◇'} {m.nombre}</button>)}</fieldset>
    <div className="altamira-certificado-papel" style={{background:'#fff',padding:'2.38095%',boxSizing:'border-box',aspectRatio:'210 / 297'}}>
      {vistaImagen?<img className="altamira-certificado-render" src={vistaImagen} alt={'Certificado A4 de '+nombre+' · '+titulo}/>:<section style={{height:'100%',boxSizing:'border-box',background:'#102747',color:'#fff',border:'3px double #d4af37',padding:'6%',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'space-between',textAlign:'center',overflowWrap:'anywhere'}}>
        {simbolos.map((simbolo,i)=><span key={i} aria-hidden="true" className={'altamira-marco-esquina esquina-'+i}>{simbolo}</span>)}
        <header><img src="/escudo.png" alt="Escudo del club" style={{width:'18%',borderRadius:'50%'}}/><h3 style={{color:'#f4d36a'}}>C.D. RAFAEL ALTAMIRA PICANYA</h3><p>{temporada}</p></header>
        <div><h4 style={{color:'#f4d36a'}}>CERTIFICADO DE RECONOCIMIENTO</h4><div className="altamira-celebracion-certificado" style={{fontSize:'12cqw'}}>{icono}</div><h2 style={{color:'#f4d36a'}}>{titulo}</h2><h3>{nombre}</h3><p>{categoria}</p><p>{felicitacionReconocimiento(titulo)}</p><strong style={{color:'#f4d36a'}}>¡Enhorabuena!</strong></div>
        <footer>{referencia&&<QRReconocimiento referencia={referencia}/>}<p>{fecha}</p><strong style={{color:'#f4d36a'}}>UN ESCUDO · UNA FAMILIA</strong></footer>
      </section>}
    </div>
    <div className="altamira-certificado-acciones">
      <button type="button" disabled={!vistaImagen} onClick={()=>window.print()}>Imprimir / PDF</button>
      <button type="button" disabled={!imagen} onClick={descargar}>Descargar</button>
      <button type="button" aria-expanded={menuCompartir} onClick={()=>setMenuCompartir(v=>!v)}>Compartir</button>
      {menuCompartir&&<div className="altamira-certificado-formatos" role="group" aria-label="Formato para compartir">
        <button type="button" disabled={!imagen} onClick={compartirImagen}>Certificado A4</button>
        <button type="button" disabled={!tarjeta} onClick={compartirTarjeta}>Tarjeta deportiva</button>
        <button type="button" onClick={compartir}>Mensaje de texto</button>
      </div>}
    </div>
    <p role="status">{aviso}</p>
    {mensaje?.trim()&&<section style={{border:'1px solid #d4af37',borderRadius:10,padding:12,margin:'12px 0'}}><strong style={{color:'#f4d36a'}}>Motivo del reconocimiento</strong><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{mensaje}</p></section>}
    {referencia&&<p style={{fontSize:12,overflowWrap:'anywhere'}}>Referencia del registro: {referencia}. No acredita autenticidad por sí sola.</p>}
    <ReaccionPositiva nombre={nombre} titulo={titulo}/>
    <style>{`
.altamira-certificado-dialogo[open]{position:fixed;inset:0;margin:auto;box-sizing:border-box;overflow-y:auto;max-width:94vw;}
.altamira-certificado-dialogo::backdrop{background:rgba(0,0,0,.65)}
.altamira-certificado-dialogo > button,.altamira-certificado-acciones button{appearance:none;background:#d4af37;color:#102747;border:1px solid #f4d36a;border-radius:10px;padding:10px 12px;font:inherit;font-weight:700;min-height:44px;max-width:100%;margin:8px 4px!important;}
.altamira-certificado-dialogo > button:disabled,.altamira-certificado-acciones button:disabled{opacity:.5}
.altamira-certificado-dialogo > button:first-child{margin:0 0 12px auto!important;}
.altamira-certificado-acciones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0;}
.altamira-certificado-acciones button{margin:0!important;font-size:clamp(12px,3.3vw,16px);padding:8px 4px;overflow-wrap:anywhere;}
.altamira-certificado-formatos{grid-column:1/-1;display:grid;gap:6px;padding:8px;border:1px solid #d4af37;border-radius:10px;}
.altamira-certificado-papel:has(.altamira-certificado-render){padding:0!important;}
.altamira-certificado-render{display:block;width:100%;height:auto;max-width:100%;aspect-ratio:210/297;object-fit:contain;}
.altamira-certificado-papel{container-type:inline-size;width:100%;margin-bottom:12px;}
.altamira-selector-marcos{display:flex;flex-wrap:wrap;gap:6px;border:1px solid #d4af37;border-radius:10px;margin:0 0 12px;padding:8px;}
.altamira-selector-marcos button{background:#102747;color:#fff;border:1px solid #d4af37;border-radius:8px;padding:8px;min-height:44px;font:inherit;}
.altamira-selector-marcos button[aria-pressed=true]{background:#d4af37;color:#102747;font-weight:bold;}
.altamira-certificado-papel section{position:relative;}
.altamira-marco-esquina{position:absolute;font-size:5cqw;line-height:1;pointer-events:none;}
.altamira-marco-esquina.esquina-0{top:2%;left:2%}.altamira-marco-esquina.esquina-1{top:2%;right:2%}.altamira-marco-esquina.esquina-2{bottom:2%;left:2%}.altamira-marco-esquina.esquina-3{bottom:2%;right:2%}
.altamira-certificado-papel section{font-size:4cqw;line-height:1.2;gap:2cqw;min-height:0;padding:4%!important;}
.altamira-certificado-papel :is(h2,h3,h4,p,strong){margin:1cqw 0!important;line-height:1.2!important;}
.altamira-certificado-papel h2{font-size:6cqw!important;}
.altamira-certificado-papel h3{font-size:4.7cqw!important;}
.altamira-certificado-papel h4{font-size:4cqw!important;}
.altamira-certificado-papel :is(p,strong){font-size:3.7cqw!important;}
.altamira-certificado-papel footer img{width:16cqw!important;height:16cqw!important;}
.altamira-certificado-papel footer{font-size:3cqw;}
@media screen and (prefers-reduced-motion:no-preference) { .altamira-celebracion-certificado {animation:altamiraCelebrarCertificado 1.1s ease-out both;} @keyframes altamiraCelebrarCertificado {0%{transform:scale(.75);opacity:.5} 40%{transform:scale(1.16);filter:drop-shadow(0 0 14px #d4af37)} 75%{transform:scale(.97)} 100%{transform:scale(1);opacity:1;filter:none}} }\n@media print {
      @page {size:A4 portrait;margin:0;}
      html:has(.altamira-certificado-dialogo[open]) body > :not(.altamira-certificado-dialogo):not(:has(.altamira-certificado-dialogo[open])) {display:none!important;}
      html:has(.altamira-certificado-dialogo[open]),html:has(.altamira-certificado-dialogo[open]) body {margin:0!important;padding:0!important;height:auto!important;min-height:0!important;overflow:visible!important;}
      html:has(.altamira-certificado-dialogo[open]) body * {visibility:hidden!important;}
      .altamira-certificado-dialogo[open] > :not(.altamira-certificado-papel) {display:none!important;}
      html:has(.altamira-certificado-dialogo[open]) .altamira-certificado-papel,html:has(.altamira-certificado-dialogo[open]) .altamira-certificado-papel * {visibility:visible!important;}
      .altamira-certificado-dialogo[open] {position:absolute!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;width:210mm!important;max-width:none!important;height:297mm!important;max-height:none!important;overflow:visible!important;background:transparent!important;}
      .altamira-certificado-dialogo::backdrop {display:none!important;}
      .altamira-certificado-render{width:210mm!important;height:297mm!important;object-fit:fill!important;}
      .altamira-certificado-papel:has(.altamira-certificado-render){overflow:hidden!important;}
      .altamira-certificado-render{transform:none!important;object-fit:contain!important;}
      .altamira-certificado-papel {position:absolute!important;top:0!important;left:0!important;width:210mm!important;height:297mm!important;padding:0!important;aspect-ratio:auto!important;print-color-adjust:exact;-webkit-print-color-adjust:exact;}
    }`}</style>
  </dialog>;
}
