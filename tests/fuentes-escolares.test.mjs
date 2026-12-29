import test from 'node:test';
import assert from 'node:assert/strict';
import {propuestasExternas,fuenteExternaValida} from '../src/fuentes-escolares.js';
import {fusionarResultadosInternos,validarResultadosInternos} from '../src/resultados-internos.js';
const p={fecha:'21/11/2026',categoria:'Benjamín ♂',estado:'jugado',jornada:6,local:"C.D. Rafael Altamira Picanya 'A'",visitante:"S.D. San Pedro Pascual 'A'"};
const args={temporada:'2026/27',categoria:'Benjamín ♂',partidos:[p]};
test('propuesta externa usa la jornada del calendario y no mezcla categorías',()=>{
 const f=propuestasExternas(args).find(x=>x.fecha==='2026-11-21');assert.equal(f.estado,'disponible');assert.equal(f.fila.jornada,6);assert.equal(f.fila.golesVisitante,12);assert.ok(fuenteExternaValida(f.fila,'Benjamín','2026/27'));assert.ok(!fuenteExternaValida(f.fila,'Alevín','2026/27'));
 assert.equal(propuestasExternas({...args,temporada:'2027/28'}).length,0);
 assert.equal(propuestasExternas({...args,partidos:[{...p,fecha:'12/12/2026'}]}).find(x=>x.fecha==='2026-11-21').estado,'sin-coincidencia');
 assert.equal(propuestasExternas({...args,partidos:[p,p]}).find(x=>x.fecha==='2026-11-21').estado,'ambigua');
});
test('fuente no sobrescribe resultados confirmados ni inventa goles',()=>{
 const {fila}=propuestasExternas(args).find(x=>x.fecha==='2026-11-21');const [f]=validarResultadosInternos([fila]);assert.equal(f.fuente,'Futbuteo');
 const previo={...fila,golesVisitante:10};delete previo.fuente;delete previo.fuenteUrl;delete previo.fechaFuente;
 assert.equal(propuestasExternas({...args,registros:[previo]}).find(x=>x.fecha==='2026-11-21').estado,'conflicto');
 assert.throws(()=>fusionarResultadosInternos([previo],[fila]),/discrepa/);
 assert.equal(fusionarResultadosInternos([fila],[fila]).length,1);
 assert.ok(!fuenteExternaValida({...fila,golesVisitante:99},'Benjamín','2026/27'));
});
