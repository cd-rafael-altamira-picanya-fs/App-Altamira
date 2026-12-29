import {categoriaEscolar} from '../src/resultados-internos.js';
import {claveMedallaPeriodo,hitosAutomaticosActas,esMedallaDeTrayectoria} from '../src/medallas-automaticas.js';
import {nombreCompletoActas,dorsalExactoEnActa} from './actas-premios-ffcv.js';
import {nombreGoleadorNormalizado} from './hitos-goleadores.js';
import {extraerEvidenciaRecord} from './records-altamira.js';

// Auditoría de lectura: no borra, concede ni modifica ninguna medalla.
export function auditarMedallasEscolares(medallas,partidos,temporada,hoy){
 const registros=(medallas||[]).filter(m=>categoriaEscolar(m.categoria)&&m.temporada===temporada&&m.origen==='automatico'&&!m.archivado&&!m.retirado&&m.privado!==true&&m.visible!==false);
 const grupos=new Map(),resultado=[];
 const nombre=m=>nombreGoleadorNormalizado(m.jugadorNombre||m.nombre);
 const identidad=m=>nombre(m);
 const tipo=m=>claveMedallaPeriodo(m);
 for(const m of registros){
  const k=[categoriaEscolar(m.categoria),identidad(m),tipo(m),esMedallaDeTrayectoria(m.medallaId)?'trayectoria':m.temporada].join('|');
  grupos.set(k,[...(grupos.get(k)||[]),m]);
 }
 for(const m of registros){
  const cat=categoriaEscolar(m.categoria),nom=m.jugadorNombre||m.nombre;
  const fila={id:m.id,nombre:nom,categoria:cat,medallaId:m.medallaId,fechaPartido:m.fechaPartido||'',acta:String(m.codActa||''),estado:'pendiente',motivo:'',coincidenciaOtraCategoria:false};
  const grupo=[...grupos.values()].find(g=>g.includes(m));
  if(nombreCompletoActas(nom))fila.coincidenciaOtraCategoria=registros.some(x=>x!==m&&categoriaEscolar(x.categoria)!==cat&&identidad(x)===identidad(m)&&tipo(x)===tipo(m));
  if(!nombreCompletoActas(nom)){fila.motivo='Nombre incompleto: no se acredita por dorsal prestado.';}
  else if(grupo.length>1){fila.estado='revisar';fila.motivo='Posible duplicidad del mismo mérito dentro de la categoría; requiere revisar las fichas.';}
  else if(/^(compromiso|constancia|siempre-presente|entrenamientos-)/.test(m.medallaId)){fila.estado='otra-fuente';fila.motivo='Mérito de asistencia: no se valida mediante las actas de partido.';}
  else{
   const porActa=new Map(),conflictos=new Set();
   for(const p of partidos||[]){
    if(categoriaEscolar(p.categoria)!==cat)continue;
    const d=dorsalExactoEnActa(p,nom);if(d.estado!=='exacto')continue;
    const e=extraerEvidenciaRecord(p,cat,temporada,hoy,{nombre:nom,categoria:m.categoria,dorsal:d.dorsal},{contarConvocados:true,soloParticipacionEscolar:true});
    if(!e)continue;
    if(porActa.has(e.acta)&&JSON.stringify(porActa.get(e.acta))!==JSON.stringify(e))conflictos.add(e.acta);
    porActa.set(e.acta,e);
   }
   const evidencias=[...porActa].filter(([a])=>!conflictos.has(a)).map(([,e])=>e);
   const h=hitosAutomaticosActas(evidencias,temporada).filter(x=>tipo(x)===tipo(m));
   const coincide=h.find(x=>(!m.codActa||String(x.codActa||'')===String(m.codActa))&&(!m.fechaPartido||String(x.fechaPartido||'')===String(m.fechaPartido)));
   if(coincide){fila.estado='acreditada';fila.motivo='Mérito respaldado por las actas disponibles.';}
   else if(h.length){fila.estado='revisar';fila.motivo='El mérito aparece, pero la fecha o el acta no coinciden con el registro.';}
   else{fila.motivo='Las actas disponibles no permiten acreditar este mérito individual. Conservar el premio y revisar la evidencia.';}
   if(m.codActa&&registros.some(x=>x!==m&&categoriaEscolar(x.categoria)!==cat&&String(x.codActa||'')===String(m.codActa))){fila.estado='revisar';fila.motivo='El mismo código de acta aparece en las dos categorías.';}
  }
  resultado.push(fila);
 }
 const resumen=['benjamin','alevin'].map(categoria=>{const f=resultado.filter(x=>x.categoria===categoria);return {categoria,total:f.length,acreditadas:f.filter(x=>x.estado==='acreditada').length,revisar:f.filter(x=>x.estado==='revisar').length,pendientes:f.filter(x=>x.estado==='pendiente').length,otraFuente:f.filter(x=>x.estado==='otra-fuente').length};});
 return {resumen,filas:resultado};
}
