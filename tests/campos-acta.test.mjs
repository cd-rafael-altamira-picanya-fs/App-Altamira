import test from 'node:test';
import assert from 'node:assert/strict';
import {coberturaTarjetasActaFfcv,camposPendientesActaFfcv,camposOpcionalesSinConfirmarActaFfcv,actaConDatosBasicosFfcv} from '../src/actas-ffcv.js';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
const meta={competicion:'Liga Futsal',grupo:'Grupo 3',temporada:'2026-2027',jornada:1,fecha:'05/12/2026',hora:'13:00',pabellon:'Pabellón Azul'};
const alineacion={titulares:[{nombre:'A',dorsal:0}],suplentes:[],cuerpoTecnico:[{nombre:'Entrenador',rol:'Entrenador'}]};
const completo={resultado:'0-0',fuenteActa:'Acta oficial FFCV',actaLocal:alineacion,actaVisitante:alineacion,goleadores:{local:[],visitante:[]},arbitros:[{nombre:'Árbitro',rol:'Árbitro'}],metadatosActa:meta,coberturaTarjetas:{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'}};
test('Ausencia de listas no es cero tarjetas',()=>{
 assert.deepEqual(coberturaTarjetasActaFfcv({},null),{local:'sin_confirmar',visitante:'sin_confirmar'});
 assert.equal(coberturaTarjetasActaFfcv({amonestaciones_local:[]},null).local,'sin_confirmar');
});
test('Lista explícitamente vacía confirma cero solo para el lado publicado',()=>{
 assert.deepEqual(coberturaTarjetasActaFfcv({tarjetas_local:[]},null),{local:'sin_eventos_confirmado',visitante:'sin_confirmar'});
 assert.deepEqual(coberturaTarjetasActaFfcv({tarjetas:[]},null),{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'});
});
test('Lista con elementos no interpretados queda parcial',()=>{
 assert.equal(coberturaTarjetasActaFfcv({tarjetas_local:[{}]},null).local,'parcial');
});
test('El parser devuelve evidencia de tarjetas de ambos equipos',()=>{
 const r=extraerActaCompletaFfcv({equipo_local:'Azul',equipo_visitante:'Verde',goles_local:0,goles_visitante:0,tarjetas_local:[{nombre:'A',tipo_tarjeta:'amarilla',minuto:5}],tarjetas_visitante:[]},'Azul','Verde');
 assert.deepEqual(r.coberturaTarjetas,{local:'eventos_confirmados',visitante:'sin_eventos_confirmado'});
});
test('Un acta con revisión antigua no convierte ausencia en cero',()=>{
 const r={...completo,coberturaTarjetas:undefined,revisionDisciplinaActa:3};
 assert.ok(camposPendientesActaFfcv(r).includes('Tarjetas por contrastar local'));
});
test('Acta básica coherente y datos opcionales no se inventan',()=>{
 assert.equal(actaConDatosBasicosFfcv(completo),true);
 assert.ok(camposOpcionalesSinConfirmarActaFfcv(completo).includes('Participación efectiva o minutos jugados local'));
});
test('Detecta datos faltantes, dorsal no consta, minutos de gol y tarjeta',()=>{
 const r={...completo,resultado:'1-0',actaLocal:{...alineacion,titulares:[{nombre:'A'}]},metadatosActa:{...meta,hora:''},goleadores:{local:[{nombre:'A'}],visitante:[]},tarjetas:{local:[{nombre:'A',tarjeta:'amarilla'}],visitante:[]}};
 const f=camposPendientesActaFfcv(r);for(const k of ['Hora','Dorsales local','Minutos de goles local','Minutos de tarjetas local','Tarjetas por contrastar local'])assert.ok(f.includes(k),k);
});
test('No exige minutos efectivos de suplentes para confirmar datos básicos',()=>{
 assert.equal(actaConDatosBasicosFfcv({...completo,actaLocal:{...alineacion,suplentes:[{nombre:'B',dorsal:9}]}}),true);
});
test('No toma tarjetas vacías de una ficha de jugador',()=>assert.equal(coberturaTarjetasActaFfcv({jugadores:[{tarjetas:[]}]},null).local,'sin_confirmar'));
