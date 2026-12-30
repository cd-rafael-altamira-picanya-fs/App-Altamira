import { categoriaConvocatoria } from './convocatorias.js';
import { tokensIdentidad } from '../src/identidad-jugador.js';
import { leerEstadoAlta } from './estado-alta-registro.js';
import { leerCatalogoPlantillas } from './plantillas-altamira.js';
const nombre=v=>tokensIdentidad(v).sort().join(' ');
const correo=v=>String(v||'').trim().toLowerCase();
const dorsal=v=>/^\d{1,2}$/.test(String(v??'').trim())&&Number(v)>0?String(Number(v)):'';
const posicion=v=>({portero:'Portero/a',portera:'Portero/a',porteroa:'Portero/a',aportero:'Portero/a',guardameta:'Portero/a',ala:'Ala',cierre:'Cierre',pivot:'Pivot'})[nombre(v).replace(/ /g,'')]||'';
const categorias=['benjamin|m','alevin|m','juvenil|m','promocion valenta|f'];
const jugador=j=>j?.rol==='Jugador'&&!j.esReservaDirectiva&&!j.gestionProfileId;
export function datosPrevalidacion(body){
 const categoria=categoriaConvocatoria(body?.categoria),numero=dorsal(body?.dorsal),puesto=posicion(body?.posicion);
 return categorias.includes(categoria)&&numero&&puesto?{categoria,dorsal:numero,posicion:puesto}:null;
}
// Comparar solo datos deportivos. Nunca generar permisos ni nuevos vínculos.
export function compararInscripcionInterna({solicitud,nombrePerfil,correoVerificado,uid,plantilla,catalogo}){
 const no={estado:'no-confirmada'};
 const n=nombre(nombrePerfil);
 if(!solicitud||!n||n.split(' ').length<2||n.split(' ').some(t=>t.length===1)||!correoVerificado||!uid)return no;
 const equipo=plantilla.filter(j=>jugador(j)&&categoriaConvocatoria(j.categoria)===solicitud.categoria);
 const posibles=equipo.filter(j=>nombre(j.nombre)===n||dorsal(j.dorsal)===solicitud.dorsal);
 if(posibles.length!==1)return no;
 const ficha=posibles[0];
 if(nombre(ficha.nombre)!==n||dorsal(ficha.dorsal)!==solicitud.dorsal||correo(ficha.correo)!==correo(correoVerificado)||ficha.authUid&&ficha.authUid!==uid)return no;
 const registros=catalogo.filter(j=>categoriaConvocatoria(j.categoria)===solicitud.categoria&&(nombre(j.nombre)===n||dorsal(j.dorsal)===solicitud.dorsal));
 if(registros.length!==1)return no;
 const c=registros[0];
 if(c.identidadPendiente||c.posicionEnRevision||!nombre(c.nombre)||nombre(c.nombre)!==n||dorsal(c.dorsal)!==solicitud.dorsal||posicion(c.posicion)!==solicitud.posicion)return no;
 if(posicion(ficha.posicion)&&posicion(ficha.posicion)!==solicitud.posicion)return no;
 return {estado:'datos-coinciden'};
}
export async function prevalidarInscripcionInterna(db,identity,body,env=process.env){
 const solicitud=datosPrevalidacion(body);
 if(!solicitud)return {estado:'datos-invalidos'};
 const propio=await leerEstadoAlta(db,identity,body?.perfilId);
 if(propio.error||propio.estado!=='pendiente')return {estado:'denegada'};
 // No se consulta el archivo deportivo para correos sin presencia previa en la plantilla.
 const email=correo(identity.email),propiedad=await db.collection('plantilla').where('correo','==',email).limit(21).get();
 if(propiedad.size>20||!propiedad.docs.some(d=>{const j=d.data();return jugador(j)&&nombre(j.nombre)===nombre(propio.nombre)&&(!j.authUid||j.authUid===identity.uid)}))return {estado:'no-confirmada'};
 const all=await db.collection('plantilla').limit(101).get();
 if(all.size>100)return {estado:'no-confirmada'};
 const plantilla=all.docs.map(d=>({...d.data(),id:d.id}));
 const catalogo=await leerCatalogoPlantillas(db,[],solicitud.categoria,env);
 return compararInscripcionInterna({solicitud,nombrePerfil:propio.nombre,correoVerificado:email,uid:identity.uid,plantilla,catalogo});
}
