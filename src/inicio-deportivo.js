import {codigoActaMeritos} from '../server/codigo-acta-meritos.js';
import {fechaOficialIso} from './estadisticas-visuales.js';
import {temporadaPartido} from './comparativa-temporadas.js';
import {CATEGORIAS_TECNICAS} from './trabajo-tecnico.js';

export function prepararInicioDeportivo(archivo,calendario,esClub,normalizar){
 const fichas=new Map(), conflictos=new Set();
 for(const p of [...archivo,...calendario]){
  const categoria=CATEGORIAS_TECNICAS.find(c=>normalizar(c)===normalizar(p?.categoria));
  if(!categoria||!p.local||!p.visitante)continue;
  const local=esClub(p.local);
  if(local===esClub(p.visitante))continue;
  const codActa=codigoActaMeritos(p);
  const clave=categoria+'|'+(codActa||p.id);
  if(p.conflictoCopiasActa){conflictos.add(clave);continue;}
  if((!codActa&&!p.id)||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad|descans/i.test(p.estadoFederativoOriginal||''))continue;
  if(!['jugado','jugados','finalizado','disputado'].includes(String(p.estado).trim().toLowerCase()))continue;
  if(p.fuenteActa!=='Acta oficial FFCV'&&p.fuenteResultado!=='Acta oficial FFCV')continue;
  const m=String(p.resultado||'').match(/^\s*(\d{1,3})\s*[-–—:]\s*(\d{1,3})\s*$/);
  if(!m)continue;
  const fecha=fechaOficialIso(p.fecha||p.fechaPartido||p.fechaISO);
  const rival=local?p.visitante:p.local;
  const ficha={...p,categoria,codActa,fecha,rival,condicion:local?'local':'visitante',estado:'jugados',resultado:m[1]+'-'+m[2]};
  const anterior=fichas.get(clave);
  if(anterior){
   if(anterior.resultado!==ficha.resultado||anterior.condicion!==ficha.condicion||(fecha&&anterior.fecha&&fecha!==anterior.fecha))conflictos.add(clave);
   if(!anterior.fecha)anterior.fecha=fecha;
   if(anterior.fuenteActa==='Acta oficial FFCV'||ficha.fuenteActa!=='Acta oficial FFCV')continue;
   ficha.fecha ||= anterior.fecha;
  }
  fichas.set(clave,ficha);
 }
 const partidos=[],resultados=[];
 for(const [id,p] of fichas){
  if(conflictos.has(id))continue;
  partidos.push(p);
  const esLocal=p.condicion==='local',g=p.resultado.split('-').map(Number);
  const rivalCodigo=esLocal?p.codEquipoVisitante:p.codEquipoLocal;
  resultados.push({id,categoria:p.categoria,rival:p.rival,rivalCodigo,rivalId:String(rivalCodigo||'nombre:'+p.rival.trim().toLowerCase()),esLocal,fecha:p.fecha,temporada:temporadaPartido(p)||'',oficial:true,disputado:true,golesFavor:g[esLocal?0:1],golesContra:g[esLocal?1:0]});
 }
 return {partidos,resultados};
}

export function informeEntrenador(categoria,registro,balance){
 const lineas=['C.D. Rafael Altamira Picanya','Informe del entrenador · '+categoria,'',
 'ASISTENCIA',balance.registradas+' de '+balance.convocadas+' sesiones registradas',
 'Asistentes / previstos: '+balance.asistentes+' / '+balance.previstos,
 'Asistencia: '+(balance.porcentaje==null?'Sin datos':balance.porcentaje+' %'),
 'Sesiones evaluadas: '+balance.evaluadas,'','ENTRENAMIENTOS'];
 if(!registro.sesiones.length)lineas.push('Sin entrenamientos registrados.');
 for(const s of registro.sesiones)lineas.push(s.fecha+' · '+s.hora+' · '+s.lugar,s.objetivo,'Asistentes: '+(s.asistentes??'Sin registrar')+' · Previstos: '+s.previstos,'Evaluación: '+(s.evaluacion||'Pendiente'),'');
 lineas.push('','MATERIAL');
 if(!registro.material.length)lineas.push('Sin material registrado.');
 for(const m of registro.material)lineas.push(m.nombre+' · '+m.cantidad+' · '+m.estado);
 lineas.push('','PREPARACIÓN DEL PARTIDO',registro.fechaPartido||'Fecha pendiente',registro.rival||'Rival pendiente',registro.preparacion.length+' de 5 tareas completadas',...registro.preparacion);
 return lineas.join('\r\n');
}
