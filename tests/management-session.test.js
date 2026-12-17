import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readSignedManagementToken, readManagementCookie } from '../server/management-session.js';

const secret = 'test-only-secret-not-for-production';
const roles = { directiva: 'Directiva', dani: 'Entrenador' };
const base = { profileId:'directiva', rol:'Directiva', uid:'test-user', sessionVersion:0, exp:Math.floor(Date.now()/1000)+3600 };
function sign(data) {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  return payload+'.'+createHmac('sha256',secret).update(payload).digest('base64url');
}
test('accepts valid management token and cookie', () => {
  const token=sign(base);
  assert.deepEqual(readSignedManagementToken(token,secret,roles),base);
  assert.deepEqual(readManagementCookie({headers:{cookie:'other=1; cdra_gestion_session='+encodeURIComponent(token)}},secret,roles),base);
});
test('rejects invalid identity, role, version and expiration', () => {
  for (const patch of [{uid:''},{uid:1},{rol:'Entrenador'},{profileId:'unknown'},{profileId:'toString'},{sessionVersion:-1},{sessionVersion:'0'},{sessionVersion:undefined},{exp:0},{exp:String(base.exp)}]) {
    assert.equal(readSignedManagementToken(sign({...base,...patch}),secret,roles),null);
  }
});
test('rejects malformed or forged tokens and missing secrets', () => {
  const token=sign(base);
  for (const value of ['',token+'.extra',token+'x','invalid']) assert.equal(readSignedManagementToken(value,secret,roles),null);
  assert.equal(readSignedManagementToken(token,'wrong-secret',roles),null);
  assert.equal(readSignedManagementToken(token,'',roles),null);
  assert.equal(readManagementCookie({headers:{cookie:'cdra_gestion_session=%ZZ'}},secret,roles),null);
});
test('enforces route-specific roles', () => {
  const token=sign({...base,profileId:'dani',rol:'Entrenador'});
  assert.ok(readSignedManagementToken(token,secret,roles));
  assert.equal(readSignedManagementToken(token,secret,{directiva:'Directiva'}),null);
});

test('validates all three configured management identities without granting new roles',()=>{
  const clubRoles={directiva:'Directiva',dani:'Entrenador',sergio:'Entrenador'};
  for(const [profileId,rol] of Object.entries(clubRoles)){
    const payload={...base,profileId,rol};
    assert.deepEqual(readSignedManagementToken(sign(payload),secret,clubRoles),payload);
  }
  for(const profileId of ['jugador','segundo','constructor','__proto__','toString']){
    assert.equal(readSignedManagementToken(sign({...base,profileId}),secret,clubRoles),null);
  }
});
test('rejects malformed signed session fields on shared private route parser',()=>{
  for(const patch of [{exp:'9999999999'},{exp:null},{exp:Infinity},{sessionVersion:null},{sessionVersion:1.5},{uid:[]},{rol:undefined}]){
    assert.equal(readManagementCookie({headers:{cookie:'cdra_gestion_session='+sign({...base,...patch})}},secret,roles),null);
  }
});
