import test from 'node:test';
import { ordenarPlantillaIntegral } from '../src/plantilla-integral.js';
import { fotosCatalogoPlantilla, prepararLoteValenta } from '../server/fotos-valenta.js';
import assert from 'node:assert/strict';
import { consolidarPlantillasAltamira, leerCatalogoPlantillas } from '../server/plantillas-altamira.js';
const oficial={fuenteActa:'Acta oficial FFCV',fecha:'2026-12-01',categoria:'Promoción Valenta ♀',local:'CD Rafael Altamira',visitante:'Otro club',actaLocal:{plantillaFederativa:[{nombre:'Persona Prueba Completa',dorsal:99,posicion:'Cierre',dni:'no'}]},actaVisitante:{plantillaFederativa:[{nombre:'Rival Prueba',dorsal:98}]}};
test('incluye plantillas y convocatorias propias sin exponer datos privados o rivales',()=>{
 const r=consolidarPlantillasAltamira({partidos:[oficial],categoria:'promocion valenta|f'});
 assert.equal(r.length,1);assert.equal(r[0].nombre,'Persona Prueba Completa');assert.equal(r[0].posicion,'Cierre');assert.equal(r[0].dorsal,'99');assert.equal(r[0].dni,undefined);assert.equal(r[0].soloCatalogo,true);
});
test('omite temporadas pasadas, fuentes manuales y categorías fuera del alcance',()=>{
 assert.equal(consolidarPlantillasAltamira({partidos:[{...oficial,fecha:'2025-12-01'},{...oficial,fuenteActa:'manual'}],categoria:'promocion valenta|f'}).length,0);
 assert.equal(consolidarPlantillasAltamira({partidos:[oficial],categoria:'juvenil|m'}).some(j=>j.nombre===oficial.actaLocal.plantillaFederativa[0].nombre),false);
});
test('no duplica una ficha de plantilla por orden de nombre, acentos o mayúsculas',()=>{
 const r=consolidarPlantillasAltamira({partidos:[oficial],fichas:[{nombre:'Completa Persona Prúeba',categoria:oficial.categoria,dorsal:'99'}],categoria:oficial.categoria});
 assert.equal(r.length,0);
});
test('no confunde dos jugadores con el mismo dorsal ni concede acceso',()=>{
 const r=consolidarPlantillasAltamira({partidos:[{...oficial,actaLocal:{plantillaFederativa:[...oficial.actaLocal.plantillaFederativa,{nombre:'Otra Persona',dorsal:99}]}}],categoria:oficial.categoria});
 assert.equal(r.length,2);assert.ok(r.every(j=>j.identidadPendiente&&j.dorsal===''&&j.authUid===undefined));
});
test('el lote del club no filtra contactos, fotos ni identidades retiradas',()=>{
 const r=consolidarPlantillasAltamira({lotes:{valenta:[{nombre:'Otra Persona',dorsal:98,activa:true,foto:'privado',correo:'no'},{nombre:'Retirada Persona',dorsal:97,activa:false}]},categoria:oficial.categoria});
 assert.equal(r.length,1);assert.equal(r[0].foto,undefined);assert.equal(r[0].correo,undefined);
});

test('rellena posición de ficha existente sin duplicar ni modificar datos originales',()=>{
 const ficha={id:'j1',nombre:'Completa Persona Prúeba',categoria:oficial.categoria,dorsal:'099',posicion:'Sin asignar'};
 const r=consolidarPlantillasAltamira({partidos:[oficial],fichas:[ficha],categoria:oficial.categoria,incluirFichas:true});
 assert.equal(r.length,1);assert.equal(r[0].id,'j1');assert.equal(r[0].posicion,'Cierre');assert.equal(r[0].posicionOrigen,'catalogo-altamira');assert.equal(ficha.posicion,'Sin asignar');
});
test('conserva posición existente ante discrepancias y marca revisión',()=>{
 const ficha={id:'j1',nombre:'Completa Persona Prúeba',categoria:oficial.categoria,dorsal:'99',posicion:'Ala'};
 const [r]=consolidarPlantillasAltamira({partidos:[oficial],fichas:[ficha],categoria:oficial.categoria,incluirFichas:true});
 assert.equal(r.posicion,'Ala');assert.equal(r.posicionEnRevision,true);
});
test('no transfiere posiciones por dorsal incorrecto ni nombres ambiguos',()=>{
 const ficha={id:'j1',nombre:'Completa Persona Prúeba',categoria:oficial.categoria,dorsal:'98',posicion:''};
 const [r]=consolidarPlantillasAltamira({partidos:[oficial],fichas:[ficha],categoria:oficial.categoria,incluirFichas:true});
 assert.equal(r.posicion,'');assert.equal(r.posicionEnRevision,true);
 const [x,y]=consolidarPlantillasAltamira({partidos:[oficial],fichas:[{...ficha,dorsal:'99'},{...ficha,id:'j2',dorsal:'99'}],categoria:oficial.categoria,incluirFichas:true});
 assert.ok(x.posicionEnRevision&&y.posicionEnRevision);assert.equal(x.posicion,'');
});

