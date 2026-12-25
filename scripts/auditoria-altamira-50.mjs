import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
const raiz=process.cwd();
const ignorar=new Set(['node_modules','.git','dist','.vercel','coverage']);
const hallazgos=[];
async function recorrer(dir){
 for(const e of await readdir(dir,{withFileTypes:true})){
  if(ignorar.has(e.name)||e.isSymbolicLink())continue;
  const ruta=join(dir,e.name);
  if(e.isDirectory()){await recorrer(ruta);continue;}
  if(!/\.(?:js|jsx|ts|tsx|mjs|json|html|rules)$/.test(e.name))continue;
  const texto=await readFile(ruta,'utf8');
  const relativo=ruta.slice(raiz.length+1);
  const textoClaves= /^tests\/(?:cuotas-recordatorios|firebase-aislamiento)\.test\.mjs$/.test(relativo) ? texto.replace(/'-----BEGIN PRIVATE KEY----- ficticia'/g, "'fixture ficticia'") : texto;
  if(/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(textoClaves)&&!relativo.startsWith('scripts/auditoria-altamira-50'))hallazgos.push({archivo:relativo,tipo:'Revisar posible clave privada'});
  if(/dangerouslySetInnerHTML\s*=/.test(texto))hallazgos.push({archivo:relativo,tipo:'Revisar sanitización HTML'});
  if(/\beval\s*\(/.test(texto))hallazgos.push({archivo:relativo,tipo:'Revisar ejecución dinámica'});
 }
}
await recorrer(raiz);
const app=await readFile(join(raiz,'src/App.jsx'),'utf8');
const detalle=await readFile(join(raiz,'src/PantallaDetallePartidoSeleccionado.jsx'),'utf8');
for(const nombre of ['EscudoOficial','IndicadoresClasificacion','GaleriaEquipaciones','ReconocimientoEsfuerzo','HitosIndividuales','InsigniasValores','LibroRecuerdos','ResumenSemanalClub','GuiaBienvenidaFamilias','IndicadorSincronizacion','RecuperacionErrores','CentroAyuda','AltamiraTV','AlineacionPista','CronologiaOficial','ProximoDesplazamiento','AnadirCalendario']){
 if(!new RegExp('<'+nombre+'(?:\\s|/|>)').test(app+'\\n'+detalle))hallazgos.push({archivo:'src',tipo:'Integración JSX no localizada: '+nombre});
}

// Excepción explícita: el diploma aprobado se conserva sin cambios; no exigir el componente alternativo DiplomaFinalTemporada.
const excepciones=[{componente:'DiplomaFinalTemporada',motivo:'Diploma aprobado protegido por decisión del responsable del club'}];
const pkg=JSON.parse(await readFile(join(raiz,'package.json'),'utf8'));
console.log(JSON.stringify({alcance:'Revisión estática preliminar; no sustituye pruebas de permisos, dependencias, compilación ni rendimiento',scriptsDisponibles:Object.keys(pkg.scripts||{}),excepciones,hallazgos},null,2));
if(hallazgos.length)process.exitCode=1;
