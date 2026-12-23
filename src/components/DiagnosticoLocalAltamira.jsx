import React,{useState} from 'react';
import {comprobarPantalla} from '../diagnostico-altamira.js';
export default function DiagnosticoLocalAltamira(){
 const [datos,setDatos]=useState(null);
 function comprobar(){
 const html=document.documentElement;
 const d=comprobarPantalla({ancho:html.clientWidth,contenido:html.scrollWidth,online:navigator.onLine,serviceWorker:!!navigator.serviceWorker?.controller,recursos:performance.getEntriesByType?.('resource')||[],origen:location.origin});setDatos(d);
 }
 return <details className="b3-ajustes"><summary>Comprobación de funcionamiento</summary><p>Comprueba el dispositivo actual. No envía datos ni modifica el club.</p><button type="button" onClick={comprobar}>Comprobar ahora</button>{datos&&<dl className="b3-diagnostico" aria-live="polite"><dt>Vista</dt><dd>{datos.movil?'Pantalla móvil':'Pantalla amplia'}</dd><dt>Desbordamiento horizontal</dt><dd>{datos.desbordamiento===null?'No medido':datos.desbordamiento>1?datos.desbordamiento+' px · Revisar':'No detectado'}</dd><dt>Conexión</dt><dd>{datos.online===null?'No disponible':datos.online?'Conectado':'Sin conexión'}</dd><dt>Servicio sin conexión</dt><dd>{datos.serviceWorker?'Activo':'No confirmado'}</dd><dt>Recursos estáticos medidos</dt><dd>{datos.archivos}</dd><dt>Transferencia registrada</dt><dd>{datos.bytes===null?'No disponible':Math.round(datos.bytes/1024)+' KB ('+datos.medibles+' recursos)'}</dd></dl>}<small>No certifica seguridad ni accesibilidad; las comprobaciones de permisos requieren pruebas independientes.</small></details>;
}
