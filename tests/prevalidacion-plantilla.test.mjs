import test from 'node:test';
import assert from 'node:assert/strict';
import {datosPrevalidacion,compararInscripcionInterna} from '../server/prevalidacion-plantilla.js';
const solicitud=datosPrevalidacion({categoria:'Juvenil ♂',dorsal:5,posicion:'Portero/a'});
const ficha={rol:'Jugador',nombre:'Jugador Ejemplo',categoria:'Juvenil ♂',dorsal:'5',correo:'familia@example.invalid',posicion:'Portero/a'};
const cat={nombre:'Ejemplo Jugador',categoria:'Juvenil ♂',dorsal:'5',posicion:'Portero/a',soloCatalogo:true};
const args={solicitud,nombrePerfil:ficha.nombre,correoVerificado:ficha.correo,uid:'uid',plantilla:[ficha],catalogo:[cat]};
test('coincidencia completa con correo previamente registrado solo prevalida',()=>{assert.equal(solicitud.posicion,'Portero/a');assert.deepEqual(compararInscripcionInterna(args),{estado:'datos-coinciden'});});
test('rechaza dorsal, categoría, posición y nombre incorrectos',()=>{for(const sol of [{...solicitud,dorsal:'6'},{...solicitud,categoria:'alevin|m'},{...solicitud,posicion:'Ala'}])assert.equal(compararInscripcionInterna({...args,solicitud:sol}).estado,'no-confirmada');assert.equal(compararInscripcionInterna({...args,nombrePerfil:'Otro Jugador'}).estado,'no-confirmada');});
test('rechaza correo sin vínculo anterior, UID ajeno e identidades ambiguas',()=>{assert.equal(compararInscripcionInterna({...args,correoVerificado:'otro@example.invalid'}).estado,'no-confirmada');assert.equal(compararInscripcionInterna({...args,plantilla:[{...ficha,authUid:'otro'}]}).estado,'no-confirmada');assert.equal(compararInscripcionInterna({...args,catalogo:[cat,{...cat,nombre:'Otra Persona'}]}).estado,'no-confirmada');});
test('rechaza posición desconocida, nombre parcial y fichas en revisión',()=>{assert.equal(datosPrevalidacion({categoria:'Juvenil',dorsal:5,posicion:'Desconocida'}),null);assert.equal(compararInscripcionInterna({...args,catalogo:[{...cat,identidadPendiente:true}]}).estado,'no-confirmada');assert.equal(compararInscripcionInterna({...args,catalogo:[{...cat,posicion:''}]}).estado,'no-confirmada');});


test('la categoría normalizada puede volver del selector sin cambiar de equipo',()=>{
 assert.deepEqual(datosPrevalidacion({...solicitud}),solicitud);
 assert.equal(datosPrevalidacion({...solicitud,categoria:'juvenil|m|f'}),null);
});
test('una ficha de cuenta en revisión nunca autoriza automáticamente el alta',()=>{
 for(const bandera of ['identidadPendiente','posicionEnRevision'])assert.equal(compararInscripcionInterna({...args,plantilla:[{...ficha,[bandera]:true}]}).estado,'no-confirmada');
});
