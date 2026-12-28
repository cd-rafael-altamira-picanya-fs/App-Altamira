import test from 'node:test';
import assert from 'node:assert/strict';
import {listarCumpleanosGestion} from '../server/listado-cumpleanos-gestion.js';
const ahora=new Date('2026-12-28T12:00:00Z');
const db=datos=>({collection:()=>({doc:id=>({get:async()=>({data:()=>datos[id]})})})});
test('solo publica adultos con consentimiento el día exacto',async()=>{
 const datos={nacimiento_directiva:{fechaNacimiento:'1980-12-28',consentimientoCumpleanos:true},nacimiento_dani:{fechaNacimiento:'1990-12-28',consentimientoCumpleanos:false},nacimiento_sergio:{fechaNacimiento:'2010-12-28',consentimientoCumpleanos:true}};
 assert.deepEqual((await listarCumpleanosGestion(db(datos),ahora)).map(x=>x.id),['gestion:directiva']);
});
test('no publica fechas privadas ni perfiles sin datos',async()=>assert.deepEqual(await listarCumpleanosGestion(db({}),ahora),[]));
