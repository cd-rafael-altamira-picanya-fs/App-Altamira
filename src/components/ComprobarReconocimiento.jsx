import React,{useState} from 'react';
import {extraerReferenciaReconocimiento} from '../comprobar-referencia-reconocimiento.js';
export default function ComprobarReconocimiento({consultar}){
 const [valor,setValor]=useState(''),[estado,setEstado]=useState(''),[ocupado,setOcupado]=useState(false);
 async function comprobar(e){
 e.preventDefault();if(ocupado)return;
 const referencia=extraerReferenciaReconocimiento(valor);
 if(!referencia){setEstado('Referencia no válida.');return;}
 setOcupado(true);setEstado('');
 try{const r=await consultar(referencia);setEstado(r?.estado==='registrado'?'Reconocimiento registrado y vigente. Esto no certifica la integridad del documento.':'No se puede verificar este reconocimiento.');}
 catch{setEstado('No se pudo completar la consulta. Inténtalo de nuevo.');}
 finally{setOcupado(false);}
 }
 return <form onSubmit={comprobar} style={{padding:12,border:'1px solid #c9a84c',borderRadius:12}}>
 <h3>Comprobar reconocimiento</h3><label>Referencia del certificado o texto del QR<input value={valor} onChange={e=>{setValor(e.target.value);setEstado('');}} maxLength={210} disabled={ocupado} required style={{display:'block',width:'100%',boxSizing:'border-box'}}/></label>
 <button type="submit" disabled={ocupado||!valor.trim()} style={{marginTop:8}}>{ocupado?'Comprobando…':'Comprobar referencia'}</button>
 <p role="status" aria-live="polite">{estado}</p></form>;
}
