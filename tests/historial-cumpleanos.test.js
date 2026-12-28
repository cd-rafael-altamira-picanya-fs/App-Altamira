import test from 'node:test';
import assert from 'node:assert/strict';
import {historialCumpleanos} from '../server/historial-cumpleanos-altamira.js';
test('historial excluye pendientes y otros destinatarios',async()=>{
 const base={destinatario:'a',dia:'2026-12-28',estado:'visible',mensaje:'Felicidades',reaccion:'🎉'};
 const docs=[base,{...base,estado:'pendiente_moderacion'},{...base,destinatario:'b'},{...base,reaccion:'💙'}].map((d,i)=>({id:String(i),data:()=>d}));
 const q={where:()=>q,orderBy:()=>q,limit:()=>q,get:async()=>({docs,size:docs.length})};
 const r=await historialCumpleanos({collection:()=>q},'a');
 assert.equal(r.cumpleanos.length,1);assert.equal(r.cumpleanos[0].total,2);assert.equal(r.cumpleanos[0].reacciones['🎉'],1);assert.equal(r.cumpleanos[0].reacciones['💙'],1);
});