test('archivo parcial conserva los registros consultados y no asegura cobertura completa',async()=>{
 const docs=[{data:()=>oficial},...Array.from({length:200},()=>({data:()=>({})}))];
 const db={collection:col=>col==='partidos'?{where:()=>({limit:()=>({get:async()=>({size:docs.length,docs})})})}:{doc:()=>({get:async()=>({exists:false,data:()=>undefined})})}};
 const r=await leerCatalogoPlantillas(db,[],oficial.categoria,{}, {incluirFichas:true,conCobertura:true});
 assert.equal(r.plantilla.length,1);assert.equal(r.cobertura.actas,'parcial');assert.equal(r.cobertura.categorias[0].datosCompletos,1);assert.equal(r.cobertura.categorias[0].lote,'sin-lote');
});
test('fallo de archivo y lotes se comunica sin inventar cobertura',async()=>{
 const db={collection:()=>({where:()=>({limit:()=>({get:async()=>{throw Error('offline')}})}),doc:()=>({get:async()=>{throw Error('offline')}})})};
 const r=await leerCatalogoPlantillas(db,[],oficial.categoria,{}, {conCobertura:true});
 assert.equal(r.cobertura.actas,'no-disponible');assert.equal(r.cobertura.categorias[0].lote,'no-disponible');assert.equal(r.plantilla.length,0);
});


test('Copa Valenta alimenta la misma plantilla sin crear otra categoría ni incluir rivales',()=>{
 const copa={...oficial,categoria:'Copa Valenta ♀'};
 const r=consolidarPlantillasAltamira({partidos:[copa],categoria:'promocion valenta|f'});
 assert.equal(r.length,1);assert.equal(r[0].categoria,'Promoción Valenta ♀');assert.equal(r[0].posicion,'Cierre');
});
test('un alias autorizado del lote identifica la ficha existente incluso sin dos filas en el catálogo',()=>{
 const ficha={id:'j1',rol:'Jugador',nombre:'Nombre Apellido',categoria:oficial.categoria,dorsal:'99',posicion:''};
 const lote={activa:true,nombre:'Persona Prueba Completa',nombreFederativo:'Nombre Apellido',dorsal:99};
 const [r,...extras]=consolidarPlantillasAltamira({partidos:[oficial],fichas:[ficha],lotes:{valenta:[lote]},categoria:oficial.categoria,incluirFichas:true});
 assert.equal(extras.length,0);assert.equal(r.id,ficha.id);assert.equal(r.posicion,'Cierre');
 const otro=consolidarPlantillasAltamira({partidos:[oficial],fichas:[{...ficha,dorsal:'98'}],lotes:{valenta:[lote]},categoria:oficial.categoria,incluirFichas:true});
 assert.equal(otro.length,2);assert.equal(otro[0].posicion,'');
});
test('el catálogo ignora fechas imposibles, filas nulas y convocatorias mal formadas',()=>{
 const r=consolidarPlantillasAltamira({partidos:[null,{...oficial,fecha:'2026-02-31'},{...oficial,fecha:'2026-11-31'},{...oficial,actaLocal:{plantillaFederativa:[null,...oficial.actaLocal.plantillaFederativa],titulares:{},suplentes:null}}],categoria:oficial.categoria});
 assert.equal(r.length,1);assert.equal(r[0].dorsal,'99');
});

