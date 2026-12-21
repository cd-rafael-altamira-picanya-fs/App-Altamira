import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/directiva-acordeon.css',import.meta.url),'utf8');
const panel=app.slice(app.indexOf("{perfilSubtab === 'panel-directiva' && isAdmin"), app.indexOf("{perfilSubtab === 'directiva-consumo-firebase'"));
test('panel autorizado contiene 17 apartados independientes',()=>{
  assert.match(panel,/isAdmin && \['directiva','dani','sergio'\]\.includes/);
  const titulos=[...panel.matchAll(/<SeccionDirectiva titulo="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(titulos.length,17);
  assert.equal(new Set(titulos).size,17);
  assert.deepEqual(titulos,[...titulos].sort(new Intl.Collator('es',{sensitivity:'base'}).compare));
  assert.equal((panel.match(/<SeccionDirectiva titulo="[^"]+" icono=\{<\w+ size=\{19\} aria-hidden="true" \/>\}/g)||[]).length,17);
  assert.equal((panel.match(/<\/SeccionDirectiva>/g)||[]).length,17);
  for(const p of ['PanelAuditoriaPrivada','PanelCopiasDeportivas','PanelRevisionCopiaDeportiva','PanelTutoresDirectiva','PanelRevisionFamiliares','PanelComprobacionEdad','PanelRepresentacionLegal','PanelSolicitudesFamiliares','PanelRevisionAsistencia','renderControlRegistroAsistencia'])assert.ok(panel.includes(p),p);
});
test('details nativo cerrado por defecto, sin desmontar formularios',()=>{
  const inicio=app.indexOf('function SeccionDirectiva(');
  const fin=app.indexOf('function SelectorNacimientoAltamira(',inicio);
  const componente=app.slice(inicio,fin);
  assert.match(componente,/<details className="directiva-acordeon">/);
  assert.match(componente,/<summary className="directiva-acordeon-titulo">/);
  assert.match(componente,/<div className="directiva-acordeon-contenido">\{children\}<\/div>/);
  assert.match(css,/\.directiva-acordeon\[open\] > summary::after/);
  assert.match(css,/summary:focus-visible/);
});
