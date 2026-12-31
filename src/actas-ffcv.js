import { estadoEspecialEncuentroFfcv, conservarMetadatosActaFfcv } from './metadatos-ffcv.js';
const clave=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const texto=v=>typeof v==='string'?v.trim():'';
function nombre(v){
 if(typeof v==='string')return v.trim().slice(0,160);
 if(!v||typeof v!=='object'||Array.isArray(v))return '';
 for(const k of ['nombre_completo','nombre_visible','nombre_real','nombre_arbitro','nombre_persona','nombre']){const n=texto(v[k]);if(n)return n.slice(0,160);}
 return '';
}
const ROLES_ARBITRALES={
 arbitro:'Árbitro',arbitros:'Árbitro',nombrearbitro:'Árbitro',
 arbitroprincipal:'Árbitro principal',nombrearbitroprincipal:'Árbitro principal',arbitro1:'Árbitro principal',
 arbitro2:'Segundo árbitro',segundoarbitro:'Segundo árbitro',nombresegundoarbitro:'Segundo árbitro',
 arbitroasistente:'Árbitro asistente',nombrearbitroasistente:'Árbitro asistente',asistentearbitral:'Árbitro asistente',
 tercerarbitro:'Tercer árbitro',arbitro3:'Tercer árbitro',cuartoarbitro:'Cuarto árbitro',arbitro4:'Cuarto árbitro',
 cronometrador:'Cronometrador',nombrecronometrador:'Cronometrador',anotador:'Anotador',
 redactoracta:'Redactor del acta',arbitroredactor:'Redactor del acta',firmanteacta:'Firmante del acta',arbitrofirmante:'Firmante del acta'
};
export function extraerArbitrosActa(obj){
 const salida=[],vistos=new Set(),visitados=new Set();
 const agregar=(v,rol)=>{
  if(Array.isArray(v)){for(const x of v)agregar(x,rol);return;}
  const n=nombre(v);
  if(!n||/^(no consta|sin asignar|pendiente|ninguno|-)$/i.test(n)||/^\d+$/.test(n))return;
  const r=clave(v?.rol||v?.cargo||v?.tipo_arbitro||'');
  const cargo=rol==='Árbitro'?(ROLES_ARBITRALES[r]||rol):rol;
  const id=clave(n)+'|'+cargo;if(!vistos.has(id)){vistos.add(id);salida.push({nombre:n,rol:cargo});}
 };
 const recorrer=(o,d=0)=>{if(!o||typeof o!=='object'||d>10||visitados.has(o))return;visitados.add(o);for(const [k,v] of Object.entries(o)){
  const rol=Object.hasOwn(ROLES_ARBITRALES,clave(k))?ROLES_ARBITRALES[clave(k)]:null;
  if(rol)agregar(v,rol);
  // Un contenedor arbitral puede incluir campos específicos por cargo.
  if(v&&typeof v==='object'&&(!rol||!Array.isArray(v)&&!nombre(v)))recorrer(v,d+1);
 }};
 recorrer(obj);
 return salida.length?salida:null;
}
export function conservarArbitrosActa(nuevo,previo){
 const mapa=new Map();
 for(const lista of [nuevo,previo])if(Array.isArray(lista))for(const x of lista){if(!x||!texto(x.nombre)||!texto(x.rol))continue;const id=clave(x.nombre)+'|'+x.rol;if(!mapa.has(id))mapa.set(id,{nombre:x.nombre,rol:x.rol});}
 return mapa.size?[...mapa.values()]:null;
}

function campoExplicito(o,claves){
 if(!o||typeof o!=='object')return undefined;
 const keys=new Set(claves.map(clave));
 for(const [k,v] of Object.entries(o))if(keys.has(clave(k)))return v;
}
export function tipoTarjetaActa(tipo,ruta=''){
 const reconocer=v=>{
  const t=clave(v);
  if(/dobleamarilla|segundaamarilla|segundaamonestacion|segundamonestacion|dobleamonestacion|2amarilla|2aamarilla|2amonestacion|2aamonestacion|segundatarjetaamarilla|2atarjetaamarilla/.test(t))return 'doble_amarilla';
  if(/roja|expulsion|expulsado|expulsada/.test(t))return 'roja';
  if(/amarilla|amonest/.test(t))return 'amarilla';
  return '';
 };
 return reconocer(tipo)||reconocer(ruta);
}
export function datosParticipacionActa(j){
 const raw=campoExplicito(j,['minutos_disputados','minutos_jugados','tiempo_disputado','minutosDisputados']);
 const minutos=(typeof raw==='number'||typeof raw==='string')&&/^\d{1,3}(?:\.\d{1,2})?$/.test(String(raw).trim())&&Number(raw)<=120?Number(raw):null;
 const flag=clave(campoExplicito(j,['participo','ha_jugado','jugado','participacion_efectiva','participacion_confirmada','participacion']));
 const no=['0','false','no','nojugo','noparticipo','nodisputada'].includes(flag);
 const si=['1','true','si','s','yes','jugado','participo','confirmada','disputado'].includes(flag);
 if(no&&minutos>0)return {participacionEnRevision:true};
 if(j?.participacionEnRevision===true)return {participacionEnRevision:true};
 return {...(no?{participacion:'no_disputada'}:si||minutos>0?{participacion:'confirmada'}:{}),...(minutos!==null?{minutosDisputados:minutos}:{})};
}
export function golPropiaPuerta(j){
 // Código 102 contrastado en ocho fichas oficiales: el autor pertenece al equipo que encaja el gol.
 return String(campoExplicito(j,['tipo_gol'])??'').trim()==='102'||['1','true','si','s','yes'].includes(clave(campoExplicito(j,['ownGoal','gol_propia_puerta','autogol','es_autogol'])))||/^(propiapuerta|autogol|golpropiapuerta|owngoal)$/.test(clave(campoExplicito(j,['tipo_gol','tipo_anotacion','tipo'])));
}
export function arbitrosParaMostrar(lista){
 if(!Array.isArray(lista))return [];
 const grupos=new Map();
 for(const a of lista){if(!a?.nombre||!a?.rol)continue;const k=clave(a.nombre),g=grupos.get(k)||{nombre:a.nombre,roles:[]};if(!g.roles.includes(a.rol))g.roles.push(a.rol);grupos.set(k,g);}
 return [...grupos.values()].map(g=>({nombre:g.nombre,rol:(g.roles.length>1?g.roles.filter(r=>r!=='Árbitro'):g.roles).join(' · ')||'Árbitro'}));
}

