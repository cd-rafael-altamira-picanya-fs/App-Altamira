import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sincronizarCambiosCompartidos,marcarCambiosSincronizados} from '../src/cambios-partidos-compartidos.js';
const leer=f=>readFileSync(new URL('../src/'+f+'.jsx',import.meta.url),'utf8');
const app=leer('App');
test('La bienvenida pública incluye colaboradores y Familias conserva el acceso privado',()=>{
 const publica=app.split('home-description bienvenida-club')[1].split('</p>')[0];
 assert.match(publica,/Y si eres colaborador[\s\S]*Somos más que un equipo/);
 assert.equal(app.split('<PortalFamilias ').length,2);
 assert.match(app.split('bloqueInicio={<>')[1].split('</>}')[0],/Bienvenido al C.D.[\s\S]*sesionIniciada && perfil && auth.currentUser && .*<PortalFamilias /);
 const vista=leer('components/PresentacionDeportivaAltamira');
 assert.match(vista,/\{bloqueInicio\}\s*\{carteles.map/);
 assert.match(vista,/altamira-acceso-celebra.*onAbrir\('cumpleanos'\)/);
});
test('Reintento manual por lotes, conserva errores y evita repetir confirmados',async()=>{
 const codigo=app.slice(app.indexOf('async function reintentarCambios('),app.indexOf('const [partidoSeleccionadoDetalle,'));
 let lista=Array.from({length:13},(_,i)=>({id:'Copa Valenta ♀|'+i,categoria:'Copa Valenta ♀',rival:'Prueba',cambios:[{campo:'hora',antes:'11:00',despues:'12:30'}]}));
 let llamadas=0,renovaciones=0;
 const accion=runInNewContext(codigo+';reintentarCambios',{auth:{currentUser:{uid:'demo',getIdToken:async forzar=>{if(forzar)renovaciones++}}},bloqueoCambiosCompartidos:{current:false},sincronizarCambiosCompartidos,marcarCambiosSincronizados,setAvisosCambiosCalendario:f=>{lista=f(lista)},solicitarCambioCompartido:async()=>{if(++llamadas===2)throw Error('Registro limitado a gestión de pruebas.');return {ok:true}}});
 const r=await accion(lista,true);
 assert.equal(r.firmas.length,12);assert.equal(r.fallos,1);assert.match(r.motivo,/entorno de pruebas/);
 assert.equal(lista.filter(a=>!a.sincronizado).length,1);
 await accion(lista,true);assert.equal(llamadas,14);assert.equal(renovaciones,2);
 assert.ok(lista.every(a=>a.sincronizado));
});
test('Agenda informa del resultado y libera el botón en caso de fallo',async()=>{
 const s=leer('components/EspacioTrabajoTecnico');
 const codigo=s.slice(s.indexOf('async function actualizarAgenda'),s.indexOf(" if(!['directiva'",s.indexOf('async function actualizarAgenda')));
 for(const ok of [true,false]){
 let estado,busy;
 await runInNewContext(codigo+';actualizarAgenda()',{actualizando:false,setActualizando:v=>busy=v,setAviso:v=>estado=v,onActualizarAgenda:async o=>o.manual&&ok});
 assert.equal(busy,false);assert.match(estado,ok?/Agenda actualizada/:/No se pudo/);
 }
 assert.match(s,/sesion:'Crear plan de sesión',objetivo:'Crear objetivo'/);
});
import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
import {compararTemporadas} from '../src/comparativa-temporadas.js';
test('Dos temporadas de ejemplo con fuentes y códigos alternativos, sin sumar resultados manuales',()=>{
 const codigo=app.split('function ComparativaTemporadasAltamira')[1].split('const oficiales=React.useMemo(()=>')[1].split(',[partidos]);')[0];
 const base={categoria:'Juvenil ♂',estado:'Jugado',resultado:'3-1',local:'Altamira',visitante:'Rival'};
 const partidos=[{...base,fecha:'2026-10-10',fuenteActa:'Acta oficial FFCV',codActa:1},{...base,fecha:'2027-10-10',fuenteResultado:'Acta oficial FFCV',codigoActa:2,local:'Rival',visitante:'Altamira'},{...base,fecha:'2027-11-11',codActa:3}];
 const lista=runInNewContext(codigo,{partidos,codigoActaMeritos,esNombreEquipoAltamira:n=>n==='Altamira'});
 const filas=compararTemporadas(lista,['2026/2027','2027/2028'],base.categoria);
 assert.equal(filas[0].victorias,1);assert.equal(filas[1].derrotas,1);assert.equal(filas[1].partidos,1);
});
