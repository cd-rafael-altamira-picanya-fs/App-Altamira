import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {claveArchivoPruebas,guardarActasVerificadas,leerPaginaArchivo,combinarArchivoPremios} from '../server/archivo-actas-ffcv.js';
import {partidosParaPremios} from '../server/actas-premios-ffcv.js';
import {extraerEvidenciaRecord} from '../server/records-altamira.js';
import {peticionArchivoLiga,recuperarArchivoClub,leerArchivoLiga,restaurarArchivoLiga,confirmarArchivoLiga,evidenciaArchivo,textoArchivoLiga} from '../src/archivo-actas-ffcv.js';
import {planificarConsultasActasFfcv} from '../src/actas-ffcv.js';
import {recuperarEvidenciasJugador} from '../src/premios-federativos.js';
import {categoriaFederativaFfcv} from '../src/identidad-ffcv.js';

const clave='clave ficticia para pruebas locales de actas';
const equiposOficiales={local:'C.D. Rafael Altamira Picanya',visitante:'Rival'};
const jugadora={nombre:'Ana Ejemplo Prueba',dorsal:9};
const opciones={
  benjamin:['Benjamín ♂','Campionat Benjamí Futsal Escolar',4],
  alevin:['Alevín ♂','Campionat Aleví Futsal Escolar',4],
  juvenil:['Juvenil ♂','2ª Juvenil Futsal',3],
  valenta:['Promoción Valenta ♀','Lliga Promoció Valenta Futsal',2],
  copa:['Copa Valenta ♀','V La Nostra Copa Valenta Futsal',2]
};
const firmar=d=>{
  const datos=JSON.stringify(d);
  return {datos,firma:createHmac('sha256',clave).update(datos).digest('hex')};
};
function acta(cat='valenta',id='123',jornada=1,extra={}){
  const [categoria,competicion,grupo]=opciones[cat],escolar=grupo===4;
  const resultado=escolar?'0 - 0':'2 - 0';
  const d={version:1,codigoActa:id,equiposOficiales,resultado,
    metadatos:{competicion,grupo:'Grup - '+grupo,fecha:'12/10/2026',jornada:String(jornada),temporada:'2026-2027',resultadoCalendario:resultado},
    actaLocal:{titulares:[jugadora],suplentes:[]},actaVisitante:escolar?null:{titulares:[],suplentes:[]},
    goleadores:escolar?null:{local:[{...jugadora,minutos:'4,8'}],visitante:[]},
    ...(escolar?{soloParticipacionEscolar:true,criterioClubEscolar:true}:{}),...extra};
  return {categoria,jornada,codActa:id,fecha:'2026-10-12',...equiposOficiales,estado:'jugado',resultado:d.resultado,evidenciaFirmada:firmar(d)};
}
const doc=p=>({codigoActa:p.codActa,...p.evidenciaFirmada});
function memoria(datos=[]){
  const documentos=new Map(datos.map(d=>[d.codigoActa,d]));
  const snapshot=id=>({id,exists:documentos.has(id),data:()=>documentos.get(id)});
  return {documentos,
    collection(n){
      assert.equal(n,'actas_ffcv_archivo_pruebas');
      let cursor='',limite;
      return {doc:id=>({id}),orderBy(k){assert.equal(k,'codigoActa');return this;},
        limit(n){limite=n;return this;},startAfter(k){cursor=k;return this;},
        async get(){
          const docs=[...documentos.keys()].sort().filter(k=>k>cursor).slice(0,limite).map(snapshot);
          return {docs,size:docs.length};
        }};
    },
    async runTransaction(fn){
      const creaciones=new Map();
      const r=await fn({getAll:async(...refs)=>refs.map(r=>snapshot(r.id)),
        create:({id},d)=>{assert.ok(!creaciones.has(id)&&!documentos.has(id));creaciones.set(id,d);}});
      for(const [id,d] of creaciones)documentos.set(id,d);
      return r;
    }};
}
const leer=db=>leerArchivoLiga(async({cursor})=>({ok:true,...await leerPaginaArchivo(db,clave,cursor)}));
const enviar=db=>async({evidencias})=>{
  const c=await guardarActasVerificadas(db,clave,evidencias.map(e=>[JSON.parse(e.datos).codigoActa,e.datos]));
  return {ok:true,soloConsulta:false,confirmaciones:c,archivadas:c.archivadas.length,reutilizadasArchivo:c.reutilizadas.length,conflictosArchivo:c.conflictos.length};
};
const bloque=(p,cat='valenta')=>({[cat+'-'+p.jornada]:{partidos:[p]}});
const vacio={porCodigo:new Map()};
const fusionar=(a,b)=>a||b;
test('el archivo solo se habilita en el preview de pruebas',()=>{
  const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',FFCV_EVIDENCIA_SECRET:clave};
  assert.equal(claveArchivoPruebas(env),clave);
  for(const cambio of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{FFCV_EVIDENCIA_SECRET:''}])
    assert.equal(claveArchivoPruebas({...env,...cambio}),null);
});
for(const cat of Object.keys(opciones))test(cat+' · alta, recuperación en móvil vacío y segunda consulta sin escritura',async()=>{
  const db=memoria(),p=acta(cat);
  const primer=await confirmarArchivoLiga(bloque(p,cat),cat,vacio,enviar(db));
  assert.equal(primer.archivadas,1);
  assert.equal(primer.pendientes,0);
  const archivo=await leer(db);
  assert.equal(archivo.porCodigo.size,1);
  const {nuevos}=restaurarArchivoLiga({},archivo,cat,fusionar);
  const q=nuevos[cat+'-1'].partidos[0];
  assert.equal(q.fecha,'2026-10-12');
  assert.equal(q.actaLocal.titulares[0].nombre,jugadora.nombre);
  assert.equal(q.goleadoresContrastadosFfcv,!['benjamin','alevin'].includes(cat));
  const segunda=await confirmarArchivoLiga(nuevos,cat,archivo,()=>assert.fail('reenvío'));
  assert.equal(segunda.reutilizadas,1);
  assert.equal(segunda.archivadas+segunda.pendientes+segunda.conflictos,0);
  const evidencias=await combinarArchivoPremios(db,clave,[],()=>true);
  const [partido]=partidosParaPremios([],evidencias,clave);
  const id=cat==='copa'?'valenta':cat;
  const verificada=extraerEvidenciaRecord(partido,id,'2026/27','2026-12-31',{...jugadora,categoria:opciones[id][0]},{soloParticipacionEscolar:true});
  assert.equal(verificada.participacion,'confirmada');
  assert.equal(verificada.goles,['benjamin','alevin'].includes(cat)?null:2);
});
test('paginación de 23 actas sin duplicados ni pérdidas',async()=>{
  const db=memoria(Array.from({length:23},(_,i)=>doc(acta('juvenil',String(100+i),i+1))));
  const archivo=await leer(db);
  assert.equal(archivo.porCodigo.size,23);
  assert.equal(archivo.omitidas,0);
});
test('paginación respeta el límite en bytes aunque haya menos de 20 actas',async()=>{
  const db=memoria(Array.from({length:15},(_,i)=>doc(acta('juvenil',String(100+i),i+1,{ampliacion:'x'.repeat(220000)}))));
  const pagina=await leerPaginaArchivo(db,clave);
  assert.ok(pagina.cursor&&pagina.evidencias.length<15);
  assert.equal((await leer(db)).porCodigo.size,15);
});
test('una página truncada o un cursor repetido no se aceptan como archivo completo',async()=>{
  for(const cursor of ['42',undefined,0,{},'incorrecto']){
    await assert.rejects(leerArchivoLiga(async()=>({ok:true,evidencias:[],omitidas:0,cursor})));
  }
});
test('rechaza la firma incorrecta y un código de documento diferente',async()=>{
  const p=doc(acta());
  const db=memoria([{...p,firma:'0'.repeat(64)},{...p,codigoActa:'456'}]);
  const archivo=await leer(db);
  assert.equal(archivo.omitidas,2);
  assert.equal(archivo.porCodigo.size,0);
  await assert.rejects(combinarArchivoPremios(db,clave,[],()=>true));
});
test('no convierte un registro dañado en confirmación de reutilización',async()=>{
  const p=acta(),db=memoria([{...doc(p),firma:'0'.repeat(64)}]);
  const r=await confirmarArchivoLiga(bloque(p),'valenta',vacio,enviar(db));
  assert.equal(r.conflictos,1);
  assert.equal(r.reutilizadas,0);
});
test('una corrección con el mismo marcador conserva la copia anterior y se señala',async()=>{
  const p=acta(),db=memoria([doc(p)]);
  const q=acta('valenta','123',1,{goleadores:{local:[{...jugadora,minutos:'4,7'}],visitante:[]}});
  const r=await confirmarArchivoLiga(bloque(q),'valenta',vacio,enviar(db));
  assert.equal(r.conflictos,1);
  assert.deepEqual(r.codigosConflicto,['123']);
  assert.deepEqual(db.documentos.get('123'),doc(p));
  const ambas=await combinarArchivoPremios(db,clave,[q.evidenciaFirmada],()=>true);
  assert.equal(partidosParaPremios([],ambas,clave).length,0);
});
test('no pisa cambios de marcador, fecha o rival, ni reactiva un aplazado',async()=>{
  const p=acta(),archivo=await leer(memoria([doc(p)]));
  for(const cambio of [{fecha:'2026-12-01'},{resultado:'1-0'},{visitante:'Otro equipo'},{estadoFederativoEspecial:'aplazado'}]){
    const resultado=bloque({...p,...cambio,evidenciaFirmada:null});
    const {nuevos,conflictos}=restaurarArchivoLiga(resultado,archivo,'valenta',fusionar);
    assert.deepEqual(nuevos,resultado);
    assert.ok(conflictos.has('123'));
  }
});
test('el código no se duplica en otra jornada o competición',async()=>{
  const p=acta(),archivo=await leer(memoria([doc(p)]));
  const anterior=bloque(acta('copa'),'copa');
  const {nuevos,conflictos}=restaurarArchivoLiga(anterior,archivo,'valenta',fusionar);
  assert.deepEqual(nuevos,anterior);
  assert.equal(conflictos.size,1);
});
test('descarta fecha imposible, categoría, jornada o resultado incompatibles',()=>{
  const p=acta();
  for(const cambios of [{fecha:'31/02/2027'},{categoria:'Juvenil'},{jornada:3},{resultado:'20-0'},{resultado:'0-2'}])
    assert.equal(evidenciaArchivo({...p,...cambios},'valenta',1),null);
  assert.ok(evidenciaArchivo({...p,resultado:'2:0'},'valenta',1));
});
test('las actas ajenas no consumen el cupo de las del club y Copa va aparte',async()=>{
  const p=acta(),otros=Array.from({length:110},(_,i)=>({...p,local:'Otro club',codActa:String(200+i)}));
  const db=memoria();
  const r=await confirmarArchivoLiga({'valenta-1':{partidos:[...otros,p,p]},...bloque(acta('copa','400'),'copa')},'valenta',vacio,enviar(db));
  assert.equal(r.archivadas,1);
  assert.equal(r.pendientes,0);
  assert.deepEqual([...db.documentos.keys()],['123']);
});
test('si falla el segundo lote se conservan los diez confirmados y se reintenta solo el resto',async()=>{
  const datos=Object.assign({},...Array.from({length:13},(_,i)=>bloque(acta('valenta',String(i+100),i+1))));
  const db=memoria();let n=0;
  const r=await confirmarArchivoLiga(datos,'valenta',vacio,body=>{if(++n===2)throw Error('offline');return enviar(db)(body);});
  assert.equal(r.archivadas,10);
  assert.equal(r.pendientes,3);
  assert.match(textoArchivoLiga(r),/Guardado sin confirmar/);
  const segunda=await confirmarArchivoLiga(datos,'valenta',await leer(db),enviar(db));
  assert.equal(segunda.reutilizadas,10);
  assert.equal(segunda.archivadas,3);
  assert.equal(segunda.pendientes,0);
});
test('una respuesta de solo consulta, incompleta o con otros códigos no confirma escritura',async()=>{
  const p=acta();
  for(const error of [{soloConsulta:true},{ok:false},{archivadas:2},{confirmaciones:{archivadas:['666'],reutilizadas:[],conflictos:[]}},{confirmaciones:null}]){
    const r=await confirmarArchivoLiga(bloque(p),'valenta',vacio,async body=>({...await enviar(memoria())(body),...error}));
    assert.equal(r.pendientes,1);
    assert.equal(r.archivadas,0);
  }
});
test('distingue pendientes sin firma, sin código y en conflicto',async()=>{
  const p=acta();
  const r=await confirmarArchivoLiga({'valenta-1':{partidos:[{...p,evidenciaFirmada:null},{...p,codActa:''}]}},'valenta',vacio,()=>assert.fail());
  assert.equal(r.pendientes,2);
  assert.equal(r.conflictos,0);
});
test('una ficha sin alineación local consulta el calendario de su categoría y la Copa',async()=>{
  const calendario=[acta('valenta','800'),acta('copa','801'),acta('juvenil','802')].map(({evidenciaFirmada,codActa,...p})=>({...p,cod_acta:codActa}));
  const ids=[];
  const r=await recuperarEvidenciasJugador({},categoriaFederativaFfcv,{...jugadora,categoria:'Promoción Valenta ♀'},{
    calendario,storage:null,consultar:async url=>{
      const codigo=new URL(url,'https://pruebas.invalid').searchParams.get('codActa');
      ids.push(codigo);
      return {ok:true,json:async()=>({ok:true,codigoActa:codigo,calendarioPremiosVerificado:true,evidenciaFirmada:acta(codigo==='800'?'valenta':'copa',codigo).evidenciaFirmada})};
    }});
  assert.deepEqual(ids.sort(),['800','801']);
  assert.equal(r.verificadas,2);
});
test('las reutilizadas se excluyen antes del límite de consultas nuevas',()=>{
  const res={'valenta-1':{partidos:[acta(),acta('valenta','124')]}};
  const r=planificarConsultasActasFfcv(res,'valenta',14,{maximo:1,reutilizar:({codigo})=>codigo==='123'?'reutilizada':undefined});
  assert.deepEqual(r.consultar.map(x=>x.codigo),['124']);
  assert.equal(r.reutilizadas.length,1);
});
test('recuperar en Partidos actualiza las cinco competiciones sin escribir en el servidor',async()=>{
  const db=memoria(Object.keys(opciones).map((cat,i)=>doc(acta(cat,String(200+i)))));
  const peticiones=[];
  const pedir=peticionArchivoLiga({getIdToken:async()=>'prueba'},()=>true,async(url,params)=>{
    const body=JSON.parse(params.body);
    peticiones.push(body.action);
    assert.equal(url,'/api/historial-jugadores');
    assert.equal(params.headers.Authorization,'Bearer prueba');
    assert.equal(params.credentials,'same-origin');
    return {ok:true,json:async()=>({ok:true,...await leerPaginaArchivo(db,clave,body.cursor)})};
  });
  const {nuevos,lineas}=recuperarArchivoClub({},await leerArchivoLiga(pedir),fusionar);
  assert.deepEqual(peticiones,['leer-archivo-actas-ffcv']);
  assert.deepEqual(Object.keys(nuevos),Object.keys(opciones).map(cat=>cat+'-1'));
  assert.equal(lineas.length,5);
  assert.equal(lineas.filter(l=>l.includes('solo de participación')).length,2);
});
test('si cambia la sesión durante el token, no se envía la petición',async()=>{
  let vigente=true,llamadas=0;
  const pedir=peticionArchivoLiga({getIdToken:async()=>{vigente=false;return 'anterior';}},()=>vigente,()=>{llamadas++;});
  await assert.rejects(pedir({}),/Sesión cambiada/);
  assert.equal(llamadas,0);
});
test('ignora una respuesta recibida después del cierre de sesión',async()=>{
  let vigente=true;
  const pedir=peticionArchivoLiga({getIdToken:async()=>'prueba'},()=>vigente,async()=>({ok:true,json:async()=>{
    vigente=false;return {ok:true,evidencias:[],cursor:null,omitidas:0};
  }}));
  await assert.rejects(leerArchivoLiga(pedir),/Sesión cambiada/);
});
test('una copia idéntica no se suma dos veces en premios',async()=>{
  const p=acta();
  const entradas=await combinarArchivoPremios(memoria([doc(p)]),clave,[p.evidenciaFirmada],()=>true);
  assert.equal(entradas.length,1);
  assert.equal(partidosParaPremios([],entradas,clave).length,1);
});
test('conserva árbitros y tarjetas del dispositivo al recuperar la alineación',async()=>{
  const p=acta(),antes=bloque({...p,evidenciaFirmada:null,arbitros:['Prueba'],tarjetas:{local:[{minuto:3}]}});
  const archivo=await leer(memoria([doc(p)]));
  const {nuevos}=recuperarArchivoClub(antes,archivo,fusionar);
  const q=nuevos['valenta-1'].partidos[0];
  assert.deepEqual(q.arbitros,['Prueba']);
  assert.equal(q.tarjetas.local[0].minuto,3);
  assert.equal(q.actaLocal.titulares[0].nombre,jugadora.nombre);
  assert.equal(antes['valenta-1'].partidos[0].evidenciaFirmada,null);
});
