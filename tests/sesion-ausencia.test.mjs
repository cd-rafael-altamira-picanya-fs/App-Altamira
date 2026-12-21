import test from 'node:test';
import assert from 'node:assert/strict';
import { crearControlAusencia, CLAVE_AUSENCIA, PLAZO_AUSENCIA_MS } from '../src/sesion-ausencia.js';
function entorno(mapa=new Map()){
  let tiempo=1000000, id=0, expiraciones=0, sesion=true;
  const timers=new Map();
  const storage={getItem:k=>mapa.get(k)??null,setItem:(k,v)=>mapa.set(k,v),removeItem:k=>mapa.delete(k)};
  const documento=new EventTarget(), ventana=new EventTarget();documento.hidden=false;
  const crear=()=>crearControlAusencia({storage,ahora:()=>tiempo,programar:(fn,delay)=>{timers.set(++id,{fn,at:tiempo+delay});return id;},cancelar:id=>timers.delete(id)});
  let control=crear();
  let desconectar=control.conectar({documento,ventana,haySesion:()=>sesion,alCaducar:()=>expiraciones++});
  return {mapa,documento,ventana,get control(){return control},get expiraciones(){return expiraciones},
    ocultar(){documento.hidden=true;documento.dispatchEvent(new Event('visibilitychange'));},
    volver(){documento.hidden=false;documento.dispatchEvent(new Event('visibilitychange'));},
    avanzar(ms,ejecutar=true){tiempo+=ms;if(ejecutar)for(const [k,t] of [...timers])if(t.at<=tiempo){timers.delete(k);t.fn();}},
    recargar(){desconectar();control=crear();desconectar=control.conectar({documento,ventana,haySesion:()=>sesion,alCaducar:()=>expiraciones++});},
    sinSesion(){sesion=false;},cerrar(){desconectar();}
  };
}
test('cinco minutos exactos fuera cierran la sesión una sola vez',()=>{
 const e=entorno();e.ocultar();e.avanzar(PLAZO_AUSENCIA_MS-1);assert.equal(e.expiraciones,0);e.avanzar(1);assert.equal(e.expiraciones,1);e.volver();assert.equal(e.expiraciones,1);
});
test('volver antes conserva la sesión y cancela el plazo',()=>{
 const e=entorno();e.ocultar();e.avanzar(299999);e.volver();e.avanzar(600000);assert.equal(e.expiraciones,0);assert.equal(e.mapa.has(CLAVE_AUSENCIA),false);
});
test('temporizador suspendido: comprueba la hora al volver',()=>{
 const e=entorno();e.ocultar();e.avanzar(300001,false);e.volver();assert.equal(e.expiraciones,1);assert.equal(e.control.caducada(),true);
});
test('cierre y reapertura después de cinco minutos bloquea restauración',()=>{
 const e=entorno();e.ocultar();e.ventana.dispatchEvent(new Event('pagehide'));e.avanzar(300000,false);e.documento.hidden=false;e.recargar();assert.equal(e.expiraciones,1);assert.equal(e.control.caducada(),true);
});
test('la sesión visible no caduca aunque no se interactúe',()=>{
 const e=entorno();e.avanzar(900000);assert.equal(e.expiraciones,0);
});
test('un nuevo acceso explícito elimina el bloqueo anterior',()=>{
 const e=entorno();e.control.cerrar();assert.equal(e.control.caducada(),true);e.control.reactivar();assert.equal(e.control.caducada(),false);e.ocultar();e.avanzar(300000);assert.equal(e.expiraciones,1);
});
test('pagehide registra el plazo aunque no se distribuya visibilitychange',()=>{
 const e=entorno();e.ventana.dispatchEvent(new Event('pagehide'));assert.equal(e.mapa.has(CLAVE_AUSENCIA),true);e.avanzar(300000,false);e.ventana.dispatchEvent(new Event('pageshow'));assert.equal(e.expiraciones,1);
});
test('sin sesión no hay cierre ni temporizador al salir',()=>{
 const e=entorno();e.sinSesion();e.ocultar();e.avanzar(300001);assert.equal(e.expiraciones,0);assert.equal(e.mapa.has(CLAVE_AUSENCIA),false);
});
