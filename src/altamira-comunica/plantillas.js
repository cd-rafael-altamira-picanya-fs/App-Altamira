// Base de plantillas de Altamira Comunica. Sin envío ni acceso a datos.
export const IDENTIDAD = Object.freeze({nombre:'C.D. Rafael Altamira Picanya FS', lema:'Mucho más que fútbol sala.', azul:'#10264B', dorado:'#D4AF37', cierre:'Un club. Una familia. Un sentimiento.'});
export const PLANTILLAS = Object.freeze([
['oficial','Comunicado oficial','Directiva','Queremos compartir contigo las novedades de nuestro club.'],
['convocatoria','Convocatoria deportiva','Área Deportiva','Consulta los detalles de la próxima convocatoria.'],
['celebra','Altamira Celebra','Altamira Celebra','¡Te deseamos un día muy especial!'],
['premios','Reconocimiento','Reconocimientos','Celebramos tu esfuerzo y compromiso con el equipo.'],
['bienvenida','Bienvenida al club','Secretaría','¡Bienvenido a la familia Altamira!'],
['patrocinio','Relaciones institucionales','Relaciones Institucionales','Gracias por tu interés en nuestro proyecto deportivo.'],
['aviso','Aviso importante','Atención a las Familias','Compartimos contigo información importante.'],
['resumen','Resumen semanal','Actualidad','Repasamos las novedades deportivas de esta semana.']
].map(([id,titulo,cargo,mensaje])=>Object.freeze({id,titulo,cargo,mensaje})));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function prepararComunicado({tipo='oficial',saludo='¡Hola, familia Altamira!',mensaje,temporada='',enlace=''}={}) {
 const plantilla=PLANTILLAS.find(p=>p.id===tipo);
 if(!plantilla) throw new Error('Plantilla desconocida');
 const texto=String(mensaje ?? plantilla.mensaje);
 const url=enlace==='https://app-altamira-fuj8.vercel.app' ? enlace : '';
 const e=escapeHtml;
 const firma=plantilla.cargo+' · '+IDENTIDAD.nombre;
 const html='<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#10264B;background:#fff"><div style="background:#10264B;color:white;padding:24px;text-align:center;border-bottom:4px solid #D4AF37"><img src="https://app-altamira-fuj8.vercel.app/escudo.png" alt="Escudo oficial Altamira" width="72" height="72" style="border-radius:50%;object-fit:contain;display:block;margin:0 auto 12px"><h1 style="font-size:22px">'+e(IDENTIDAD.nombre)+'</h1><p style="color:#E4BD61">'+e(IDENTIDAD.lema)+'</p></div><div style="padding:24px"><p>'+e(temporada)+'</p><h2>'+e(saludo)+'</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+e(texto)+'</p>'+(url?'<p><a style="color:#10264B" href="'+e(url)+'">Acceder a App Altamira</a></p>':'')+'<p>Un abrazo,</p><p>'+e(firma)+'</p></div><div style="background:#10264B;color:#E4BD61;padding:16px;text-align:center">'+e(IDENTIDAD.cierre)+'</div></div>';
 return {asunto:plantilla.titulo,remitente:'Altamira · '+plantilla.cargo,html,texto:[temporada,saludo,texto,url,'Un abrazo,',firma,IDENTIDAD.cierre].filter(Boolean).join('\n\n')};
}