export function detectarIncidenciasActa(obj){
 const salida={observaciones:false,incidencias:false};const visitados=new Set();
 const tiene=v=>typeof v==='string'?Boolean(v.trim()&&!/^(ninguna|ninguno|sin incidencias|sin observaciones|no consta|no|-)$/i.test(v.trim())):Array.isArray(v)?v.some(tiene):v&&typeof v==='object'?Object.values(v).some(tiene):false;
 const recorrer=(o,d=0)=>{if(!o||typeof o!=='object'||d>10||visitados.has(o))return;visitados.add(o);for(const [k,v] of Object.entries(o)){
  const c=clave(k);
  if(['observacionesarbitrales','observacionesacta','observacionesdelarbitro'].includes(c)&&tiene(v))salida.observaciones=true;
  if(['incidenciasarbitrales','incidenciasacta','incidenciasdelpartido'].includes(c)&&tiene(v))salida.incidencias=true;
  if(v&&typeof v==='object')recorrer(v,d+1);
 }};
 recorrer(obj);
 return salida.observaciones||salida.incidencias?salida:null;
}
export function conservarIncidenciasActa(nuevo,previo){
 const observaciones=nuevo?.observaciones===true||previo?.observaciones===true;
 const incidencias=nuevo?.incidencias===true||previo?.incidencias===true;
 return observaciones||incidencias?{observaciones,incidencias}:null;
}
/** Contabiliza por equipo beneficiario; los eventos conservan el equipo del autor. */
export function contarGolesMarcadorFfcv(goleadores){
 const total={local:0,visitante:0};
 for(const lado of ['local','visitante'])for(const g of (Array.isArray(goleadores?.[lado])?goleadores[lado]:[])){
  if (!g || typeof g !== 'object') continue;
  const beneficiario=golPropiaPuerta(g)?(lado==='local'?'visitante':'local'):lado;
  total[beneficiario]+=String(g.minutos??g.minuto??'').split(',').filter(t=>t.trim()).length||1;
 }
 return total;
}
export function golesCoincidenMarcadorFfcv(goleadores,resultado){
 const m=/^(\d+)\s*[-–—:]\s*(\d+)$/.exec(String(resultado||'').trim());
 if(!m||!Array.isArray(goleadores?.local)||!Array.isArray(goleadores?.visitante)||[...goleadores.local,...goleadores.visitante].some(g=>!g||typeof g!=='object'||!String(g.nombre??'').trim()))return false;
 const n=contarGolesMarcadorFfcv(goleadores);
 return n.local===Number(m[1])&&n.visitante===Number(m[2]);
}
export function comprobarIntegridadActa(p){
 const faltan=[];
 const m=/^(\d+)\s*[-–—:]\s*(\d+)$/.exec(String(p?.resultado||'').trim());
 if(!m)faltan.push('Marcador');
 if(p?.fuenteActa!=='Acta oficial FFCV')faltan.push('Procedencia oficial del acta');
 for(const lado of ['local','visitante']){
  const a=lado==='local'?p?.actaLocal:p?.actaVisitante;
  if(!a?.titulares?.length)faltan.push('Titulares '+lado);
  if(a?.sinClasificar?.length)faltan.push('Alineación sin clasificar '+lado);
  if(!a?.cuerpoTecnico?.length)faltan.push('Cuerpo técnico '+lado);
  const n=contarGolesMarcadorFfcv(p?.goleadores)[lado];
  if(m&&(!Array.isArray(p?.goleadores?.local)||!Array.isArray(p?.goleadores?.visitante)||p.goleadores[lado].some(g=>!g||typeof g!=='object'||!String(g.nombre??'').trim())||n!==Number(m[lado==='local'?1:2])))faltan.push('Goles por contrastar '+lado);
 }
 return {estado:faltan.length?'revisar':'datos_basicos_coherentes',faltan};
}

