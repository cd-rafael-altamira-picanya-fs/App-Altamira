import test from 'node:test';
import assert from 'node:assert/strict';
import { validarCambioSancion } from '../server/sanciones-federativas.js';
const pendiente={jugador:'Prueba',categoria:'Juvenil',temporada:'2026/27',referencia:'Resolución ficticia',estado:'pendiente_verificacion'};
const vigente={...pendiente,estado:'vigente'};
const cumplida={...vigente,estado:'cumplida'};
const revocada={...vigente,estado:'revocada'};
test('alta solo pendiente',()=>{assert.equal(validarCambioSancion(null,pendiente),'ok');for(const d of [vigente,cumplida,revocada])assert.equal(validarCambioSancion(null,d),'alta_pendiente');});
test('transiciones válidas',()=>{for(const [a,b] of [[pendiente,vigente],[pendiente,revocada],[vigente,cumplida],[vigente,revocada],[cumplida,revocada],[revocada,revocada]])assert.equal(validarCambioSancion(a,b),'ok');});
test('impide saltos y reaperturas',()=>{for(const [a,b] of [[pendiente,cumplida],[vigente,pendiente],[cumplida,vigente],[revocada,vigente]])assert.equal(validarCambioSancion(a,b),'transicion_sancion');});
test('protege identidad y resolución de registros verificados',()=>{for(const k of ['jugador','categoria','temporada','referencia'])assert.equal(validarCambioSancion(vigente,{...vigente,[k]:'Cambio'}),'identidad_sancion');assert.equal(validarCambioSancion(pendiente,{...pendiente,jugador:'Corrección'}),'ok');});
test('rechaza estados desconocidos',()=>{assert.equal(validarCambioSancion(vigente,{...vigente,estado:'otro'}),'estado_no_valido');assert.equal(validarCambioSancion({...vigente,estado:'otro'},vigente),'transicion_sancion');});

test('protege código del acta una vez verificada la sanción',()=>{
 const vinculada={...vigente,codActa:'12345'};
 assert.equal(validarCambioSancion(vinculada,{...vinculada,estado:'cumplida'}),'ok');
 assert.equal(validarCambioSancion(vinculada,{...vinculada,codActa:'54321'}),'identidad_sancion');
 assert.equal(validarCambioSancion(vinculada,vigente),'identidad_sancion');
 assert.equal(validarCambioSancion(pendiente,{...pendiente,codActa:'12345'}),'ok');
});
