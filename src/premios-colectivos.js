// Motor puro de logros colectivos. Sólo resultados guardados, sin red ni Firebase.
export const EQUIPOS_PREMIOS_2026 = Object.freeze({
 benjamin:{nombre:'Benjamín ♂',grupo:'905431813',equipo:'904778052',jornadas:22,escolar:true},
 alevin:{nombre:'Alevín ♂',grupo:'905431799',equipo:'28929097',jornadas:22,escolar:true},
 juvenil:{nombre:'Juvenil ♂',grupo:'905431686',equipo:'905540140',jornadas:30,escolar:false},
 valenta:{nombre:'Valenta ♀',grupo:'905431730',equipo:'26848',jornadas:14,escolar:false}
});
const texto=v=>String(v??'').trim();
export function fechaPremiosISO(v){
 const s=texto(v),m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(s);
 const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):/^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';
 if(!iso)return '';
 const d=new Date(iso+'T12:00:00Z');
 return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===iso?iso:'';
}
export const hoyPremios=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
// Cuenta atrás por días de calendario en España, sin asumir hora de inicio.
export function diasHastaPartido(fecha,hoy=hoyPremios()){
 const f=fechaPremiosISO(fecha),h=fechaPremiosISO(hoy);
 return f&&h?Math.round((Date.parse(f+'T12:00:00Z')-Date.parse(h+'T12:00:00Z'))/86400000):null;
}
const marcador=v=>{const m=/^(\d{1,2})\s*[-:]\s*(\d{1,2})$/.exec(texto(v));return m?[Number(m[1]),Number(m[2])]:null;};
const esDescanso=p=>/^(descansa|descanso)$/i.test(texto(p?.local))||/^(descansa|descanso)$/i.test(texto(p?.visitante));
export function calcularEquipoPremios(cache,clave,hoy=hoyPremios()){
 const cfg=EQUIPOS_PREMIOS_2026[clave];
 if(!cfg)return null;
 const filas=[],vistas=new Set();
 for(let j=1;j<=cfg.jornadas;j++){
  const bloque=cache?.[clave+'-'+j],c=bloque?.codigos;
  if(!bloque||bloque.error||texto(c?.grupo)!==cfg.grupo||texto(c?.temporada)!=='22'||texto(c?.equipoCodigo)!==cfg.equipo||!Array.isArray(bloque.partidos)){
   filas.push({jornada:j,tipo:'sin-datos'});continue;
  }
  const propios=bloque.partidos.filter(p=>texto(p.codEquipoLocal)===cfg.equipo||texto(p.codEquipoVisitante)===cfg.equipo);
  if(propios.length!==1){filas.push({jornada:j,tipo:'sin-datos'});continue;}
  const p=propios[0],local=texto(p.codEquipoLocal)===cfg.equipo,fecha=fechaPremiosISO(p.fecha),id=texto(p.codActa);
  if(esDescanso(p)&&texto(p.fuente)==='FFCV'){filas.push({jornada:j,tipo:'descanso',fecha});continue;}
  const base={jornada:j,fecha,local,id,rival:texto(local?p.visitante:p.local)};
  if(!fecha||fecha<'2026-07-01'||fecha>'2027-06-30'||texto(p.fuente)!=='FFCV'||!base.rival||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad/i.test(texto(p.estadoFederativoOriginal))){filas.push({...base,tipo:'sin-datos'});continue;}
  const estadoPendiente=/^(pendiente|pendientes|programado|por disputar|no disputado|no jugado)$/i.test(texto(p.estado))||/^(pendiente|por disputar|no disputado|no jugado|programado)$/i.test(texto(p.estadoFederativoOriginal));
  if(fecha>hoy||(fecha===hoy&&estadoPendiente&&!['jugado','jugados'].includes(texto(p.estado)))){filas.push({...base,tipo:'futuro',hora:texto(p.hora)});continue;}
  const m=marcador(p.resultado),estado=texto(p.estado);
  if(!id||vistas.has(id)||!m||!['jugado','jugados'].includes(estado)||/pendiente|por disputar|no disputado|no jugado|programado/i.test(texto(p.estadoFederativoOriginal))||(cfg.escolar&&m[0]===0&&m[1]===0)){
   filas.push({...base,tipo:'sin-datos'});continue;
  }
  vistas.add(id);
  const gf=m[local?0:1],gc=m[local?1:0];
  filas.push({...base,tipo:'jugado',gf,gc,resultado:gf>gc?'V':gf===gc?'E':'D'});
 }
 // Si un acta aparece en varias jornadas, ninguna de sus apariciones acredita un logro.
 const repetidas=new Set();
 const actasVistas=new Set();
 for(const f of filas){if(!f.id)continue;if(actasVistas.has(f.id))repetidas.add(f.id);else actasVistas.add(f.id);}
 for(const f of filas){if(repetidas.has(f.id))f.tipo='sin-datos';}
 const jugados=filas.filter(f=>f.tipo==='jugado');
 const ultimaJornada=Math.max(0,...jugados.map(f=>f.jornada));
 let victorias=0,invicto=0,casa=0,cero=0,mejorVictorias=0,mejorInvicto=0,mejorCasa=0,mejorCero=0;
 // Orden de jornadas oficial. Una jornada anterior sin datos rompe la racha;
 // un descanso acreditado no cuenta como partido ni rompe la racha.
 for(const f of filas.filter(f=>f.jornada<=ultimaJornada)){
  if(f.tipo==='descanso')continue;
  if(f.tipo!=='jugado'){victorias=invicto=casa=cero=0;continue;}
  victorias=f.resultado==='V'?victorias+1:0;
  invicto=f.resultado!=='D'?invicto+1:0;
  if(f.local)casa=f.resultado==='V'?casa+1:0;
  cero=f.gc===0?cero+1:0;
  mejorVictorias=Math.max(mejorVictorias,victorias);mejorInvicto=Math.max(mejorInvicto,invicto);
  mejorCasa=Math.max(mejorCasa,casa);mejorCero=Math.max(mejorCero,cero);
 }
 const totalVictorias=jugados.filter(f=>f.resultado==='V').length;
 const retos=[
  ['primera-victoria','🏆','Primera victoria',totalVictorias,1],
  ['racha-fuego','🔥','Racha de fuego',mejorVictorias,3],
  ['imparables','⚡','Imparables',mejorVictorias,5],
  ['reyes-pista','👑','Reyes de la pista',mejorVictorias,10],
  ['fortaleza','🛡️','Fortaleza Altamira',mejorInvicto,5],
  ['fortin','🏰','Nuestro fortín',mejorCasa,5],
  ['invencible','🦁','El invencible',mejorInvicto,10],
  ['muralla','🧱','Muralla infranqueable',mejorCero,3]
 ].map(([id,icono,nombre,actual,meta])=>({id,icono,nombre,actual,meta,conseguido:actual>=meta}));
 // Muro derivado de resultados ya validados. Un encuentro puede representar varios hitos.
 const cronologia=[...jugados].sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.jornada-b.jornada);
 const memorias=new Map();
 const recordar=(f,icono,titulo)=>{
  if(!f)return;
  if(!memorias.has(f.id))memorias.set(f.id,{...f,hitos:[]});
  memorias.get(f.id).hitos.push({icono,titulo});
 };
 const triunfos=cronologia.filter(f=>f.resultado==='V');
 recordar(triunfos[0],'🏆','Primera victoria registrada');
 recordar([...triunfos].sort((a,b)=>(b.gf-b.gc)-(a.gf-a.gc)||a.fecha.localeCompare(b.fecha)||a.jornada-b.jornada)[0],'⚡','Mayor diferencia de goles en una victoria registrada');
 recordar(cronologia.find(f=>f.gc===0),'🛡️','Primera portería a cero registrada');
 const muro=[...memorias.values()].sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.jornada-a.jornada);
 // Récords observados, con evidencia de todos los empates en cada máximo.
 const record=(id,icono,nombre,filas,valor)=>{
  if(!filas.length)return null;
  const maximo=Math.max(...filas.map(valor));
  return {id,icono,nombre,valor:maximo,evidencias:filas.filter(f=>valor(f)===maximo).map(f=>({id:f.id,fecha:f.fecha,jornada:f.jornada,gf:f.gf,gc:f.gc,rival:f.rival}))};
 };
 const records=[record('goles','⚽','Más goles a favor en un encuentro',cronologia,f=>f.gf),record('margen','⚡','Mayor diferencia en una victoria',triunfos,f=>f.gf-f.gc)].filter(Boolean);
 // Sorpresas calculables con el último marcador válido. Sin inferir minutos, remontadas ni rendimiento individual.
 const ultimoValido=cronologia[cronologia.length-1]||null;
 const sorpresas=[];
 if(ultimoValido&&ultimoValido.resultado==='V'&&ultimoValido.gc===0)sorpresas.push({id:'victoria-cero',icono:'🛡️',nombre:'Victoria con portería a cero',partido:ultimoValido});
 if(ultimoValido&&records.some(r=>r.evidencias.some(f=>f.id===ultimoValido.id)))sorpresas.push({id:'record-observado',icono:'⭐',nombre:'Récord de temporada igualado o alcanzado',partido:ultimoValido});

 const pendientes=filas.filter(f=>f.tipo==='sin-datos'&&f.jornada<=ultimaJornada).length;
 return {clave,nombre:cfg.nombre,escolar:cfg.escolar,jugados:jugados.length,victorias:totalVictorias,empates:jugados.filter(f=>f.resultado==='E').length,derrotas:jugados.filter(f=>f.resultado==='D').length,gf:jugados.reduce((n,f)=>n+f.gf,0),gc:jugados.reduce((n,f)=>n+f.gc,0),rachaVictorias:victorias,mejorVictorias,mejorInvicto,mejorCasa,mejorCero,pendientes,retos,muro,records,sorpresas,encuentros:cronologia,ultimo:[...jugados].sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.jornada-a.jornada)[0]||null,proximo:filas.filter(f=>f.tipo==='futuro').sort((a,b)=>a.fecha.localeCompare(b.fecha)||a.hora.localeCompare(b.hora))[0]||null};
}
// Remontadas: la secuencia completa debe coincidir con el marcador validado.
// En goles del mismo minuto se toma el déficit mínimo demostrable (sin inventar orden).
export function calcularRemontadas(equipo,partidos){
 const candidatos=new Map(),conflictos=new Set();
 const victorias=new Map((equipo?.encuentros||[]).filter(f=>f.resultado==='V').map(f=>[String(f.id),f]));
 for(const p of (Array.isArray(partidos)?partidos:[])){
  const id=String(p?.codActa||''),f=victorias.get(id);
  if(!f||p.fuenteActa!=='Acta oficial FFCV'||!['jugado','jugados'].includes(p.estado)||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad/i.test(String(p.estadoFederativoOriginal||'')))continue;
  const lado=f.local?'local':'visitante',otro=f.local?'visitante':'local',m=marcador(p.resultado);
  if(texto(p.condicion).toLowerCase()!==lado||fechaPremiosISO(p.fecha||p.fechaPartido||p.fechaISO)!==f.fecha||!m||m[f.local?0:1]!==f.gf||m[f.local?1:0]!==f.gc||!Array.isArray(p.goleadores?.local)||!Array.isArray(p.goleadores?.visitante))continue;
  const minutos=new Map();let valido=true,gf=0,gc=0;
  for(const origen of [lado,otro])for(const g of p.goleadores[origen]){
   if(!g||!texto(g.nombre)){valido=false;continue;}
   const marcas=texto(g.minutos).split(',').map(t=>t.trim().replace(/['’′]$/,''));
   if(!marcas.length||marcas.some(t=>!/^\d{1,3}$/.test(t)||Number(t)>120)){valido=false;continue;}
   const favor=g.ownGoal?origen===otro:origen===lado;
   for(const marca of marcas){
    const minuto=Number(marca),grupo=minutos.get(minuto)||{gf:0,gc:0};
    grupo[favor?'gf':'gc']++;minutos.set(minuto,grupo);
    if(favor)gf++;else gc++;
   }
  }
  if(!valido||gf!==f.gf||gc!==f.gc)continue;
  let ventaja=0,deficit=0;
  for(const [,g] of [...minutos].sort((a,b)=>a[0]-b[0])){
   ventaja+=g.gf-g.gc;deficit=Math.max(deficit,-ventaja);
  }
  const fila={...f,deficit};
  if(candidatos.has(id)&&candidatos.get(id).deficit!==deficit)conflictos.add(id);
  else candidatos.set(id,fila);
 }
 return [...candidatos].filter(([id,f])=>!conflictos.has(id)&&f.deficit>0).map(([,f])=>f).sort((a,b)=>b.deficit-a.deficit||b.fecha.localeCompare(a.fecha));
}
// Propuestas de jornada adaptadas al tipo de competición, sin resultados inventados.
export function desafiosProximaJornada(equipo){
 if(!equipo?.proximo)return [];
 const comunes=[
  {id:'union',icono:'🤝',titulo:'Unidos hasta el final',detalle:'Animar y ayudar a los compañeros desde el primer minuto.'},
  {id:'respeto',icono:'🛡️',titulo:'Competir con respeto',detalle:'Respetar las decisiones arbitrales y al rival, sea cual sea el marcador.'}
 ];
 const deportivo=equipo.escolar?
  {id:'aprendizaje',icono:'🌱',titulo:'Aprender jugando',detalle:'Practicar una acción trabajada en el entrenamiento y compartir el balón.'}:
  {id:'competir',icono:'⚔️',titulo:'Competir como equipo',detalle:'Mantener la concentración, colaborar en defensa y buscar ocasiones juntos.'};
 return [deportivo,...comunes];
}
// Jornada perfecta: una victoria verificada de cada categoría en una misma semana civil.
export function jornadasPerfectas(equipos){
 const semanas=new Map();
 for(const e of (Array.isArray(equipos)?equipos:[]))for(const f of (e.encuentros||[])){
  if(f.resultado!=='V'||!f.id||!fechaPremiosISO(f.fecha))continue;
  const d=new Date(f.fecha+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  const semana=d.toISOString().slice(0,10),categorias=semanas.get(semana)||new Map();
  if(!categorias.has(e.clave))categorias.set(e.clave,{categoria:e.clave,acta:f.id,fecha:f.fecha,gf:f.gf,gc:f.gc});
  semanas.set(semana,categorias);
 }
 return [...semanas].filter(([,c])=>Object.keys(EQUIPOS_PREMIOS_2026).every(k=>c.has(k))).map(([semana,c])=>({semana,evidencias:[...c.values()]})).sort((a,b)=>b.semana.localeCompare(a.semana));
}
export function calcularClubPremios(cache,hoy=hoyPremios()){
 const equipos=Object.keys(EQUIPOS_PREMIOS_2026).map(k=>calcularEquipoPremios(cache,k,hoy));
 return {equipos,jornadasPerfectas:jornadasPerfectas(equipos),victorias:equipos.reduce((n,e)=>n+e.victorias,0),partidos:equipos.reduce((n,e)=>n+e.jugados,0),logros:equipos.reduce((n,e)=>n+e.retos.filter(r=>r.conseguido).length,0)};
}
