import { estadoEspecialEncuentroFfcv } from './metadatos-ffcv.js';
const texto=v=>typeof v==='string'||typeof v==='number'?String(v).trim():'';
function marcador(v){
 const m=/^(\d{1,2})\s*[-–—:]\s*(\d{1,2})$/.exec(texto(v));
 return m?Number(m[1])+' - '+Number(m[2]):'';
}
/** Separar estado vigente del partido de marcadores que ya no están vigentes. */
export function fusionarEstadoEncuentroFfcv(nuevo={},previo={},modoClub=false){
 const original=texto(nuevo.estadoFederativoOriginal);
 const normal=original.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const nuevoMarcador=marcador(nuevo.resultado),previoMarcador=marcador(previo.resultado);
 const descanso=texto(nuevo.estado)==='descanso'||/^descans[oa]$/i.test(texto(nuevo.resultado))||texto(nuevo.condicion)==='Descanso';
 const pendienteExplicito=/\b(pendiente|por disputar|por jugar|no disputado|no jugado|programad[oa]|per disputar|no disputat|programat)\b/.test(normal);
 const especialNuevo=estadoEspecialEncuentroFfcv(nuevo);
 const evidenciaNueva=Boolean(especialNuevo||pendienteExplicito||/\b(jugad[oa]|finalizad[oa]|disputad[oa]|jugat|finalitzat|disputat)\b/.test(normal)||nuevoMarcador||descanso);
 const especial=especialNuevo||(!evidenciaNueva?estadoEspecialEncuentroFfcv(previo):'');
 const descansoPrevio=!evidenciaNueva&&(texto(previo.estado)==='descanso'||/^descans[oa]$/i.test(texto(previo.resultado)));
 const vigente=especial||pendienteExplicito?'':descanso||descansoPrevio?'Descansa':nuevoMarcador||previoMarcador;
 const historicos=[...(Array.isArray(previo.historialMarcadoresFfcv)?previo.historialMarcadoresFfcv:[]),...(Array.isArray(nuevo.historialMarcadoresFfcv)?nuevo.historialMarcadoresFfcv:[])].map(marcador).filter(Boolean);
 for(const valor of [previo.resultadoArchivadoFfcv,nuevo.resultadoArchivadoFfcv,previoMarcador]){const m=marcador(valor);if(m&&m!==vigente)historicos.push(m);}
 const historial=[...new Set(historicos)];
 const resultadoArchivadoFfcv=historial.at(-1)||'';
 return {resultado:vigente,estado:vigente==='Descansa'?(modoClub?'jugados':'descanso'):vigente?(modoClub?'jugados':'jugado'):(modoClub?'por-jugar':'pendiente'),
  estadoFederativoEspecial:especial.toLowerCase(),estadoFederativoOriginal:evidenciaNueva?original:(texto(previo.estadoFederativoOriginal)||original),
  ...(historial.length?{historialMarcadoresFfcv:historial,resultadoArchivadoFfcv}:{})};
}
/** Cuando el marcador deja de estar activo, no se pierden los eventos históricos. */
export function marcadorParaConservarActaFfcv(estado,previo){
 return marcador(estado?.resultado)||marcador(previo?.resultado)||marcador(estado?.resultadoArchivadoFfcv)||'';
}
