import {referenciaCertificado} from '../referencia-certificado.js';
import React,{useState} from 'react';
import {createPortal} from 'react-dom';
import CertificadoReconocimiento from './CertificadoReconocimiento.jsx';

export default function MedallaCertificable({premio,info,nombre,categoria,className,style}){
  const [abierto,setAbierto]=useState(false);
  const titulo=info?.nombre||'Reconocimiento';
  const icono=info?.icono||'🏅';
  const sorpresa=premio?.sorpresa===true||String(premio?.medallaId||'').startsWith('sorpresa-');
  const [revelada,setRevelada]=useState(false);
  const oculta=sorpresa&&!revelada;
  const provisional=Boolean(premio?.premioPersistido===false||premio?.calculadoLocal);
  const permitido=Boolean(premio&&!premio.retirado&&!premio.archivado&&!premio.privado&&premio.visible!==false);
  return <>
    <button type="button" className={className} style={{background:'transparent',color:'inherit',...style,cursor:permitido?'pointer':'default',minWidth:44,minHeight:44,touchAction:'manipulation'}} disabled={!permitido} title={oculta?'Medalla sorpresa':titulo} aria-label={permitido?(oculta?'Descubrir medalla sorpresa':'Ver certificado: '+titulo):(oculta?'Medalla sorpresa':titulo)+' (certificado no disponible)'} onClick={e=>{e.stopPropagation();setRevelada(true);setAbierto(true);}}>{oculta?'🎁':icono}</button>
    {abierto&&permitido&&createPortal(<div onClick={e=>e.stopPropagation()}><CertificadoReconocimiento titulo={provisional?'PROVISIONAL · '+titulo:titulo} icono={icono} nombre={nombre||premio.jugadorNombre||premio.nombre} categoria={categoria||premio.categoria} temporada={premio.temporada} fecha={typeof premio.fecha==='string'?premio.fecha:''} referencia={provisional?null:referenciaCertificado(premio)} mensaje={provisional?'Vista provisional: reconocimiento pendiente de confirmación y guardado. No constituye un certificado oficial.':typeof premio.motivo==='string'?premio.motivo:''} onCerrar={()=>setAbierto(false)}/></div>,document.body)}
  </>;
}
