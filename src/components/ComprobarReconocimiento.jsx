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
 return <form className="altamira-comprobar-reconocimiento" onSubmit={comprobar} aria-label="Comprobar reconocimiento">
 <style>{`
 html body #root .altamira-comprobar-reconocimiento {
  box-sizing:border-box;min-width:0;width:100%;padding:14px;border:1px solid #d4af37;border-radius:12px;background:#102747;color:#fff;display:grid;gap:10px;
 }
 html body #root .altamira-comprobar-reconocimiento h3 {
  color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;margin:0;font-size:1.05rem;font-weight:800;
 }
 html body #root .altamira-comprobar-reconocimiento label,
 html body #root .altamira-comprobar-reconocimiento p {
  color:#fff!important;-webkit-text-fill-color:#fff!important;margin:0;line-height:1.4;overflow-wrap:anywhere;
 }
 html body #root .altamira-comprobar-reconocimiento input {
  display:block;width:100%;min-width:0;min-height:44px;box-sizing:border-box;margin-top:6px;padding:10px;border:1px solid #d4af37!important;border-radius:10px;background:#091d37!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font:inherit;
 }
 html body #root .altamira-comprobar-reconocimiento input::placeholder {color:#b6c8de!important;-webkit-text-fill-color:#b6c8de!important;opacity:1;}
 html body #root .altamira-comprobar-reconocimiento button {
  width:100%;min-height:44px;box-sizing:border-box;padding:10px;border:1px solid #f4d36a!important;border-radius:10px;background:#d4af37!important;color:#102747!important;-webkit-text-fill-color:#102747!important;font:inherit;font-weight:700;cursor:pointer;
 }
 html body #root .altamira-comprobar-reconocimiento button:disabled {
  background:#284361!important;border-color:#7892ae!important;color:#dbe5f1!important;-webkit-text-fill-color:#dbe5f1!important;opacity:1!important;cursor:default;
 }
 html body #root .altamira-comprobar-reconocimiento :is(input,button):focus-visible {outline:2px solid #f4d36a;outline-offset:3px;}
 `}</style>
 <h3>Comprobar reconocimiento</h3>
 <label>Referencia del certificado o texto del QR
  <input value={valor} onChange={e=>{setValor(e.target.value);setEstado('');}} maxLength={210} disabled={ocupado} required placeholder="Introduce o pega la referencia"/>
 </label>
 <button type="submit" disabled={ocupado||!valor.trim()}>{ocupado?'Comprobando…':'Comprobar referencia'}</button>
 <p role="status" aria-live="polite">{estado}</p></form>;
}
