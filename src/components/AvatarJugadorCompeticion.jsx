import React,{useState} from 'react';
import {ExternalLink} from 'lucide-react';
import EscudoOficial from './EscudoOficial.jsx';
import {resolverFichaEquipoFfcv} from '../escudos-ffcv.js';
import {fotoDeportivaAutorizada} from '../fotos-competicion-seguras.js';

export default function AvatarJugadorCompeticion({equipo,codigoEquipo,esPropio=false,fotoAutorizada='',size=42}){
  const [fallida,setFallida]=useState(null);
  const foto=fotoDeportivaAutorizada(esPropio,fotoAutorizada);
  return <span className="competicion-avatar-jugador" style={{width:size,height:size}}>{
    foto&&fallida!==foto?<img className="competicion-avatar-autorizado" src={foto} alt="Foto autorizada del jugador" width={size} height={size} loading="lazy" decoding="async" onError={()=>setFallida(foto)}/>
      :<EscudoOficial equipo={equipo} codigoEquipo={codigoEquipo} size={Math.max(20,size-6)}/>
  }</span>;
}
export function EnlacePlantillaFfcv({equipo,codigoEquipo}){
  const url=resolverFichaEquipoFfcv(equipo,codigoEquipo);
  return url?<a className="competicion-enlace-ffcv" href={url} target="_blank" rel="noopener noreferrer">Plantilla oficial FFCV <ExternalLink size={14} aria-hidden="true"/></a>:null;
}
