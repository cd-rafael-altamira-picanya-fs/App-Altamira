import ClubSelect from './ClubSelect.jsx';
import React,{useState,useRef} from 'react';
import {auth} from '../firebase';
import CentroFamilias from './CentroFamilias';
import AgendaFamiliar from './AgendaFamiliar';
import GuiaDesplazamientosFamilias from './GuiaDesplazamientosFamilias';
import PreguntasFrecuentesFamilias from './PreguntasFrecuentesFamilias';
import ConsultasFamiliares from './ConsultasFamiliares';
import GuiaBienvenidaFamilias from './GuiaBienvenidaFamilias';

const preguntas=[
 ['¿Dónde confirmo la asistencia?','Abre el partido en el calendario y utiliza la opción de asistencia habilitada para tu perfil.'],
 ['¿Cómo encuentro el pabellón?','En Desplazamientos aparecen los partidos fuera de casa. El enlace al mapa requiere una dirección confirmada.'],
 ['¿Cómo contacto con Directiva?','Utiliza Consulta privada desde una cuenta vinculada al club.']
].map(([pregunta,respuesta],i)=>({id:String(i+1),pregunta,respuesta,publicada:true}));

export default function PortalFamilias({categoria,partidos,avisos,gestion,abrir,uid,categoriasDirectiva=[],normalizar=v=>v}){
 const [abierto,setAbierto]=useState(false);
 const [buzon,setBuzon]=useState(null);
 const [estado,setEstado]=useState('');
 const intento=useRef({});
 const clave='altamira:filtros-familia:'+uid;
 const [filtro,setFiltro]=useState(()=>{try{const v=localStorage.getItem(clave);return ['Todos','Club','Mi categoría'].includes(v)?v:'Todos';}catch{return 'Todos';}});
 const categorias=gestion&&categoriasDirectiva.length?categoriasDirectiva:categoria?[categoria]:[];
 const autorizada=valor=>valor&&categorias.find(c=>normalizar(c)===normalizar(valor));
 const agenda=(Array.isArray(partidos)?partidos:[]).filter(p=>p?.id&&p.visibleFamilias===true&&p.disputado===false&&!p.cancelada&&autorizada(p.categoria))
   .map(p=>({...p,categoria:autorizada(p.categoria)}));
 const noticias=(Array.isArray(avisos)?avisos:[]).filter(a=>a?.id&&a.publicado===true&&a.destinoFamilias===true&&(a.general===true||autorizada(a.categoria)))
   .map(a=>({...a,categoria:autorizada(a.categoria)||a.categoria}));
 const visibles=noticias.filter(a=>filtro==='Todos'||(filtro==='Club'?a.general===true:a.general!==true));
 async function api(opciones){
  const token=await auth.currentUser?.getIdToken();
  if(!token)throw Error();
  const res=await fetch('/api/historial-jugadores?tipo=consultas-familias',{...opciones,cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}});
  if(!res.ok)throw Error();
  return res.json();
 }
 async function enviar(datos){
  const firma=JSON.stringify(datos);
  if(intento.current.firma!==firma)intento.current={firma,id:crypto.randomUUID()};
  const data=await api({method:'POST',body:JSON.stringify({...datos,id:intento.current.id})});
  intento.current={};return data;
 }
 const [consultando,setConsultando]=useState(false);
 const [estadoBuzon,setEstadoBuzon]=useState('');
 async function leer(){if(consultando)return;setConsultando(true);setBuzon(null);setEstadoBuzon('Consultando…');try{const data=await api({method:'GET'});if(!Array.isArray(data.consultas))throw Error();setBuzon(data.consultas);setEstadoBuzon('');}catch{setEstadoBuzon('No se pudo consultar el buzón. Comprueba tu sesión.');}finally{setConsultando(false);}}
 return <details onToggle={e=>setAbierto(e.currentTarget.open)}><summary>Espacio de familias</summary>{abierto&&<>
 <h3>Mi resumen familiar</h3><p>{categoria||'Categoría pendiente'} · {agenda.length} {agenda.length===1?'partido pendiente':'partidos pendientes'} · {visibles.length} avisos familiares visibles</p>
 <details><summary>Información y avisos</summary><CentroFamilias puedeVer categoriasPermitidas={categorias} avisos={visibles}/><button type="button" onClick={()=>abrir('avisos')}>Ver noticias del club</button></details>
 <details><summary>Preferencias de avisos</summary><label>Mostrar en este dispositivo <ClubSelect value={filtro} onChange={e=>{const v=e.target.value;setFiltro(v);try{localStorage.setItem(clave,v);}catch{setEstado('Preferencia aplicada solo en esta sesión.');}}}>{['Todos','Club','Mi categoría'].map(v=><option key={v}>{v}</option>)}</ClubSelect></label></details>
 <details><summary>Agenda familiar</summary><AgendaFamiliar puedeVer categoriasPermitidas={categorias} actividades={agenda}/><button type="button" onClick={()=>abrir('calendario')}>Abrir calendario completo</button></details>
 <details><summary>Confirmar asistencia</summary><p>Selecciona el encuentro para consultar las opciones de tu perfil.</p><button type="button" onClick={()=>abrir('calendario')}>Elegir encuentro</button></details>
 <details><summary>Desplazamientos</summary><GuiaDesplazamientosFamilias puedeVer categoriasPermitidas={categorias} partidos={agenda}/></details>
 <details><summary>Documentación familiar</summary><GuiaBienvenidaFamilias/></details>
 <details><summary>Preguntas frecuentes</summary><PreguntasFrecuentesFamilias preguntas={preguntas}/></details>
 <details><summary>Consultas privadas</summary><ConsultasFamiliares puedeEnviar onEnviar={enviar}/>{gestion&&<><button type="button" disabled={consultando} onClick={leer}>Consultar buzón de Directiva</button><p role="status">{estadoBuzon}</p>{buzon?.length===0&&<p>No hay consultas.</p>}{buzon?.map(c=><article key={c.id}><strong>{c.tipo}</strong><p>{c.mensaje}</p></article>)}</>}</details>
 <details><summary>Autorizaciones familiares</summary><p>Consulta los vínculos familiares registrados en tu perfil.</p><button type="button" onClick={()=>abrir('perfil')}>Abrir mi perfil</button></details>
 <p role="status">{estado}</p></>}</details>;
}
