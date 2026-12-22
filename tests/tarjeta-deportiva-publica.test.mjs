import test from 'node:test';
import assert from 'node:assert/strict';
import {textoTarjetaDeportiva} from '../src/tarjeta-deportiva-publica.js';
test('la tarjeta no incluye datos personales adicionales',()=>{
 const texto=textoTarjetaDeportiva({categoria:'Juvenil',temporada:'2026/2027',logro:'esfuerzo',nombre:'Nombre privado',correo:'privado@example.com',foto:'foto.jpg'});
 assert.match(texto,/Orgullo de equipo/);
 assert.doesNotMatch(texto,/privado|foto\.jpg/i);
});
test('rechaza categorías y logros no permitidos',()=>{
 for(const datos of [{categoria:'Nombre privado',logro:'esfuerzo'},{categoria:'Juvenil',logro:'constructor'},{categoria:'Juvenil',logro:'Nombre privado'}])
  assert.throws(()=>textoTarjetaDeportiva({...datos,temporada:'2026/2027'}));
});
test('admite las cinco categorías',()=>{
 for(const categoria of ['Benjamín','Alevín','Juvenil','Promoción Valenta','Copa Valenta'])
  assert.ok(textoTarjetaDeportiva({categoria,temporada:'2026/2027',logro:'esfuerzo'}).includes(categoria));
});
