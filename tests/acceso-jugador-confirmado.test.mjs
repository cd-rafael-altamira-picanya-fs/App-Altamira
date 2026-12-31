import test from 'node:test';
import assert from 'node:assert/strict';
import {altaConfirmadaParaPerfil} from '../src/registro-familiar.js';
const id='alta_'+'a'.repeat(64),perfil={id,authUid:'uid1',correo:'familia@example.com',rol:'Jugador'},usuario={uid:'uid1',email:'familia@example.com',emailVerified:true},estado={ok:true,id,estado:'confirmada',categoria:'Benjamín ♂',dorsal:'23'};
test('una ficha confirmada del usuario activo abre la aplicación',()=>assert.equal(altaConfirmadaParaPerfil(estado,perfil,usuario),true));
test('un alta pendiente o sin respuesta del servidor nunca abre la aplicación',()=>{for(const r of [null,{...estado,estado:'pendiente'},{...estado,ok:false},{...estado,dorsal:''},{...estado,id:'alta_'+'b'.repeat(64)}])assert.equal(altaConfirmadaParaPerfil(r,perfil,usuario),false)});
test('no se reutiliza la confirmación entre cuentas, correos o perfiles',()=>{for(const u of [null,{...usuario,uid:'uid2'},{...usuario,email:'otro@example.com'},{...usuario,emailVerified:false}])assert.equal(altaConfirmadaParaPerfil(estado,perfil,u),false);for(const p of [{...perfil,gestionProfileId:'directiva'},{...perfil,rol:'Directiva'},{...perfil,esReservaDirectiva:true},{...perfil,id:'alta_'+'b'.repeat(64)}])assert.equal(altaConfirmadaParaPerfil(estado,p,usuario),false)});
