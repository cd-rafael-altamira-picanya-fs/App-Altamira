import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {partidosParaPremios,candidatosActa,nombreUnicoActas,datosEscolaresParaFirma,separarNombresDorsal,dorsalExactoEnActa} from '../server/actas-premios-ffcv.js';
import {extraerEvidenciaRecord} from '../server/records-altamira.js';
import {conservarPendientes,hitosLocales,fichaPremios,integrarFicha,evidenciasPremios,recuperarEvidenciasJugador,recuperarEvidenciasClub} from '../src/premios-federativos.js';
import {categoriaConvocatoria as cat} from '../server/convocatorias.js';

const categoria='Promoción Valenta ♀', temporada='2026/27';
const j={nombre:'ANA MARÍA PRUEBA RUIZ',dorsal:'5',categoria};
const base={categoria,estado:'jugados',fecha:'2026-10-12',resultado:'4-0',condicion:'local',cod_acta:'42'};
const datos={version:1,codigoActa:'42',resultado:'4-0',actaLocal:{titulares:[j]},actaVisitante:{titulares:[]},
  equiposOficiales:{local:'C.D. Rafael Altamira',visitante:'Rival'},metadatos:{fecha:'12/10/2026'},
  goleadores:{local:[{...j,minutos:'1,2,3,4'}],visitante:[]}};
const clave='clave-ficticia-para-pruebas-locales'.repeat(2);
const firmar=d=>({datos:JSON.stringify(d),firma:createHmac('sha256',clave).update(JSON.stringify(d)).digest('hex')});
const copia=firmar(datos);
const leer=(p=base,entradas=[copia])=>partidosParaPremios([{data:()=>p}],entradas,clave)[0];
test('acta firmada y calendario permiten acreditar cuatro goles sin cuenta',()=>{
  const p=leer();
  assert.equal(extraerEvidenciaRecord(p,'valenta',temporada,'2026-12-26',j).goles,4);
  assert.deepEqual(candidatosActa(p),[{nombre:j.nombre,dorsal:'5'}]);
  assert.equal(base.goleadores,undefined);
});
test('descarta firma inválida, fecha, equipo, marcador, código o versiones incompatibles',()=>{
  for(const p of [leer(base,[{...copia,firma:'0'.repeat(64)}]),leer({...base,fecha:'2026-11-12'}),
    leer({...base,condicion:'visitante'}),leer({...base,resultado:'3-0'}),leer({...base,cod_acta:'43'}),
    leer(base,[copia,firmar({...datos,resultado:'5-0'})])])assert.equal(p.goleadores,undefined);
});
test('admite goleador inequívoco sin alineación y normaliza nombre de acta',()=>{
  const p=leer(base,[firmar({...datos,actaLocal:{}})]);
  assert.equal(candidatosActa(p)[0].nombre,j.nombre);
  assert.equal(nombreUnicoActas(['A. Prueba',j.nombre]),j.nombre);
  assert.equal(nombreUnicoActas(['Otra Persona',j.nombre]),'');
});
test('hitos por goles de las capturas, retiradas y actualizaciones repetidas',()=>{
  for(const [goles,total] of [[7,2],[4,1],[3,1],[0,0],[10,3],[20,5]]){
    const premios=hitosLocales(j,goles,temporada,[],cat);
    assert.equal(premios.length,total);
    assert.equal(hitosLocales(j,goles,temporada,premios,cat).length,0);
  }
  assert.equal(hitosLocales(j,4,temporada,[],cat,[]).length,0);
  assert.equal(hitosLocales({...j,motivoIdentidadDeportiva:'ambiguo'},4,temporada,[],cat).length,0);
  const [m]=hitosLocales(j,4,temporada,[],cat);
  assert.equal(hitosLocales(j,4,temporada,[{...m,retirado:true}],cat).length,0);
});
test('ficha de galería antes y después del registro, sin asignar homónimos',()=>{
  const [m]=hitosLocales(j,4,temporada,[],cat);
  assert.equal(fichaPremios(m,[],cat).soloActa,true);
  const alta={...j,id:'registro',dorsal:'#05',nombre:'Ana Prueba'};
  assert.equal(fichaPremios(m,[alta],cat).id,'registro');
  assert.equal(fichaPremios(m,[alta,{...alta,id:'otra'}],cat),null);
  assert.notEqual(fichaPremios(m,[{...alta,dorsal:8}],cat)?.id,'registro');
});
test('consulta individual conserva las otras fichas y sustituye el cálculo local',()=>{
  const [m]=hitosLocales(j,4,temporada,[],cat);
  const otra={id:'otra',jugadorId:'otro',medallaId:'primer-gol'};
  const prev={automaticas:[otra,m],registros:[]};
  const guardada={...m,id:'guardada',premioPersistido:true};
  const una=integrarFicha(prev,j,[guardada],cat);
  assert.deepEqual(integrarFicha(una,j,[guardada],cat).automaticas,[otra,guardada]);
});
test('consulta de categoría solo incluye copias firmadas únicas de la categoría',()=>{
  const p={evidenciaFirmada:copia};
  assert.deepEqual(evidenciasPremios({'valenta-1':{partidos:[p,p]},'juvenil-1':{partidos:[{evidenciaFirmada:firmar({})}]}},cat,categoria),[copia]);
});
test('la galería conserva el cálculo solo hasta guardar o retirar la medalla',()=>{
  const [m]=hitosLocales(j,4,temporada,[],cat);
  const datos={registros:[],automaticas:[],temporadaActual:temporada};
  assert.deepEqual(conservarPendientes([m],datos,cat),[m]);
  const retirada={...m,id:'guardada',archivado:true};
  assert.deepEqual(conservarPendientes([m],{...datos,automaticas:[retirada]},cat),[retirada]);
});

