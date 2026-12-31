import { categoriaConvocatoria } from '../server/convocatorias.js';

const normal=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const tokens=v=>normal(v).split(' ').filter(Boolean);
const dorsal=v=>String(v??'').trim().replace(/^#\s*/,'').replace(/^0+(?=\d)/,'');
const especial=j=>/directiva|entrenador|reserva|delegado|staff|tecnico/i.test(normal(j?.rol));

export function categoriasPlantillaVisibles(base,disponibles,fichas){
 const seleccion=[...base], vistas=new Set(seleccion.map(categoriaConvocatoria));
 for(const c of disponibles){
  const k=categoriaConvocatoria(c);
  if(!k||vistas.has(k)||/copa valenta/.test(k))continue;
  if(fichas.some(j=>!especial(j)&&categoriaConvocatoria(j.categoria)===k)){seleccion.push(c);vistas.add(k);}
 }
 return seleccion;
}
export function coincideBusquedaPlantilla(j,consulta){
 const nombre=tokens(j?.nombre), resto=tokens([j?.categoria,j?.posicion].filter(Boolean).join(' '));
 return tokens(consulta).every(t=>/^\d+$/.test(t)?dorsal(j?.dorsal)===dorsal(t):[...nombre,...resto].some(p=>(t.length===1?p.startsWith(t):p.includes(t))));
}

