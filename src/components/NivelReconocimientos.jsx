import React from 'react';
import {progresoReconocimientos} from '../niveles-reconocimientos.js';

export default function NivelReconocimientos({premios=[]}){
  const {total,nivel,siguiente,pendientes,porcentaje}=progresoReconocimientos(premios);
  return <section aria-label="Nivel de reconocimientos" style={{border:'1px solid #d4af37',borderRadius:14,padding:14,margin:'12px 0',background:'#102747',color:'#fff'}}>
    <small style={{color:'#f4d36a'}}>TU CAMINO ALTAMIRA</small>
    <h3 style={{color:'#f4d36a',margin:'8px 0'}}>{nivel.nombre}</h3>
    <p>{total} {total===1?'reconocimiento diferente':'reconocimientos diferentes'} por temporada</p>
    <div role="progressbar" aria-label="Progreso hacia el siguiente nivel" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentaje} style={{height:10,borderRadius:8,background:'#34465d',overflow:'hidden'}}><div style={{height:'100%',width:porcentaje+'%',background:'#d4af37'}}/></div>
    <p style={{marginBottom:0}}>{siguiente?(pendientes===1?'Te falta 1 reconocimiento para alcanzar ':'Te faltan '+pendientes+' reconocimientos para alcanzar ')+siguiente.nombre+'.':'¡Has alcanzado el máximo nivel! Sigue disfrutando y creciendo con tu equipo.'}</p>
  </section>;
}