test('acta firmada con metadatos completos permite reconocer las cinco competiciones sin calendario compartido',()=>{
  const casos=[
    ['Campionat Benjamí Futsal Escolar','Grup 4','Benjamín ♂'],
    ['Campionat Aleví Futsal Escolar','Grup 4','Alevín ♂'],
    ['2ª Juvenil Futsal','Grupo 3','Juvenil ♂'],
    ['Lliga Promoció Valenta Futsal','Grup 2','Promoción Valenta ♀'],
    ['V La Nostra Copa Valenta Futsal','Grup 2','Copa Valenta ♀']
  ];
  for(const [competicion,grupo,categoria] of casos){
    const metadatos={competicion,grupo,fecha:'12/10/2026',jornada:'2',temporada:'2026/27'};
    const escolar=/Benjamín|Alevín/.test(categoria);
    const evidencia=firmar(escolar?datosEscolaresParaFirma('42',{...datos,resultado:'0-0',goleadores:null},{...metadatos,resultadoCalendario:'0-0'}):{...datos,metadatos});
    const p=partidosParaPremios([], [evidencia],clave);
    assert.equal(p.length,1,categoria);assert.equal(p[0].categoria,categoria);assert.equal(p[0].rival,'Rival');
  }
});
test('sin calendario exige firma, categoría, grupo, fecha y equipos verificables; no reemplaza contradicciones',()=>{
  const d={...datos,metadatos:{competicion:'Lliga Promoció Valenta Futsal',grupo:'Grup 2',fecha:'12/10/2026',jornada:'2',temporada:'2026/27'}};
  for(const entrada of [
    {...firmar(d),firma:'0'.repeat(64)},
    firmar({...d,metadatos:{...d.metadatos,grupo:'Grup 8'}}),
    firmar({...d,metadatos:{...d.metadatos,competicion:''}}),
    firmar({...d,metadatos:{...d.metadatos,fecha:'12/10/2025'}}),
    firmar({...d,equiposOficiales:{local:'Otro club',visitante:'Rival'}})
  ])assert.deepEqual(partidosParaPremios([], [entrada],clave),[]);
  assert.equal(partidosParaPremios([], [firmar(d),firmar({...d,metadatos:{...d.metadatos,fecha:'13/10/2026'}})],clave).length,0);
  assert.equal(partidosParaPremios([{data:()=>({...base,resultado:'3-0'})}], [firmar(d)],clave).length,1);
});

