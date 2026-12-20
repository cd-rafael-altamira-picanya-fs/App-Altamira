import test from 'node:test';
import assert from 'node:assert/strict';
import {coincideEquipoFederativoFfcv,identidadCompatibleEncuentroFfcv,categoriaFederativaFfcv} from '../src/identidad-ffcv.js';
import {extraerActaCompletaFfcv} from '../api/sincronizar-partidos.js';
test('Siglas de club y acentos no cambian la identidad',()=>{
 assert.equal(coincideEquipoFederativoFfcv("C.D. Rafael Altamira Picanya F.S. 'A'","CD Rafael Altamira Picanya A"),true);
 assert.equal(coincideEquipoFederativoFfcv('Santa Ana Algemesí C.D.','CD Santa Ana Algemesi'),true);
});
test('Una coincidencia parcial no identifica el mismo equipo',()=>{
 assert.equal(coincideEquipoFederativoFfcv('Rafael Altamira Picanya','Rafael Altamira Valencia'),false);
 assert.equal(coincideEquipoFederativoFfcv('Equipo Azul','Equipo Azul Norte'),false);
});
test('Equipos A, B y C no se confunden',()=>{
 assert.equal(coincideEquipoFederativoFfcv('Club Azul A','Club Azul B'),false);
 assert.equal(coincideEquipoFederativoFfcv('Equipo Azul','Equipo Azul B'),false);
 assert.equal(coincideEquipoFederativoFfcv('Equipo Azul','Equipo Azul A'),true);
});
test('No reutilizar acta si cambia el código federativo de partido',()=>{
 assert.equal(identidadCompatibleEncuentroFfcv({codActa:'100'},{codActa:'101'}),false);
});
test('Identidades de local y visitante no se intercambian',()=>{
 assert.equal(identidadCompatibleEncuentroFfcv({local:'Azul',visitante:'Verde'},{local:'Verde',visitante:'Azul'}),false);
 assert.equal(identidadCompatibleEncuentroFfcv({codEquipoVisitante:'9'},{codEquipoVisitante:'10'}),false);
});
test('Copa Valenta y liga Valenta son categorías distintas',()=>{
 assert.equal(identidadCompatibleEncuentroFfcv({categoria:'Promoción Valenta ♀'},{categoria:'Copa Valenta ♀'}),false);
 assert.equal(categoriaFederativaFfcv('Valenta ♀'),'promocion valenta');
});
test('No mezclar otras temporadas, jornadas o grupos',()=>{
 for(const cambio of [{temporada:'2027/2028'},{jornada:2},{grupoCodigo:'2'}])assert.equal(identidadCompatibleEncuentroFfcv({temporada:'2026/2027',jornada:1,grupoCodigo:'1'},cambio),false);
});
test('Reprogramación de fecha no cambia identidad con mismos códigos',()=>{
 const a={codActa:'12',codEquipoLocal:'2',codEquipoVisitante:'3',jornada:1,fecha:'01/12/2026'};
 assert.equal(identidadCompatibleEncuentroFfcv(a,{...a,fecha:'02/12/2026'}),true);
});
test('Datos parciales no contradicen una identidad guardada',()=>{
 assert.equal(identidadCompatibleEncuentroFfcv({codActa:'12',local:'Azul',visitante:'Verde'},{codActa:'12'}),true);
});
test('Parser rechaza acta de otro equipo con nombre parecido',()=>{
 const r=extraerActaCompletaFfcv({equipo_local:'Rafael Altamira Picanya B',equipo_visitante:'Equipo Verde',goles_local:2,goles_visitante:1},'Rafael Altamira Picanya A','Equipo Verde');
 assert.equal(r.resultado,'');assert.equal(r.actaLocal,null);
});
test('Formatos equivalentes de temporada no generan conflicto',()=>assert.equal(identidadCompatibleEncuentroFfcv({temporada:'2026/27'},{temporada:'2026-2027'}),true));
