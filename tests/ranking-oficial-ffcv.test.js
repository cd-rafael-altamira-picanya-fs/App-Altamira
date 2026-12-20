import test from 'node:test';
import assert from 'node:assert/strict';
import { interpretarRankingOficial, compararJugadorRanking } from '../src/ranking-oficial-ffcv.js';
const fila=(nombre='APELLIDO, ANA',equipo='Club A',goles=12)=>'<tr><td>1</td><td><img></td><td><div><span><a href="/jugador"> '+nombre+'</a></span><br><span id="eqpos-0">'+equipo+'</span></div></td><td>5</td><td>'+goles+'</td><td>1</td></tr>';
const pagina=(row=fila(),titulo='2ª Juvenil Futsal - Grup - 3')=>'<h1>'+titulo+'</h1><select id="sel-temporada"><option value="22" selected>2026-27</option></select><table><thead><tr><th>Partidos Jugados</th><th>Goles</th><th>Penaltis</th></tr></thead><tbody>'+row+'</tbody></table>';
test('acepta tabla oficial validada sin recopilar identificadores ni fotos',()=>{
 const r=interpretarRankingOficial(pagina(),'juvenil');
 assert.deepEqual(r.filas,[{puesto:1,nombre:'APELLIDO, ANA',equipo:'Club A',partidos:5,goles:12,penaltis:1}]);
 assert.equal(r.grupo,'905431686');
});
test('rechaza grupo incorrecto, temporada errónea y fila inválida',()=>{
 assert.throws(()=>interpretarRankingOficial(pagina(),'valenta'),/grupo/);
 assert.throws(()=>interpretarRankingOficial(pagina().replace('value="22"','value="21"'),'juvenil'),/temporada/);
 assert.throws(()=>interpretarRankingOficial(pagina(fila('Ana','Club','x')),'juvenil'),/incompleta/);
 assert.throws(()=>interpretarRankingOficial(pagina(fila()+fila()),'juvenil'),/inconsistentes/);
 assert.throws(()=>interpretarRankingOficial(pagina(),'benjamin'),/no disponible/);
});
test('comparación exacta por nombre y equipo: no inventa cero ni cruza homónimos',()=>{
 const j={nombre:'APELLIDO, ANA',equipo:'Club A',goles:12},e={equipo:'Club A',goleadoresTodos:[{nombre:'Ana Apellido',goles:9}]};
 assert.deepEqual(compararJugadorRanking(j,[e]),{golesActas:9,diferencia:3});
 assert.equal(compararJugadorRanking(j,[{...e,equipo:'Club B'}]).golesActas,null);
 assert.equal(compararJugadorRanking(j,[e,e]).golesActas,null);
});
