import React,{useEffect,useState} from 'react';
import {AccesibilidadAltamira} from './AccesibilidadAltamira.jsx';
import InicioPersonalizable from './InicioPersonalizable.jsx';
import {PREFERENCIAS_INICIALES,CLAVE_PREFERENCIAS,EVENTO_PREFERENCIAS,ACCESOS_ALTAMIRA,ACCESOS_INICIALES,validarPreferencias,leerPreferencias,guardarPreferencias,claveFavoritos,leerFavoritos,guardarFavoritos,validarAccesos} from '../preferencias-altamira.js';
let preferenciaTemporal=null;
function preferenciaInicial(){if(preferenciaTemporal)return preferenciaTemporal;try{return leerPreferencias(window.localStorage);}catch{return PREFERENCIAS_INICIALES;}}
function usePreferencias(){const [preferencias,setPreferencias]=useState(preferenciaInicial);
 useEffect(()=>{const local=e=>setPreferencias(validarPreferencias(e.detail));const otro=e=>{if(e.key===CLAVE_PREFERENCIAS||e.key===null){preferenciaTemporal=null;setPreferencias(preferenciaInicial());}};window.addEventListener(EVENTO_PREFERENCIAS,local);window.addEventListener('storage',otro);return()=>{window.removeEventListener(EVENTO_PREFERENCIAS,local);window.removeEventListener('storage',otro);};},[]);
 return preferencias;
}
export function AplicarPreferenciasAltamira({children}){
 const p=usePreferencias();
 useEffect(()=>{const r=document.documentElement;r.dataset.altamiraTexto=String(p.texto);r.dataset.altamiraContraste=String(p.contraste);r.dataset.altamiraMovimiento=String(p.reducirMovimiento);return()=>{delete r.dataset.altamiraTexto;delete r.dataset.altamiraContraste;delete r.dataset.altamiraMovimiento;};},[p]);
 return children;
}
export function AjustesAccesibilidadAltamira(){
 const preferencias=usePreferencias(),[aviso,setAviso]=useState('');
 function cambiar(datos){const p=validarPreferencias(datos);let guardado=false;try{guardado=guardarPreferencias(window.localStorage,p);}catch{}preferenciaTemporal=p;window.dispatchEvent(new CustomEvent(EVENTO_PREFERENCIAS,{detail:p}));setAviso(guardado?'Preferencias guardadas en este dispositivo.':'Cambio aplicado hasta que cierres la página.');}
 return <details className="b3-ajustes"><summary>Accesibilidad y tamaño de texto</summary><AccesibilidadAltamira preferencias={preferencias} onChange={cambiar}/><p role="status">{aviso}</p></details>;
}
export function FavoritosAltamira({uid,perfilKey,onAbrir}){
 const [datos,setDatos]=useState(null),[estado,setEstado]=useState('');
 const permitidos=ACCESOS_ALTAMIRA.map(a=>a.id);
 const identidad=uid+'|'+perfilKey;
 useEffect(()=>{let vigente=true;setDatos(null);setEstado('');claveFavoritos(uid,perfilKey).then(clave=>{if(!vigente)return;let ids=ACCESOS_INICIALES;try{ids=leerFavoritos(window.localStorage,clave,permitidos);}catch{}setDatos({identidad,clave,ids});}).catch(()=>{if(vigente){setDatos({identidad,clave:'',ids:ACCESOS_INICIALES});setEstado('Preferencias temporales.');}});return()=>{vigente=false;};},[uid,perfilKey]);
 if(!uid||!perfilKey||datos?.identidad!==identidad)return null;
 return <section className="b3-favoritos"><InicioPersonalizable key={identidad+'|'+datos.ids.join(',')} accesos={ACCESOS_ALTAMIRA.map(a=>({...a,permitido:true}))} preferencias={datos.ids} onAbrir={id=>{if(permitidos.includes(id))onAbrir?.(id);}} onGuardar={async ids=>{const seleccion=validarAccesos(ids,permitidos);let ok=false;try{ok=guardarFavoritos(window.localStorage,datos.clave,seleccion,permitidos);}catch{}setDatos({...datos,ids:seleccion});setEstado(ok?'Accesos guardados para este perfil en este dispositivo.':'Accesos aplicados temporalmente.');return {ok:true,temporal:!ok};}}/><p role="status">{estado}</p></section>;
}
