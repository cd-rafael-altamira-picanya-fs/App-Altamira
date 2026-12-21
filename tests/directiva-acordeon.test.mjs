import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/directiva-acordeon.css',import.meta.url),'utf8');
const panel=app.slice(app.indexOf("{perfilSubtab === 'panel-directiva' && isAdmin"), app.indexOf("{perfilSubtab === 'directiva-consumo-firebase'"));
const orden=new Intl.Collator('es',{sensitivity:'base'}).compare;
const grupos=[...panel.matchAll(/<GrupoDirectiva titulo="([^"]+)"[^\n]*\n([\s\S]*?)<\/GrupoDirectiva>/g)];
const destinos=[["plantilla","setTab('plantilla');"],["directiva-altas-bajas","setPerfilSubtab('directiva-altas-bajas');"],["directiva-renovaciones","setPerfilSubtab('directiva-renovaciones');"],["directiva-documentacion-jugadores","setPerfilSubtab('directiva-documentacion-jugadores');"],["directiva-seguimiento","setPerfilSubtab('directiva-seguimiento');"],["partidos","setTab('partidos');"],["directiva-convocatorias","setPerfilSubtab('directiva-convocatorias');"],["directiva-disponibilidad","setPerfilSubtab('directiva-disponibilidad');"],["directiva-plan-temporada","setPerfilSubtab('directiva-plan-temporada');"],["directiva-pospartido","setPerfilSubtab('directiva-pospartido');"],["directiva-minutos","setPerfilSubtab('directiva-minutos');"],["directiva-evaluaciones","setPerfilSubtab('directiva-evaluaciones');"],["directiva-rivales","setPerfilSubtab('directiva-rivales');"],["directiva-entrenamientos","setPerfilSubtab('directiva-entrenamientos');"],["directiva-pizarra","setPerfilSubtab('directiva-pizarra');"],["directiva-sanciones","setPerfilSubtab('directiva-sanciones');"],["directiva-protocolo-accidentes","setPerfilSubtab('directiva-protocolo-accidentes');"],["directiva-seguro-deportivo","setPerfilSubtab('directiva-seguro-deportivo');"],["directiva-botiquines","setPerfilSubtab('directiva-botiquines');"],["directiva-economia","setPerfilSubtab('directiva-economia');"],["directiva-cuotas","setPerfilSubtab('directiva-cuotas');"],["directiva-tareas","setPerfilSubtab('directiva-tareas');"],["directiva-actas","setPerfilSubtab('directiva-actas');"],["directiva-documentos","setPerfilSubtab('directiva-documentos');"],["directiva-inventario","setPerfilSubtab('directiva-inventario');"],["directiva-incidencias","setPerfilSubtab('directiva-incidencias');"],["directiva-agenda","setPerfilSubtab('directiva-agenda');"],["avisos","setTab('avisos');"],["colaboraciones","setPerfilSubtab('colaboraciones');"],["directiva-colaboradores","setPerfilSubtab('directiva-colaboradores');"],["usuarios","setPerfilSubtab('usuarios');cargarPerfilesSiToca(true);"],["directiva-consumo-firebase","setPerfilSubtab('directiva-consumo-firebase');"],["perfil","setPerfilSubtab('mi-perfil');"]];
const secciones=["Auditoría privada de seguridad","Centro de gestión del club","Centro inteligente de alertas del club","Certificados y justificantes internos","Comprobación documental de edad","Contactos familiares privados","Copias de seguridad deportivas","Partidos pendientes","Recordatorios deportivos · próximos 7 días","Registro de asistencia real","Resumen semanal de gestión","Revisar copia para recuperación","Revisión de asistencias históricas","Revisión de familiares adicionales","Revisión de representación legal","Situación de los equipos","Solicitudes de autorización familiar"];
test('10 áreas y 51 opciones, orden alfabético dentro de cada nivel',()=>{
  assert.match(panel,/isAdmin && \['directiva','dani','sergio'\]\.includes/);
  assert.equal(grupos.length,10);
  const titulos=grupos.map(x=>x[1]);
  assert.deepEqual(titulos,[...titulos].sort(orden));
  const todos=[];
  for(const grupo of grupos){
    const t=[...grupo[2].matchAll(/<(?:SeccionDirectiva|AccesoDirectiva)(?: destino="[^"]+")? titulo="([^"]+)"/g)].map(x=>x[1]);
    assert.deepEqual(t,[...t].sort(orden),grupo[1]); todos.push(...t);
  }
  assert.equal(todos.length,51);
  assert.equal(new Set(todos).size,51);
});
test('18 paneles y 33 destinos sin pérdidas',()=>{
 const nombres=[...panel.matchAll(/<SeccionDirectiva titulo="([^"]+)" icono=/g)].map(x=>x[1]);
 assert.deepEqual([...nombres].sort(orden),[...secciones,'Fotos privadas de Valenta'].sort(orden));
 const accesos=[...panel.matchAll(/<AccesoDirectiva destino="([^"]+)"[^\n]*alAbrir=\{\(\)=>\{([^}]+)\}\}/g)].map(x=>[x[1],x[2]]);
 assert.equal(accesos.length,33);
 assert.deepEqual(new Map(accesos),new Map(destinos));
 assert.doesNotMatch(app,/menuDirectivaAbierto|areaMenuDirectiva|Abrir menú de Directiva/);
 assert.match(app,/className="directiva-volver-panel"/);
});
test('plegado nativo sin desmontar formularios',()=>{
 assert.match(app,/<details className="directiva-acordeon">/);
 assert.match(app,/<details className="directiva-acordeon directiva-grupo">/);
 assert.match(app,/<div className="directiva-acordeon-contenido">\{children\}<\/div>/);
 assert.match(app,/<div className="directiva-grupo-contenido">\{children\}<\/div>/);
 assert.match(css,/\.directiva-acordeon\[open\] > summary::after/);
 assert.match(css,/summary:focus-visible/);
});
