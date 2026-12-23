// Contrato compartido por la UI y el servidor. Ningún texto se interpreta como HTML.
export const CATEGORIAS_TECNICAS=Object.freeze(['Benjamín ♂','Alevín ♂','Juvenil ♂','Promoción Valenta ♀','Copa Valenta ♀']);
export const CLASES_TECNICAS=Object.freeze(['tactica','sesion','informe','objetivo']);
export const CAMPOS_INFORME=Object.freeze(['fortalezas','mejoras','defensa','ataque','acciones','objetivos']);
export const MAX_REGISTROS_TECNICOS=40;
const texto=(v,max,obligatorio=false)=>typeof v==='string'&&v.length<=max&&(!obligatorio||v.trim())?v.trim():null;
export function fechaTecnicaValida(v){
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=new Date(v+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v;
}
export function posicionesTacticasValidas(p){
 return Array.isArray(p)&&p.length===5&&p.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[0]>=9&&v[0]<=91&&v[1]>=9&&v[1]<=111);
}
export function identidadRegistroTecnico(clase,id){
 return typeof id==='string'&&(clase==='informe'?/^acta-\d{1,15}$/.test(id):/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id));
}
export function validarContenidoTecnico(clase,datos,categoria,id){
 if(!datos||typeof datos!=='object'||Array.isArray(datos)||!CATEGORIAS_TECNICAS.includes(categoria)||!CLASES_TECNICAS.includes(clase)||!identidadRegistroTecnico(clase,id))return null;
 if(clase==='tactica'){
  const titulo=texto(datos.titulo,80,true),notas=texto(datos.notas,2000);
  if(!titulo||notas===null||!['2-2','3-1','4-0'].includes(datos.sistema)||!posicionesTacticasValidas(datos.posiciones))return null;
  return {titulo,sistema:datos.sistema,posiciones:datos.posiciones.map(p=>[...p]),notas};
 }
 if(clase==='sesion'){
  const objetivo=texto(datos.objetivo,300,true);
  if(!objetivo||datos.categoria!==categoria||!fechaTecnicaValida(datos.fecha)||!Array.isArray(datos.bloques)||datos.bloques.length<1||datos.bloques.length>20)return null;
  const bloques=datos.bloques.map(b=>({nombre:texto(b?.nombre,100,true),minutos:b?.minutos}));
  if(bloques.some(b=>!b.nombre||!Number.isInteger(b.minutos)||b.minutos<1||b.minutos>180)||bloques.reduce((s,b)=>s+b.minutos,0)>240)return null;
  return {categoria,fecha:datos.fecha,objetivo,bloques};
 }
 if(clase==='informe'){
  if(datos.partidoId!==id.slice(5))return null;
  const notas=Object.fromEntries(CAMPOS_INFORME.map(k=>[k,texto(datos[k],1500)]));
  if(Object.values(notas).some(v=>v===null)||!Object.values(notas).some(Boolean))return null;
  return {partidoId:datos.partidoId,...notas};
 }
 const titulo=texto(datos.titulo,100,true),descripcion=texto(datos.descripcion,1200),fechaLimite=datos.fechaLimite||'',progreso=datos.progreso;
 if(!titulo||descripcion===null||(fechaLimite&&!fechaTecnicaValida(fechaLimite))||!Number.isInteger(progreso)||progreso<0||progreso>100)return null;
 return {titulo,descripcion,fechaLimite,progreso,estado:progreso===100?'alcanzado':progreso===0?'pendiente':'en curso'};
}
export function elegirPartidosInforme(partidos,categoria,esClub){
 if(!CATEGORIAS_TECNICAS.includes(categoria)||typeof esClub!=='function')return [];
 const mapa=new Map(),conflictos=new Set();
 for(const p of Array.isArray(partidos)?partidos:[]){
  const cod=String(p?.codActa||'');
  if(!p||p.categoria!==categoria||p.fuenteActa!=='Acta oficial FFCV'||!/^\d{1,15}$/.test(cod)||!['jugado','jugados','finalizado','disputado'].includes(String(p.estado||'').trim().toLowerCase())||p.estadoFederativoEspecial||/aplaz|suspend|cancel|anulad|descans/i.test(String(p.estadoFederativoOriginal||'')))continue;
  const m=String(p.resultado||'').match(/^\s*(\d+)\s*[-–—:]\s*(\d+)\s*$/);
  const local=Boolean(esClub(p.local)),visitante=Boolean(esClub(p.visitante));
  if(!m||local===visitante||!p.local||!p.visitante)continue;
  const r={id:cod,categoria,rival:local?p.visitante:p.local,rivalCodigo:local?p.codEquipoVisitante:p.codEquipoLocal,fecha:p.fecha||'',oficial:true,disputado:true,golesFavor:Number(m[local?1:2]),golesContra:Number(m[local?2:1]),esLocal:local};
  if(![r.golesFavor,r.golesContra].every(Number.isSafeInteger))continue;
  const previo=mapa.get(cod);
  if(previo&&(previo.golesFavor!==r.golesFavor||previo.golesContra!==r.golesContra||previo.rival!==r.rival||previo.esLocal!==r.esLocal)){conflictos.add(cod);continue;}
  if(!previo)mapa.set(cod,r);
 }
 const orden=f=>{if(fechaTecnicaValida(f))return f;const m=String(f).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):'';return fechaTecnicaValida(iso)?iso:'';};
 return [...mapa].filter(([id])=>!conflictos.has(id)).map(([,p])=>p).sort((a,b)=>orden(b.fecha).localeCompare(orden(a.fecha))||b.id.localeCompare(a.id));
}