test('recupera posición explícita de filas archivadas sin clasificar y portero acreditado',()=>{
 const partido={...oficial,actaLocal:{sinClasificar:[
  {nombre:'Persona Prueba Completa',dorsal:99,posicion:'Cierre'},
  {nombre:'Portero Prueba Completo',dorsal:90,portero:true},
  {nombre:'Insignia Prueba Completa',dorsal:91,badge:'PT'},
  {nombre:'Dorsal Prueba Completo',dorsal:1},
 ]}};
 const r=consolidarPlantillasAltamira({partidos:[partido],categoria:oficial.categoria});
 assert.equal(r.length,4);
 assert.equal(r.find(j=>j.dorsal==='99').posicion,'Cierre');
 assert.equal(r.find(j=>j.dorsal==='90').posicion,'Portero/a');
 assert.equal(r.find(j=>j.dorsal==='91').posicion,'Portero/a');
 assert.equal(r.find(j=>j.dorsal==='1').posicion,'');
 assert.ok(r.every(j=>j.soloCatalogo&&j.authUid===undefined&&j.participacion===undefined));
});
test('no confirma posiciones contradictorias ni las transfiere a una ficha existente',()=>{
 const partido={...oficial,actaLocal:{plantillaFederativa:[
  {nombre:'Persona Prueba Completa',dorsal:99,posicion:'Cierre',portero:true},
  {nombre:'Otras Pruebas Completas',dorsal:98,funcionesEnRevision:['portero']},
 ]}};
 const r=consolidarPlantillasAltamira({partidos:[partido],categoria:oficial.categoria});
 assert.equal(r.length,2);assert.ok(r.every(j=>j.posicion===''&&j.posicionEnRevision&&j.identidadPendiente));
 const ficha={id:'j1',rol:'Jugador',nombre:'Persona Prueba Completa',categoria:oficial.categoria,dorsal:'99',posicion:''};
 const [x]=consolidarPlantillasAltamira({partidos:[partido],fichas:[ficha],categoria:oficial.categoria,incluirFichas:true});
 assert.equal(x.posicion,'');assert.equal(x.posicionEnRevision,true);
 assert.equal(ficha.posicionEnRevision,undefined);
});

test('Alevín conserva fotos, dorsales y posiciones independientes de los dos Rubén',async()=>{
 const categoria='Alevín ♂';
 const foto=d=>{const b=Buffer.alloc(32);b.write('RIFF');b.writeUInt32LE(24,4);b.write('WEBP',8);b[20]=d;return 'data:image/webp;base64,'+b.toString('base64')};
 for(const nombre of ['RUBEN LAYUNTA ORTEGA','Ruben La Yunta Ortega','LAYUNTA ORTEGA, RUBÉN','RUBEN LAY\u200bUNTA ORTEGA']){
  const lote=prepararLoteValenta([{nombre,dorsal:'04',foto:foto(4)},{nombre:'Rubén',dorsal:7,pendienteIdentidad:true,foto:foto(7)}],'alevin');
  const db={collection:()=>({where:()=>({limit:()=>({get:async()=>({docs:[],size:0})})}),doc:()=>({get:async()=>({exists:true,data:()=>({registros:lote})})})})};
  const {plantilla,cobertura}=await leerCatalogoPlantillas(db,[],categoria,{}, {incluirFichas:true,conCobertura:true});
  const c=cobertura.categorias[0];
  assert.deepEqual([c.fichas,c.datosCompletos,c.pendientes],[16,11,5]);
  const filas=ordenarPlantillaIntegral(plantilla).filter(j=>/rub/i.test(j.nombre));
  assert.deepEqual(filas.map(j=>[j.nombre,j.dorsal,j.posicion]),[['Rubén Layunta Ortega','4','Cierre'],['RUBEN','7','Pivot']]);
  const fotos=fotosCatalogoPlantilla(lote,[],'alevin');
  assert.equal(fotos.find(f=>f.id==='ruben layunta ortega|4').foto,foto(4));
  assert.equal(fotos.find(f=>f.id==='ruben|7').foto,foto(7));
  assert.equal(fotos.some(f=>f.id==='ruben|4'),false);
 }
});
test('la fila antigua sin dorsal se excluye solo del listado y conserva su identificador',()=>{
 const categoria='Alevín ♂';
 const fichas=[Object.freeze({id:'cierre',nombre:'Rubén Layunta Ortega',categoria,dorsal:'',posicion:'Cierre'}),
               Object.freeze({id:'antigua',nombre:'RUBEN LAYUNTA ORTEGA',categoria,dorsal:'',posicion:''})];
 const resultado=consolidarPlantillasAltamira({fichas,categoria,incluirFichas:true});
 assert.deepEqual(resultado.filter(j=>!j.soloCatalogo).map(j=>[j.id,j.dorsal]),[['cierre',''],['antigua','']]);
 const lista=ordenarPlantillaIntegral(resultado);
 assert.equal(lista.length,16);
 assert.equal(lista.find(j=>j.dorsal==='4').id,'cierre');
 assert.equal(lista.find(j=>j.dorsal==='7').nombre,'RUBEN');
 const otra=consolidarPlantillasAltamira({fichas:[fichas[0],{...fichas[1],posicion:'Ala'}],categoria,incluirFichas:true});
 assert.equal(ordenarPlantillaIntegral(otra).length,17);
 const conflicto=consolidarPlantillasAltamira({categoria,lotes:{alevin:[{activa:true,dorsal:4,nombre:'Rubén Otro Apellido'}]}});
 assert.equal(conflicto.filter(j=>!j.dorsal&&j.identidadPendiente).length,2);
});
