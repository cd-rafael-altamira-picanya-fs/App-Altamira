import test from 'node:test';
import assert from 'node:assert/strict';
import {extraerReferenciaReconocimiento,estadoReconocimientoRegistrado} from '../src/comprobar-referencia-reconocimiento.js';
test('acepta referencia directa y QR Altamira',()=>{
 assert.equal(extraerReferenciaReconocimiento('ALTAMIRA:RECONOCIMIENTO:abc_123'),'abc_123');
 assert.equal(extraerReferenciaReconocimiento('abc-123'),'abc-123');
});
test('rechaza rutas, referencias vacías y demasiado largas',()=>{
 for(const v of ['',null,'../abc','https://example.com','a'.repeat(181)])assert.equal(extraerReferenciaReconocimiento(v),null);
});
test('excluye registros retirados, privados y no persistidos',()=>{
 for(const v of [null,{archivado:true},{retirado:true},{privado:true},{visible:false},{premioPersistido:false},{calculadoLocal:true}])assert.equal(estadoReconocimientoRegistrado(v),'no-verificable');
 assert.equal(estadoReconocimientoRegistrado({id:'abc'}),'registrado');
});

test('rechaza valores no textuales y registros malformados',()=>{
 for(const v of [123,true,['abc'],{toString:()=> 'abc'}])assert.equal(extraerReferenciaReconocimiento(v),null);
 for(const v of [true,123,'abc',[]])assert.equal(estadoReconocimientoRegistrado(v),'no-verificable');
});
