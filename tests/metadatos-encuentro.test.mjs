import test from 'node:test';
import assert from 'node:assert/strict';
import {fechaOficialFfcv,horaOficialFfcv,jornadaOficialFfcv,conservarMetadatosActaFfcv,estadoEspecialEncuentroFfcv} from '../src/metadatos-ffcv.js';
import {extraerMetadatosActaFfcv,extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
test('Fechas europeas e ISO, sin fechas imposibles',()=>{
 assert.equal(fechaOficialFfcv('2026-12-05'),'05/12/2026');assert.equal(fechaOficialFfcv('5-12-2026'),'05/12/2026');
 assert.equal(fechaOficialFfcv('2026-12-05T13:00:00'),'05/12/2026');assert.equal(fechaOficialFfcv('31/02/2026'),'');assert.equal(fechaOficialFfcv('29/02/2024'),'29/02/2024');
});
test('Horas válidas, medianoche y jornada sin inventar',()=>{
 assert.equal(horaOficialFfcv('9:03:00'),'09:03');assert.equal(horaOficialFfcv('00:00'),'00:00');assert.equal(horaOficialFfcv('24:00'),'');assert.equal(jornadaOficialFfcv('Jornada 11'),'11');assert.equal(jornadaOficialFfcv('orden 11'),'');
});
test('Conserva metadatos válidos ante consultas parciales',()=>{
 assert.deepEqual(conservarMetadatosActaFfcv({fecha:'31/02/2026',pabellon:'No consta',hora:'18:00'},{fecha:'05/12/2026',pabellon:'Pabellón Azul',hora:'17:00',jornada:11}),{fecha:'05/12/2026',pabellon:'Pabellón Azul',hora:'18:00',jornada:'11'});
});
test('Lee contenedores de ficha sin tomar identificadores como nombres',()=>{
 const r=extraerMetadatosActaFfcv({fecha:'2026-12-20',competicion:905,item:1,data:{partido:{nombre_competicion:'Liga Futsal',grupo:{nombre:'Grupo 3'},temporada:'2026-2027',fecha_partido:'2026-12-05',hora_partido:'13:00:00',jornada:11,pabellon:{nombre:'Pabellón Azul'}}}});
 assert.deepEqual(r,{competicion:'Liga Futsal',grupo:'Grupo 3',temporada:'2026-2027',jornada:'11',fecha:'05/12/2026',hora:'13:00',pabellon:'Pabellón Azul'});
});
test('No toma fecha o nombre de jugadores ni datos privados',()=>{
 assert.equal(extraerMetadatosActaFfcv({jugadores:[{fecha:'2026-12-05',pabellon:'X'}],telefono:'555',dni:'123'}),null);
});
test('Acta de otros equipos no incorpora metadatos',()=>{
 const r=extraerActaCompletaFfcv({equipo_local:'Equipo Azul',equipo_visitante:'Equipo Verde',fecha:'2026-12-05',goles_local:0,goles_visitante:0},'Equipo Rojo','Equipo Verde');
 assert.equal(r.metadatosActa,undefined);
});
test('Estados especiales se detectan aun con marcador anterior',()=>{
 for(const [estado,esperado] of [['aplazado','Aplazado'],['suspès','Suspendido'],['anul·lat','Cancelado'],['cancelado','Cancelado']])assert.equal(estadoEspecialEncuentroFfcv({estado:'jugados',estadoFederativoOriginal:estado,resultado:'3-2'}),esperado);
 assert.equal(estadoEspecialEncuentroFfcv({estado:'jugados',estadoFederativoOriginal:'Finalizado'}),'');
});
test('Campos numéricos no se presentan como instalaciones o competiciones',()=>{
 assert.deepEqual(conservarMetadatosActaFfcv({competicion:905431808,pabellon:123,grupo:905431813,temporada:'22',jornada:3}),{jornada:'3'});
});
