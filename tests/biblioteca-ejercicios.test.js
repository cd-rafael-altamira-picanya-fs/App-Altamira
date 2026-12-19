import test from 'node:test';
import assert from 'node:assert/strict';
import {ejercicios,buscarEjercicios,categoriaEjercicio,incorporarEjercicio} from '../src/bibliotecaEjercicios.js';

test('catálogo válido con identificadores únicos y categorías',()=>{
 assert.ok(ejercicios.length>=12);
 assert.equal(new Set(ejercicios.map(e=>e.id)).size,ejercicios.length);
 for(const e of ejercicios){assert.ok(e.duracion>0&&e.categorias.length&&e.instrucciones);}
});
test('reconoce categorías oficiales y acentos',()=>{
 assert.equal(categoriaEjercicio('Promoción Valenta ♀'),'Valenta');
 assert.equal(categoriaEjercicio('Benjamín ♂'),'Benjamín');
 assert.equal(categoriaEjercicio('Alevin Masculino'),'Alevín');
 assert.equal(categoriaEjercicio('otro'),'');
});
test('filtra simultáneamente categoría, objetivo, dificultad, duración y texto',()=>{
 const lista=buscarEjercicios({categoria:'Benjamín ♂',objetivo:'Técnica',dificultad:'Inicial',texto:'control',duracionMaxima:8});
 assert.deepEqual(lista.map(e=>e.id),['control-orientado']);
 assert.deepEqual(buscarEjercicios({categoria:'Benjamín',dificultad:'Avanzada'}),[]);
});
test('incorporación conserva texto, tiempo y demás campos del borrador',()=>{
 const original={categoria:'Juvenil ♂',titulo:'Sesión',descripcion:'Calentamiento',minutosTotal:'60'};
 const resultado=incorporarEjercicio(original,'rondo');
 assert.match(resultado.plan.descripcion,/^Calentamiento\n• Rondo 4 contra 1 \(12 min\)/);
 assert.equal(resultado.plan.minutosTotal,'60');
 assert.equal(resultado.plan.titulo,'Sesión');
 assert.equal(original.descripcion,'Calentamiento');
});
test('rechaza duplicación, categoría incompatible, id inválido y exceso de longitud',()=>{
 const plan={categoria:'Benjamín',descripcion:''};
 assert.ok(incorporarEjercicio(plan,'rondo').error);
 assert.ok(incorporarEjercicio(plan,'desconocido').error);
 assert.ok(incorporarEjercicio({...plan,categoria:''},'conduccion').error);
 assert.ok(incorporarEjercicio({...plan,descripcion:'a'.repeat(1499)},'conduccion').error);
 const agregado=incorporarEjercicio(plan,'conduccion').plan;
 assert.ok(incorporarEjercicio(agregado,'conduccion').error);
});
