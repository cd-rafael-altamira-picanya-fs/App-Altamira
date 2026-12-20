// Lectura estricta de la tabla pública FFCV; no se guardan licencias ni fotografías.
const htmlTexto = html => String(html ?? '').replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|#160);/gi,' ')
  .replace(/&(?:amp|quot|apos|#39);/gi,x=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'"})[x.toLowerCase()]||x)
  .replace(/&#(\d+);/g,(_,n)=>Number(n)<=0x10ffff?String.fromCodePoint(Number(n)):'')
  .replace(/&#x([\da-f]+);/gi,(_,n)=>parseInt(n,16)<=0x10ffff?String.fromCodePoint(parseInt(n,16)):'')
  .replace(/&([aAeEiIoOuUnNcC])(acute|tilde|cedil);/g,(_,l,t)=>(l+({acute:'\u0301',tilde:'\u0303',cedil:'\u0327'}[t])).normalize('NFC'))
  .replace(/\s+/g,' ').trim();
const clave = x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const claveJugador = x=>clave(String(x??'').split(',').map(p=>p.trim()).reverse().join(' '));
const grupos = {
  juvenil:{competicion:'905431683',grupo:'905431686',titulo:'2ª Juvenil Futsal - Grup - 3'},
  valenta:{competicion:'905431728',grupo:'905431730',titulo:'Lliga Promoció Valenta Futsal - Grup - 2'}
};
export function grupoRanking(cat){return grupos[cat]||null;}
export function interpretarRankingOficial(html,cat){
  const cfg=grupoRanking(cat);if(!cfg)throw Error('Ranking de esta competición no disponible.');
  const cabeceras=[...String(html).matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(m=>clave(htmlTexto(m[1])));
  if(!cabeceras.includes(clave(cfg.titulo)))throw Error('No se pudo confirmar la competición y el grupo del ranking FFCV.');
  const temporada=String(html).match(/<select\b[^>]*\bid=["']sel-temporada["'][^>]*>([\s\S]*?)<\/select>/i)?.[1];
  if(temporada && ![...temporada.matchAll(/<option\b([^>]*)>/gi)].some(m=>/\bselected\b/i.test(m[1])&&/\bvalue=["']22["']/i.test(m[1])))throw Error('No se pudo confirmar la temporada 2026/27.');
  const tabla=[...String(html).matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map(m=>m[1]).find(t=>{
    const h=htmlTexto(t.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i)?.[1]);
    return /Partidos Jugados\s+Goles\s+Penaltis/i.test(h);
  });
  if(!tabla)throw Error('No está publicada la tabla de goleadores.');
  const body=tabla.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i)?.[1]||'';
  const filas=[];const identidades=new Set();
  for(const m of body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const c=[...m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(v=>v[1]);
    if(c.length!==6)throw Error('Formato de fila del ranking no reconocido.');
    const nombre=htmlTexto(c[2].match(/<a\b[^>]*>([\s\S]*?)<\/a>/i)?.[1]);
    const equipo=htmlTexto(c[2].match(/<span\b[^>]*\bid=["']eqpos-\d+["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]);
    const nums=[c[0],c[3],c[4],c[5]].map(htmlTexto);
    if(!nombre||!equipo||nums.some(v=>!/^\d+$/.test(v)))throw Error('Fila del ranking incompleta.');
    const [puesto,partidos,goles,penaltis]=nums.map(Number);
    const id=clave(equipo)+'|'+claveJugador(nombre);
    if(identidades.has(id)||puesto<1||puesto>10||partidos<1||penaltis>goles||goles<1||filas.at(-1)?.goles<goles)throw Error('Datos del ranking inconsistentes.');
    identidades.add(id);filas.push({puesto,nombre,equipo,partidos,goles,penaltis});
  }
  if(!filas.length||filas.length>10)throw Error('No se pudo verificar el ranking publicado.');
  return {...cfg,temporada:'22',limite:10,filas};
}
export function compararJugadorRanking(oficial,equipos){
  const coincidencias=(equipos||[]).filter(e=>clave(e.equipo)===clave(oficial.equipo))
    .flatMap(e=>(e.goleadoresTodos||e.goleadores||[]).filter(j=>claveJugador(j.nombre)===claveJugador(oficial.nombre)));
  if(coincidencias.length!==1)return {golesActas:null,diferencia:null};
  const golesActas=coincidencias[0].goles;
  return {golesActas,diferencia:oficial.goles-golesActas};
}
