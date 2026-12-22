const texto=v=>String(v??'').trim();
const normal=v=>texto(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
/** No usar coincidencias de dos palabras: un club puede presentar equipos A, B y C. */
export function nombreEquipoFederativoFfcv(v){
 let n=normal(v).replace(/\bc\s+d\b/g,'cd').replace(/\bc\s+f\s+s\b/g,'cfs').replace(/\bc\s+f\b/g,'cf').replace(/\bf\s+s\b/g,'fs');
 const tokens=n.split(' ').filter(Boolean);
 const siglas=new Set(['cd','cf','cfs','fs','futsal','club']);
 while(tokens.length>1&&siglas.has(tokens[0]))tokens.shift();
 const sufijo=tokens.length>1&&/^[a-z]$/.test(tokens.at(-1))?tokens.pop():'';
 while(tokens.length>1&&siglas.has(tokens.at(-1)))tokens.pop();
 if(sufijo)tokens.push(sufijo);
 return tokens.join(' ');
}
export function coincideEquipoFederativoFfcv(a,b){
 const x=nombreEquipoFederativoFfcv(a),y=nombreEquipoFederativoFfcv(b);
 if(!x||!y)return false;
 if(x===y)return true;
 const sinSufijo=v=>!/(?:^| )[a-z]$/.test(v);
 return (sinSufijo(x)&&x+' a'===y)||(sinSufijo(y)&&y+' a'===x);
}
export function categoriaFederativaFfcv(v){
 const n=normal(v).replace(/\b(masculino|masculina|femenino|femenina|masc|fem)\b/g,'').replace(/\s+/g,' ').trim();
 return n==='valenta'?'promocion valenta':n;
}
function temporada(v){const t=normal(v);const m=/^(\d{4}) (\d{2}|\d{4})$/.exec(t);return m?m[1]+' '+(m[2].length===2?String(Number(m[1])+((Number(m[2])-Number(m[1].slice(-2))+100)%100)):m[2]):t;}
export function identidadCompatibleEncuentroFfcv(a={},b={}){
 for(const k of ['codActa','codEquipoLocal','codEquipoVisitante','grupoCodigo','competicionCodigo']){
  if(texto(a[k])&&texto(b[k])&&texto(a[k])!==texto(b[k]))return false;
 }
 if(categoriaFederativaFfcv(a.categoria)&&categoriaFederativaFfcv(b.categoria)&&categoriaFederativaFfcv(a.categoria)!==categoriaFederativaFfcv(b.categoria))return false;
 if(temporada(a.temporada)&&temporada(b.temporada)&&temporada(a.temporada)!==temporada(b.temporada))return false;
 if(Number(a.jornada)>0&&Number(b.jornada)>0&&Number(a.jornada)!==Number(b.jornada))return false;
 for(const [lado,codigo] of [['local','codEquipoLocal'],['visitante','codEquipoVisitante']]){
  if(texto(a[codigo])&&texto(a[codigo])===texto(b[codigo]))continue;
  if(texto(a[lado])&&texto(b[lado])&&!coincideEquipoFederativoFfcv(a[lado],b[lado]))return false;
 }
 if(texto(a.condicion)&&texto(b.condicion)&&normal(a.condicion)!==normal(b.condicion))return false;
 if(texto(a.rival)&&texto(b.rival)&&!coincideEquipoFederativoFfcv(a.rival,b.rival))return false;
 return true;
}
