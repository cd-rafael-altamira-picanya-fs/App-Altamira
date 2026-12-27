import React,{useState} from 'react';
import EscudoOficial from './EscudoOficial.jsx';
import {fotoDeportivaAutorizada} from '../fotos-competicion-seguras.js';

export default function AvatarJugadorCompeticion({equipo,codigoEquipo,esPropio=false,fotoAutorizada='',size=42}){
  const [fallida,setFallida]=useState(null);
  const foto=fotoDeportivaAutorizada(esPropio,fotoAutorizada);
  return <span className="competicion-avatar-jugador" style={{width:size,height:size}}>{
    foto&&fallida!==foto?<img className="competicion-avatar-autorizado" style={{width:size,height:size,display:"block",objectFit:"cover",borderRadius:"50%",clipPath:"circle(50%)",background:"transparent"}} src={foto} alt="Foto autorizada del jugador" width={size} height={size} loading="lazy" decoding="async" onError={()=>setFallida(foto)}/>
      :<EscudoOficial equipo={equipo} codigoEquipo={codigoEquipo} size={Math.max(20,size-6)}/>
  }</span>;
}
// Las tarjetas deportivas no deben abrir páginas externas.
export function EnlacePlantillaFfcv(){
  return null;
}