test('calendario oficial con grupos escritos Grup - y Grupo - se acredita en cinco competiciones',()=>{
  const casos=[
    ['Campionat Benjamí Futsal Escolar','Grup - 4','Benjamín ♂'],
    ['Campionat Aleví Futsal Escolar','Grup - 4','Alevín ♂'],
    ['2ª Juvenil Futsal','Grupo - 3','Juvenil ♂'],
    ['Lliga Promoció Valenta Futsal','Grup - 2','Promoción Valenta ♀'],
    ['V La Nostra Copa Valenta Futsal','Grup - 2','Copa Valenta ♀']
  ];
  for(const [competicion,grupo,categoria] of casos){
    const metadatos={competicion,grupo,fecha:'12/10/2026',jornada:'2',temporada:'2026-2027'};
    const escolar=/Benjamín|Alevín/.test(categoria);
    const evidencia=firmar(escolar?datosEscolaresParaFirma('42',{...datos,resultado:'0-0',goleadores:null},{...metadatos,resultadoCalendario:'0-0'}):{...datos,metadatos});
    assert.equal(partidosParaPremios([], [evidencia],clave)[0]?.categoria,categoria);
  }
});
test('refresca solo las actas del jugador seleccionado, incluyendo copa, y sustituye evidencia anterior',async()=>{
  const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[♂♀]/g,'').trim().replace(/^valenta$/,'promocion valenta');
  const partido={codActa:'42',jornada:2,estado:'jugado',local:'C.D. Rafael Altamira',visitante:'Rival',actaLocal:{titulares:[],suplentes:[j]},evidenciaFirmada:copia};
  const otra={...partido,codActa:'43',actaLocal:{titulares:[{nombre:'OTRA PERSONA',dorsal:8}]},evidenciaFirmada:null};
  const copa={...partido,codActa:'44',evidenciaFirmada:null};
  const visitas=[],progreso=[];
  const nueva=firmar({...datos,metadatos:{competicion:'Lliga Promoció Valenta Futsal',grupo:'Grup - 2',fecha:'12/10/2026',jornada:'2'}});
  const resultado=await recuperarEvidenciasJugador({'valenta-2':{partidos:[partido,otra]},'copa-2':{partidos:[copa]},'juvenil-2':{partidos:[{...partido,codActa:'45'}]}},normal,j,{
    progreso:(n,total)=>progreso.push([n,total]),
    consultar:async url=>{const q=new URL(url,'https://pruebas.invalid').searchParams;visitas.push(q.get('codActa'));assert.equal(q.get('verificarPremios'),'1');return {ok:true,json:async()=>({ok:true,codigoActa:q.get('codActa'),calendarioPremiosVerificado:true,evidenciaFirmada:q.get('codActa')==='42'?nueva:firmar({...datos,codigoActa:'44'})})};}
  });
  assert.deepEqual(visitas.sort(),['42','44']);
  assert.equal(resultado.verificadas,2);assert.equal(resultado.evidencias.length,2);
  assert.ok(resultado.evidencias.some(e=>e.firma===nueva.firma));assert.ok(!resultado.evidencias.some(e=>e.firma===copia.firma));
  assert.deepEqual(progreso.at(-1),[2,2]);
});

