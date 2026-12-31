import test from 'node:test';
import assert from 'node:assert/strict';
import { categoriasPlantillaVisibles,coincideBusquedaPlantilla } from '../src/busqueda-plantilla.js';
const base=['Benjamín ♂','Juvenil ♂','Alevín ♂','Promoción Valenta ♀'];
test('mismo orden de Liga, sin Copa duplicada ni categorías vacías',()=>{
 assert.deepEqual(categoriasPlantillaVisibles(base,[...base,'Cadete ♂','Copa Valenta ♀'],[{nombre:'Prueba',categoria:'Copa Valenta ♀'}]),base);
});
test('conserva categorías adicionales con jugadores y diferencia géneros',()=>{
 assert.deepEqual(categoriasPlantillaVisibles(base,[...base,'Juvenil ♀','Cadete ♂'],[{categoria:'Juvenil ♀'},{categoria:'Cadete ♂',rol:'Entrenador'}]),[...base,'Juvenil ♀']);
});
const j={nombre:'Álex Prueba García',dorsal:23,categoria:'Juvenil ♂',posicion:'Pívot'};
test('busca por nombre, apellidos, tildes, posición y dorsal combinado',()=>{
 for(const q of ['','GARCIA alex','prueba','pivot','23',' #023 ','alex 23','juvenil'])assert.equal(coincideBusquedaPlantilla(j,q),true,q);
});
test('el dorsal es exacto y no confunde búsquedas inexistentes',()=>{
 for(const q of ['2','3','123','otra','ala','alex 24'])assert.equal(coincideBusquedaPlantilla(j,q),false,q);
 assert.equal(coincideBusquedaPlantilla({dorsal:0},'0'),true);
 assert.equal(coincideBusquedaPlantilla({dorsal:''},'0'),false);
});


test('las claves canónicas conservan la categoría y no duplican filtros',()=>{
 assert.deepEqual(categoriasPlantillaVisibles(base,['juvenil|m','promocion valenta|f','copa valenta|f'],[{categoria:'juvenil|m'},{categoria:'copa valenta|f'}]),base);
});
test('iniciales buscan el comienzo de las palabras, no letras interiores',()=>{
 assert.equal(coincideBusquedaPlantilla(j,'a g 23'),true);
 assert.equal(coincideBusquedaPlantilla(j,'x 23'),false);
});
