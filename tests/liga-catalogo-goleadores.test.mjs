import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fichaCatalogoGoleador, premiosCatalogoConfirmados} from '../src/plantilla-integral.js';

const categoria='Promoción Valenta ♀';
const ficha=Object.freeze({id:'catalogo-5',soloCatalogo:true,categoria,nombre:'Ana Pérez Ejemplo',dorsal:5});
const origen=Object.freeze({nombre:'Perez Ejemplo, Ana',dorsal:'',categoria,goles:4});
const alineacion={titulares:[],suplentes:[{nombre:'ANA PEREZ EJEMPLO',dorsal:'05'}]};
const gol={nombre:origen.nombre,minutos:'3, 5, 11, 17'};
const partido={categoria:'Promoción Valenta',codActa:'2001',fecha:'2026-11-01',estado:'jugados',
 fuenteActa:'Acta oficial FFCV',condicion:'visitante',visitante:'C.D. Rafael Altamira Picanya',local:'Club rival',
 resultado:'0 - 4',goleadores:{local:[],visitante:[gol]},actaVisitante:alineacion};
const buscar=(jugador=origen,lista=[ficha],partidos=[partido])=>fichaCatalogoGoleador(jugador,lista,partidos);

test('Liga conserva los cuatro goles y ve los mismos tres reconocimientos que Plantilla sin cuenta',()=>{
 const j=buscar();
 assert.equal(j.id,ficha.id);
 assert.equal(j.dorsal,5);
 assert.equal(j.actaOrigen.dorsal,5);
 assert.equal(j.actaOrigen.goles,4);
 assert.ok(j.soloActa&&j.soloCatalogo);
 const premios=[1,2,3].map(id=>({id,medallaId:'merito-'+id,jugadorNombre:ficha.nombre,categoria,dorsal:'05'}));
 const registros=[...premios,premios[0],{...premios[0],id:4,privado:true},{...premios[0],id:5,retirado:true},
  {...premios[0],id:6,dorsal:7},{...premios[0],id:7,categoria:'Juvenil'}];
 assert.deepEqual(premiosCatalogoConfirmados(registros,j,[ficha]),premios);
 assert.deepEqual(premiosCatalogoConfirmados(registros,j,[ficha]),premiosCatalogoConfirmados(registros,ficha,[ficha]));
 assert.equal(origen.dorsal,'');
});
test('Copa Valenta admite la plantilla de Liga, pero exige pruebas en Copa',()=>{
 const copa={...origen,categoria:'Copa Valenta ♀'};
 assert.equal(buscar(copa),null);
 assert.equal(buscar(copa,[ficha],[{...partido,categoria:copa.categoria}])?.id,ficha.id);
});
test('valida también el dorsal del titular que juega en casa',()=>{
 const casa={...partido,local:partido.visitante,visitante:partido.local,condicion:'local',resultado:'4-0',
  actaLocal:{titulares:alineacion.suplentes},actaVisitante:null,goleadores:{local:[gol],visitante:[]}};
 assert.equal(buscar({...origen,dorsal:'#05'},[ficha],[casa])?.id,ficha.id);
});
test('no sustituye perfiles registrados ni mezcla homónimos, dorsales repetidos o identidades pendientes',()=>{
 for(const extra of [{nombre:'Otra Persona'},{dorsal:9},{soloCatalogo:false}])
  assert.equal(buscar(origen,[ficha,{...ficha,id:'otra',...extra}]),null);
 for(const cambio of [{soloCatalogo:false},{identidadPendiente:true},{rol:'entrenador'},{categoria:'Juvenil'}])
  assert.equal(buscar(origen,[{...ficha,...cambio}]),null);
});
test('no resuelve por un nombre incompleto ni por un dorsal ambiguo o incompatible',()=>{
 for(const cambio of [{nombre:'Ana'},{dorsal:'6'},{dorsalAmbiguo:true},{motivoIdentidadDeportiva:'ambiguo'},{jugadorId:'otro'}])
  assert.equal(buscar({...origen,...cambio}),null);
});
test('rechaza la alineación rival, las actas en conflicto y los marcadores sin contrastar',()=>{
 for(const cambio of [{local:partido.visitante},{visitante:'Club rival'},{actaVisitante:null},{conflictoCopiasActa:true},
    {estado:'aplazado'},{fuenteActa:'manual'},{resultado:'0-3'},{goleadoresContrastadosFfcv:false},{categoria:'Juvenil'},
    {actaVisitante:{titulares:[...alineacion.suplentes,{nombre:'Otra Persona',dorsal:5}]}}])
  assert.equal(buscar(origen,[ficha],[{...partido,...cambio}]),null);
 assert.equal(buscar(origen,[ficha],[]),null);
});
test('una segunda acta con otro dorsal impide atribuir los méritos',()=>{
 const otra={...partido,codActa:'2002',goleadores:{local:[],visitante:[{...gol,dorsal:8}]}};
 assert.equal(buscar(origen,[ficha],[partido,otra]),null);
 assert.equal(buscar(origen,[ficha],[otra,partido]),null);
});