test('reutiliza actas firmadas con metadatos completos y no vuelve a consultar FFCV',async()=>{
  const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[♂♀]/g,'').trim().replace(/^valenta$/,'promocion valenta');
  const completa=firmar({...datos,codigoActa:'9876',metadatos:{competicion:'Lliga Promoció Valenta Futsal',grupo:'Grup - 2',fecha:'12/10/2026',jornada:'2',temporada:'2026-2027'}});
  const p={codActa:'9876',jornada:2,estado:'jugado',fecha:'2026-10-12',resultado:'4 - 0',local:'C.D. Rafael Altamira',visitante:'Rival',actaLocal:{titulares:[j]},actaConsultadaEn:'revision-1'};
  const memoria=new Map(),storage={getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v)};
  const resultados={'valenta-2':{partidos:[p]}};
  let llamadas=0;
  const consultar=async()=>{llamadas++;return {ok:true,json:async()=>({ok:true,codigoActa:'9876',calendarioPremiosVerificado:true,evidenciaFirmada:completa})};};
  const primera=await recuperarEvidenciasJugador(resultados,normal,j,{consultar,storage});
  assert.equal(primera.verificadas,1);
  const segunda=await recuperarEvidenciasJugador(resultados,normal,j,{consultar,storage});
  assert.equal(segunda.reutilizadas,1);assert.equal(segunda.consultadas,0);assert.equal(llamadas,1);
  const tercera=await recuperarEvidenciasJugador({'valenta-2':{partidos:[{...p,actaConsultadaEn:'revision-2'}]}},normal,j,{consultar,storage});
  assert.equal(tercera.consultadas,1);assert.equal(llamadas,2);
  const cuarta=await recuperarEvidenciasJugador({'valenta-2':{partidos:[{...p,evidenciaFirmada:completa}]}},normal,j,{consultar,storage});
  assert.equal(cuarta.reutilizadas,1);assert.equal(llamadas,2);
});

test('la verificación del club consulta también los 0-0 escolares sin inventar goles',async()=>{
 const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[♂♀]/g,'').trim();
 const partido={jornada:2,estado:'jugado',fecha:'2026-10-12',resultado:'0-0',local:'C.D. Rafael Altamira',visitante:'Rival'};
 const filas=[{...partido,codActa:'7651',categoria:'Benjamín ♂'},{...partido,codActa:'7652',categoria:'Alevín ♂'},{...partido,codActa:'7653',categoria:'Alevín ♂',estado:'por-jugar'}];
 const vistos=[];
 const resultado=await recuperarEvidenciasClub({},normal,filas,{storage:null,consultar:async url=>{
  const q=new URL(url,'https://pruebas.invalid').searchParams; const codigo=q.get('codActa');vistos.push(codigo);
  const escolar=firmar(datosEscolaresParaFirma(codigo,{...datos,resultado:'0-0',goleadores:null,actaLocal:{titulares:[{nombre:'Jugador de Prueba',dorsal:7}],suplentes:[]}},{competicion:codigo==='7651'?'Campionat Benjamí Futsal Escolar':'Campionat Aleví Futsal Escolar',grupo:'Grup 4',fecha:'2026-10-12',jornada:'2',resultadoCalendario:'0-0'}));
  return {ok:true,json:async()=>({ok:true,codigoActa:codigo,calendarioPremiosVerificado:true,evidenciaFirmada:escolar})};
 }});
 assert.deepEqual(vistos.sort(),['7651','7652']);assert.equal(resultado.verificadas,2);
 const partidos=partidosParaPremios([],resultado.evidencias,clave);assert.equal(partidos.length,2);
 for(const p of partidos){
  const categoria=normal(p.categoria);
  const e=extraerEvidenciaRecord(p,categoria,'2026/27','2026-12-17',{nombre:'Jugador de Prueba',dorsal:7,categoria:p.categoria},{soloParticipacionEscolar:true});
  assert.equal(e?.participacion,'confirmada');assert.equal(e.goles,null);
 }
});

