import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {planificarConsultasActasFfcv} from '../src/actas-ffcv.js';

const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const sincronizar=app.slice(app.indexOf('const sincronizarTodasJornadasResultadosFfcv ='),app.indexOf('const actualizarActasCompeticiones ='));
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
  let activas=0,pico=0,escrituras=0;
  const nada=()=>{};
  const ctx={
    resultadosFfcvRef,actualizacionCompletaActasRef:{},categoriaResultadosPendienteRef:{},sincronizacionResultadosEnCursoRef:{},
    categoriaActiva:juvenil?'Juvenil':'Alevín',normalizarCategoria:()=>clave.split('-')[0],gruposCalendarioFfcv:{copa:{}},
    setProgresoRankingActas:p=>progreso.push(typeof p==='function'?p(progreso.at(-1)):p),
    setEstadoConsultaLiga:p=>alertas.push(p),setSincronizandoResultadosFfcv:nada,setResultadosFfcv:nada,registrarControlFfcv:nada,
    mostrarAlerta:(...args)=>alertas.push(args),localStorage:{getItem:nada,setItem:()=>escrituras++},
    planActaFfcv:p=>juvenil && +p.codActa>48?'parcial':'reutilizada',planificarConsultasActasFfcv,coincideEquipoFederativoFfcv:(a,b)=>a===b,actaConDatosBasicosFfcv:p=>!juvenil || +p.codActa<=48,describirPendientesActaFfcv:()=>'Árbitro',
    reconciliarGolesActaFfcv:()=>({}),fusionarActasEquipo:nada,conservarTarjetasFfcv:nada,
    conservarArbitrosActa:nada,conservarIncidenciasActa:nada,conservarMetadatosActaFfcv:nada,
    URLSearchParams,AbortSignal,AbortController,setTimeout,clearTimeout,ENDPOINT_SINCRONIZAR_PARTIDOS:'https://test.invalid/',
    fetch:async(url,opt)=>{
      const codigoActa=new URL(url).searchParams.get('codActa');
      const jornada=opt.body && JSON.parse(opt.body).jornadas[0];
      consultas.add(codigoActa || 'J'+jornada);
      pico=Math.max(pico,++activas);
      await new Promise(resolve=>setTimeout(resolve,codigoActa==='1'?12:2));
      activas--;
      if(juvenil ? +codigoActa>58 : codigoActa==='4')throw Error('HTTP 503');
      return {ok:true,json:async()=>jornada?{ok:true,jornadas:[{jornada,partidos:[]}]}:
        {ok:true,codigoActa,equiposCoinciden:true,equipos:{local:'A',visitante:'B'},marcador:'1-0'}};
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
    consultas.clear();
    await runInNewContext('(async()=>{'+sincronizar+aviso+'})()',ctx);
    assert.equal(consultas.size,78);
    assert.match(alertas[1].mensaje,/reutilizadas: 48/);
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
