// Catálogo compartido de retos técnicos. No incluye datos personales ni concede medallas.
export const CATEGORIAS_RETOS=Object.freeze({
 benjamin:'Benjamín ♂',alevin:'Alevín ♂',juvenil:'Juvenil ♂',valenta:'Promoción Valenta ♀'
});
export const RETOS_TECNICOS=Object.freeze([
 {id:'individual-tecnica',tipo:'individual',nombre:'Mejora técnica',criterio:'Practicar una habilidad acordada y demostrar un avance observable.'},
 {id:'individual-equipo',tipo:'individual',nombre:'Apoyo al equipo',criterio:'Realizar una acción de apoyo o inclusión acordada.'},
 {id:'individual-confianza',tipo:'individual',nombre:'Confianza y superación',criterio:'Alcanzar un pequeño objetivo realista y voluntario.'},
 {id:'jornada-juego',tipo:'jornada',nombre:'Acción deportiva de jornada',criterio:'Practicar una acción colectiva acordada con el entrenador.'},
 {id:'jornada-union',tipo:'jornada',nombre:'Unidos hasta el final',criterio:'Apoyar a los compañeros durante el encuentro.'},
 {id:'jornada-respeto',tipo:'jornada',nombre:'Competir con respeto',criterio:'Demostrar deportividad durante el encuentro.'},
 {id:'temporada-mejora',tipo:'temporada',nombre:'Operación Gloria: mejora colectiva',criterio:'Acreditar el objetivo deportivo adaptado a la edad y categoría.'},
 {id:'temporada-valores',tipo:'temporada',nombre:'Operación Gloria: valores',criterio:'Acreditar el objetivo común de convivencia y juego limpio.'},
 {id:'escudo',tipo:'escudo',nombre:'El escudo que nos une',criterio:'Participar en una actividad grupal que fomente la unión de las categorías, sin exigir desplazamientos.'},
 {id:'estrella-union',tipo:'estrella',nombre:'Estrella de unión',criterio:'Acreditar una acción inclusiva colectiva.'},
 {id:'estrella-esfuerzo',tipo:'estrella',nombre:'Estrella de esfuerzo',criterio:'Acreditar trabajo colectivo adaptado a la disponibilidad y salud.'},
 {id:'estrella-superacion',tipo:'estrella',nombre:'Estrella de superación',criterio:'Acreditar una mejora colectiva observable.'},
 {id:'estrella-deportividad',tipo:'estrella',nombre:'Estrella de deportividad',criterio:'Acreditar una acción colectiva de juego limpio.'},
 {id:'estrella-trayectoria',tipo:'estrella',nombre:'Estrella de trayectoria',criterio:'Acreditar una actividad o hito histórico del equipo.'}
]);
export const retoPorId=id=>RETOS_TECNICOS.find(r=>r.id===id);
export function fechaReto(valor){
 const raw=String(valor||'').trim(),m=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);
 const iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw:'';
 const d=new Date(iso+'T12:00:00Z');
 return iso&&Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===iso?iso:'';
}
export function temporadaReto(fecha){
 const iso=fechaReto(fecha);if(!iso)return '';
 const y=Number(iso.slice(0,4))-(Number(iso.slice(5,7))<7?1:0);
 return y>=2026?y+'/'+String(y+1).slice(-2):'';
}
export function temporadaValidaReto(t){
 return /^20\d{2}\/\d{2}$/.test(String(t||''))&&Number(t.slice(0,4))>=2026&&t.slice(5)===String(Number(t.slice(0,4))+1).slice(-2);
}
export function estadoRetoPermitido(previo,accion){
 return accion==='planificar'?!previo:accion==='acreditar'?previo==='planificado':accion==='archivar'?['planificado','acreditado'].includes(previo):false;
}
export function progresoRetoClub(registros,id){
 const acreditados=new Set((Array.isArray(registros)?registros:[]).filter(r=>r?.retoId===id&&r.estado==='acreditado'&&Object.hasOwn(CATEGORIAS_RETOS,r.categoria)).map(r=>r.categoria));
 return {actual:acreditados.size,meta:Object.keys(CATEGORIAS_RETOS).length,completo:acreditados.size===Object.keys(CATEGORIAS_RETOS).length};
}
