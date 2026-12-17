const clave=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const texto=v=>typeof v==='string'?v.trim():'';
function nombre(v){
 if(typeof v==='string')return v.trim().slice(0,160);
 if(!v||typeof v!=='object'||Array.isArray(v))return '';
 for(const k of ['nombre_completo','nombre_visible','nombre_real','nombre_arbitro','nombre_persona','nombre']){const n=texto(v[k]);if(n)return n.slice(0,160);}
 return '';
}
export function extraerArbitrosActa(obj){
 const salida=[],vistos=new Set(),visitados=new Set();
 const agregar=(v,rol)=>{
  if(Array.isArray(v)){for(const x of v)agregar(x,rol);return;}
  const n=nombre(v);
  if(!n||/^(no consta|sin asignar|pendiente|ninguno|-)$/i.test(n))return;
  const r=clave(v?.rol||v?.cargo||v?.tipo_arbitro||'');
  const cargo=rol==='Árbitro'?(r==='arbitroprincipal'?'Árbitro principal':r==='segundoarbitro'||r==='arbitro2'?'Segundo árbitro':r==='cronomet rador'.replace(' ','')?'Cronometrador':rol):rol;
  const id=clave(n)+'|'+cargo;if(!vistos.has(id)){vistos.add(id);salida.push({nombre:n,rol:cargo});}
 };
 const roles={arbitro:'Árbitro',arbitros:'Árbitro',nombrearbitro:'Árbitro',arbitroprincipal:'Árbitro principal',nombrearbitroprincipal:'Árbitro principal',arbitro1:'Árbitro principal',arbitro2:'Segundo árbitro',segundoarbitro:'Segundo árbitro',nombresegundoarbitro:'Segundo árbitro',cronometrador:'Cronometrador',redactoracta:'Redactor del acta',arbitroredactor:'Redactor del acta',firmanteacta:'Firmante del acta',arbitrofirmante:'Firmante del acta'};
 const recorrer=(o,d=0)=>{if(!o||typeof o!=='object'||d>10||visitados.has(o))return;visitados.add(o);for(const [k,v] of Object.entries(o)){const rol=Object.hasOwn(roles,clave(k))?roles[clave(k)]:null;if(rol)agregar(v,rol);else if(v&&typeof v==='object')recorrer(v,d+1);}};
 recorrer(obj);
 return salida.length?salida:null;
}
export function conservarArbitrosActa(nuevo,previo){
 const mapa=new Map();
 for(const lista of [nuevo,previo])if(Array.isArray(lista))for(const x of lista){if(!x||!texto(x.nombre)||!texto(x.rol))continue;const id=clave(x.nombre)+'|'+x.rol;if(!mapa.has(id))mapa.set(id,{nombre:x.nombre,rol:x.rol});}
 return mapa.size?[...mapa.values()]:null;
}
