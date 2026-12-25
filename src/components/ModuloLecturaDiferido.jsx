import React,{useState,useCallback} from 'react';
import RecuperacionErrores from './RecuperacionErrores.jsx';
import {IndicadorCarga} from './CargaProgresiva.jsx';
function ContenidoDiferido({render}){return render();}
// La recuperación se limita al apartado; no reinicia la aplicación ni sus datos.
// No calcular ni montar contenido costoso mientras el apartado nunca se haya abierto.
// Después de la primera apertura se conserva el estado de los filtros de lectura.
export default function ModuloLecturaDiferido({titulo,render}){
 const [montado,setMontado]=useState(false);
 const recuperarApertura=useCallback(elemento=>{if(elemento?.open)setMontado(true);},[]);
 return <details ref={recuperarApertura} onToggle={e=>{if(e.target===e.currentTarget && e.currentTarget.open)setMontado(true);}}><summary>{titulo}</summary>{montado&&typeof render==='function'?<RecuperacionErrores><React.Suspense fallback={<IndicadorCarga/>}><ContenidoDiferido render={render}/></React.Suspense></RecuperacionErrores>:null}</details>;
}
