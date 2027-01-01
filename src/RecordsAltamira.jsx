import ClubSelect from './components/ClubSelect.jsx';
import React,{useState} from 'react';
import {auth} from './firebase';
import {CATEGORIAS_RETOS,fechaReto,temporadaReto,temporadaValidaReto} from '../server/retos-altamira.js';
import {categoriaConvocatoria} from '../server/convocatorias.js';
const campo={display:'block',width:'100%',boxSizing:'border-box',padding:9,background:'#193c65',color:'#fff',border:'1px solid #8199b7',borderRadius:8};
async function pedir(datos,post=false){
 const token=await auth.currentUser?.getIdToken();if(!token)throw Error('Inicia sesión con tu cuenta verificada.');
 const r=await fetch('/api/historial-jugadores'+(post?'':'?'+new URLSearchParams({tipo:'records-altamira',...datos})),{method:post?'POST':'GET',credentials:'same-origin',cache:'no-store',headers:{Authorization:'Bearer '+token,...(post?{'Content-Type':'application/json'}:{})},...(post?{body:JSON.stringify({action:'guardar-evidencia-record',...datos})}:{})});
 const d=await r.json().catch(()=>({}));if(!r.ok||!d.ok)throw Error(d.error||'No se pudo consultar el archivo.');return d;
}
export default function RecordsAltamira({temporadaActual='2026/27',categoriaInicial='juvenil',puedeGestionar=false,soloPropio=false,partidos=[],plantilla=[]}){
 const [temporada,setTemporada]=useState(temporadaActual),[categoria,setCategoria]=useState(categoriaInicial),[ambito,setAmbito]=useState(soloPropio?'individual':'colectivo'),[jugadorId,setJugadorId]=useState(''),[partidoId,setPartidoId]=useState(''),[datos,setDatos]=useState(null),[ocupado,setOcupado]=useState(false),[mensaje,setMensaje]=useState('');
 const individual=ambito==='individual',cat=categoriaConvocatoria(CATEGORIAS_RETOS[categoria]);
 const jugadores=plantilla.filter(j=>categoriaConvocatoria(j?.categoria)===cat&&j?.id&&j?.nombre&&!/directiva|entrenador|reserva|delegado/i.test(String(j.rol||'')));
 const opciones=partidos.filter(p=>p?.id&&p.codActa&&p.fuenteActa==='Acta oficial FFCV'&&['jugado','jugados'].includes(p.estado)&&categoriaConvocatoria(p.categoria)===cat&&temporadaReto(fechaReto(p.fecha||p.fechaPartido||p.fechaISO))===temporada);
 const seleccion={temporada,ambito,categoria,...(individual&&puedeGestionar?{jugadorId}:{})};
 const limpiar=()=>{setDatos(null);setMensaje('');setPartidoId('');};
 const valido=temporadaValidaReto(temporada)&&(!individual||!puedeGestionar||Boolean(jugadorId));
 const consultar=async()=>{if(ocupado||!valido)return;setOcupado(true);setMensaje('');try{setDatos(await pedir(seleccion));}catch(e){setDatos(null);setMensaje(e.message);}finally{setOcupado(false);}};
 const guardar=async()=>{if(ocupado||!valido||!partidoId||!puedeGestionar)return;setOcupado(true);setMensaje('');try{const d=await pedir({...seleccion,partidoId},true);setMensaje(d.creado?'Evidencia archivada.':'La evidencia ya estaba archivada.');try{setDatos(await pedir(seleccion));}catch(e){setDatos(null);setMensaje('Evidencia conservada. No se pudo actualizar: '+e.message);}}catch(e){setMensaje(e.message);}finally{setOcupado(false);}};
 return <section className="card premios-no-print" style={{padding:13,margin:'12px 0',border:'1px solid #caaa35',borderRadius:13,background:'#102b4e',color:'#fff'}}>
  <h4 style={{color:'#f4d36a',textAlign:'center'}}>{soloPropio?'📜 Mi archivo privado de récords':'📜 ARCHIVO DE RÉCORDS ACREDITADOS'}</h4>
  <p style={{fontSize:12}}>Evidencias conservadas por temporada y acta. Consulta voluntaria; no se archiva automáticamente.</p>
  <label>Temporada<input disabled={ocupado} value={temporada} maxLength={7} onChange={e=>{limpiar();setTemporada(e.target.value);}} style={campo}/></label>
  {puedeGestionar&&<label>Ámbito<ClubSelect disabled={ocupado} value={ambito} onChange={e=>{limpiar();setAmbito(e.target.value);setJugadorId('');}}><option value="colectivo">Colectivo</option><option value="individual">Individual privado</option></ClubSelect></label>}
  {!soloPropio&&<label>Categoría<ClubSelect disabled={ocupado} value={categoria} onChange={e=>{limpiar();setCategoria(e.target.value);setJugadorId('');}}>{Object.entries(CATEGORIAS_RETOS).map(([id,n])=><option key={id} value={id}>{n}</option>)}</ClubSelect></label>}
  {puedeGestionar&&individual&&<label>Jugador/a<ClubSelect disabled={ocupado} value={jugadorId} onChange={e=>{limpiar();setJugadorId(e.target.value);}}><option value="">Selecciona jugador/a</option>{jugadores.map(j=><option key={j.id} value={String(j.id)}>{j.nombre}</option>)}</ClubSelect></label>}
  <button type="button" disabled={ocupado||!valido} onClick={consultar} style={{...campo,margin:'10px 0',borderColor:'#caaa35'}}>Consultar archivo</button>
  {puedeGestionar&&<details><summary style={{color:'#f4d36a'}}>Conservar evidencia de un acta</summary><label>Encuentro<ClubSelect disabled={ocupado} value={partidoId} onChange={e=>setPartidoId(e.target.value)}><option value="">Selecciona encuentro oficial</option>{opciones.map(p=><option key={p.id} value={String(p.id)}>{p.fecha} · {p.rival||'Encuentro'} · Acta {p.codActa}</option>)}</ClubSelect></label><p style={{fontSize:12}}>Se comprueba el acta guardada en el servidor. No se introducen cifras manualmente ni se modifica el documento original.</p><button type="button" disabled={ocupado||!valido||!partidoId} onClick={guardar} style={{...campo,borderColor:'#caaa35'}}>Conservar evidencia</button></details>}
  {mensaje&&<p role="status">{mensaje}</p>}
  {datos&&<><p style={{fontSize:12}}>{datos.actas} actas válidas archivadas · {datos.conflictos} conflictos excluidos.</p>{(datos.records||[]).map(r=><article key={r.id} style={{padding:10,margin:'8px 0',border:'1px solid #caaa35',borderRadius:9,background:'#193c65'}}><strong style={{color:'#f4d36a'}}>{r.nombre} · {r.valor}</strong><details><summary>Ver evidencias ({r.evidencias.length})</summary>{r.evidencias.map(f=><p key={f.categoria+'-'+f.acta} style={{fontSize:12}}>{f.fecha} · {f.rival} · Acta {f.acta} · {individual?f.goles+' goles':f.gf+'–'+f.gc}</p>)}</details></article>)}</>}
  <small>Los máximos corresponden al archivo disponible. Las versiones contradictorias se conservan y no computan hasta su revisión. No son récords absolutos de todo el club.</small>
 </section>;
}
