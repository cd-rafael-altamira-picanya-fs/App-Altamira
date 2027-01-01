import assert from 'node:assert/strict';
import test from 'node:test';
import {prepararLoteValenta,fotoUnicaValenta,fotoValentaValida,registrosFotosValenta,fotosGoleadoresPrivadas,fotosCatalogoPlantilla,nombreFoto} from '../server/fotos-valenta.js';
import {posicionesCapturasFfcv} from '../src/posiciones-plantilla.js';
const b=Buffer.alloc(32);b.write('RIFF');b.writeUInt32LE(24,4);b.write('WEBP',8);
const foto='data:image/webp;base64,'+b.toString('base64');
const r={nombre:'Nombre Apellido',nombreFederativo:'Apellido, Nombre',dorsal:'07',foto};
const j={nombre:'APELLIDO, NOMBRE',dorsal:7,categoria:'Promoción Valenta ♀'};
test('nombre completo, dorsal y categoría únicos',()=>{
 const lote=prepararLoteValenta([r]);
 assert.equal(fotoUnicaValenta(lote,j,[j]),foto);
 assert.equal(fotoUnicaValenta(lote,{...j,dorsal:8},[j]),null);
 assert.equal(fotoUnicaValenta(lote,{...j,categoria:'Juvenil'},[j]),null);
 assert.equal(fotoUnicaValenta(lote,j,[j,{...j}]),null);
 assert.equal(fotoUnicaValenta([{...lote[0],activa:false}],j,[j]),null);
 assert.throws(()=>prepararLoteValenta([r,{...r,nombre:'Otra Persona',nombreFederativo:'Persona, Otra'}]));
 assert.equal(fotoValentaValida('https://ejemplo.com/persona.webp'),false);
});

test('abreviatura federativa exacta solo con dorsal único de Valenta',()=>{
 const lote=prepararLoteValenta([{...r,nombre:'Nombre Apellido Segundo',nombreFederativo:'APELLIDO SEGUNDO, NOMBRE'}]);
 const breve={...j,nombre:'NOMBRE APELLIDO'};
 assert.equal(fotoUnicaValenta(lote,breve,[breve]),foto);
 assert.equal(fotoUnicaValenta(lote,{...breve,nombre:'Nombre Otro'},[breve]),null);
 assert.equal(fotoUnicaValenta(lote,{...breve,dorsal:8},[breve]),null);
 assert.equal(fotoUnicaValenta(lote,breve,[breve,{...breve,nombre:'Otra Persona'}]),null);
 assert.equal(fotoUnicaValenta(lote,breve,[breve,{...breve,nombre:'Nombre Apellido Segundo'}]),null);
 assert.equal(fotoUnicaValenta(lote,breve,[breve,{...breve,categoria:'Juvenil'}]),foto);
 const sinDorsal=prepararLoteValenta([{...r,nombre:'Nombre Apellido Segundo',nombreFederativo:'APELLIDO SEGUNDO, NOMBRE',dorsal:''}]);
 const noDorsal={...breve,dorsal:''};
 assert.equal(fotoUnicaValenta(sinDorsal,noDorsal,[noDorsal]),null);
});

test('paquete privado exclusivo de pruebas y retirada persistente',()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',ALTAMIRA_VALENTA_FOTOS_PRIVADAS:JSON.stringify({formato:'altamira-fotos-valenta-v1',registros:[r]})};
 const [precargada]=registrosFotosValenta([],env);
 assert.equal(precargada.foto,foto);
 assert.deepEqual(registrosFotosValenta([],{...env,VERCEL_ENV:'production'}),[]);
 assert.deepEqual(registrosFotosValenta([],{...env,VERCEL_GIT_COMMIT_REF:'otra'}),[]);
 const retirada={...precargada,activa:false};delete retirada.foto;
 assert.deepEqual(registrosFotosValenta([retirada],env),[retirada]);
 assert.equal(fotoUnicaValenta(registrosFotosValenta([retirada],env),j,[j]),null);
 const otra={...precargada,id:'otra',alias:['otro nombre'],activa:false};
 assert.deepEqual(registrosFotosValenta([otra],env),[otra]);
 assert.equal(registrosFotosValenta([],{...env,ALTAMIRA_VALENTA_FOTOS_PRIVADAS:'malformado'}).length,0);
});

