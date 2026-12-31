import test from 'node:test';
import assert from 'node:assert/strict';
import {EQUIPOS_PREMIOS_2026,calcularEquipoPremios,calcularClubPremios,diasHastaPartido,desafiosProximaJornada,calcularRemontadas} from '../src/premios-colectivos.js';
const hoy='2026-12-17';
function bloque(k,j,r,extra={}){
 const c=EQUIPOS_PREMIOS_2026[k];
 return {codigos:{grupo:c.grupo,temporada:'22',equipoCodigo:c.equipo},partidos:[{codEquipoLocal:c.equipo,codEquipoVisitante:'rival',local:'Altamira',visitante:'Rival',codActa:String(1000+j),fecha:'2026-11-'+String(j+1).padStart(2,'0'),resultado:r,estado:'jugado',fuente:'FFCV',...extra}]};
}
test('rachas y deduplicación',()=>{
 const cache={};
 for(let j=1;j<=5;j++)cache['juvenil-'+j]=bloque('juvenil',j,'3-0');
 cache['juvenil-6']=bloque('juvenil',6,'4-0',{codActa:'1005'});
 cache['juvenil-7']=bloque('juvenil',7,'2-1');
 const e=calcularEquipoPremios(cache,'juvenil',hoy);
 assert.equal(e.victorias,5);assert.equal(e.mejorVictorias,4);assert.equal(e.rachaVictorias,1);
 assert.equal(e.retos.find(r=>r.id==='imparables').conseguido,false);
});
test('descanso conserva racha y hueco la interrumpe',()=>{
 const c={'juvenil-1':bloque('juvenil',1,'1-0'),'juvenil-2':bloque('juvenil',2,'Descansa',{visitante:'Descansa',estado:'descanso'}),'juvenil-3':bloque('juvenil',3,'2-1'),'juvenil-5':bloque('juvenil',5,'2-1')};
 const e=calcularEquipoPremios(c,'juvenil',hoy);
 assert.equal(e.mejorVictorias,2);assert.equal(e.rachaVictorias,1);
});
test('excluye resultados escolares ocultos, futuros y grupo ajeno',()=>{
 const b=bloque('juvenil',1,'4-0');b.codigos.grupo='otro';
 const c={'juvenil-1':b,'juvenil-2':bloque('juvenil',2,'4-0',{fecha:'2026-12-20'}),'benjamin-1':bloque('benjamin',1,'0-0'),'juvenil-3':bloque('juvenil',3,'2-0',{estadoFederativoEspecial:'aplazado'})};
 assert.equal(calcularClubPremios(c,hoy).victorias,0);
 assert.equal(calcularEquipoPremios(c,'benjamin',hoy).jugados,0);
 assert.equal(calcularEquipoPremios(c,'juvenil',hoy).proximo.fecha,'2026-12-20');
});


test('muro de hazañas agrupa logros por acta y excluye partidos futuros',()=>{
 const cache={'juvenil-1':bloque('juvenil',1,'2-0'),'juvenil-2':bloque('juvenil',2,'5-1'),'juvenil-3':bloque('juvenil',3,'9-0',{fecha:'2026-12-20'})};
 const e=calcularEquipoPremios(cache,'juvenil',hoy);
 assert.equal(e.muro.length,2);
 assert.equal(e.muro[0].id,'1002');
 assert.equal(e.muro[1].id,'1001');
 assert.equal(e.muro[1].hitos.length,2);
 assert.equal(calcularEquipoPremios({},'juvenil',hoy).muro.length,0);
});

test('cuenta atrás por días de calendario y partido pendiente de hoy',()=>{
 assert.equal(diasHastaPartido('2027-01-01','2026-12-31'),1);
 assert.equal(diasHastaPartido('2026-12-17',hoy),0);
 assert.equal(diasHastaPartido('2026-02-30',hoy),null);
 assert.equal(diasHastaPartido('2026-10-26','2026-10-24'),2);
 const cache={'juvenil-1':bloque('juvenil',1,'',{fecha:hoy,estado:'pendiente',hora:'18:00'})};
 assert.equal(calcularEquipoPremios(cache,'juvenil',hoy).proximo.fecha,hoy);
 assert.equal(calcularEquipoPremios(cache,'juvenil',hoy).jugados,0);
});


