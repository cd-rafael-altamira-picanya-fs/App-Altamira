import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
const selector = app.slice(app.indexOf('  const abrirSelectorGestion ='), app.indexOf('  useEffect(() => {', app.indexOf('  const abrirSelectorGestion =')));
const usuario = {uid:'club',email:'texterdgc@gmail.com',emailVerified:true,getIdToken:async()=> 'test'};
function preparar({actual=usuario,logoutOk=true}={}){
  const acciones=[], estado={}, marcas=[];
  const ctx={auth:{currentUser:actual},fetch:async(url,options)=>{
    const {action}=JSON.parse(options.body); acciones.push(action);
    assert.equal(options.headers.Authorization,'Bearer test');
    return action==='logout'?{ok:logoutOk}:{ok:true,json:async()=>({ok:true,perfiles:[
      {gestionProfileId:'directiva',nombre:'José',rol:'Directiva'},
      {gestionProfileId:'dani',nombre:'Dani',rol:'Entrenador'},
      {gestionProfileId:'sergio',nombre:'Sergio',rol:'Entrenador'}]})};
  },guardarLocalSeguro:(k,v)=>marcas.push([k,v]),localStorage:{removeItem(){}},sessionStorage:{removeItem(){}}};
  for(const name of ['IsAdmin','Perfil','PerfilGestionPendiente','ClaveGestionInput','ErrorGestionAuth','ForzarCambioClaveGestion','ModoRegistroJugador','MostrarAccesoPublico','Tab','SelectorPerfilesGestion'])ctx['set'+name]=v=>{estado[name]=v};
  const abrir=runInNewContext(selector+'\nabrirSelectorGestion',ctx);
  return {abrir,acciones,estado,marcas};
}
test('la cuenta compartida muestra los tres perfiles y no activa Sergio ni permisos',async()=>{
  const {abrir,acciones,estado,marcas}=preparar();
  await abrir(usuario);
  assert.deepEqual(acciones,['logout','list-profiles']);
  assert.equal(estado.IsAdmin,false);
  assert.equal(estado.Perfil.nombre,'');
  assert.equal(estado.MostrarAccesoPublico,true);
  assert.equal(estado.SelectorPerfilesGestion.disponibles.length,3);
  assert.deepEqual(marcas,[['cdra_sesion_activa','0']]);
});
test('si cambia el UID, no se abre el selector ni se otorga acceso',async()=>{
  const {abrir,acciones,estado}=preparar({actual:{uid:'otro'}});
  await abrir(usuario); assert.equal(acciones.length,0); assert.equal(estado.SelectorPerfilesGestion,undefined);
});
test('un fallo al cerrar la sesión anterior no permite acceder',async()=>{
  const {abrir,acciones,estado}=preparar({logoutOk:false});
  await assert.rejects(abrir(usuario),/cerrar el perfil anterior/);
  assert.deepEqual(acciones,['logout']); assert.equal(estado.SelectorPerfilesGestion,undefined);
});
test('la carga inicial no concede sesión o permisos desde storage y el UID compartido no restaura jugadores',()=>{
  assert.match(app,/const \[sesionIniciada, setSesionIniciada\] = useState\(false\)/);
  assert.match(app,/const \[isAdmin, setIsAdmin\] = useState\(false\)/);
  assert.match(app,/if \(correo === 'texterdgc@gmail.com'\) return;/);
  assert.match(app,/data\.profileId !== profileId/);
});
