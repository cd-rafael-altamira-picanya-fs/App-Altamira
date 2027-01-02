import {CATEGORIAS_TECNICAS} from '../trabajo-tecnico.js';
import ClubSelect from './ClubSelect.jsx';
import React,{useMemo,useState} from 'react';
import {BarChart3,CalendarDays,Target,ShieldCheck,TrendingUp,RotateCcw} from 'lucide-react';
import EscudoOficial from './EscudoOficial.jsx';
import {prepararResultadosVisuales,resumirResultadosVisuales,evolucionMensual,ultimosResultadosVisuales} from '../estadisticas-visuales.js';

const mesTexto=mes=>{if(!/^\d{4}-\d{2}$/.test(mes||''))return 'Mes sin confirmar';const fecha=new Date(mes+'-01T00:00:00Z');return Number.isFinite(fecha.getTime())?new Intl.DateTimeFormat('es-ES',{month:'short',year:'numeric',timeZone:'UTC'}).format(fecha):'Mes sin confirmar';};
const fechaTexto=iso=>{if(!iso)return 'Fecha sin confirmar';const fecha=new Date(iso+'T00:00:00Z');return Number.isFinite(fecha.getTime())?new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(fecha):'Fecha sin confirmar';};
const diferencia=n=>n>0?'+'+n:String(n);
const resultado=p=>p.golesFavor>p.golesContra?'Victoria':p.golesFavor===p.golesContra?'Empate':'Derrota';

