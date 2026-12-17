import test from 'node:test';
import assert from 'node:assert/strict';
import { estadosEventoDisponibles,validarCambioEvento } from '../server/eventos-deportivos.js';
const hoy='2026-12-17',pasado='2026-12-16';
test('permite aplazar y reprogramar',()=>{assert.equal(validarCambioEvento({estado:'planificado'},{estado:'aplazado',fecha:pasado},hoy),'ok');assert.equal(validarCambioEvento({estado:'aplazado'},{estado:'planificado',fecha:hoy},hoy),'ok');});
test('protege eventos cerrados frente a ediciones y reapertura',()=>{for(const e of ['cancelado','finalizado']){assert.deepEqual(estadosEventoDisponibles(e),[]);for(const n of ['planificado','aplazado','finalizado','cancelado'])assert.equal(validarCambioEvento({estado:e},{estado:n,fecha:pasado},hoy),'transicion_no_permitida');}});
test('impide finalizar un evento futuro',()=>{assert.equal(validarCambioEvento({estado:'planificado'},{estado:'finalizado',fecha:'2026-12-18'},hoy),'fecha_futura');assert.equal(validarCambioEvento({estado:'planificado'},{estado:'finalizado',fecha:hoy},hoy),'ok');});
test('rechaza estados desconocidos',()=>{assert.deepEqual(estadosEventoDisponibles('otro'),[]);assert.equal(validarCambioEvento({estado:'planificado'},{estado:'otro',fecha:pasado},hoy),'transicion_no_permitida');});
