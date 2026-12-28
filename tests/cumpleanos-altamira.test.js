import test from 'node:test';
import assert from 'node:assert/strict';
import { fechaLocalAltamira, normalizarNacimiento, esCumpleanosAltamira, claveFelicitacionAltamira } from '../src/utils/cumpleanosAltamira.js';

test('Madrid cambia de día antes que UTC', () => {
 const ahora = new Date('2026-12-27T23:30:00Z');
 assert.equal(fechaLocalAltamira(ahora), '2026-12-28');
 assert.equal(esCumpleanosAltamira('2000-12-28', ahora), true);
 assert.equal(esCumpleanosAltamira('2000-12-27', ahora), false);
});
test('rechaza fechas inexistentes, futuras y ausentes', () => {
 assert.equal(normalizarNacimiento('2001-02-29'), null);
 assert.equal(normalizarNacimiento('2000-02-29'), '2000-02-29');
 assert.equal(esCumpleanosAltamira(null), false);
 assert.equal(esCumpleanosAltamira('2030-12-28', new Date('2026-12-28T12:00:00Z')), false);
});
test('clave diaria separada por usuario', () => {
 const ahora = new Date('2026-12-28T12:00:00Z');
 assert.notEqual(claveFelicitacionAltamira('a', ahora), claveFelicitacionAltamira('b', ahora));
 assert.equal(claveFelicitacionAltamira('a', ahora), 'altamira:cumpleanos:a:2026-12-28');
});

test('cambio de día en horario de verano',()=>assert.equal(fechaLocalAltamira(new Date('2026-07-01T22:01:00Z')),'2026-07-02'));

test('rechaza año cero',()=>assert.equal(normalizarNacimiento('0000-01-01'),null));

test('fecha de nacimiento con espacios se normaliza',()=>assert.equal(normalizarNacimiento(' 2000-12-28 '),'2000-12-28'));
test('claves de perfiles de gestión no colisionan',()=>assert.notEqual(claveFelicitacionAltamira('gestion:dani'),claveFelicitacionAltamira('gestion:sergio')));
test('fecha de nacimiento no admite formatos ambiguos',()=>assert.equal(normalizarNacimiento('28/12/2000'),null));
test('cumpleaños bisiesto en año bisiesto',()=>assert.equal(esCumpleanosAltamira('2000-02-29',new Date('2028-02-29T12:00:00Z')),true));

test('nacidos el 29 de febrero celebran el 28 en años no bisiestos',()=>assert.equal(esCumpleanosAltamira('2000-02-29',new Date('2027-02-28T12:00:00Z')),true));
test('en año bisiesto no se adelanta la felicitación',()=>assert.equal(esCumpleanosAltamira('2000-02-29',new Date('2028-02-28T12:00:00Z')),false));
test('no se repite la felicitación el 1 de marzo',()=>assert.equal(esCumpleanosAltamira('2000-02-29',new Date('2027-03-01T12:00:00Z')),false));

import {plazoAgradecimientoCumpleanos} from '../src/utils/cumpleanosAltamira.js';
import {test as pruebaPlazo} from 'node:test';
import assertPlazo from 'node:assert/strict';
pruebaPlazo('agradecimientos abiertos durante cumpleaños y día siguiente en Madrid',()=>{const ahora=new Date('2027-01-01T22:59:59Z');assertPlazo.equal(plazoAgradecimientoCumpleanos('2026-12-31',ahora),true);assertPlazo.equal(plazoAgradecimientoCumpleanos('2027-01-01',ahora),true);assertPlazo.equal(plazoAgradecimientoCumpleanos('2026-12-31',new Date('2027-01-01T23:00:00Z')),false);assertPlazo.equal(plazoAgradecimientoCumpleanos('2027-01-02',ahora),false);});

import {edadEnCumpleanos} from '../src/utils/cumpleanosAltamira.js';
import {nacimientoValido} from '../src/fecha-altamira.js';

test('edad exacta de cumpleaños habitual',()=>assert.equal(edadEnCumpleanos('2000-12-28',new Date('2026-12-28T12:00:00Z')),26));
test('edad en celebración de nacimiento bisiesto',()=>{assert.equal(edadEnCumpleanos('2000-02-29',new Date('2027-02-28T12:00:00Z')),27);assert.equal(edadEnCumpleanos('2000-02-29',new Date('2028-02-29T12:00:00Z')),28);});
test('no expone edad fuera del cumpleaños ni con nacimiento inválido',()=>{const ahora=new Date('2026-12-28T12:00:00Z');for(const nacimiento of ['2000-12-27','2000-12-29','2027-12-28','1900-12-28',null,'2001-02-29'])assert.equal(edadEnCumpleanos(nacimiento,ahora),null);});
test('límites de fecha de nacimiento y edad',()=>{const ahora=new Date('2026-12-28T12:00:00Z');assert.equal(nacimientoValido('1906-12-28',ahora),true);assert.equal(edadEnCumpleanos('1906-12-28',ahora),120);assert.equal(nacimientoValido('1905-12-28',ahora),false);assert.equal(edadEnCumpleanos('2026-12-28',ahora),0);assert.equal(nacimientoValido('2026-12-29',ahora),false);});
