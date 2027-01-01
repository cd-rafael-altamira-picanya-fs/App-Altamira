import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {
  actaConDatosBasicosFfcv, conservarArbitrosActa, conservarIncidenciasActa,
  conservarTarjetasActa, describirPendientesActaFfcv, planActaFfcv,
  planificarConsultasActasFfcv, reconciliarGolesActaFfcv, reutilizarJornadaFfcv
} from '../src/actas-ffcv.js';
import {coincideEquipoFederativoFfcv} from '../src/identidad-ffcv.js';
import {conservarMetadatosActaFfcv} from '../src/metadatos-ffcv.js';
import {marcadorArchivo,peticionArchivoLiga,textoArchivoLiga} from '../src/archivo-actas-ffcv.js';

const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const sincronizar=app.slice(app.indexOf('const sincronizarTodasJornadasResultadosFfcv ='),app.indexOf('const actualizarClasificacionLiga ='));
const boton=app.lastIndexOf('const inicioConsulta=Date.now();',app.indexOf('const informe = await sincronizarTodasJornadasResultadosFfcv(categoriaActiva, true)'));
const aviso=app.slice(boton,app.indexOf('}} disabled=',boton));

test('Top 5 de Alevín conserva 27 actas y avisa una sola vez si falla la otra',async()=>{
  await simular(false);
});
test('Juvenil distingue parciales y errores, y solo vuelve a consultar actas no resueltas',async()=>{
  await simular(true);
});
async function simular(juvenil){
  const clave=juvenil?'juvenil-1':'alevin-1';
  const partidos=Array.from({length:juvenil?96:28},(_,i)=>({codActa:String(i+1),estado:'jugado',jornada:1,resultado:'1-0',local:'A',visitante:'B',anterior:true}));
  const resultadosFfcvRef={current:{[clave]:{partidos}}};
  const alertas=[],progreso=[],consultas=new Set();
  let activas=0,pico=0,escrituras=0,arbitrosPublicados=false;
  const nada=()=>{};
  // Sesión de jugador. La consulta del Top 5 no debe abrir el archivo de gestión.
  const ctx={
    auth:{currentUser:{uid:'jugador-prueba'}},perfil:{rol:'Jugador'},
    revisionSesionRef:{current:1},cierreEnCursoRef:{current:false},setConsultaArchivo:nada,
    marcadorArchivo,textoArchivoLiga,reutilizarJornadaFfcv,
    peticionArchivoLiga:(usuario,vigente)=>peticionArchivoLiga(usuario,vigente,ctx.fetch),
    resultadosFfcvRef,actualizacionCompletaActasRef:{},categoriaResultadosPendienteRef:{},sincronizacionResultadosEnCursoRef:{},
    categoriaActiva:juvenil?'Juvenil':'Alevín',normalizarCategoria:()=>clave.split('-')[0],gruposCalendarioFfcv:{copa:{}},
    setProgresoRankingActas:p=>progreso.push(typeof p==='function'?p(progreso.at(-1)):p),
    setEstadoConsultaLiga:p=>alertas.push(p),setSincronizandoResultadosFfcv:nada,setResultadosFfcv:nada,registrarControlFfcv:nada,
    mostrarAlerta:(...args)=>alertas.push(args),localStorage:{getItem:nada,setItem:()=>escrituras++},
    planActaFfcv,planificarConsultasActasFfcv,coincideEquipoFederativoFfcv,actaConDatosBasicosFfcv,
    describirPendientesActaFfcv,reconciliarGolesActaFfcv,conservarTarjetasFfcv:conservarTarjetasActa,
    conservarArbitrosActa,conservarIncidenciasActa,conservarMetadatosActaFfcv,
    fusionarActasEquipo:(actual,previa)=>actual??previa,
    URLSearchParams,AbortSignal,AbortController,setTimeout,clearTimeout,ENDPOINT_SINCRONIZAR_PARTIDOS:'https://test.invalid/',
    fetch:async(url,opt)=>{
      const codigoActa=new URL(url).searchParams.get('codActa');
      const jornada=opt.body && JSON.parse(opt.body).jornadas[0];
      consultas.add(codigoActa || 'J'+jornada);
      pico=Math.max(pico,++activas);
      await new Promise(resolve=>setTimeout(resolve,codigoActa==='1'?12:2));
      activas--;
      if(juvenil ? +codigoActa>58 : codigoActa==='4')throw Error('HTTP 503');
      if(jornada)return {ok:true,json:async()=>({ok:true,jornadas:[{jornada,partidos:[]}]})};
      const equipo=nombre=>({titulares:[{nombre,dorsal:'1'}],suplentes:[],cuerpoTecnico:[{nombre:'Técnico'}]});
      // Las diez actas parciales de Juvenil carecen de árbitro. El código de la
      // app decide si una respuesta está completa y si se puede reutilizar.
      return {ok:true,json:async()=>({
        ok:true,codigoActa,equiposCoinciden:true,equipos:{local:'A',visitante:'B'},marcador:'1-0',
        actaLocal:equipo('Local'),actaVisitante:equipo('Visitante'),
        goleadores:{local:[{nombre:'Local',minuto:'20'}],visitante:[]},
        arbitros:juvenil && +codigoActa>48 && !arbitrosPublicados ? [] : [{nombre:'Árbitro de Prueba',rol:'Árbitro principal'}],
        metadatosActa:{pabellon:'Pista',fecha:'21/11/2026',hora:'13:00',jornada:'1',
          competicion:ctx.categoriaActiva,grupo:'Grupo 3',temporada:'2026/2027'},
        coberturaTarjetas:{local:'sin_eventos_confirmado',visitante:'sin_eventos_confirmado'},
        tarjetas:{local:[],visitante:[]}
      })};
    }
  };
  await runInNewContext('(async()=>{'+sincronizar+aviso+'})()',ctx);
  assert.equal(consultas.size,juvenil?126:50);
  assert.equal(pico,3);
  assert.ok(escrituras<(juvenil?30:15));
  assert.equal(alertas.length,1);
  assert.ok(alertas[0].parcial);
  if(juvenil){
    assert.match(alertas[0].mensaje,/48 · Parciales: 10 .*\nIncidencias en jornadas: 0 · En actas: 38/);
    // Una revisión de fondo respeta el tiempo de espera de las actas recientes.
    consultas.clear();
    resultadosFfcvRef.current[clave].ultimaConsultaIncrementalEn=null;
    const fondo=await runInNewContext('(async()=>{'+sincronizar+'return sincronizarTodasJornadasResultadosFfcv(categoriaActiva)})()',ctx);
    assert.equal(fondo.actasParciales,10);
    assert.equal(fondo.actasPendientes,38);
    assert.equal(fondo.actasReutilizadas,48);
    assert.ok([...consultas].every(c=>c.startsWith('J')));

    // En cambio, la petición manual ya puede completar las diez parciales.
    consultas.clear();
    arbitrosPublicados=true;
    await runInNewContext('(async()=>{'+sincronizar+aviso+'})()',ctx);
    assert.equal(consultas.size,78);
    assert.deepEqual(new Set([...consultas].filter(c=>!c.startsWith('J'))),
      new Set(Array.from({length:48},(_,i)=>String(49+i))));
    assert.equal(alertas.length,2);
    assert.match(alertas[1].mensaje,/reutilizadas: 48/);
    assert.match(alertas[1].mensaje,/recuperadas: 10 · Parciales: 0/);
    assert.match(alertas[1].mensaje,/En actas: 38/);
    assert.equal(resultadosFfcvRef.current[clave].partidos.filter(actaConDatosBasicosFfcv).length,58);
    return;
  }
  assert.match(alertas[0].mensaje,/27.*\nIncidencias en jornadas: 0 · En actas: 1\nActa 4 · J1 · HTTP 503/);
  const final=resultadosFfcvRef.current['alevin-1'].partidos;
  assert.equal(final.filter(p=>p.actaUltimoIntento==='ok').length,27);
  assert.ok(final[3].anterior && final[3].actaUltimoIntento==='error');
  assert.ok(progreso.some(p=>p?.detalle && p.actaActual<28));
  assert.equal(progreso.at(-2).actaActual,28);
  assert.equal(progreso.at(-1),null);
  consultas.clear();
  await runInNewContext('(async()=>{'+sincronizar+aviso+'})()',ctx);
  assert.equal(consultas.size,23);
  assert.ok(consultas.has('4'));
  assert.match(alertas[1].mensaje,/reutilizadas: 27/);
}
