import {useEffect,useState} from 'react';
// navigator.onLine informa de conectividad local, no garantiza acceso al servidor.
export function useConexionAltamira(){
 const [conectado,setConectado]=useState(()=>typeof navigator==='undefined'||navigator.onLine!==false);
 useEffect(()=>{
  const actualizar=()=>setConectado(navigator.onLine!==false);
  window.addEventListener('online',actualizar);
  window.addEventListener('offline',actualizar);
  actualizar();
  return()=>{window.removeEventListener('online',actualizar);window.removeEventListener('offline',actualizar);};
 },[]);
 return conectado;
}
