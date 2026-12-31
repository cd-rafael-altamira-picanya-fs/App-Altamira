import test from 'node:test';
import assert from 'node:assert/strict';
import {fichasDeAlcance,consultarFichasSeguras} from '../src/fichas-seguras.js';
const usuario={uid:'u',getIdToken:async()=> 'token'};
const respuesta=(status,data)=>({ok:status===200,status,json:async()=>data});
test('solo muestra las fichas del alcance actual',()=>{
 const lectura={clave:'u-p1',estado:'ok',plantilla:[{id:'p1'}],perfiles:[{id:'p1'}]};
 assert.equal(fichasDeAlcance(lectura,'u-p1'),lectura);
 for(const clave of ['','u-p2','otro-p1'])assert.deepEqual(fichasDeAlcance(lectura,clave).perfiles,[]);
 assert.equal(fichasDeAlcance(null,'u-p1'),fichasDeAlcance(lectura,'u-p2'));
 assert.deepEqual(fichasDeAlcance({...lectura,estado:'error'},'u-p1').plantilla,[]);
});
test('consulta sin cache y con token y perfil seleccionado',async()=>{
 const signal=new AbortController().signal;
 const datos={ok:true,alcance:'equipo',plantilla:[{id:'j'}],perfiles:[{id:'p'}]};
 const resultado=await consultarFichasSeguras({usuario,perfilId:'p +',signal,fetchImpl:async(url,opt)=>{
 assert.equal(url,'/api/historial-jugadores?tipo=fichas-club-seguras&perfilId=p%20%2B');
 assert.equal(opt.method,'GET');assert.equal(opt.cache,'no-store');assert.equal(opt.credentials,'same-origin');assert.equal(opt.signal,signal);assert.equal(opt.headers.Authorization,'Bearer token');return respuesta(200,datos);
 }});
 assert.deepEqual(resultado,{alcance:'equipo',plantilla:datos.plantilla,perfiles:datos.perfiles,cobertura:null});
});
test('rechaza falta de identidad, permisos, limite y resultados inválidos',async()=>{
 await assert.rejects(consultarFichasSeguras({usuario:null}),/Inicia sesión/);
 for(const [status,data,patron] of [[403,{},/permiso/],[409,{},/paginación/],[200,{ok:true,alcance:'todos',plantilla:[],perfiles:[]},/No se pudieron/],[200,{ok:true,alcance:'propio',plantilla:[{}],perfiles:[]},/no válida/]])
 await assert.rejects(consultarFichasSeguras({usuario,fetchImpl:async()=>respuesta(status,data)}),patron);
});
test('cancelación antes y después de consultar impide entregar información',async()=>{
 const a=new AbortController();a.abort();
 await assert.rejects(consultarFichasSeguras({usuario,signal:a.signal,fetchImpl:async()=>assert.fail('no debe consultar')}),/cancelada/);
 const b=new AbortController();
 await assert.rejects(consultarFichasSeguras({usuario,signal:b.signal,fetchImpl:async()=>{b.abort();return respuesta(200,{ok:true,alcance:'propio',plantilla:[],perfiles:[{}]});}}),/cancelada/);
});

test('devuelve cobertura solo en ámbitos autorizados',async()=>{
 const datos={ok:true,alcance:'equipo',plantilla:[],perfiles:[],cobertura:{categorias:['Juvenil']}};
 const leer=alcance=>consultarFichasSeguras({usuario,fetchImpl:async()=>respuesta(200,{...datos,alcance})});
 assert.deepEqual((await leer('equipo')).cobertura,datos.cobertura);
 assert.equal((await leer('propio')).cobertura,null);
});
