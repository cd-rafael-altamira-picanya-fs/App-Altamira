import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/directiva-acordeon.css',import.meta.url),'utf8');
const panel=app.slice(app.indexOf("{perfilSubtab === 'panel-directiva' && isAdmin"), app.indexOf("{perfilSubtab === 'directiva-consumo-firebase'"));
const orden=new Intl.Collator('es',{sensitivity:'base'}).compare;
const grupos=[...panel.matchAll(/<GrupoDirectiva titulo="([^"]+)"[^\n]*\n([\s\S]*?)<\/GrupoDirectiva>/g)];
const destinos=[["plantilla","setTab('plantilla');"],["directiva-altas-bajas","setPerfilSubtab('directiva-altas-bajas');"],["directiva-seguimiento","setPerfilSubtab('directiva-seguimiento');"],["partidos","setTab('partidos');"],["directiva-convocatorias","setPerfilSubtab('directiva-convocatorias');"],["directiva-disponibilidad","setPerfilSubtab('directiva-disponibilidad');"],["directiva-plan-temporada","setPerfilSubtab('directiva-plan-temporada');"],["directiva-pospartido","setPerfilSubtab('directiva-pospartido');"],["directiva-minutos","setPerfilSubtab('directiva-minutos');"],["directiva-evaluaciones","setPerfilSubtab('directiva-evaluaciones');"],["directiva-rivales","setPerfilSubtab('directiva-rivales');"],["directiva-entrenamientos","setPerfilSubtab('directiva-entrenamientos');"],["directiva-pizarra","setPerfilSubtab('directiva-pizarra');"],["directiva-sanciones","setPerfilSubtab('directiva-sanciones');"],["directiva-protocolo-accidentes","setPerfilSubtab('directiva-protocolo-accidentes');"],["directiva-seguro-deportivo","setPerfilSubtab('directiva-seguro-deportivo');"],["directiva-botiquines","setPerfilSubtab('directiva-botiquines');"],["directiva-inventario","setPerfilSubtab('directiva-inventario');"],["directiva-incidencias","setPerfilSubtab('directiva-incidencias');"],["avisos","setTab('avisos');"],["colaboraciones","setPerfilSubtab('colaboraciones');"],["usuarios","setPerfilSubtab('usuarios');cargarPerfilesSiToca(true);"],["directiva-consumo-firebase","setPerfilSubtab('directiva-consumo-firebase');"],["perfil","setPerfilSubtab('mi-perfil');"]];
const secciones=["Auditoría privada de seguridad","Centro de gestión del club","Centro inteligente de alertas del club","Comprobación documental de edad","Contactos familiares privados","Copias de seguridad deportivas","Partidos pendientes","Recordatorios deportivos · próximos 7 días","Registro de asistencia real","Resumen semanal de gestión","Revisar copia para recuperación","Revisión de asistencias históricas","Revisión de familiares adicionales","Revisión de representación legal","Situación de los equipos","Solicitudes de autorización familiar"];
test('9 áreas de gestión deportiva, comunicación y seguridad',()=>{
  assert.match(panel,/isAdmin && \['directiva','dani','sergio'\]\.includes/);
  assert.equal(grupos.length,9);
  const titulos=grupos.map(x=>x[1]);
  assert.deepEqual(titulos,[...titulos].sort(orden));
  const todos=[];
  for(const grupo of grupos){
    const t=[...grupo[2].matchAll(/<(?:SeccionDirectiva|AccesoDirectiva)(?: destino="[^"]+")? titulo="([^"]+)"/g)].map(x=>x[1]);
    const ordinarios=t.filter(n=>!n.startsWith('Fotos privadas de ')&&!n.startsWith('Altas deportivas '));
    assert.deepEqual(ordinarios,[...ordinarios].sort(orden),grupo[1]); todos.push(...t);
  }
  assert.equal(todos.length,47);
  assert.equal(new Set(todos).size,47);
});
test('23 paneles y 24 destinos activos sin pérdidas deportivas',()=>{
 const nombres=[...panel.matchAll(/<SeccionDirectiva titulo="([^"]+)" icono=/g)].map(x=>x[1]);
 assert.deepEqual([...nombres].sort(orden),[...secciones,'Fotos privadas de Valenta','Fotos privadas de Juvenil','Fotos privadas de Alevín','Fotos privadas de Benjamín','Altas deportivas pendientes','Altas deportivas de pruebas','Altamira Comunica'].sort(orden));
 const accesos=[...panel.matchAll(/<AccesoDirectiva destino="([^"]+)"[^\n]*alAbrir=\{\(\)=>\{([^}]+)\}\}/g)].map(x=>[x[1],x[2]]);
 assert.equal(accesos.length,24);
 assert.deepEqual(new Map(accesos),new Map(destinos));
 assert.doesNotMatch(app,/menuDirectivaAbierto|areaMenuDirectiva|Abrir menú de Directiva/);
 assert.match(app,/className="directiva-volver-panel"/);
});
test('montaje al abrir y plegado nativo sin desmontar formularios',()=>{
 assert.match(app,/<details className="directiva-acordeon"[^>]*>/);
 assert.match(app,/<details className="directiva-acordeon directiva-grupo"[^>]*>/);
 assert.match(app,/<div className="directiva-acordeon-contenido"[^>]*>\{montado&&<RecuperacionErrores>[\s\S]*?\{children\}<\/React\.Suspense><\/RecuperacionErrores>\}<\/div>/);
 assert.match(app,/<div className="directiva-grupo-contenido"[^>]*>\{montado&&children\}<\/div>/);
 assert.match(app,/e\.target===e\.currentTarget&&e\.currentTarget\.open\)setMontado\(true\)/);
 assert.match(css,/\.directiva-acordeon\[open\] > summary::after/);
 assert.match(css,/summary:focus-visible/);
});

test('no quedan accesos ni preferencias de los nueve módulos administrativos retirados',()=>{
 for(const retirado of ["directiva-cuotas","directiva-renovaciones","directiva-documentacion-jugadores","directiva-documentos","directiva-actas","directiva-colaboradores","directiva-economia","directiva-agenda","directiva-tareas"]) assert.ok(!app.includes("'"+retirado+"'"),retirado);
 assert.doesNotMatch(app,/Certificados y justificantes internos|ConfirmacionCuotasFamiliar|ConfirmacionCuotasDirectiva/);
 assert.match(app,/PanelAltasReales/);
 assert.match(app,/Cuaderno del entrenador/);
});