test('Juvenil independiente de Valenta y con dorsal único en su categoría',()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',ALTAMIRA_JUVENIL_FOTOS_PRIVADAS:JSON.stringify({formato:'altamira-fotos-juvenil-v1',registros:[r]})};
 const lote=registrosFotosValenta([],env,'juvenil');
 const ju={...j,categoria:'Juvenil ♂'};
 assert.equal(lote.length,1);
 assert.equal(fotoUnicaValenta(lote,ju,[j,ju],'juvenil'),foto);
 assert.equal(fotoUnicaValenta(lote,j,[j,ju],'juvenil'),null);
 assert.equal(fotoUnicaValenta(lote,ju,[j,ju]),null);
 assert.equal(fotoUnicaValenta(lote,ju,[j,ju,{...ju,nombre:'Otra Persona'}],'juvenil'),null);
 assert.deepEqual(registrosFotosValenta([],env),[]);
 assert.deepEqual(registrosFotosValenta([],{...env,VERCEL_ENV:'production'},'juvenil'),[]);
 const retirada={...lote[0],activa:false};
 assert.deepEqual(registrosFotosValenta([retirada],env,'juvenil'),[retirada]);
});


test('Alevín permite nombre de pila exacto y dorsal único solo en su categoría',()=>{
 const incompleto={...r,nombre:'Nombre',nombreFederativo:'Nombre',pendienteIdentidad:true};
 assert.throws(()=>prepararLoteValenta([incompleto]));
 const lote=prepararLoteValenta([incompleto],'alevin');
 assert.equal(lote[0].nombreParcial,true);
 assert.equal(lote[0].activa,true);
 const al={...j,nombre:'NOMBRE',categoria:'Alevín ♂'};
 assert.equal(fotoUnicaValenta(lote,al,[al],'alevin'),foto);
 const completo={...al,nombre:'Nombre Apellido Otro'};
 assert.equal(fotoUnicaValenta(lote,completo,[completo],'alevin'),foto);
 const federado={...al,nombre:'Apellido Otro, NOMBRE'};
 assert.equal(fotoUnicaValenta(lote,federado,[federado],'alevin'),foto);
 assert.equal(fotoUnicaValenta(lote,{...al,nombre:'Otro'},[al],'alevin'),null);
 assert.equal(fotoUnicaValenta(lote,{...al,dorsal:8},[al],'alevin'),null);
 assert.equal(fotoUnicaValenta(lote,al,[al,{...al,nombre:'Otra Persona'}],'alevin'),null);
 assert.equal(fotoUnicaValenta(lote,al,[al,{...al,nombre:'Nombre Otro',dorsal:4}],'alevin'),foto);
 assert.equal(fotoUnicaValenta(lote,j,[al,j],'alevin'),null);
 assert.equal(fotoUnicaValenta([{...lote[0],activa:false}],al,[al],'alevin'),null);
});

test('Benjamín: coincidencia única por nombre, dorsal y categoría; ámbito privado',()=>{
 const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'pruebas',ALTAMIRA_BENJAMIN_FOTOS_PRIVADAS:JSON.stringify({formato:'altamira-fotos-benjamin-v1',registros:[r]})};
 const lote=registrosFotosValenta([],env,'benjamin');
 const be={...j,categoria:'Benjamín ♂'};
 assert.equal(lote.length,1);
 assert.equal(fotoUnicaValenta(lote,be,[j,be],'benjamin'),foto);
 assert.equal(fotoUnicaValenta(lote,j,[j,be],'benjamin'),null);
 assert.equal(fotoUnicaValenta(lote,{...be,dorsal:8},[be],'benjamin'),null);
 assert.equal(fotoUnicaValenta(lote,be,[be,{...be,nombre:'Otra Persona'}],'benjamin'),null);
 assert.equal(fotoUnicaValenta(lote,{...be,rol:'Directiva'},[be],'benjamin'),null);
 assert.deepEqual(registrosFotosValenta([],env,'alevin'),[]);
 assert.deepEqual(registrosFotosValenta([],{...env,VERCEL_ENV:'production'},'benjamin'),[]);
 assert.deepEqual(registrosFotosValenta([],{...env,VERCEL_GIT_COMMIT_REF:'otra'},'benjamin'),[]);
 assert.equal(fotoUnicaValenta([{...lote[0],activa:false}],be,[be],'benjamin'),null);
});

