import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
import {golesParaEstadisticas} from './estadisticas-ffcv.js';

const texto=v=>String(v??'').trim();
const esClub=v=>/\brafael\s+altamira\b/i.test(texto(v));
const ladoValido=v=>['local','visitante'].includes(v);

// Solo el calendario propio permite deducir el lado por condición y rival.
// En Resultados hay partidos entre terceros, aunque tengan la misma categoría.
export function ladoClubPichichi(p,codigo,calendario=false){
  if(!p||!codigo)return null;
  const local=texto(p.codEquipoLocal), visitante=texto(p.codEquipoVisitante);
  const a=esClub(p.local), b=esClub(p.visitante);
  const condicion=texto(p.condicion).toLowerCase();
  if((local===codigo&&visitante===codigo)||(a&&b))return null;
  let lado=local===codigo?'local':visitante===codigo?'visitante':a?'local':b?'visitante':'';
  if(!lado && calendario && ladoValido(condicion) && texto(p.rival) && !esClub(p.rival) &&
     !/descans|aplaz|suspend|anulad/i.test(p.rival) && !texto(p[condicion]))lado=condicion;
  if(!lado || (calendario&&ladoValido(condicion)&&condicion!==lado))return null;
  const id=lado==='local'?local:visitante;
  if((id&&id!==codigo)||(lado==='local'?b:a))return null;
  return lado;
}

export function prepararPartidoClub(p,codigo){
  if(!p)return p;
  const lado=ladoClubPichichi(p,codigo,true);
  const codActa=codigoActaMeritos(p);
  const normalizado=codActa?{...p,codActa}:p;
  if(!lado)return normalizado;
  return {...normalizado,condicion:lado,
    local:texto(p.local)||(lado==='local'?'C.D. Rafael Altamira Picanya':p.rival),
    visitante:texto(p.visitante)||(lado==='visitante'?'C.D. Rafael Altamira Picanya':p.rival)};
}

export function resumenPichichi(partidos,codigo){
  let jugados=0,completos=0,goles=0,proxima='';
  for(const p of partidos){
    const fecha=texto(p.fecha||p.fechaPartido||p.fechaISO).replace(/^(\d\d)\/(\d\d)\/(\d{4})$/,'$3-$2-$1');
    if(!['jugado','jugados','finalizado','disputado'].includes(texto(p.estado).toLowerCase())){
      if(/^\d{4}-\d\d-\d\d$/.test(fecha)&&(!proxima||fecha<proxima))proxima=fecha;
      continue;
    }
    if(p.estadoFederativoEspecial||/descans|aplaz|suspend|anulad/i.test(p.rival||''))continue;
    jugados++;
    const lado=ladoClubPichichi(p,codigo,true);
    const listas=lado && p.goleadoresContrastadosFfcv===true && golesParaEstadisticas(p);
    if(!listas)continue;
    completos++;
    goles+=listas[lado].filter(g=>!g.ownGoal).length;
  }
  if(!jugados&&proxima)return 'Sin partidos disputados en el calendario disponible. Primera fecha prevista: '+proxima.split('-').reverse().join('/')+'.';
  if(!jugados)return 'Todavía no hay partidos disputados cargados para esta categoría.';
  if(completos<jugados)return 'Partidos disputados: '+jugados+'. Actas con desglose de goles comprobado: '+completos+'. Faltan datos para completar el Pichichi.';
  return goles?'No se han podido identificar los goleadores del club.':'Las actas disponibles no atribuyen goles a jugadores del Altamira.';
}
