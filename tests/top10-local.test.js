import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {golesParaEstadisticas,coberturaActaRanking} from '../src/estadisticas-ffcv.js';

import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const filtroVuelta=app.slice(app.indexOf('function partidoEnVueltaLiga('),app.indexOf('function marcadorLiga('));
const normalizarDorsal=app.slice(app.indexOf('function normalizarDorsal('),app.indexOf('\n}',app.indexOf('function normalizarDorsal('))+2);
const helpers=app.slice(app.indexOf('function nombreRankingLiga('),app.indexOf('function combinarListasGoleadores('));
const ranking=app.slice(app.indexOf('const top5GoleadoresLiga ='),app.indexOf('  const consultaLigaActiva=',app.indexOf('const top10Competicion =')));
function calcular(categoriaActiva,resultadosFfcv){
  return runInNewContext(normalizarDorsal+filtroVuelta+helpers+ranking+';({top10Competicion,top5GoleadoresLiga})',{
    categoriaActiva,resultadosFfcv,partidosEstadisticos:[],vueltaLiga:'todas',mitadLiga:0,codigoActaMeritos,golesParaEstadisticas,coberturaActaRanking,
    useMemo:f=>f(),normalizarCategoria:s=>s,esNombreEquipoAltamira:()=>false
  });
}
const gol=(nombre,n)=>({nombre,minutos:Array.from({length:n},(_,i)=>i+1).join(',')});
const partido={estado:'jugado',local:'Norte',visitante:'Sur',codActa:'14',resultado:'21-6',
  goleadores:{local:[6,5,4,3,2,1].map(n=>gol('Ana '+n,n)),visitante:[1,2,3,4,5,6].map(n=>gol('Bea '+n,1))}};
test('Top 10 sin red, con los seis goleadores del Norte, empates y copias de actas',()=>{
  const {top10Competicion:t,top5GoleadoresLiga:e}=calcular('juvenil',{'juvenil-1':{partidos:[partido,partido]}});
  assert.equal(t.length,10);
  assert.equal(e[0].goleadores.length,5);
  assert.equal(t[0].goles,6);
  assert.equal(t[5].nombre,'Ana 1');
  assert.equal(t[9].puesto,6);
  assert.equal(t[9].equipo,'Sur');
});
test('Las cinco competiciones se calculan por separado y excluyen goles pendientes',()=>{
  for(const categoria of ['alevin','juvenil','benjamin','valenta','copa']){
    const datos={[categoria+'-1']:{partidos:[partido]},[categoria+'-2']:{partidos:[{...partido,codActa:'15',goleadoresContrastadosFfcv:false}]}};
    assert.equal(calcular(categoria,datos).top10Competicion[0].goles,6);
    assert.equal(calcular(categoria==='copa'?'valenta':'copa',datos).top10Competicion.length,0);
  }
  assert.doesNotMatch(app,/consultarRankingOficial|Comparar ranking oficial/);
});
