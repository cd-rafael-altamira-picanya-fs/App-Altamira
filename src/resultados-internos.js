// Reglamento escolar FFCV: Circular 31/41, temporada 2026/27.
export const REGLAS_COMPETICION = Object.freeze({
  '2026/27': Object.freeze({benjamin:'formativa',alevin:'formativa'})
});
const normal = v => String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export const categoriaEscolar = v => {
  const cat=normal(v).replace(/\b(masculino|masculina|femenino|femenina|masc|fem)\b/g,'').trim(); return ({benjamin:'benjamin',benjami:'benjamin',alevin:'alevin',alevi:'alevin'})[cat]||'';
};
export const esCompeticionFormativa = (temporada,categoria) => REGLAS_COMPETICION[temporada]?.[categoriaEscolar(categoria)]==='formativa';
export function temporadaDeFechaPartido(fecha) {
  const f=String(fecha??'').trim();
  const iso=/^(\d{4})-(\d{1,2})-\d{1,2}(?:$|T)/.exec(f);
  const eu=/^\d{1,2}[/](\d{1,2})[/](\d{4})$/.exec(f);
  if(!iso&&!eu)return '';
  const y=Number(iso?iso[1]:eu[2]),m=Number(iso?iso[2]:eu[1]);
  if(m<1||m>12)return '';
  const inicio=m>=7?y:y-1;
  return inicio+'/'+String(inicio+1).slice(-2);
}
export const marcadorEscolarNoPublicado = (p,categoria) => esCompeticionFormativa(temporadaDeFechaPartido(p?.fecha||p?.fechaPartido||p?.fechaHora),p?.categoria||categoria);
const equipo = v => typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
export const claveResultadoInterno = p => [p.jornada,normal(p.local),normal(p.visitante)].join('|');
export function validarResultadosInternos(filas) {
  if(!Array.isArray(filas)||!filas.length||filas.length>300)throw Error('Introduce entre 1 y 300 resultados.');
  const claves=new Set(), ocupacion=new Set();
  return filas.map((p,i)=>{
    const {jornada,golesLocal,golesVisitante}=p||{},local=equipo(p?.local),visitante=equipo(p?.visitante);
    if(!Number.isSafeInteger(jornada)||jornada<1||jornada>100||!local||!visitante||local.length>120||visitante.length>120||!normal(local)||!normal(visitante)||normal(local)===normal(visitante)||[local,visitante].some(n=>/^(descansa|descanso|pendiente)$/i.test(n))||![golesLocal,golesVisitante].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=99))throw Error('Fila '+(i+1)+': jornada, equipos o goles no válidos.');
    const fila={jornada,local,visitante,golesLocal,golesVisitante},clave=claveResultadoInterno(fila);
    const ocupados=[local,visitante].map(n=>jornada+'|'+normal(n));
    if(claves.has(clave)||ocupados.some(k=>ocupacion.has(k)))throw Error('Fila '+(i+1)+': partido duplicado o equipo repetido en la jornada.');
    claves.add(clave);ocupados.forEach(k=>ocupacion.add(k));
    return fila;
  });
}
export function leerResultadosInternos(texto) {
  const lineas=String(texto||'').trim().split(/\r?\n/).filter(l=>l.trim());
  return validarResultadosInternos(lineas.map((l,i)=>{
    const c=l.split(';').map(s=>s.trim());
    if(c.length!==5||![c[0],c[3],c[4]].every(v=>/^\d+$/.test(v)))throw Error('Fila '+(i+1)+': usa jornada;local;visitante;goles local;goles visitante.');
    return {jornada:Number(c[0]),local:c[1],visitante:c[2],golesLocal:Number(c[3]),golesVisitante:Number(c[4])};
  }));
}
export function fusionarResultadosInternos(previos,nuevos) {
  const mapa=new Map((previos||[]).map(p=>[claveResultadoInterno(p),p]));
  validarResultadosInternos(nuevos).forEach(p=>mapa.set(claveResultadoInterno(p),p));
  return validarResultadosInternos([...mapa.values()]).sort((a,b)=>a.jornada-b.jornada||a.local.localeCompare(b.local,'es'));
}
export function tablaResultadosInternos(filas) {
  if(!filas?.length)return [];
  const equipos=new Map();
  const get=n=>{const k=normal(n);if(!equipos.has(k))equipos.set(k,{equipo:n,pj:0,pg:0,pe:0,pp:0,gf:0,gc:0,dg:0,pts:0});return equipos.get(k)};
  for(const p of validarResultadosInternos(filas)){
    for(const [n,gf,gc] of [[p.local,p.golesLocal,p.golesVisitante],[p.visitante,p.golesVisitante,p.golesLocal]]){
      const f=get(n);f.pj++;f.gf+=gf;f.gc+=gc;f.dg=f.gf-f.gc;
      if(gf>gc){f.pg++;f.pts+=3}else if(gf===gc){f.pe++;f.pts++}else f.pp++;
    }
  }
  const orden=[...equipos.values()].sort((a,b)=>b.pts-a.pts||b.dg-a.dg||b.gf-a.gf||a.equipo.localeCompare(b.equipo,'es'));
  return orden.map((f,i)=>({...f,posicion:orden.findIndex(x=>x.pts===f.pts&&x.dg===f.dg&&x.gf===f.gf)+1}));
}