function TarjetaMetrica({icono:Icono,label,valor,detalle}){
 return <div className="b1-metrica"><Icono size={20} aria-hidden="true"/><dt>{label}</dt><dd>{valor}</dd>{detalle&&<small>{detalle}</small>}</div>;
}
function Pista({n,max,color}){
 return <span className="b1-pista" aria-hidden="true"><i style={{width:Math.max(0,Math.min(100,n/Math.max(1,max)*100))+'%',background:color}}/></span>;
}
export default function CentroEstadisticas({partidos=[],puedeVer=false}){
 const [categoriaElegida,setCategoria]=useState(''),[periodoElegido,setPeriodo]=useState('');
 const {partidos:unicos,conflictos}=useMemo(()=>prepararResultadosVisuales(puedeVer?partidos:[]),[partidos,puedeVer]);
 if(!puedeVer)return null;
 const categorias=CATEGORIAS_TECNICAS;
 const categoria=categorias.includes(categoriaElegida)?categoriaElegida:'';
 const meses=[...new Set(unicos.filter(p=>!categoria||p.categoria===categoria).map(p=>p.mes).filter(Boolean))].sort().reverse();
 const periodo=meses.includes(periodoElegido)&&categoria===categoriaElegida?periodoElegido:'';
 const lista=unicos.filter(p=>(!categoria||p.categoria===categoria)&&(!periodo||p.mes===periodo));
 const r=resumirResultadosVisuales(lista),{pj,v,e,d,gf,gc}=r;
 const tendencia=evolucionMensual(lista);
 const recientes=ultimosResultadosVisuales(lista);
 const condiciones=[['Local',resumirResultadosVisuales(lista.filter(p=>p.esLocal===true))],['Visitante',resumirResultadosVisuales(lista.filter(p=>p.esLocal===false))]];
 const sinFecha=lista.filter(p=>!p.fechaIso).length, sinCondicion=lista.filter(p=>typeof p.esLocal!=='boolean').length;
 const maxMes=Math.max(1,...tendencia.map(m=>Math.max(m.gf,m.gc)));
 const formatoMedia=new Intl.NumberFormat('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
 const media=n=>pj?formatoMedia.format(n/pj):'—';
 return <section className="altamira-modulo altamira-estadisticas b1-centro-estadisticas">
  <header className="b1-estad-cabecera"><span className="b1-estad-icono"><BarChart3 size={25} aria-hidden="true"/></span><div><h3>Centro de estadísticas</h3><p>Resultados oficiales recibidos de la FFCV</p></div></header>
  <div className="b1-estad-filtros">
   <label>Categoría <ClubSelect value={categoria} onChange={ev=>{setCategoria(ev.target.value);setPeriodo('');}}><option value="">Todas</option>{categorias.map(cat=><option key={cat} value={cat}>{cat}</option>)}</ClubSelect></label>
   <label>Mes <ClubSelect disabled={!meses.length} value={periodo} onChange={ev=>setPeriodo(ev.target.value)}><option value="">Todos</option>{meses.map(m=><option key={m} value={m}>{mesTexto(m)}</option>)}</ClubSelect></label>
   <button type="button" className="b1-estad-reset" disabled={!categoriaElegida&&!periodoElegido} onClick={()=>{setCategoria('');setPeriodo('');}}><RotateCcw size={16} aria-hidden="true"/> Limpiar filtros</button>
  </div>
  <p role="status" aria-live="polite">{pj} {pj===1?'partido oficial':'partidos oficiales'} en la selección{categoria?' · '+categoria:''}{periodo?' · '+mesTexto(periodo):''}.</p>
  {!pj?<div className="b1-estad-vacio"><CalendarDays size={28} aria-hidden="true"/><p>No hay resultados oficiales disponibles para este filtro.</p></div>:<>
   <dl className="b1-metricas-principales">
    <TarjetaMetrica icono={CalendarDays} label="Partidos" valor={pj}/>
    <TarjetaMetrica icono={TrendingUp} label="Victorias" valor={r.porcentajeVictoria+'%'} detalle={v+' de '+pj}/>
    <TarjetaMetrica icono={Target} label="Goles a favor" valor={gf} detalle={media(gf)+' por partido'}/>
    <TarjetaMetrica icono={ShieldCheck} label="Porterías a cero" valor={r.porteriasCero}/>
   </dl>
   <figure className="altamira-grafico-resultados b1-panel">
    <figcaption>Distribución de resultados</figcaption>
    <div className="premium-grafico-distribucion"><div className="premium-grafico-anillo" style={{background:'conic-gradient(#22c55e 0% '+(v*100/pj)+'%, #eab308 '+(v*100/pj)+'% '+((v+e)*100/pj)+'%, #ef4444 '+((v+e)*100/pj)+'% 100%)'}} role="img" aria-label={`Victorias ${v}, empates ${e}, derrotas ${d}`}><div className="premium-grafico-anillo-centro" aria-hidden="true"><strong>{pj}</strong><small>Partidos</small></div></div><div className="altamira-grafico-leyenda">{[['Victorias',v,'#22c55e'],['Empates',e,'#eab308'],['Derrotas',d,'#ef4444']].map(([label,n,color])=><div key={label}><i style={{background:color}} aria-hidden="true"/><span>{label}</span><strong>{n} · {Math.round(n*100/pj)}%</strong></div>)}</div></div>
    <h4>Balance goleador</h4><div className="altamira-grafico-goles">{[['A favor',gf,'#93c5fd'],['En contra',gc,'#f4d36a']].map(([label,n,color])=><div key={label}><span>{label}</span><Pista n={n} max={Math.max(gf,gc)} color={color}/><strong>{n}</strong></div>)}</div><p className="b1-balance">Diferencia de goles <strong>{diferencia(gf-gc)}</strong></p>
   </figure>
   <section className="b1-panel"><h4>Evolución mensual</h4><div className="b1-leyenda"><span><i style={{background:'#93c5fd'}}/> Goles a favor</span><span><i style={{background:'#f4d36a'}}/> Goles en contra</span></div>
    {!tendencia.length?<p>No consta la fecha de los encuentros.</p>:<div className="b1-evolucion">{tendencia.map(m=><div className="b1-mes" key={m.mes}><div><strong>{mesTexto(m.mes)}</strong><small>{m.pj} PJ · {m.v} V · {m.e} E · {m.d} D</small></div><div aria-label={m.gf+' goles a favor'}><Pista n={m.gf} max={maxMes} color="#93c5fd"/><strong>{m.gf}</strong></div><div aria-label={m.gc+' goles en contra'}><Pista n={m.gc} max={maxMes} color="#f4d36a"/><strong>{m.gc}</strong></div></div>)}</div>}
    {sinFecha>0&&<small>{sinFecha} encuentros sin fecha confirmada no se incluyen en la evolución.</small>}
   </section>
   <section className="b1-panel"><h4>Local y visitante</h4><div className="b1-condiciones">{condiciones.map(([label,n])=><div key={label}><strong>{label}</strong>{n.pj?<><span>{n.pj} partidos</span><Pista n={n.v} max={n.pj} color="#86efac"/><small>{n.porcentajeVictoria}% victorias · {n.gf} GF / {n.gc} GC</small></>:<small>Sin datos confirmados</small>}</div>)}</div>{sinCondicion>0&&<small>{sinCondicion} encuentros sin condición confirmada.</small>}</section>
   {recientes.length>0&&<section className="b1-panel"><h4>Últimos resultados disponibles</h4><ul className="b1-recientes">{recientes.map(p=><li key={JSON.stringify([p.categoria,p.id])}><EscudoOficial equipo={p.rival} codigoEquipo={p.rivalCodigo} size={40}/><div><strong>{p.rival||'Rival sin confirmar'}</strong><small>{p.categoria||'Sin categoría'} · {fechaTexto(p.fechaIso)}{typeof p.esLocal==='boolean'?' · '+(p.esLocal?'Local':'Visitante'):''}</small></div><div className="b1-reciente-resultado"><strong>{p.golesFavor} – {p.golesContra}</strong><small data-resultado={resultado(p)}>{resultado(p)}</small></div></li>)}</ul><small>Marcadores desde la perspectiva del Altamira.</small></section>}
   <details className="b1-panel b1-estad-detalles"><summary>Ver todos los indicadores</summary><dl className="altamira-estadisticas-metricas">{[['Partidos',pj],['Victorias',v],['Empates',e],['Derrotas',d],['Goles a favor',gf],['Goles en contra',gc],['Diferencia',diferencia(gf-gc)],['Victorias (%)',r.porcentajeVictoria+'%'],['Media goles a favor',media(gf)],['Media goles en contra',media(gc)],['Media diferencia de goles',media(gf-gc)],['Porterías a cero',r.porteriasCero],['Partidos marcando',r.marcando],['Empates (%)',Math.round(e*100/pj)+'%'],['Derrotas (%)',Math.round(d*100/pj)+'%'],['Partidos sin perder',v+e],['Partidos sin perder (%)',Math.round((v+e)*100/pj)+'%'],['Partidos marcando (%)',Math.round(r.marcando*100/pj)+'%'],['Porterías a cero (%)',Math.round(r.porteriasCero*100/pj)+'%'],['Mayor número de goles a favor',r.maxGF]].map(([k,val])=><div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}</dl></details>
   <section className="b1-panel"><h4>Comparativa por categoría</h4><small>PJ: partidos jugados; V: victorias; E: empates; D: derrotas; GF: goles a favor; GC: goles en contra; DG: diferencia de goles.</small><div className="altamira-estadisticas-tabla" role="region" aria-label="Comparativa por categoría" tabIndex={0}><table><thead><tr>{['Categoría','PJ','V','E','D','GF','GC','DG'].map(k=><th key={k} scope="col">{k}</th>)}</tr></thead><tbody>{[...new Set(lista.map(p=>p.categoria||'Sin categoría'))].map(cat=>{const n=resumirResultadosVisuales(lista.filter(p=>(p.categoria||'Sin categoría')===cat));return <tr key={cat}><th scope="row">{cat}</th>{[n.pj,n.v,n.e,n.d,n.gf,n.gc,diferencia(n.gf-n.gc)].map((valor,i)=><td key={i}>{valor}</td>)}</tr>;})}</tbody></table></div></section>
  </>}
  {conflictos>0&&<p role="status">{conflictos} encuentros excluidos por marcadores contradictorios.</p>}
  <small>Los indicadores reflejan únicamente los resultados oficiales recibidos. No equivalen a la clasificación federativa ni garantizan que la temporada esté completa.</small>
 </section>;
}
