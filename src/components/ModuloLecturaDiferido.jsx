import React,{useState} from 'react';
// No calcular ni montar contenido costoso mientras el apartado nunca se haya abierto.
// Después de la primera apertura se conserva el estado de los filtros de lectura.
export default function ModuloLecturaDiferido({titulo,render}){
 const [montado,setMontado]=useState(false);
 return <details ref={elemento=>{if(elemento?.open)setMontado(true);}} onToggle={e=>{if(e.target===e.currentTarget && e.currentTarget.open)setMontado(true);}}><summary>{titulo}</summary>{montado&&typeof render==='function'?render():null}</details>;
}
