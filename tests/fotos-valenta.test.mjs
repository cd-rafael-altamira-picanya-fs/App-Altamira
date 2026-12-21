import assert from 'node:assert/strict';
import test from 'node:test';
import {prepararLoteValenta,fotoUnicaValenta,fotoValentaValida} from '../server/fotos-valenta.js';
const b=Buffer.alloc(32);b.write('RIFF');b.writeUInt32LE(24,4);b.write('WEBP',8);
const foto='data:image/webp;base64,'+b.toString('base64');
const r={nombre:'Nombre Apellido',nombreFederativo:'Apellido, Nombre',dorsal:'07',foto};
const j={nombre:'APELLIDO, NOMBRE',dorsal:7,categoria:'Promoción Valenta ♀'};
test('nombre completo, dorsal y categoría únicos',()=>{
 const lote=prepararLoteValenta([r]);
 assert.equal(fotoUnicaValenta(lote,j,[j]),foto);
 assert.equal(fotoUnicaValenta(lote,{...j,dorsal:8},[j]),null);
 assert.equal(fotoUnicaValenta(lote,{...j,categoria:'Juvenil'},[j]),null);
 assert.equal(fotoUnicaValenta(lote,j,[j,{...j}]),null);
 assert.equal(fotoUnicaValenta([{...lote[0],activa:false}],j,[j]),null);
 assert.throws(()=>prepararLoteValenta([r,{...r,nombre:'Otra Persona',nombreFederativo:'Persona, Otra'}]));
 assert.equal(fotoValentaValida('https://ejemplo.com/persona.webp'),false);
});
