import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const leer=f=>readFileSync(new URL('../src/'+f+'.jsx',import.meta.url),'utf8');

test('Desde Inicio, abrir y cerrar un partido conserva la pestaña original',()=>{
 const app=leer('App');
 const abrir=app.split('<PortadaDeportivaAltamira ')[1].split('onPartido={')[1].split('}/>')[0];
 const cerrar=app.split('<PantallaDetallePartidoSeleccionado')[1].split('onCerrar={')[1].split('}')[0];
 let partido=null;
 const contexto={setPartidoSeleccionadoDetalle:p=>{partido=p}};
 const seleccionado={id:'juvenil-13'};
 runInNewContext(abrir,contexto)(seleccionado);
 assert.equal(partido,seleccionado);
 runInNewContext(cerrar,contexto)();
 assert.equal(partido,null);
});

test('Información se pliega, se abre y permite volver desde otra sección',()=>{
 const manejador=leer('PantallaDetallePartidoSeleccionado').split('pestanasDisponibles.map')[1].split('onClick={')[1].split('}')[0];
 let activa='info';
 const pulsar=id=>runInNewContext(manejador,{id,setSeccionActiva:f=>{activa=f(activa)}})();
 pulsar('info');assert.equal(activa,null);
 pulsar('info');assert.equal(activa,'info');
 pulsar('alineaciones');assert.equal(activa,'alineaciones');
 pulsar('info');assert.equal(activa,'info');
});