test('acta escolar parcial: se firma la alineación solo con calendario oficial y no los goles',()=>{
 const metadatos={competicion:'Campionat Benjamí Futsal Escolar',grupo:'Grup - 4',fecha:'12/10/2026',jornada:'2',temporada:'2026/27',resultadoCalendario:'0 - 0'};
 const jugador={nombre:'Jugador de Prueba',dorsal:7,categoria:'Benjamín ♂'};
 const lectura={resultado:'',equiposOficiales:{local:'C.D. Rafael Altamira',visitante:'Rival'},actaLocal:{titulares:[jugador]},actaVisitante:null,goleadores:null};
 const datosEscolar=datosEscolaresParaFirma('7654',lectura,metadatos);
 assert.ok(datosEscolar?.soloParticipacionEscolar);assert.equal(datosEscolar.goleadores,null);
 const p=partidosParaPremios([], [firmar(datosEscolar)],clave)[0];
 const e=extraerEvidenciaRecord(p,'benjamin','2026/27','2026-12-17',jugador,{soloParticipacionEscolar:true});
 assert.equal(e?.participacion,'confirmada');assert.equal(e.goles,null);assert.equal(e.gc,null);
 const previa={estado:'jugados',categoria:jugador.categoria,codActa:'7654',fecha:'2026-10-12',jornada:2,condicion:'local',rival:'Rival',resultado:'0-0',fuenteActa:'Acta oficial FFCV',goleadores:{local:[],visitante:[]}};
 const sustituida=partidosParaPremios([{data:()=>previa}],[firmar(datosEscolar)],clave)[0];
 assert.equal(sustituida.goleadores,null);assert.equal(sustituida.actaLocal.titulares.length,1);
 for(const conflicto of [{categoria:'Alevín ♂'},{rival:'Otro equipo'},{estado:'pendiente'},{jornada:1},{fecha:'2026-10-13'},{resultado:'1-0'}]){
  assert.equal(partidosParaPremios([{data:()=>({...previa,...conflicto})}],[firmar(datosEscolar)],clave)[0].actaLocal,undefined);
 }
 for(const m of [null,{...metadatos,grupo:'Grup 3'},{...metadatos,competicion:'2ª Juvenil Futsal'},{...metadatos,resultadoCalendario:'3-0'}])assert.equal(datosEscolaresParaFirma('7654',lectura,m),null);
 assert.equal(datosEscolaresParaFirma('7654',{...lectura,resultado:'3-0'},metadatos),null);
 assert.equal(datosEscolaresParaFirma('7654',{...lectura,actaLocal:null},metadatos),null);
 assert.equal(partidosParaPremios([], [firmar({...datosEscolar,goleadores:{local:[],visitante:[]}})],clave).length,0);
 assert.equal(partidosParaPremios([], [{...firmar(datosEscolar),firma:'0'.repeat(64)}],clave).length,0);
});
test('la caché escolar anterior sin evidencia de participación se vuelve a consultar',async()=>{
 const normal=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[♂♀]/g,'').trim();
 const partido={codActa:'7655',jornada:2,estado:'jugado',fecha:'2026-10-12',resultado:'0-0',local:'C.D. Rafael Altamira',visitante:'Rival',categoria:'Alevín ♂'};
 const m={competicion:'Campionat Aleví Futsal Escolar',grupo:'Grup - 4',fecha:'12/10/2026',jornada:'2',temporada:'2026/27',resultadoCalendario:'0-0'};
 const vieja=firmar({...datos,codigoActa:'7655',resultado:'0-0',goleadores:{local:[],visitante:[]},actaLocal:{titulares:[]},actaVisitante:{titulares:[]},metadatos:m});
 const nueva=firmar(datosEscolaresParaFirma('7655',{resultado:'0-0',equiposOficiales:datos.equiposOficiales,actaLocal:{titulares:[{nombre:'Jugador de Prueba',dorsal:7}]},goleadores:null},m));
 let llamadas=0;const opciones={storage:null,consultar:async()=>{llamadas++;return {ok:true,json:async()=>({ok:true,codigoActa:'7655',calendarioPremiosVerificado:true,evidenciaFirmada:nueva})}}};
 const primera=await recuperarEvidenciasClub({},normal,[{...partido,evidenciaFirmada:vieja}],opciones);
 assert.equal(primera.verificadas,1);assert.equal(primera.evidencias[0].firma,nueva.firma);
 const segunda=await recuperarEvidenciasClub({},normal,[{...partido,evidenciaFirmada:vieja}],opciones);
 assert.equal(segunda.reutilizadas,1);assert.equal(llamadas,1);
});

