import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoActaMeritos } from '../server/codigo-acta-meritos.js';
import { extraerEvidenciaRecord } from '../server/records-altamira.js';

const enlace = 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=42';

test('normaliza los campos históricos sin perder precisión', () => {
  for (const campo of ['codActa','codigoActa','codacta','cod_acta','id_acta','codigo_acta','cod_partido','codpartido'])
    assert.equal(codigoActaMeritos({[campo]:' 12345678901234567890 '}),'12345678901234567890');
  assert.equal(codigoActaMeritos({codActa:42,cod_acta:'0042',urlPartido:enlace}),'42');
});

test('recupera códigos de los enlaces oficiales antiguos y actuales', () => {
  for (const urlPartido of [enlace+'#alineaciones','/competiciones/partidos/partido.php?cod_acta=42',
    'https://competiciones.ffcv.es/partidos/partido.php?cod_partido=42'])
    assert.equal(codigoActaMeritos({codActa:' ',urlPartido}),'42');
});

test('excluye valores inválidos, enlaces ajenos y códigos contradictorios', () => {
  for (const codActa of [0,'000',-1,1.2,'1e4','42x',true,[42],{},2**53,'1'.repeat(21)])
    assert.equal(codigoActaMeritos({codActa}),'');
  for (const urlPartido of [enlace+'&cod_partido=43',enlace+'&cod_acta=43',
    enlace.replace('ffcv.es','ffcv.es.example.org'),enlace.replace('partido.php','otro.php'),'texto'])
    assert.equal(codigoActaMeritos({urlPartido}),'');
  assert.equal(codigoActaMeritos({codActa:43,urlPartido:enlace}),'');
  assert.equal(codigoActaMeritos({codActa:43,id_acta:42}),'');
  assert.equal(codigoActaMeritos({id:42}),'');
});

test('el código recuperado conserva los controles de participación y fuente oficial', () => {
  const categoria='Promoción Valenta ♀';
  const jugadora={nombre:'Ana Ejemplo',dorsal:8,categoria};
  const p=Object.freeze({categoria,estado:'jugado',fecha:'2026-11-10',resultado:'1-0',
    condicion:'local',fuenteActa:'Acta oficial FFCV',urlPartido:enlace,actaLocal:{titulares:[jugadora]}});
  const comprobar = partido => extraerEvidenciaRecord({...partido,codActa:codigoActaMeritos(partido)},
    'valenta','2026/27','2026-12-01',jugadora);
  assert.equal(comprobar(p)?.acta,'42');
  assert.equal(comprobar(p)?.participacion,'confirmada');
  assert.equal(comprobar({...p,fuenteActa:''}),null);
  assert.equal(comprobar({...p,codActa:43}),null);
});
