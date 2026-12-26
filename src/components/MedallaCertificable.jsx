import React,{useState} from 'react';
import {createPortal} from 'react-dom';
import CertificadoReconocimiento from './CertificadoReconocimiento.jsx';

export default function MedallaCertificable({premio,info,nombre,categoria,className,style}){
  const [abierto,setAbierto]=useState(false);
  const titulo=info?.nombre||'Reconocimiento';
  const icono=info?.icono||'🏅';
  const permitido=Boolean(premio&&!premio.retirado&&!premio.archivado&&!premio.privado&&premio.visible!==false&&!(premio.soloLectura&&premio.premioPersistido===false));
  return <>
    <button type="button" className={className} style={{background:'transparent',color:'inherit',...style}} disabled={!permitido} title={titulo} aria-label={permitido?'Ver certificado: '+titulo:titulo+' (certificado no disponible)'} onClick={e=>{e.stopPropagation();setAbierto(true);}}>{icono}</button>
    {abierto&&permitido&&createPortal(<div onClick={e=>e.stopPropagation()}><CertificadoReconocimiento titulo={titulo} icono={icono} nombre={nombre||premio.jugadorNombre||premio.nombre} categoria={categoria||premio.categoria} temporada={premio.temporada} fecha={typeof premio.fecha==='string'?premio.fecha:''} onCerrar={()=>setAbierto(false)}/></div>,document.body)}
  </>;
}
