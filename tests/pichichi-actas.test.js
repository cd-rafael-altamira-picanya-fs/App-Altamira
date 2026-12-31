import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepararPartidoClub,ladoClubPichichi,resumenPichichi} from '../src/pichichi-actas.js';
import {partidosParaEstadisticas} from '../src/estadisticas-ffcv.js';

const clubes=[['Benjamín ♂','904778052'],['Alevín ♂','28929097'],['Juvenil ♂','905540140'],['Promoción Valenta ♀','26848'],['Copa Valenta ♀','26848']];
const partido={rival:'Otro equipo',condicion:'Visitante',fecha:'22/11/2026',estado:'jugados',
  urlPartido:'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=42',resultado:'0 - 1',
  fuenteActa:'Acta oficial FFCV',goleadores:{local:[],visitante:[{nombre:'A. Ejemplo',minutos:'12'}]}};

for(const [categoria,codigo] of clubes)test(categoria+' identifica el lado del club con el calendario y valida el marcador',()=>{
  const original=Object.freeze({...partido,categoria});
  assert.equal(ladoClubPichichi(original,codigo),null);
  const [p]=partidosParaEstadisticas([prepararPartidoClub(original,codigo)],{});
  assert.equal(p.codActa,'42');
  assert.equal(ladoClubPichichi(p,codigo),'visitante');
  const formativa=/Benjamín|Alevín/.test(categoria);
  assert.equal(p.goleadoresContrastadosFfcv,!formativa);
  if(formativa)assert.equal(p.goleadores,null);
  else assert.equal(p.goleadores.visitante[0].nombre,'A. Ejemplo');
  assert.equal(ladoClubPichichi(prepararPartidoClub({...original,condicion:'Local'},codigo),codigo),'local');
  assert.equal(original.local,undefined);
});

test('descarta el equipo rival, códigos opuestos y partidos entre terceros',()=>{
  for(const p of [{...partido,codEquipoVisitante:'99'},{...partido,local:'Rafael Altamira'},
    {...partido,local:'Equipo A',visitante:'Equipo B'},{...partido,condicion:'Descanso'}])
    assert.equal(ladoClubPichichi(p,'26848',true),null);
  assert.equal(ladoClubPichichi({codEquipoLocal:'26848',codEquipoVisitante:'26848'},'26848'),null);
});
test('un resultado incompleto no equivale a cero goles',()=>{
  const [p]=partidosParaEstadisticas([prepararPartidoClub({...partido,categoria:'Juvenil',resultado:'0-3'},'905540140')],{});
  assert.equal(p.goleadoresContrastadosFfcv,false);
  assert.match(resumenPichichi([p],'905540140'),/Faltan datos/);
});
test('muestra la primera fecha de Copa y distingue actas sin goles',()=>{
  assert.match(resumenPichichi([{fecha:'24/01/2027',estado:'por-jugar'}],'26848'),/24\/01\/2027/);
  const p={...partido,resultado:'0-0',goleadoresContrastadosFfcv:true,goleadores:{local:[],visitante:[]}};
  assert.match(resumenPichichi([p],'26848'),/no atribuyen goles/);
});
