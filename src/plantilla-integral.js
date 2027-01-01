import { categoriaConvocatoria, convocatoriaCompatible } from '../server/convocatorias.js';
import { tokensIdentidad } from './identidad-jugador.js';
import { golesParaEstadisticas } from './estadisticas-ffcv.js';
import { premiosUnicosDeFicha } from './medallas-automaticas.js';

const nombre=v=>tokensIdentidad(v).sort().join(' ');
const dorsal=v=>{const s=String(v??'').trim().replace(/^#/,'');return /^\d{1,3}$/.test(s)?String(Number(s)):''};
const categoria=v=>categoriaConvocatoria(v);
const mismoNombre=(a,b)=>nombre(a)===nombre(b);
const mismaCategoria=(a,b)=>Boolean(categoria(a)&&categoria(a)===categoria(b));

export function ordenarPlantillaIntegral(lista){
 const orden=j=>dorsal(j.dorsal)===''?Infinity:Number(dorsal(j.dorsal));
 return lista.filter(j=>!j.repetidaEnListado).map(j=>j.datosListado?
   {...j,nombre:j.datosListado.nombre,dorsal:j.datosListado.dorsal,posicion:j.datosListado.posicion}:j)
   .sort((a,b)=>orden(a)-orden(b)||String(a.nombre).localeCompare(String(b.nombre),'es')||String(a.id).localeCompare(String(b.id)));
}
function identidadInequivoca(j,lista){
 const n=nombre(j?.nombre), d=dorsal(j?.dorsal);
 if(!j?.soloCatalogo||j.identidadPendiente||!n||n.split(' ').length<2||d===''||!categoria(j.categoria))return false;
 const candidatos=lista.filter(x=>mismaCategoria(x.categoria,j.categoria)&&(mismoNombre(x.nombre,j.nombre)||dorsal(x.dorsal)===d));
 return candidatos.length===1&&candidatos[0].id===j.id;
}
export function actaCatalogoConfirmada(p,j,lista){
 if(!identidadInequivoca(j,lista)||p?.fuenteActa!=='Acta oficial FFCV'||!convocatoriaCompatible(p,j))return false;
 const lado=String(p.condicion||'').toLowerCase();
 if(!['local','visitante'].includes(lado))return false;
 const club=v=>/rafael\s+altamira/i.test(String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
 if(!club(p[lado])||club(p[lado==='local'?'visitante':'local']))return false;
 const acta=lado==='local'?p.actaLocal:p.actaVisitante;
 const filas=[...(Array.isArray(acta?.titulares)?acta.titulares:[]),...(Array.isArray(acta?.suplentes)?acta.suplentes:[])];
 const posibles=filas.filter(f=>mismoNombre(f.nombre,j.nombre)||dorsal(f.dorsal)===dorsal(j.dorsal));
 return posibles.length===1&&mismoNombre(posibles[0].nombre,j.nombre)&&dorsal(posibles[0].dorsal)===dorsal(j.dorsal);
}
// Un gol sin dorsal solo se vincula si su propia acta acredita la ficha del club.
export function fichaCatalogoGoleador(origen,lista,partidos){
 if(!origen?.nombre||origen.dorsalAmbiguo||origen.motivoIdentidadDeportiva==='ambiguo'||origen.jugadorId)return null;
 const candidatas=lista.filter(j=>convocatoriaCompatible(origen,j)&&mismoNombre(j.nombre,origen.nombre));
 if(candidatas.length!==1)return null;
 const ficha=candidatas[0];
 if(!ficha.id||!identidadInequivoca(ficha,lista))return null;
 const numero=dorsal(ficha.dorsal);
 const incompatible=v=>String(v??'').trim()!==''&&dorsal(v)!==numero;
 if(incompatible(origen.dorsal))return null;
 let confirmada=false;
 for(const p of partidos){
  if(!p||p.conflictoCopiasActa||!mismaCategoria(p.categoria,origen.categoria)||p.fuenteActa!=='Acta oficial FFCV')continue;
  const lado=String(p.condicion||'').toLowerCase();
  if(!['local','visitante'].includes(lado))continue;
  const goles=golesParaEstadisticas(p)?.[lado]?.filter(g=>!g.ownGoal&&mismoNombre(g.nombre,origen.nombre));
  if(!goles?.length)continue;
  if(goles.some(g=>incompatible(g.dorsal??g.numero))||!actaCatalogoConfirmada(p,ficha,lista))return null;
  confirmada=true;
 }
 if(!confirmada)return null;
 return {...ficha,soloActa:true,actaOrigen:{...origen,id:ficha.id,soloActa:true,categoria:ficha.categoria,dorsal:ficha.dorsal}};
}
export function premiosCatalogoConfirmados(registros,j,lista){
 if(!identidadInequivoca(j,lista))return [];
 const vistos=new Set(),ids=new Set(lista.filter(x=>x.id!==j.id).map(x=>String(x.id)));
 return premiosUnicosDeFicha(registros.filter(m=>{
  if(!m||m.archivado||m.retirado||m.privado||m.visible===false||!m.medallaId||m.calculadoLocal||m.premioPersistido===false||m.soloLectura&&m.premioPersistido!==true)return false;
  if(m.jugadorId&&ids.has(String(m.jugadorId)))return false;
  if(!mismoNombre(m.jugadorNombre||m.nombre,j.nombre)||!mismaCategoria(m.categoria,j.categoria)||dorsal(m.dorsal)!==dorsal(j.dorsal))return false;
  const clave=String(m.id||[m.medallaId,m.temporada,m.fechaPartido||m.fecha].join('|'));
  if(vistos.has(clave))return false;
  vistos.add(clave);return true;
 }));
}