/** Normaliza minutos explícitos sin asignar un minuto a eventos que no lo tienen. */
export function minutoEventoActaFfcv(valor){
 const original=String(valor??'').trim();
 const m=/^(\d{1,3})(?:\s*\+\s*(\d{1,2}))?\s*(?:['′’ºª]|min(?:uto)?s?\.?)?$/i.exec(original);
 if(!m)return {minuto:original,orden:Infinity,adicional:0};
 return {minuto:Number(m[1])+(m[2]?'+'+Number(m[2]):'')+"'",orden:Number(m[1]),adicional:Number(m[2]||0)};
}
const ordenEvento=(a,b)=>a.orden===b.orden?a.adicional-b.adicional:a.orden-b.orden;
export const etiquetasTarjetasFfcv={amarilla:'Tarjeta amarilla',doble_amarilla:'Expulsión por doble amarilla',roja:'Tarjeta roja'};

/** Preserva eventos distintos, incluso en el mismo minuto; no suma copias repetidas. */
export function conservarTarjetasActa(...fuentes){
 const resultado={local:[],visitante:[]};
 const completar=(anterior,nuevo)=>Object.fromEntries(Object.entries({...nuevo,...anterior}).map(([k,v])=>[k,v==null||v===''?nuevo[k]:v]).filter(([,v])=>v!==undefined));
 for(const lado of ['local','visitante']){
  const grupos=new Map(),eventosId=new Map();
  for(const fuente of fuentes){
   if(!Array.isArray(fuente?.[lado]))continue;
   const vistosFuente=new Map();
   for(const t of fuente[lado]){
    if(!t?.nombre||!['amarilla','doble_amarilla','roja'].includes(t.tarjeta))continue;
    const min=minutoEventoActaFfcv(t.minuto);
    const firma=[clave(t.nombre),t.tarjeta,min.minuto].join('|');
    const id=String(t.idEvento??'').trim();
    const usados=vistosFuente.get(firma)||new Set();vistosFuente.set(firma,usados);
    if(id&&eventosId.has(id)){
      const celda=eventosId.get(id);
      celda.valor=completar(celda.valor,t);
      usados.add(celda);
      continue;
    }
    const lista=grupos.get(firma)||[];
    grupos.set(firma,lista);
    let celda=lista.find(c=>!usados.has(c)&&(!id||!c.valor.idEvento)&&(!normalizarDorsalActaFfcv(t.dorsal)||!normalizarDorsalActaFfcv(c.valor.dorsal)||normalizarDorsalActaFfcv(t.dorsal)===normalizarDorsalActaFfcv(c.valor.dorsal)));
    if(celda){celda.valor=completar(celda.valor,t);}
    else{celda={valor:{...t}};lista.push(celda);}
    usados.add(celda);
    if(id)eventosId.set(id,celda);
   }
  }
  resultado[lado]=[...grupos.values()].flatMap(lista=>lista.map(c=>c.valor)).sort((a,b)=>ordenEvento(minutoEventoActaFfcv(a.minuto),minutoEventoActaFfcv(b.minuto)));
 }
 return resultado.local.length||resultado.visitante.length?resultado:null;
}

/** Cronología derivada de los eventos del acta, sin inventar minutos ni marcadores. */
export function construirCronologiaActa(goleadores,tarjetas){
 const eventos=[];
 for(const lado of ['local','visitante']){
  for(const g of (Array.isArray(goleadores?.[lado])?goleadores[lado]:[])){
   if(!g?.nombre)continue;
   const minutos=String(g.minutos??g.minuto??'').split(',').map(x=>x.trim()).filter(Boolean);
   for(const minuto of (minutos.length?minutos:['']))eventos.push({lado,nombre:g.nombre,tipo:'gol',ownGoal:golPropiaPuerta(g),...minutoEventoActaFfcv(minuto)});
  }
  for(const t of (Array.isArray(tarjetas?.[lado])?tarjetas[lado]:[])){
   if(!t?.nombre||!['amarilla','doble_amarilla','roja'].includes(t.tarjeta))continue;
   eventos.push({lado,nombre:t.nombre,tipo:t.tarjeta,...(t.rol?{rol:t.rol}:{}),...(t.dorsal?{dorsal:t.dorsal}:{}),...minutoEventoActaFfcv(t.minuto)});
  }
 }
 return eventos.sort(ordenEvento);
}

/** Política incremental: no borrar datos ni considerar una respuesta parcial completa. */
export function fechaFfcvISO(valor){
 const t=String(valor||'').trim();
 const m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(t);
 return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'): /^\d{4}-\d{2}-\d{2}$/.test(t)?t:'';
}
const requiereRevisionGolesFfcv=p=>['jugado','jugados','finalizado','disputado'].includes(String(p?.estado||'').toLowerCase())&&!p.estadoFederativoEspecial&&(p.revisionGolesPendienteFfcv===true||p.goleadoresContrastadosFfcv===false||!golesCoincidenMarcadorFfcv(p.goleadores,p.resultado));
export function reutilizarJornadaFfcv(item,ahora=Date.now()){
 if(!item||item.error||!Array.isArray(item.partidos)||!item.partidos.length)return false;
 if(item.partidos.some(requiereRevisionGolesFfcv))return false;
 const edad=ahora-Date.parse(item.consultado||'');
 if(!Number.isFinite(edad)||edad<0)return false;
 const fechas=item.partidos.filter(p=>p.estado!=='descanso').map(p=>Date.parse(fechaFfcvISO(p.fecha)));
 const cerrada=item.partidos.every(p=>p.estado==='descanso'||(!p.estadoFederativoEspecial&&['jugado','jugados'].includes(p.estado)&&actaConDatosBasicosFfcv(p)&&ahora-Date.parse(fechaFfcvISO(p.fecha))>14*86400000));
 const futura=fechas.length>0&&fechas.every(f=>f-ahora>7*86400000);
 return edad<(cerrada?7*86400000:futura?86400000:15*60000);
}

/** Solo una lista disciplinaria explícita permite distinguir cero de ausencia de datos. */
export function coberturaTarjetasActaFfcv(obj,tarjetas){
 const campos={local:['tarjetaslocal','tarjetasequipolocal'],visitante:['tarjetasvisitante','tarjetasequipovisitante'],ambos:['tarjetas','tarjetaspartido','tarjetasacta']};
 const listas={local:[],visitante:[],ambos:[]},vistos=new Set(),q=[obj];
 const contenedores=new Set(['data','datos','partido','ficha','acta','informacionpartido','disciplina']);
 while(q.length&&vistos.size<30){
  const o=q.shift();if(!o||typeof o!=='object'||Array.isArray(o)||vistos.has(o))continue;vistos.add(o);
  for(const [k,v] of Object.entries(o)){
   const kk=clave(k);
   if(contenedores.has(kk)&&v&&typeof v==='object'&&!Array.isArray(v))q.push(v);
   for(const lado of ['local','visitante','ambos'])if(campos[lado].includes(kk)){
    let arr=v;if(typeof v==='string'&&v.trim().startsWith('[')){try{arr=JSON.parse(v);}catch{arr=null;}}
    if(Array.isArray(arr))listas[lado].push(arr.length);
   }
  }
 }
 const n={local:tarjetas?.local?.length||0,visitante:tarjetas?.visitante?.length||0};
 const total=n.local+n.visitante;
 const global=listas.ambos.length>0&&listas.ambos.every(x=>x===total);
 return Object.fromEntries(['local','visitante'].map(lado=>{
  const hay= listas[lado].length>0;
  const coincide=hay?listas[lado].every(x=>x===n[lado]):global;
  return [lado,coincide?(n[lado]?'eventos_confirmados':'sin_eventos_confirmado'):(hay||listas.ambos.length||n[lado]?'parcial':'sin_confirmar')];
 }));
}
export function camposOpcionalesSinConfirmarActaFfcv(p){
 const faltan=[];
 for(const lado of ['local','visitante']){
  const a=lado==='local'?p?.actaLocal:p?.actaVisitante;
  const jugadores=[...(a?.titulares||[]),...(a?.suplentes||[]),...(a?.sinClasificar||[])];
  if(!a?.plantillaFederativa?.length)faltan.push('Plantilla federativa '+lado);
  if(jugadores.length&&jugadores.some(j=>!j.participacion||j.minutosDisputados==null))faltan.push('Participación efectiva o minutos jugados '+lado);
  if(jugadores.length&&jugadores.some(j=>!j.posicion))faltan.push('Demarcaciones '+lado);
 }
 return faltan;
}

export function camposPendientesActaFfcv(p){
 const faltan=[...comprobarIntegridadActa(p).faltan];
 if((p?.revisionGolesPendienteFfcv===true||p?.goleadoresContrastadosFfcv===false)&&!faltan.some(c=>c.startsWith('Goles por contrastar')))faltan.push('Goles sin confirmar en la última consulta oficial');
 if(!p?.arbitros?.length)faltan.push('Árbitro');
 const meta=conservarMetadatosActaFfcv(p?.metadatosActa,{...p,pabellon:p?.pabellon||p?.campo});
 for(const [k,label] of Object.entries({pabellon:'Pabellón',fecha:'Fecha',hora:'Hora',jornada:'Jornada',competicion:'Competición',grupo:'Grupo',temporada:'Temporada'}))if(!meta[k])faltan.push(label);
 for(const lado of ['local','visitante']){
  const a=lado==='local'?p?.actaLocal:p?.actaVisitante;
  const jugadores=[...(a?.titulares||[]),...(a?.suplentes||[]),...(a?.sinClasificar||[])];
  if(jugadores.some(j=>!normalizarDorsalActaFfcv(j.dorsal)))faltan.push('Dorsales '+lado);
  if(a?.titulares?.length&&!Array.isArray(a?.suplentes))faltan.push('Lista de suplentes '+lado);
  if(!['eventos_confirmados','sin_eventos_confirmado'].includes(p?.coberturaTarjetas?.[lado])||(p?.coberturaTarjetas?.[lado]==='sin_eventos_confirmado'&&p?.tarjetas?.[lado]?.length))faltan.push('Tarjetas por contrastar '+lado);
  if((p?.tarjetas?.[lado]||[]).some(t=>!Number.isFinite(minutoEventoActaFfcv(t.minuto).orden)))faltan.push('Minutos de tarjetas '+lado);
  if((p?.goleadores?.[lado]||[]).some(g=>!String(g.minutos??g.minuto??'').trim()||String(g.minutos??g.minuto??'').split(',').some(t=>!Number.isFinite(minutoEventoActaFfcv(t).orden))))faltan.push('Minutos de goles '+lado);
 }
 return [...new Set(faltan)];
}
export function describirPendientesActaFfcv(p){
 const marcador=/^(\d+)\s*[-–—:]\s*(\d+)$/.exec(String(p?.resultado||'').trim());
 const goles=contarGolesMarcadorFfcv(p?.goleadores);
 return camposPendientesActaFfcv(p).map(campo=>{
   const lado=campo.endsWith('visitante')?'visitante':'local';
   if(campo.startsWith('Titulares '))return 'Sin titulares identificados del equipo '+lado;
   if(marcador&&campo.startsWith('Goles por contrastar ')){
     return 'Equipo '+lado+' · '+goles[lado]+' goles registrados y '+marcador[lado==='local'?1:2]+' en el marcador. Goles individuales pendientes';
   }
   return campo;
 }).join(' · ');
}
export function actaConDatosBasicosFfcv(p){
 return camposPendientesActaFfcv(p).length===0;
}
export function planActaFfcv(p,ahora=Date.now()){
 const marcador=v=>String(v||'').replace(/\s/g,'').replace(/[:–—]/g,'-');
 const ultimoIntento=ahora-Date.parse(p?.actaIntentadaEn||'');
 const mismoMarcador=marcador(p?.actaMarcadorIntentado)===marcador(p?.resultado);
 if(mismoMarcador&&Number.isFinite(ultimoIntento)&&ultimoIntento>=0&&ultimoIntento<15*60000&&p?.actaUltimoIntento==='error')return 'espera';
 if(requiereRevisionGolesFfcv(p))return mismoMarcador&&Number.isFinite(ultimoIntento)&&ultimoIntento>=0&&ultimoIntento<15*60000?'parcial':'consultar';
 if(p?.revisionParcialFfcv===1&&!actaConDatosBasicosFfcv(p)&&p?.revisionGolesFfcv!==2)return 'consultar';
 if(p?.actaMarcadorConsultado&&marcador(p.actaMarcadorConsultado)!==marcador(p.resultado))return 'consultar';
 const edad=ahora-Date.parse(p?.actaConsultadaEn||'');
 if(!Number.isFinite(edad)||edad<0)return 'consultar';
 const basica=actaConDatosBasicosFfcv(p);
 if(basica&&edad<7*86400000)return 'reutilizada';
 if(!basica&&edad<6*3600000)return 'parcial';
 return 'consultar';
}


/** Cola incremental: los partidos pendientes no tienen acta y los errores no bloquean la recuperación de otros encuentros. */
export function planificarConsultasActasFfcv(jornadas,prefijo,limite,{forzar=false,ahora=Date.now(),maximo=6,reutilizar}={}){
 const candidatos=[],sinCodigo=[],conflictos=[],porCodigo=new Map(),reutilizadas=[],parciales=[],enEspera=[];
 for(const [claveJ,item] of Object.entries(jornadas||{})){
  if(!claveJ.startsWith(prefijo+'-'))continue;
  const j=Number(claveJ.slice(prefijo.length+1));if(!Number.isInteger(j)||j<1||j>limite)continue;
  for(const p of (Array.isArray(item?.partidos)?item.partidos:[])){
   if(!['jugado','jugados','finalizado','disputado'].includes(String(p?.estado||'').toLowerCase())||estadoEspecialEncuentroFfcv(p)||!/^\d{1,2}\s*[-–—:]\s*\d{1,2}$/.test(String(p?.resultado||'').trim()))continue;
   const codigo=String(p.codActa||'').trim();
   const registro={clave:claveJ,p,codigo};
   if(!/^\d+$/.test(codigo)){sinCodigo.push(registro);continue;}
   const grupo=porCodigo.get(codigo)||[];grupo.push(registro);porCodigo.set(codigo,grupo);
  }
 }
 for(const grupo of porCodigo.values()){
  const primero=grupo[0],firma=r=>[r.clave,clave(r.p.local),clave(r.p.visitante),String(r.p.resultado||'').replace(/\s/g,'').replace(/[:–—]/g,'-')].join('|');
  if(grupo.some(r=>firma(r)!==firma(primero))){conflictos.push(...grupo);continue;}
  // Resolver la reutilización antes del límite para que las actas del archivo
  // no consuman los turnos de las nuevas o corregidas.
  const decision=reutilizar?.(primero);
  const plan=decision || (forzar?'consultar':planActaFfcv(primero.p,ahora));
  if(plan==='reutilizada')reutilizadas.push(primero);
  else if(plan==='parcial')parciales.push(primero);
  else if(plan==='espera')enEspera.push(primero);
  else candidatos.push(primero);
 }
 const intento=r=>Date.parse(r.p.actaIntentadaEn||r.p.actaConsultadaEn||'')||0;
 candidatos.sort((a,b)=>Number(requiereRevisionGolesFfcv(b.p))-Number(requiereRevisionGolesFfcv(a.p))||intento(a)-intento(b)||Number(a.p.jornada||0)-Number(b.p.jornada||0));
 const tope=forzar?candidatos.length:Math.max(1,Math.min(20,Number(maximo)||6));
 return {consultar:candidatos.slice(0,tope),aplazadas:candidatos.slice(tope),reutilizadas,parciales,enEspera,sinCodigo,conflictos};
}

/** Selecciona una sola lista de goles para no ocultar una versión completa por una consulta parcial. */
export function seleccionarGolesActaFfcv(consultados,guardados,resultado){
 if(golesCoincidenMarcadorFfcv(consultados,resultado))return consultados;
 if(golesCoincidenMarcadorFfcv(guardados,resultado))return guardados;
 const total=g=>{const c=contarGolesMarcadorFfcv(g);return c.local+c.visitante;};
 if(consultados&&total(consultados)>total(guardados))return consultados;
 return guardados||consultados||null;
}

/** Las listas de goles son versiones del mismo acta, nunca se suman entre sí. */
export function reconciliarGolesActaFfcv(nuevo={},previo={},resultado='',consultaOficial=false){
 const n=nuevo?.goleadores||null,p=previo?.goleadores||null;
 const normal=v=>String(v||'').replace(/\s/g,'').replace(/[–—:]/g,'-');
 const completo=v=>golesCoincidenMarcadorFfcv(v,resultado);
 const previoConfirmado=completo(p)&&previo?.goleadoresContrastadosFfcv===true&&(!previo.actaMarcadorConsultado||normal(previo.actaMarcadorConsultado)===normal(resultado));
 const nuevoConfirmado=completo(n)&&(consultaOficial||nuevo?.goleadoresContrastadosFfcv===true||nuevo?.goleadoresContrastadosFfcv!==false&&nuevo?.fuenteActa==='Acta oficial FFCV')&&(!nuevo.actaMarcadorConsultado||normal(nuevo.actaMarcadorConsultado)===normal(resultado));
 const goleadores=nuevoConfirmado?n:previoConfirmado?p:seleccionarGolesActaFfcv(n,p,resultado);
 const confirmado=nuevoConfirmado||previoConfirmado;
 const revisar=consultaOficial&&!nuevoConfirmado||nuevo?.revisionGolesPendienteFfcv===true||(!nuevoConfirmado&&previo?.revisionGolesPendienteFfcv===true)||!confirmado;
 const historial=[...(Array.isArray(previo?.historialGoleadoresFfcv)?previo.historialGoleadoresFfcv:[])];
 const entradas=new Set(historial.map(x=>JSON.stringify(x)));
 for(const entrada of (Array.isArray(nuevo?.historialGoleadoresFfcv)?nuevo.historialGoleadoresFfcv:[])){
   const k=JSON.stringify(entrada);if(!entradas.has(k)){entradas.add(k);historial.push(entrada);}
 }
 const vistos=new Set([JSON.stringify(goleadores),...historial.map(x=>JSON.stringify(x?.goleadores))]);
 for(const lista of [p,n]){
   if(!lista)continue;
   const k=JSON.stringify(lista);
   if(!vistos.has(k)){vistos.add(k);historial.push({fecha:new Date().toISOString(),goleadores:lista});}
 }
 return {goleadores,goleadoresContrastadosFfcv:confirmado,revisionGolesPendienteFfcv:revisar,...(historial.length?{historialGoleadoresFfcv:historial}:{})};
}

/** Conserva las plantillas federativas como información distinta de la convocatoria. */
export function conservarPlantillasFederativasFfcv(...fuentes){
 const personas=new Map();
 for(const lista of fuentes)if(Array.isArray(lista))for(const p of lista){
  if(!p||!texto(p.nombre))continue;
  const nombre=texto(p.nombre),dorsal=normalizarDorsalActaFfcv(p.dorsal),posicion=normalizarPosicionActaFfcv(p.posicion);
  const k=clave(nombre)+'|'+dorsal;
  if(!personas.has(k))personas.set(k,{nombre,dorsal,posicion});
  else if(!personas.get(k).posicion&&posicion)personas.get(k).posicion=posicion;
 }
 return [...personas.values()];
}

/** Conservar cargos explícitos por persona sin mezclar jugadores y técnicos. */
export function normalizarRolTecnicoFfcv(valor){
 const t=texto(valor), k=clave(t);
 if(!t||!/[a-z]/i.test(k)||['cuerpotecnico','tecnico','tecnica','staff','noconsta','sincargo','cargonoindicado','porconfirmar','pendiente','null','undefined','otros'].includes(k))return '';
 const roles={entrenador:'Entrenador/a',entrenadora:'Entrenador/a',entrenadoraa:'Entrenador/a',primerentrenador:'Entrenador/a',primerentrenadora:'Entrenador/a',entrenadorprincipal:'Entrenador/a',segundoentrenador:'Segundo entrenador/a',segundoentrenadora:'Segundo entrenador/a',entrenador2:'Segundo entrenador/a',delegado:'Delegado/a',delegada:'Delegado/a',delegadoequipo:'Delegado/a',asistentetecnico:'Asistente técnico/a',asistentetecnica:'Asistente técnico/a',preparadorfisico:'Preparador/a físico/a',preparadorafisica:'Preparador/a físico/a',fisioterapeuta:'Fisioterapeuta'};
 return roles[k]||t.slice(0,100);
}
export function conservarCuerpoTecnicoFfcv(...fuentes){
 const personas=new Map();
 for(const fuente of fuentes)for(const p of (Array.isArray(fuente)?fuente:[])){
  const n=texto(typeof p==='string'?p:p?.nombre);
  if(!n||!/[a-z]/i.test(clave(n))||['noconsta','sinnombre','null','undefined','true','false','pendiente'].includes(clave(n)))continue;
  const rol=normalizarRolTecnicoFfcv(p?.rol)||normalizarRolTecnicoFfcv(p?.posicion)||'';
  const k=clave(n)+'|'+clave(rol);
  const fila=personas.get(k);
  if(!fila)personas.set(k,{nombre:n,rol:rol||'Cuerpo técnico',posicion:rol||'Cargo no indicado',foto:texto(p?.foto)});
  else if(!fila.foto&&texto(p?.foto))fila.foto=texto(p.foto);
 }
 const especificos=new Set([...personas.values()].filter(p=>p.rol!=='Cuerpo técnico').map(p=>clave(p.nombre)));
 return [...personas.values()].filter(p=>p.rol!=='Cuerpo técnico'||!especificos.has(clave(p.nombre)));
}

export function conservarPlantillaEnActaFfcv(nuevo,previo){
 const base=nuevo||previo;
 if(!base)return null;
 const plantillaFederativa=conservarPlantillasFederativasFfcv(nuevo?.plantillaFederativa,previo?.plantillaFederativa);
 const salida={...previo,...nuevo,...(plantillaFederativa.length?{plantillaFederativa}:{})};
 if(nuevo?.cuerpoTecnico||previo?.cuerpoTecnico)salida.cuerpoTecnico=conservarCuerpoTecnicoFfcv(nuevo?.cuerpoTecnico,previo?.cuerpoTecnico);
 return {...salida,...fusionarConvocatoriaFfcv(nuevo,previo)};
}

/** Consolida por nombre y dorsal inequívocos, manteniendo las evidencias de titularidad. */
export function fusionarConvocatoriaFfcv(...fuentes){
 const roles=['titulares','suplentes','sinClasificar'];
 const dorsalesPorNombre=new Map(),filas=[];
 fuentes.forEach((acta,fuente)=>{
  for(const rol of roles)for(const p of (Array.isArray(acta?.[rol])?acta[rol]:[])){
   if(!p||!texto(p.nombre))continue;
   const nombre=clave(p.nombre),dorsal=normalizarDorsalActaFfcv(p.dorsal);
   const ds=dorsalesPorNombre.get(nombre)||new Set();if(dorsal)ds.add(dorsal);dorsalesPorNombre.set(nombre,ds);
   filas.push({p,nombre,dorsal,rol,fuente});
  }
 });
 const grupos=new Map();
 for(const f of filas){
  const ds=dorsalesPorNombre.get(f.nombre);
  const dorsal=f.dorsal|| (ds.size===1?[...ds][0]:'');
  const k=f.nombre+'|'+dorsal;const g=grupos.get(k)||{dorsal,filas:[]};g.filas.push(f);grupos.set(k,g);
 }
 const salida={titulares:[],suplentes:[],sinClasificar:[]};
 for(const {dorsal,filas:items} of grupos.values()){
  const datos={};
  for(const {p} of items)for(const [k,v] of Object.entries(p))if(v!==null&&v!==undefined&&v!==''&&(!Object.hasOwn(datos,k)||datos[k]===''))datos[k]=v;
  datos.dorsal=dorsal;
  const posicion=items.map(x=>normalizarPosicionActaFfcv(x.p.posicion)).find(Boolean);if(posicion)datos.posicion=posicion;else if(Object.hasOwn(datos,'posicion'))datos.posicion='';
  // Los cargos son independientes: capitán y portero pueden ser la misma persona.
  const revisiones=[];
  for(const campo of ['capitan','portero']){
   delete datos[campo];
   const candidatas=items.map(x=>({fuente:x.fuente,v:funcionesJugadorActaFfcv(x.p)})).filter(x=>x.v[campo]!==undefined||x.v.funcionesEnRevision?.includes(campo));
   if(!candidatas.length)continue;
   const actuales=candidatas.filter(x=>x.fuente===candidatas[0].fuente);
   const valores=new Set(actuales.map(x=>x.v[campo]).filter(x=>x!==undefined));
   if(valores.size!==1||actuales.some(x=>x.v.funcionesEnRevision?.includes(campo)))revisiones.push(campo);
   else datos[campo]=[...valores][0];
  }
  delete datos.badge;delete datos.badgeColor;delete datos.funcionesEnRevision;
  if(revisiones.length)datos.funcionesEnRevision=revisiones;
  const insignia=insigniasJugadorActaFfcv(datos)[0];
  if(insignia){datos.badge=insignia.label;datos.badgeColor=insignia.color;}
  // La fuente más reciente con clasificación explícita prevalece. Una contradicción en
  // esa misma fuente se conserva como pendiente, no como titular ni suplente.
  const clasificadas=items.filter(x=>x.rol!=='sinClasificar'||x.p.titularidadEnRevision===true);
  const primera=clasificadas[0]?.fuente;
  const relevantes=clasificadas.filter(x=>x.fuente===primera);
  const vistos=new Set(relevantes.flatMap(x=>[...(x.rol!=='sinClasificar'?[x.rol]:[]),...(x.p.titularidadEnRevision===true?['titulares','suplentes']:[])]));
  const historicos=[...new Set(items.flatMap(x=>[...(x.rol!=='sinClasificar'?[x.rol]:[]),...(Array.isArray(x.p.rolesObservadosActa)?x.p.rolesObservadosActa:[])]))].filter(x=>x==='titulares'||x==='suplentes');
  const identidadAmbigua=!dorsal&&dorsalesPorNombre.get(items[0].nombre)?.size>1;
  const rol=vistos.size===1&&!identidadAmbigua?[...vistos][0]:'sinClasificar';
  delete datos.titularidadEnRevision;delete datos.rolesObservadosActa;
  if(vistos.size>1||identidadAmbigua)datos.titularidadEnRevision=true;
  if(historicos.length>1)datos.rolesObservadosActa=historicos;
  // Participación: no combinar minutos y estado de consultas incompatibles.
  delete datos.participacion;delete datos.minutosDisputados;delete datos.participacionEnRevision;
  const evidencias=items.map(x=>({fuente:x.fuente,d:datosParticipacionActa(x.p)})).filter(x=>Object.keys(x.d).length);
  if(evidencias.length){
   const grupo=evidencias.filter(x=>x.fuente===evidencias[0].fuente).map(x=>x.d);
   const estados=new Set(grupo.map(x=>x.participacion).filter(Boolean));
   const tiempos=new Set(grupo.map(x=>x.minutosDisputados).filter(Number.isFinite));
   if(grupo.some(x=>x.participacionEnRevision)||estados.size>1||tiempos.size>1)datos.participacionEnRevision=true;
   else Object.assign(datos,...grupo);
  }
  salida[rol].push(datos);
 }
 return salida;
}

/** Solo dorsales publicados, sin convertir identificadores federativos en camisetas. */
export function normalizarDorsalActaFfcv(valor){
 const t=String(valor??'').trim();
 const m=/^(?:#\s*|(?:dorsal|n[.º°o]+)\s*)?(\d{1,3})$/i.exec(t);
 return m?m[1]:'';
}
export function normalizarPosicionActaFfcv(valor){
 const t=texto(valor),k=clave(t);
 if(!t||/^(noconsta|sinposicion|porconfirmar|pendiente|null|undefined)$/.test(k)||!/[a-z]/i.test(k))return '';
 const nombres={pt:'Portero/a',por:'Portero/a'};
 return nombres[k]||t;
}
function banderaJugadorActa(v){
 const k=clave(v);
 if(['1','true','s','si','yes','y'].includes(k))return true;
 if(['0','false','n','no'].includes(k))return false;
}
export function funcionesJugadorActaFfcv(p={}){
 const cap=banderaJugadorActa(campoExplicito(p,['capitan','es_capitan','es_capitana','is_captain']));
 const por=banderaJugadorActa(campoExplicito(p,['portero','es_portero','es_portera','is_goalkeeper']));
 const badge=clave(p.badge),revision=Array.isArray(p.funcionesEnRevision)?p.funcionesEnRevision:[];
 const capitan=revision.includes('capitan')?undefined:cap??(['c','capitan','capitana'].includes(badge)?true:undefined);
 const portero=revision.includes('portero')?undefined:por??(['pt','portero','portera'].includes(badge)||['portero','portera','porteroa','guardameta'].includes(clave(normalizarPosicionActaFfcv(p.posicion)))?true:undefined);
 return {...(capitan!==undefined?{capitan}:{}),...(portero!==undefined?{portero}:{}),...(revision.length?{funcionesEnRevision:revision}:{})};
}
export function insigniasJugadorActaFfcv(p={}){
 const funciones=funcionesJugadorActaFfcv(p);
 const out=[];
 if(funciones.capitan===true)out.push({label:'C',titulo:'Capitán o capitana',color:'#f97316'});
 if(funciones.portero===true)out.push({label:'PT',titulo:'Portero o portera',color:'#06b6d4'});
 return out;
}
