import test from 'node:test';
import assert from 'node:assert/strict';
import {FORMATO_CERTIFICADO,felicitacionReconocimiento,nombreArchivoReconocimiento} from '../src/certificados-reconocimientos.js';
test('formato DIN A4 con cuatro márgenes de 5 mm',()=>{assert.equal(FORMATO_CERTIFICADO.anchoMm,210);assert.equal(FORMATO_CERTIFICADO.altoMm,297);assert.equal(FORMATO_CERTIFICADO.margenMm,5);});
test('felicitaciones diferenciadas y nombres seguros',()=>{assert.notEqual(felicitacionReconocimiento('Primer gol'),felicitacionReconocimiento('Respeto'));assert.equal(nombreArchivoReconocimiento('Superación / 2026'),'Altamira-Superacion-2026');assert.equal(nombreArchivoReconocimiento(''),'Altamira-reconocimiento');});

test('limita nombres largos',()=>{assert.ok(nombreArchivoReconocimiento('a'.repeat(500)).length<=129);});
