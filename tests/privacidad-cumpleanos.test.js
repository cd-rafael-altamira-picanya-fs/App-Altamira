import test from 'node:test';
import assert from 'node:assert/strict';
import {puedeCompartirCumpleanos} from '../server/privacidad-cumpleanos.js';
const ahora=new Date('2026-12-28T12:00:00Z');
const perfil={authUid:'a',consentimientoCumpleanos:true};
test('adulto con consentimiento',()=>assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'a',fechaNacimiento:'2008-12-28'},ahora),true));
test('menor no publicado',()=>assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'a',fechaNacimiento:'2008-12-29'},ahora),false));
test('sin consentimiento o titularidad no publicado',()=>{assert.equal(puedeCompartirCumpleanos({...perfil,consentimientoCumpleanos:false},{authUid:'a',fechaNacimiento:'1990-12-28'},ahora),false);assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'b',fechaNacimiento:'1990-12-28'},ahora),false);});

test('menor requiere autorización específica, vigente y vinculada',()=>{
 const f={authUid:'a',fechaNacimiento:'2010-12-28',fechaVerificada:'2010-12-28'};
 const c={authUid:'a',fechaNacimientoVerificada:f.fechaNacimiento,estado:'vigente',finalidad:'felicitaciones_cumpleanos',evidenciaVerificada:true,fechaConsentimiento:'2026-01-01',fechaCaducidad:'2027-01-01'};
 assert.equal(puedeCompartirCumpleanos(perfil,f,ahora,c),true);
 for(const cambio of [{estado:'revocado'},{finalidad:'mentoria_deportiva'},{fechaCaducidad:'2026-12-27'},{authUid:'b'},{evidenciaVerificada:false}])assert.equal(puedeCompartirCumpleanos(perfil,f,ahora,{...c,...cambio}),false);
});

test('no publica fechas futuras ni edades imposibles',()=>{for(const fechaNacimiento of ['2030-01-01','1800-01-01','2001-02-29'])assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'a',fechaNacimiento},ahora),false);});

test('sin datos privados no se publica',()=>assert.equal(puedeCompartirCumpleanos(perfil,null,ahora),false));
test('sin perfil no se publica',()=>assert.equal(puedeCompartirCumpleanos(null,{authUid:'a',fechaNacimiento:'1990-12-28'},ahora),false));
test('consentimiento debe ser booleano explícito',()=>assert.equal(puedeCompartirCumpleanos({...perfil,consentimientoCumpleanos:'true'},{authUid:'a',fechaNacimiento:'1990-12-28'},ahora),false));

import {puedeCompartirCalendario} from '../server/privacidad-cumpleanos.js';
import {test as pruebaCalendario} from 'node:test';
import assertCalendario from 'node:assert/strict';
pruebaCalendario('calendario de menores exige finalidad específica y permiso vigente',()=>{const ahora=new Date('2026-12-28T12:00:00Z');const p={authUid:'u',consentimientoCumpleanos:true,consentimientoCalendarioCumpleanos:true};const f={authUid:'u',fechaNacimiento:'2012-01-01',fechaVerificada:'2012-01-01'};const a={estado:'vigente',finalidad:'calendario_cumpleanos',authUid:'u',fechaNacimientoVerificada:f.fechaNacimiento,evidenciaVerificada:true,fechaConsentimiento:'2026-01-01',fechaCaducidad:'2027-01-01'};assertCalendario.equal(puedeCompartirCalendario(p,f,ahora,a),true);assertCalendario.equal(puedeCompartirCalendario(p,f,ahora,{...a,finalidad:'felicitaciones_cumpleanos'}),false);assertCalendario.equal(puedeCompartirCalendario(p,f,ahora,{...a,estado:'revocado'}),false);assertCalendario.equal(puedeCompartirCalendario({...p,consentimientoCalendarioCumpleanos:false},f,ahora,a),false);});