test('goleadores: nombre oficial completo aun sin ficha, nunca otro nombre por dorsal',()=>{
 const lote=prepararLoteValenta([r],'juvenil');
 const mapa=new Map(fotosGoleadoresPrivadas(lote,[{...j,nombre:'Otra Persona',categoria:'Juvenil ♂'}],'juvenil').map(x=>[x.id,x.foto]));
 assert.equal(mapa.get('nombre apellido|'),foto);
 assert.equal(mapa.get('nombre apellido|7'),foto);
 assert.equal(mapa.get('otra persona|7'),undefined);
 assert.equal(mapa.get('nombre apellido|8'),undefined);
 assert.equal(fotosGoleadoresPrivadas([{...lote[0],activa:false}],[],'juvenil').length,0);
 const parcial=prepararLoteValenta([{...r,nombre:'Nombre',nombreFederativo:'Nombre',pendienteIdentidad:true}],'alevin');
 assert.equal(fotosGoleadoresPrivadas(parcial,[],'alevin').length,0);
 const jugador={...j,nombre:'Nombre Apellido',categoria:'Alevín ♂'};
 const m=new Map(fotosGoleadoresPrivadas(parcial,[jugador],'alevin').map(x=>[x.id,x.foto]));
 assert.equal(m.get('nombre apellido|7'),foto);
 assert.equal(m.get('nombre apellido|'),undefined);
});

const parciales=posicionesCapturasFfcv.filter(([grupo,,nombre])=>grupo==='alevin'&&!nombre.includes(' '));
function fotoDePrueba(numero){
 const buffer=Buffer.from(b);
 buffer.writeUInt8(Number(numero),20);
 return 'data:image/webp;base64,'+buffer.toString('base64');
}
const loteParcial=prepararLoteValenta(parciales.map(([,d,n])=>({
 nombre:n.toLowerCase(),dorsal:d.padStart(2,'0'),pendienteIdentidad:true,foto:fotoDePrueba(d)
})),'alevin');

test('plantilla privada muestra los cinco dorsales con nombre de pila sin alta ni alias para goles',()=>{
 assert.deepEqual(parciales.map(([,d])=>Number(d)).sort((a,b)=>a-b),[2,5,7,8,9]);
 const fotos=fotosCatalogoPlantilla(loteParcial,[],'alevin');
 assert.equal(fotos.length,parciales.length);
 for(const [,d,n] of parciales){
  assert.deepEqual(fotos.find(f=>f.id===nombreFoto(n)+'|'+d),{id:nombreFoto(n)+'|'+d,foto:fotoDePrueba(d)});
 }
 assert.deepEqual(fotosGoleadoresPrivadas(loteParcial,[],'alevin'),[]);
 assert.deepEqual(fotosCatalogoPlantilla(loteParcial,[],'benjamin'),[]);
});

test('no basta el dorsal si hay un conflicto, otra identidad, retirada o foto inválida',()=>{
 const [r]=loteParcial, otra={nombre:'Otra Persona',dorsal:r.dorsal,categoria:'Alevín ♂'};
 for(const cambio of [{activa:false},{pendienteIdentidad:true},{foto:'sin imagen'},{nombre:'Otro'},{dorsal:'0'}]){
  assert.deepEqual(fotosCatalogoPlantilla([{...r,...cambio}],[],'alevin'),[]);
 }
 assert.deepEqual(fotosCatalogoPlantilla([r,{...r,id:'otra'}],[],'alevin'),[]);
 assert.deepEqual(fotosCatalogoPlantilla([r],[otra],'alevin'),[]);
 assert.equal(fotosCatalogoPlantilla([r],[{...otra,categoria:'Juvenil ♂'}],'alevin').length,1);
});

test('la variante corta de una foto con nombre completo exige dorsal y respeta las tildes y el orden federativo',()=>{
 const [,dorsal,nombre]=parciales.find(([,d])=>d==='7');
 const nombreConTilde=nombre.replace('E','É');
 const lote=prepararLoteValenta([{nombre:nombreConTilde+' Apellido',nombreFederativo:'Apellido, '+nombreConTilde,dorsal,foto}],'alevin');
 const mapa=new Map(fotosCatalogoPlantilla(lote,[],'alevin').map(f=>[f.id,f.foto]));
 assert.equal(mapa.get(nombreFoto(nombre)+'|7'),foto);
 assert.equal(mapa.get(nombreFoto(nombre)+'|4'),undefined);
 assert.equal(mapa.has(nombreFoto(nombre)+'|'),false);
});
