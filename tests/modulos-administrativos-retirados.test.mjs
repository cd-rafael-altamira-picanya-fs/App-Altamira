import test from 'node:test';
import assert from 'node:assert/strict';
import {peticionAdministrativaRetirada,avisoEconomicoRetirado} from '../server/modulos-administrativos-retirados.js';
test('retira las consultas y mutaciones administrativas sin borrar históricos',()=>{
 for(const area of ['cuotas','renovaciones','documentacion_jugadores','documentos','actas','colaboradores','economia','agenda']){
  assert.equal(peticionAdministrativaRetirada({method:'GET',query:{tipo:'gestion-directiva',area}}),true);
  for(const action of ['guardar-registro-directiva','archivar-registro-directiva','recuperar-registro-directiva'])assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action,area}}),true);
 }
 assert.equal(peticionAdministrativaRetirada({method:'GET',query:{tipo:'tareas-directiva'}}),true);
 for(const action of ['crear-tarea-directiva','actualizar-tarea-directiva','estado-tarea-directiva','archivar-tarea-directiva','preparar-confirmacion-cuotas-familiar','aceptar-confirmacion-cuotas-familiar'])assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action}}),true);
});
test('protege todas las funciones deportivas, familiares y de comunicación',()=>{
 for(const area of ['movimientos_jugadores','disponibilidad_deportiva','inventario','planificacion_temporada','informes_pospartido','minutos_jugadores','evaluaciones_trimestrales','analisis_rivales','planes_entrenamiento','sanciones_federativas','incidencias','botiquines','seguro_deportivo']){
  assert.equal(peticionAdministrativaRetirada({method:'GET',query:{tipo:'gestion-directiva',area}}),false);
  assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action:'guardar-registro-directiva',area}}),false);
 }
 for(const action of ['registrar-ficha-jugador','preparar-confirmacion-deporte-familiar','aceptar-confirmacion-deporte-familiar','resolver-solicitud-familiar'])assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action}}),false);
 assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action:'registrar-solicitud-autorizacion-familiar',finalidad:'comunicaciones_deportivas'}}),false);
 assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action:'registrar-solicitud-autorizacion-familiar',finalidad:'comunicaciones_economicas'}}),true);
 for(const accion of ['recordatorio_cuota','programar_recordatorios_cuotas'])assert.equal(avisoEconomicoRetirado({method:'POST',body:{accion}}),true);
 assert.equal(avisoEconomicoRetirado({method:'POST',body:{accion:'publicar_cambio_partido'}}),false);
});

test('bloquea parámetros repetidos convertibles en las rutas retiradas',()=>{
 assert.equal(peticionAdministrativaRetirada({method:'GET',query:{tipo:['gestion-directiva'],area:['cuotas']}}),true);
 assert.equal(peticionAdministrativaRetirada({method:'POST',body:{action:['guardar-registro-directiva'],area:['cuotas']}}),true);
 assert.equal(peticionAdministrativaRetirada({method:'GET',query:{tipo:['tareas-directiva']}}),true);
 assert.equal(avisoEconomicoRetirado({method:'POST',body:{accion:['recordatorio_cuota']}}),true);
});
