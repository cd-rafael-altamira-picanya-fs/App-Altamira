import test from 'node:test';
import assert from 'node:assert/strict';
import { proyectarAsistenciaPropia, proyectarConvocatoriasPropias, leerLigaInternaJugador } from '../server/modulos-jugador-confirmado.js';
const doc=(id,x)=>({id,data:()=>x});
test('asistencia solo de la ficha seleccionada, no de otro jugador con correo compartido',()=>{
 const base={fecha:'2026-12-01',tipo:'entrenamiento',estado:'asistio',telefono:'privado'};
 assert.deepEqual(proyectarAsistenciaPropia([doc('a',{...base,perfilId:'a'}),doc('b',{...base,perfilId:'b'}),doc('c',{...base,perfilId:'a',estado:'otro'})],'a'),[{id:'a',titulo:'Entrenamiento',fecha:'2026-12-01',mensaje:'Asistió'}]);
});
test('convocatorias solo de la ficha vinculada y del calendario validado',()=>{
 const p={id:'p',local:'Altamira',visitante:'Rival',fecha:'2026-12-01',hora:'10:00'};
 const x={partidoId:'p',jugadorId:'a',estado:'convocado',telefono:'privado'};
 assert.equal(proyectarConvocatoriasPropias([doc('a',x),doc('b',{...x,jugadorId:'b'}),doc('c',{...x,partidoId:'otro'})],'a',[p]).length,1);
});
test('liga escolar usa exclusivamente el archivo interno de categoría y temporada',async()=>{
 const data={categoria:'benjamin',temporada:'2026/27',registros:[{jornada:1,local:'Altamira',visitante:'Rival',golesLocal:4,golesVisitante:5}]};
 const db={collection:name=>({doc:id=>({get:async()=>{assert.equal(name,'resultados_internos_liga');assert.equal(id,'2026-27_benjamin');return {exists:true,data:()=>data}}})})};
 const r=await leerLigaInternaJugador(db,'Benjamín ♂');assert.equal(r.filas.length,2);assert.equal(r.filas[0].equipo,'Rival');assert.equal(r.filas[0].pts,3);
 assert.equal((await leerLigaInternaJugador(db,'Juvenil ♂')).filas.length,0);
 data.temporada='2025/26';assert.equal((await leerLigaInternaJugador(db,'Benjamín ♂')).filas.length,0);
});
