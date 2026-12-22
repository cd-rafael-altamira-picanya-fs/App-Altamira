import { protegerRespuestaApi } from '../server/proteccion-api.js';
import start from '../server/gmail-oauth-start.js';
import callback from '../server/gmail-oauth-callback.js';
import test from '../server/gmail-oauth-test.js';
export default async function handler(req,res){
  protegerRespuestaApi(res);
  switch(req.query?.__gmail_route){
    case 'start': return start(req,res);
    case 'callback': return callback(req,res);
    case 'test': return test(req,res);
    default: return res.status(404).json({error:'Ruta no disponible'});
  }
}