test('desafíos adaptados a categoría, sólo si hay próximo encuentro',()=>{
 const cache={'juvenil-1':bloque('juvenil',1,'',{fecha:'2026-12-20',estado:'pendiente'}),'benjamin-1':bloque('benjamin',1,'',{fecha:'2026-12-20',estado:'pendiente'})};
 assert.deepEqual(desafiosProximaJornada(calcularEquipoPremios(cache,'juvenil',hoy)).map(r=>r.id),['competir','union','respeto']);
 assert.deepEqual(desafiosProximaJornada(calcularEquipoPremios(cache,'benjamin',hoy)).map(r=>r.id),['aprendizaje','union','respeto']);
 assert.deepEqual(desafiosProximaJornada(calcularEquipoPremios(cache,'valenta',hoy)),[]);
 assert.deepEqual(desafiosProximaJornada(null),[]);
});


test('récords observados conservan todos los empates y excluyen encuentros no válidos',()=>{
 const cache={'juvenil-1':bloque('juvenil',1,'5-2'),'juvenil-2':bloque('juvenil',2,'5-2'),'juvenil-3':bloque('juvenil',3,'4-0'),'juvenil-4':bloque('juvenil',4,'9-0',{fecha:'2026-12-20'})};
 const e=calcularEquipoPremios(cache,'juvenil',hoy);
 const goles=e.records.find(r=>r.id==='goles');
 const margen=e.records.find(r=>r.id==='margen');
 assert.equal(goles.valor,5);assert.deepEqual(goles.evidencias.map(f=>f.id),['1001','1002']);
 assert.equal(margen.valor,4);assert.deepEqual(margen.evidencias.map(f=>f.id),['1003']);
 assert.deepEqual(calcularEquipoPremios({},'juvenil',hoy).records,[]);
});


test('sorpresas verificables sólo usan el último encuentro válido',()=>{
 const cache={'juvenil-1':bloque('juvenil',1,'3-1'),'juvenil-2':bloque('juvenil',2,'4-0'),'juvenil-3':bloque('juvenil',3,'9-0',{fecha:'2026-12-20'})};
 const e=calcularEquipoPremios(cache,'juvenil',hoy);
 assert.deepEqual(e.sorpresas.map(s=>s.id),['victoria-cero','record-observado']);
 assert.ok(e.sorpresas.every(s=>s.partido.id==='1002'));
 assert.deepEqual(calcularEquipoPremios({},'juvenil',hoy).sorpresas,[]);
});


test('remontadas acreditadas exigen secuencia completa y conservan déficit demostrable',()=>{
 const equipo=calcularEquipoPremios({'juvenil-1':bloque('juvenil',1,'4-3')},'juvenil',hoy);
 const f=equipo.encuentros[0];
 const partido={codActa:f.id,fecha:f.fecha,estado:'jugados',fuenteActa:'Acta oficial FFCV',condicion:f.local?'local':'visitante',resultado:f.local?'4-3':'3-4',goleadores:{[f.local?'local':'visitante']:[{nombre:'A',minutos:'10,15,20,25'}],[f.local?'visitante':'local']:[{nombre:'B',minutos:'1,2,3'}]}};
 assert.equal(calcularRemontadas(equipo,[partido])[0].deficit,3);
 assert.deepEqual(calcularRemontadas(equipo,[{...partido,goleadores:{...partido.goleadores,[f.local?'local':'visitante']:[{nombre:'A',minutos:'10,15,20'}]}}]),[]);
 assert.deepEqual(calcularRemontadas(equipo,[{...partido,fuenteActa:'No verificada'}]),[]);
});
