import test from 'node:test';
import assert from 'node:assert/strict';
import {puedeCompartirCumpleanos} from '../server/privacidad-cumpleanos.js';
const ahora=new Date('2026-12-28T12:00:00Z');
const perfil={authUid:'a',consentimientoCumpleanos:true};
test('adulto con consentimiento',()=>assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'a',fechaNacimiento:'2008-12-28'},ahora),true));
test('menor no publicado',()=>assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'a',fechaNacimiento:'2008-12-29'},ahora),false));
test('sin consentimiento o titularidad no publicado',()=>{assert.equal(puedeCompartirCumpleanos({...perfil,consentimientoCumpleanos:false},{authUid:'a',fechaNacimiento:'1990-12-28'},ahora),false);assert.equal(puedeCompartirCumpleanos(perfil,{authUid:'b',fechaNacimiento:'1990-12-28'},ahora),false);});