test('criterio Altamira: convocados escolares de acta firmada cuentan para participación sin certificar minutos',()=>{
 const metadatos={competicion:'Campionat Benjamí Futsal Escolar',grupo:'Grup 4',fecha:'2026-10-12',jornada:'2',temporada:'2026/27',resultadoCalendario:'0-0'};
 const j={nombre:'Jugador de Prueba',dorsal:7,categoria:'Benjamín ♂'};
 const suplente={nombre:'Otro Jugador Distinto',dorsal:8,categoria:j.categoria};
 const lesionado={nombre:'Tercero Jugador Prueba',dorsal:9,categoria:j.categoria};
 const lectura={resultado:'0-0',equiposOficiales:{local:'C.D. Rafael Altamira',visitante:'Rival'},actaLocal:{titulares:[{...j,participacion:'no_disputada'}],suplentes:[{...suplente,participacion:'no_disputada'},{...lesionado,minutosDisputados:0,participacion:'no_disputada'}]}};
 const d=datosEscolaresParaFirma('7656',lectura,metadatos);
 assert.ok(d?.criterioClubEscolar);
 const p=partidosParaPremios([], [firmar(d)],clave)[0];
 const e=j=>extraerEvidenciaRecord(p,'benjamin','2026/27','2026-12-17',j,{soloParticipacionEscolar:true});
 for(const persona of [j,suplente]){assert.equal(e(persona)?.criterioParticipacion,'convocatoria-club');assert.equal(e(persona)?.participacion,'confirmada');assert.equal(e(persona)?.goles,null);assert.equal(e(persona)?.gc,null);}
 assert.equal(e(lesionado),null);
 assert.equal(partidosParaPremios([], [firmar({...d,criterioClubEscolar:false})],clave).length,0);
 assert.equal(partidosParaPremios([{data:()=>p}],[],clave)[0].criterioClubEscolar,undefined);
 assert.equal(extraerEvidenciaRecord({...p,estado:'aplazado'},'benjamin','2026/27','2026-12-17',j,{soloParticipacionEscolar:true}),null);
});

test('un dorsal prestado no fusiona nombres completos y un nombre incompleto sigue en revisión',()=>{
 const a='Persona Apellido Uno',b='Otro Jugador Distinto';
 assert.deepEqual(separarNombresDorsal([a,b]),[{nombre:a,exacto:true},{nombre:b,exacto:true}]);
 assert.deepEqual(separarNombresDorsal(['Marcos']),[]);
 assert.deepEqual(separarNombresDorsal([a,'Persona']),[]);
 const p={condicion:'local',actaLocal:{titulares:[{nombre:a,dorsal:18}]}};
 assert.deepEqual(dorsalExactoEnActa(p,a),{estado:'exacto',dorsal:'18'});
 assert.deepEqual(dorsalExactoEnActa({...p,actaLocal:{titulares:[{nombre:a,dorsal:19}]}},a),{estado:'exacto',dorsal:'19'});
 assert.equal(dorsalExactoEnActa({...p,actaLocal:{titulares:[{nombre:a,dorsal:18},{nombre:b,dorsal:18}]}},a).estado,'ambiguo');
 assert.equal(dorsalExactoEnActa({...p,actaLocal:{titulares:[{nombre:a,dorsal:18},{nombre:a,dorsal:19}]}},a).estado,'ambiguo');
 assert.equal(dorsalExactoEnActa(p,b).estado,'sin-coincidencia');
});
