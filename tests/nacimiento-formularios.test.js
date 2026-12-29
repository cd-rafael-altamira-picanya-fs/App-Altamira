import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {edadNacimiento,nacimientoValido} from '../src/fecha-altamira.js';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const api=readFileSync(new URL('../api/historial-jugadores.js',import.meta.url),'utf8');
const hoy=new Date('2026-12-29T10:00:00Z');
test('edad exacta antes y después de cumplir años',()=>{
 assert.equal(edadNacimiento('2010-12-30',hoy),15);
 assert.equal(edadNacimiento('2010-12-29',hoy),16);
 assert.equal(edadNacimiento('2010-01-01',hoy),16);
});
test('fecha inválida, futura o vacía no produce edad',()=>{
 for(const fecha of ['', '2027-01-01','2010-02-29','2010-13-01','0000-01-01']){
  assert.equal(edadNacimiento(fecha,hoy),null);assert.equal(nacimientoValido(fecha,hoy),false);
 }
});
test('registro inicial y configuración incluyen fecha, con edad de solo lectura',()=>{
 assert.ok(app.includes('<SelectorNacimientoAltamira value={formFechaNacimiento}'));
 const configuracion=app.slice(app.indexOf("if (sesionIniciada && (forzarOnboarding"),app.indexOf('const volverPantallaAltamira'));
 assert.ok(configuracion.includes('Fecha de nacimiento *'));
 assert.ok(configuracion.includes('id="fecha-nacimiento-configuracion"'));
 assert.ok(configuracion.includes('id="edad-calculada-perfil" className="field-input" readOnly'));
 assert.ok(!configuracion.includes('onChange={(e) => setFormEdad(e.target.value)}'));
});
test('petición obligatoria pertenece al retorno autenticado, no al acceso',()=>{
 const modal=app.indexOf('aria-labelledby="fecha-nacimiento-obligatoria-titulo"');
 assert.ok(modal>app.indexOf('const volverPantallaAltamira'));
 assert.ok(app.includes('nacimientoPerfilActual?.completa === false'));
 assert.ok(app.includes('}, [claveNacimientoPerfil]);'));
});
test('guardado privado por ficha no sobrescribe fechas válidas y controla cambios de sesión',()=>{
 assert.ok(app.includes("perfilNacimientoRef.current !== clave"));
 assert.ok(app.includes('perfilId: id, fechaNacimiento, soloSiFalta: true'));
 assert.ok(api.includes("perfilData.authUid !== decoded.uid"));
 assert.ok(api.includes("req.body?.soloSiFalta===true&&anterior?.authUid===decoded.uid&&nacimientoValido(anterior.fechaNacimiento)"));
 assert.ok(api.includes("fechaRef = db.collection('fechas_nacimiento_privadas').doc(perfilId)"));
 assert.ok(api.includes('edadActual:completa?edadNacimiento(privada.fechaNacimiento):null'));
});
