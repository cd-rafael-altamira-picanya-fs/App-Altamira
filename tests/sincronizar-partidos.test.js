import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { obtenerCalendarioBaseCategoria, extraerActaCompletaFfcv } from '../api/sincronizar-partidos.js';

test('cada equipo usa únicamente su calendario de respaldo y Benjamín no hereda Alevín', () => {
  const casos = [
    ['28929097', 'Alevín', 22],
    ['905540140', 'Juvenil', 30],
    ['26848', 'Valenta', 14]
  ];

  for (const [codigo, categoria, total] of casos) {
    const partidos = obtenerCalendarioBaseCategoria(codigo);
    assert.equal(partidos.length, total, 'el calendario de ' + categoria + ' debe conservar sus ' + total + ' jornadas');
    assert.ok(partidos.every(partido => String(partido.categoria || '').toLowerCase().includes(categoria.toLowerCase())), 'el calendario de ' + categoria + ' no debe contener otra categoría');
  }

  assert.deepEqual(obtenerCalendarioBaseCategoria('904778052'), []);
});

test('lee la clasificación de una pestaña FFCV y no duplica el partido del calendario', async () => {
  const html = `
    <!doctype html>
    <html><body>
      <div>Jornada 2</div>
      <div>03/10/2026</div>
      <div>C.D. Maguen Alfafar F.S.</div>
      <div>C.D. Rafael Altamira Picanya</div>
      <div>3 - 2</div>
      <a href="#tabla">Clasificación</a>
      <script>
        const urlTabla = '/competiciones/api/clasificaciones/clasificaciones_html.php?cod_grupo=123&cod_jornada=456';
      </script>
      <table id="tabla">
        <tr><th>Pos</th><th>Equipo</th><th>Pts</th><th>PJ</th><th>PG</th><th>PE</th><th>PP</th><th>GF</th><th>GC</th><th>DG</th><th>Racha</th></tr>
        <tr><td>1</td><td>Equipo Uno</td><td>10</td><td>4</td><td>3</td><td>1</td><td>0</td><td>12</td><td>4</td><td>8</td><td>G G E G</td></tr>
        <tr><td>2</td><td>C.D. Rafael Altamira Picanya</td><td>7</td><td>4</td><td>2</td><td>1</td><td>1</td><td>9</td><td>6</td><td>3</td><td>G E G P</td></tr>
      </table>
    </body></html>
  `;

  const fetchOriginal = globalThis.fetch;
  const llamadas = [];
  globalThis.fetch = async (url) => {
    llamadas.push(String(url));
    return {
      ok: true,
      status: 200,
      text: async () => html
    };
  };

  const res = {
    statusCode: 0,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };

  try {
    await handler({
      method: 'POST',
      body: {
        url: 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=26848',
        categoria: 'Promoción Valenta ♀'
      }
    }, res);
  } finally {
    globalThis.fetch = fetchOriginal;
  }

  assert.equal(res.statusCode, 200);
  assert.equal(res.body?.ok, true);
  assert.equal(res.body?.clasificacionActualizada, true);
  assert.equal(res.body?.clasificacion?.length, 2);
  assert.equal(res.body?.clasificacion?.[1]?.equipo, 'C.D. Rafael Altamira Picanya');
  assert.match(
    res.body?.debug?.clasificacionUrl || '',
    /\/competiciones\/api\/clasificaciones\/clasificaciones_html\.php\?cod_grupo=123&cod_jornada=456$/
  );
  assert.ok(res.body?.debug?.intentos?.some((intento) => intento.detectados > 0));

  const partidosJ2 = (res.body?.partidos || []).filter((partido) => partido.fecha === '03/10/2026');
  assert.equal(partidosJ2.length, 1, 'el partido de la jornada 2 debe aparecer una sola vez');
  assert.equal(partidosJ2[0]?.resultado, '3 - 2');
});

