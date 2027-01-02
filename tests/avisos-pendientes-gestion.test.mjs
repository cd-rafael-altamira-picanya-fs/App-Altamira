import test from 'node:test';
import assert from 'node:assert/strict';
import {motivoFalloCambio,sincronizarCambiosCompartidos,marcarCambiosSincronizados} from '../src/cambios-partidos-compartidos.js';

test('La restricción de entorno no se atribuye a la contraseña',()=>{
 assert.match(motivoFalloCambio(Error('Consulta limitada a gestión de pruebas.')),/entorno/);
 assert.match(motivoFalloCambio(Error('Sesión individual no vigente')),/validar/);
 assert.match(motivoFalloCambio(new TypeError('Failed to fetch')),/conexión/);
 assert.doesNotMatch(motivoFalloCambio(Error('dato privado')),/dato privado/);
});
test('Un cambio rechazado se conserva y solo se marca al confirmarlo',async()=>{
 const lista=[{id:'Copa Valenta ♀|1',categoria:'Copa Valenta ♀',rival:'Ejemplo',cambios:[{campo:'hora',antes:'11:00',despues:'12:30'}]}];
 const hash=async()=>'a'.repeat(64);
 const fallo=await sincronizarCambiosCompartidos(lista,async()=>{throw Error('Registro limitado a gestión de pruebas.')},hash);
 assert.match(fallo.motivo,/entorno/);
 assert.equal(fallo.fallos,1);
 assert.deepEqual(marcarCambiosSincronizados(lista,fallo.firmas),lista);
 const exito=await sincronizarCambiosCompartidos(lista,async()=>({ok:true}),hash);
 assert.equal(marcarCambiosSincronizados(lista,exito.firmas)[0].sincronizado,true);
});