test('acta oficial identifica tarjetas por equipo sin mezclar plantillas',()=>{
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',tarjetas_local:[{nombre_jugador:'Jugador L',tipo_tarjeta:'amarilla',minuto:12}],tarjetas_visitante:[{nombre_jugador:'Jugador V',tipo_tarjeta:'roja',minuto:30}]};
 const resultado=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.deepEqual(resultado.tarjetas,{local:[{nombre:'Jugador L',tarjeta:'amarilla',minuto:'12'}],visitante:[{nombre:'Jugador V',tarjeta:'roja',minuto:'30'}]});
 assert.equal(extraerActaCompletaFfcv(fuente,'Otro club','Equipo Visitante').tarjetas,undefined);
});
test('la ausencia de información de tarjetas no equivale a cero sanciones',()=>{
 const resultado=extraerActaCompletaFfcv({equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante'},'Equipo Local','Equipo Visitante');
 assert.equal(resultado.tarjetas,null);
});

test('acta identifica árbitros y redactor expresos sin atribuir la firma al principal',()=>{
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',arbitro_principal:{nombre:'Árbitro de prueba'},segundo_arbitro:'Segundo de prueba',redactor_acta:'Redactor de prueba'};
 const r=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.deepEqual(r.arbitros,[{nombre:'Árbitro de prueba',rol:'Árbitro principal'},{nombre:'Segundo de prueba',rol:'Segundo árbitro'},{nombre:'Redactor de prueba',rol:'Redactor del acta'}]);
 assert.equal(extraerActaCompletaFfcv({equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante'},'Equipo Local','Equipo Visitante').arbitros,null);
 assert.equal(extraerActaCompletaFfcv(fuente,'Otro club','Equipo Visitante').arbitros,undefined);
});
test('un acta parcial no borra el equipo arbitral anterior',async()=>{
 const {conservarArbitrosActa}=await import('../src/actas-ffcv.js');
 const previo=[{nombre:'Árbitro de prueba',rol:'Árbitro'}];
 assert.deepEqual(conservarArbitrosActa(null,previo),previo);
 assert.deepEqual(conservarArbitrosActa(previo,previo),previo);
});

test('acta distingue doble amarilla, participación expresa y minutos desconocidos',async()=>{
 const {tipoTarjetaActa,datosParticipacionActa,golPropiaPuerta,arbitrosParaMostrar}=await import('../src/actas-ffcv.js');
 assert.equal(tipoTarjetaActa('doble amarilla'),'doble_amarilla');
 assert.equal(tipoTarjetaActa('roja'),'roja');
 assert.deepEqual(datosParticipacionActa({suplente:true}),{});
 assert.deepEqual(datosParticipacionActa({participo:false,minutos_jugados:0}),{participacion:'no_disputada',minutosDisputados:0});
 assert.deepEqual(datosParticipacionActa({minutos_disputados:12}),{participacion:'confirmada',minutosDisputados:12});
 assert.deepEqual(datosParticipacionActa({participo:false,minutos_jugados:5}),{participacionEnRevision:true});
 assert.equal(golPropiaPuerta({tipo_gol:'propia puerta'}),true);
 assert.equal(golPropiaPuerta({ownGoal:false}),false);
 assert.deepEqual(arbitrosParaMostrar([{nombre:'Persona de prueba',rol:'Árbitro principal'},{nombre:'Persona de prueba',rol:'Redactor del acta'}]),[{nombre:'Persona de prueba',rol:'Árbitro principal · Redactor del acta'}]);
});
test('extracción conserva participación de suplente y segunda amarilla',()=>{
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',suplentes_local:[{nombre_jugador:'Jugador L',dorsal:4,minutos_jugados:9}],tarjetas_local:[{nombre_jugador:'Jugador L',tipo_tarjeta:'segunda amarilla',minuto:20}]};
 const r=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.equal(r.actaLocal.suplentes[0].participacion,'confirmada');
 assert.equal(r.actaLocal.suplentes[0].minutosDisputados,9);
 assert.equal(r.tarjetas.local[0].tarjeta,'doble_amarilla');
});

test('detecta observaciones e incidencias sin publicar texto arbitral',()=>{
 const r=extraerActaCompletaFfcv({equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',observaciones_arbitrales:'Texto privado ficticio',incidencias_acta:[{texto:'Incidencia ficticia'}]},'Equipo Local','Equipo Visitante');
 assert.deepEqual(r.incidenciasActa,{observaciones:true,incidencias:true});
 assert.equal(JSON.stringify(r).includes('Texto privado ficticio'),false);
});
test('integridad distingue ausencia de datos y marcador incoherente',async()=>{
 const {comprobarIntegridadActa,conservarIncidenciasActa}=await import('../src/actas-ffcv.js');
 const a={titulares:[{nombre:'Prueba'}],cuerpoTecnico:[{nombre:'Prueba técnica'}]};
 const p={resultado:'1 - 0',fuenteActa:'Acta oficial FFCV',actaLocal:a,actaVisitante:a,goleadores:{local:[{nombre:'Prueba',minutos:"1'"}],visitante:[]}};
 assert.equal(comprobarIntegridadActa(p).estado,'datos_basicos_coherentes');
 assert.ok(comprobarIntegridadActa({...p,goleadores:null}).faltan.includes('Goles por contrastar local'));
 assert.equal(comprobarIntegridadActa({...p,actaVisitante:null}).estado,'revisar');
 assert.deepEqual(conservarIncidenciasActa(null,{observaciones:true}),{observaciones:true,incidencias:false});
});

test('acta con tarjetas en listas separadas conserva cuatro eventos y evita duplicados',()=>{
 const amarilla={nombre_jugador:'Jugador L',tipo_tarjeta:'amarilla',minuto:12};
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',
   tarjetas_local:[amarilla],amonestaciones_local:[amarilla,{nombre_jugador:'Otro L',minuto:15}],
   expulsiones_local:[{nombre_tecnico:'Técnico L',minuto:30}],
   tarjetas_visitante:[{nombre_jugador:'Jugador V',tipo_tarjeta:'segunda amarilla',minuto:40}]};
 const r=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.equal(r.tarjetas.local.length+r.tarjetas.visitante.length,4);
 assert.equal(r.tarjetas.local.filter(x=>x.tarjeta==='amarilla').length,2);
 assert.equal(r.tarjetas.local.filter(x=>x.tarjeta==='roja').length,1);
 assert.equal(r.tarjetas.visitante[0].tarjeta,'doble_amarilla');
});
test('acta combina eventos disciplinarios mixtos con lado explícito y campos JSON',()=>{
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',
 tarjetas_local:JSON.stringify([{nombre_jugador:'Jugador L',tipo_tarjeta:'amarilla',minuto:9,dorsal:4}]),
 incidencias:[{nombre_jugador:'Jugador V',tipo_evento:'tarjeta roja',lado:'visitante',minuto:22},{nombre_jugador:'Otro',tipo_evento:'gol',lado:'visitante',minuto:23}]};
 const r=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.equal(r.tarjetas.local[0].dorsal,'4');
 assert.deepEqual(r.tarjetas.visitante,[{nombre:'Jugador V',tarjeta:'roja',minuto:'22'}]);
});

test('cronología ordena los nueve goles y tres tarjetas por minuto sin perder goles simultáneos',async()=>{
 const {construirCronologiaActa}=await import('../src/actas-ffcv.js');
 const goles={local:[{nombre:'Local 1',minutos:"9'"},{nombre:'Local 2',minutos:"13'"},{nombre:'Local 3',minutos:"13'"},{nombre:'Local 4',minutos:"26'"}],visitante:[{nombre:'Visitante 1',minutos:"24', 41'"},{nombre:'Visitante 2',minutos:"32'"},{nombre:'Visitante 3',minutos:"35'"},{nombre:'Visitante 4',minutos:"48'"}]};
 const tarjetas={local:[{nombre:'Local 5',tarjeta:'amarilla',minuto:'47'}],visitante:[{nombre:'Visitante 5',tarjeta:'amarilla',minuto:'17'},{nombre:'Visitante 6',tarjeta:'amarilla',minuto:'37'}]};
 const eventos=construirCronologiaActa(goles,tarjetas);
 assert.deepEqual(eventos.map(x=>x.orden),[9,13,13,17,24,26,32,35,37,41,47,48]);
 assert.equal(eventos.filter(x=>x.tipo==='gol').length,9);
 assert.equal(eventos.filter(x=>x.tipo==='amarilla').length,3);
 assert.equal(eventos[3].lado,'visitante');
 assert.equal(eventos[10].lado,'local');
});
test('cronología conserva expulsiones, propia puerta, descuento y minutos desconocidos',async()=>{
 const {construirCronologiaActa}=await import('../src/actas-ffcv.js');
 const eventos=construirCronologiaActa({local:[{nombre:'A',minutos:"40+2'",ownGoal:true},{nombre:'B'}]}, {visitante:[{nombre:'C',tarjeta:'doble_amarilla',minuto:'40+1'},{nombre:'D',tarjeta:'roja',minuto:'39'}]});
 assert.deepEqual(eventos.map(x=>x.tipo),['roja','doble_amarilla','gol','gol']);
 assert.equal(eventos[2].ownGoal,true);
 assert.equal(eventos[3].orden,Infinity);
 assert.equal(construirCronologiaActa(null,null).length,0);
});

test('metadatos oficiales del acta conservan competición, grupo, jornada e instalación',async()=>{
 const {extraerMetadatosActaFfcv}=await import('../api/sincronizar-partidos.js');
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',goles_local:4,goles_visitante:5,competicion:'2ª Juvenil Futsal',grupo:'Grup - 3',jornada:9,fecha:'21-11-2026',hora:'13:00',campo:'Pista cubierta',jugadores_equipo_local:[{nombre:'Jugador',fecha:'01-01-2010'}]};
 const r=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.deepEqual(r.metadatosActa,{competicion:'2ª Juvenil Futsal',grupo:'Grup - 3',jornada:'9',fecha:'21/11/2026',hora:'13:00',pabellon:'Pista cubierta'});
 assert.equal(extraerActaCompletaFfcv(fuente,'Equipo distinto','Equipo Visitante').metadatosActa,undefined);
 assert.equal(extraerMetadatosActaFfcv({jugadores:[{fecha:'01-01-2010',nombre:'Jugador'}],campo:'Por confirmar'}),null);
});

test('sincronización incremental reutiliza jornadas cerradas y futuras recientes, nunca errores',async()=>{
 const {reutilizarJornadaFfcv}=await import('../src/actas-ffcv.js');
 const ahora=Date.parse('2026-12-17T05:00:00Z');
 const equipo={titulares:[{nombre:'A',dorsal:1}],suplentes:[],cuerpoTecnico:[{nombre:'T'}]};
 const partido={fecha:'21/11/2026',estado:'jugado',resultado:'1 - 0',actaMarcadorConsultado:'1-0',fuenteActa:'Acta oficial FFCV',revisionDisciplinaActa:3,actaLocal:equipo,actaVisitante:equipo,arbitros:[{nombre:'Árbitro'}],metadatosActa:{pabellon:'Pista',fecha:'21/11/2026',hora:'13:00',jornada:'5',competicion:'Juvenil',grupo:'Grupo 3',temporada:'2026/2027'},coberturaTarjetas:{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'},tarjetas:{local:[],visitante:[]},goleadores:{local:[{nombre:'A',minutos:"9'"}],visitante:[]}};
 const jornada={consultado:'2026-12-16T05:00:00Z',partidos:[partido]};
 assert.equal(reutilizarJornadaFfcv({...jornada,partidos:[{fecha:'21/11/2026',estado:'jugado'}]},ahora),false);
 assert.equal(reutilizarJornadaFfcv({...jornada,partidos:[{...partido,arbitros:null}]},ahora),false);
 assert.equal(reutilizarJornadaFfcv(jornada,ahora),true);
 assert.equal(reutilizarJornadaFfcv({...jornada,error:'HTTP 503'},ahora),false);
 assert.equal(reutilizarJornadaFfcv({...jornada,partidos:[]},ahora),false);
 assert.equal(reutilizarJornadaFfcv({...jornada,consultado:'2026-12-09T05:00:00Z'},ahora),false);
 assert.equal(reutilizarJornadaFfcv({...jornada,partidos:[{fecha:'21/11/2026',estado:'pendiente',estadoFederativoEspecial:'aplazado'}]},ahora),false);
 assert.equal(reutilizarJornadaFfcv({...jornada,consultado:'2026-12-17T04:30:00Z',partidos:[{fecha:'10/01/2027',estado:'pendiente'}]},ahora),true);
});
test('actas consultadas se conservan; cambio de resultado o caducidad exige nueva consulta',async()=>{
 const {planActaFfcv}=await import('../src/actas-ffcv.js');
 const ahora=Date.parse('2026-12-17T05:00:00Z');
 const equipo={titulares:[{nombre:'A',dorsal:1}],suplentes:[],cuerpoTecnico:[{nombre:'T'}]};
 const acta={resultado:'1 - 0',actaMarcadorConsultado:'1-0',fuenteActa:'Acta oficial FFCV',revisionDisciplinaActa:3,actaLocal:equipo,actaVisitante:equipo,arbitros:[{nombre:'Árbitro'}],metadatosActa:{pabellon:'Pista',fecha:'21/11/2026',hora:'13:00',jornada:'5',competicion:'Juvenil',grupo:'Grupo 3',temporada:'2026/2027'},coberturaTarjetas:{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'},tarjetas:{local:[],visitante:[]},goleadores:{local:[{nombre:'A',minutos:"9'"}],visitante:[]},actaConsultadaEn:'2026-12-17T04:00:00Z'};
 assert.equal(planActaFfcv(acta,ahora),'reutilizada');
 assert.equal(planActaFfcv({...acta,resultado:'2 - 0'},ahora),'consultar');
 assert.equal(planActaFfcv({...acta,actaConsultadaEn:'2026-12-09T04:00:00Z'},ahora),'consultar');
 assert.equal(planActaFfcv({...acta,arbitros:null},ahora),'parcial');
 assert.equal(planActaFfcv({...acta,arbitros:null,actaConsultadaEn:'2026-12-16T20:00:00Z'},ahora),'consultar');
 assert.equal(planActaFfcv({...acta,actaConsultadaEn:null},ahora),'consultar');
});

test('un acta parcial identifica los campos que faltan sin alterar los eventos guardados',async()=>{
 const {camposPendientesActaFfcv,actaConDatosBasicosFfcv}=await import('../src/actas-ffcv.js');
 const p={resultado:'0 - 0',fuenteActa:'Acta oficial FFCV',revisionDisciplinaActa:3,actaLocal:{titulares:[{nombre:'A',dorsal:1}],suplentes:[],cuerpoTecnico:[{nombre:'T'}]},actaVisitante:{titulares:[{nombre:'B',dorsal:2}],suplentes:[],cuerpoTecnico:[{nombre:'U'}]},goleadores:{local:[],visitante:[]},metadatosActa:{pabellon:'Pista',fecha:'21/11/2026',hora:'13:00',jornada:'5',competicion:'Juvenil',grupo:'Grupo 3',temporada:'2026/2027'},coberturaTarjetas:{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'},tarjetas:{local:[],visitante:[]}};
 const original=JSON.stringify(p);
 assert.deepEqual(camposPendientesActaFfcv(p),['Árbitro']);
 assert.equal(actaConDatosBasicosFfcv(p),false);
 assert.equal(JSON.stringify(p),original);
 assert.equal(actaConDatosBasicosFfcv({...p,arbitros:[{nombre:'Árbitro'}]}),true);
});

test('FFCV tipo 102 contabiliza el gol al contrario, mantiene el autor y conserva cada evento',async()=>{
 const {golPropiaPuerta,contarGolesMarcadorFfcv,golesCoincidenMarcadorFfcv}=await import('../src/actas-ffcv.js');
 assert.equal(golPropiaPuerta({tipo_gol:'102'}),true);
 assert.equal(golPropiaPuerta({tipo_gol:102}),true);
 assert.equal(golPropiaPuerta({tipo_gol:100}),false);
 assert.equal(golPropiaPuerta({tipo_gol:'101'}),false);
 const eventos={local:[{nombre:'A',minutos:"2'",ownGoal:true},{nombre:'B',minutos:"7', 9'"}],visitante:[{nombre:'C',minutos:"11'"}]};
 assert.deepEqual(contarGolesMarcadorFfcv(eventos),{local:2,visitante:2});
 assert.equal(golesCoincidenMarcadorFfcv(eventos,'2 - 2'),true);
 assert.equal(golesCoincidenMarcadorFfcv(eventos,'3 - 1'),false);
 const fuente={equipo_local:'Equipo Local',equipo_visitante:'Equipo Visitante',goles_local:1,goles_visitante:1,goles_equipo_local:[{nombre_jugador:'A',minuto:2,tipo_gol:102},{nombre_jugador:'B',minuto:7,tipo_gol:100}],goles_equipo_visitante:[]};
 const resultado=extraerActaCompletaFfcv(fuente,'Equipo Local','Equipo Visitante');
 assert.equal(resultado.goleadores.local[0].ownGoal,true);
 assert.equal(golesCoincidenMarcadorFfcv(resultado.goleadores,resultado.resultado),true);
});

test('clasificación oficial conserva puntos, orden federativo y sanciones; rechaza otro grupo',async()=>{
 const {interpretarClasificacionOficialFfcv}=await import('../api/sincronizar-partidos.js');
 const cfg={grupo:'905431813',competicion:'905431808',equipoCodigo:'904778052'};
 const fila={codequipo:'904778052',nombre:'Altamira',posicion:'2',jugados:'5',ganados:'0',perdidos:'0',empatados:'5',goles_a_favor:'0',goles_en_contra:'0',puntos:'0',puntos_sancion:'-5',racha_partidos:'E E E E E'};
 const datos={codigo_grupo:cfg.grupo,codigo_competicion:cfg.competicion,jornada:'5',fecha_jornada:'13/12/2026',clasificacion:[fila,{...fila,codequipo:'21156',nombre:'Otro',posicion:'1',puntos:'5',puntos_sancion:'0'}]};
 const r=interpretarClasificacionOficialFfcv(datos,cfg,5);
 assert.equal(r[0].codigoEquipo,'21156');
 assert.equal(r[1].pts,0);
 assert.equal(r[1].puntosSancion,-5);
 assert.equal(r[1].grupoCodigo,cfg.grupo);
 assert.equal(r[1].jornadaOficial,5);
 assert.throws(()=>interpretarClasificacionOficialFfcv({...datos,codigo_grupo:'905431799'},cfg,5),/no coincide/);
 assert.throws(()=>interpretarClasificacionOficialFfcv({...datos,codigo_competicion:'905431809'},cfg,5),/no coincide/);
 assert.throws(()=>interpretarClasificacionOficialFfcv({...datos,clasificacion:[]},cfg,5),/no ha publicado/);
 assert.throws(()=>interpretarClasificacionOficialFfcv({...datos,clasificacion:[{...fila,codequipo:'otro'}]},cfg,5),/no figura/);
 assert.throws(()=>interpretarClasificacionOficialFfcv({...datos,clasificacion:[{...fila,puntos:''}]},cfg,5),/no válido/);
});

test('Benjamín J5 valida con la competición 905431808 y el grupo 905431813 de la FFCV',async t=>{
  // Fila de ejemplo basada en la tabla de la jornada 5. El código de grupo 6
  // (905431809) no es el identificador de la competición escolar.
  const tabla={
    codigo_competicion:'905431808', codigo_grupo:'905431813', jornada:'5',
    clasificacion:[{
      codequipo:'904778052',nombre:'C.D. Rafael Altamira Picanya',posicion:'10',
      puntos:'0',jugados:'4',ganados:'0',empatados:'4',perdidos:'0',
      goles_a_favor:'0',goles_en_contra:'0'
    },...Array.from({length:9},(_,i)=>({codequipo:String(100000+i),nombre:'Equipo ficticio '+(i+1),posicion:String(i+1),puntos:'4',jugados:'4',ganados:'0',empatados:'4',perdidos:'0',goles_a_favor:'0',goles_en_contra:'0'}))]
  };
  t.mock.method(globalThis,'fetch',async url=>{
    const u=new URL(url);
    assert.equal(u.origin,'https://competiciones.ffcv.es');
    if(u.pathname==='/')return new Response('<meta name="ffcv-pt" content="test">',{headers:{'Set-Cookie':'session=test'}});
    assert.equal(u.pathname,'/api/clasificaciones/clasificaciones_ajax.php');
    assert.equal(u.searchParams.get('cod_grupo'),tabla.codigo_grupo);
    assert.equal(u.searchParams.get('cod_jornada'),tabla.jornada);
    return Response.json(tabla);
  });
  const res={status(code){this.code=code;return this;},json(body){this.body=body;}};
  await handler({method:'GET',query:{diagnostico:'ffcv',clasificacion:'1',categoria:'Benjamín ♂',jornada:'5'}},res);
  assert.equal(res.code,200,JSON.stringify(res.body));
  assert.equal(res.body.competicion,tabla.codigo_competicion);
  assert.equal(res.body.grupo,tabla.codigo_grupo);
  const altamira=res.body.clasificacion.find(f=>f.codigoEquipo==='904778052');
  assert.ok(altamira);
  assert.equal(altamira.posicion,10);
  assert.equal(altamira.pts,0);
});
