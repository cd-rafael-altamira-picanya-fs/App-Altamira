import React,{useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import ClubSelect from './ClubSelect.jsx';
import {fechaIsoLocal,fechaIsoValida} from '../fecha-altamira.js';

const MESES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const pad=n=>String(n).padStart(2,'0');
export default function ClubDate({value,defaultValue,onChange,required=false,style,className='',min,max,disabled=false,readOnly=false,id,name,autoComplete, ...props}){
 const [interno,setInterno]=useState(defaultValue||'');
 const valor=value===undefined?interno:value;
 const [open,setOpen]=useState(false),[month,setMonth]=useState(0),[year,setYear]=useState(2026),[draft,setDraft]=useState(''),[invalid,setInvalid]=useState(false),[yearInput,setYearInput]=useState(''),[label,setLabel]=useState('');
 const trigger=useRef(null),native=useRef(null),dialog=useRef(null);
 const uid=useId(), title=uid+'-titulo', control=uid+'-calendario';
 const nombre=props['aria-label']||label||'Seleccionar fecha';
 const valido=v=>fechaIsoValida(v,min,max);
 const cambiarMes=(a,m)=>{const d=new Date(a,m,1);setYear(d.getFullYear());setYearInput(String(d.getFullYear()));setMonth(d.getMonth());};
 const start=()=>{
  if(disabled||readOnly||trigger.current?.matches(':disabled'))return;
  const hoy=fechaIsoLocal();
  const base=valido(valor)?valor:(max&&hoy>max?max:min&&hoy<min?min:hoy);
  const d=new Date(base+'T12:00:00');
  cambiarMes(d.getFullYear(),d.getMonth());setDraft(valido(valor)?valor:'');setOpen(true);
 };
 const close=()=>{setOpen(false);};
 const elegir=v=>{if(v&&!valido(v)||!v&&required)return;if(value===undefined)setInterno(v);onChange?.({target:{value:v,id,name},currentTarget:{value:v,id,name}});setInvalid(false);close();};
 useEffect(()=>{const l=trigger.current?.labels?.[0]||trigger.current?.closest('label');if(l){const cp=l.cloneNode(true);cp.querySelectorAll('button,input,select,.club-date').forEach(n=>n.remove());setLabel(cp.textContent.trim());}},[]);
 useEffect(()=>{if(valido(valor))setInvalid(false);},[valor,min,max]);
 useEffect(()=>{
  if(!open)return;
  const node=dialog.current;if(!node)return;
  node.showModal();
  return()=>{if(node.open)node.close();trigger.current?.focus({preventScroll:true});};
 },[open]);
 useEffect(()=>{if(open&&(disabled||readOnly||trigger.current?.matches(':disabled')))setOpen(false);},[disabled,readOnly,open]);
 const first=new Date(year,month,1),offset=(first.getDay()+6)%7,days=new Date(year,month+1,0).getDate();
 const monthAllowed=(a,m)=>{const firstDate=fechaIsoLocal(new Date(a,m,1)),lastDate=fechaIsoLocal(new Date(a,m+1,0));return (!min||lastDate>=min)&&(!max||firstDate<=max)&&a>=1000&&a<=9999;};
 const yearMin=min?Number(min.slice(0,4)):1900,yearMax=max?Number(max.slice(0,4)):2100;
 const actualizarAnyo=raw=>{setYearInput(raw);if(/^\d{4}$/.test(raw)){const a=Number(raw);if(a>=yearMin&&a<=yearMax){const m=monthAllowed(a,month)?month:(a===yearMin&&min?Number(min.slice(5,7))-1:max?Number(max.slice(5,7))-1:month);cambiarMes(a,m);}}};
 const mover=n=>{const d=new Date(year,month+n,1);if(monthAllowed(d.getFullYear(),d.getMonth()))cambiarMes(d.getFullYear(),d.getMonth());};
 return <div className={'club-date '+className} style={{width:'100%',minWidth:0}}>
  <button ref={trigger} id={id} type="button" className="club-select-trigger club-date-trigger" disabled={disabled||readOnly} aria-label={nombre} aria-describedby={props['aria-describedby']} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?control:undefined} aria-invalid={invalid||undefined} onClick={start}>
   <span>{valor?valor.split('-').reverse().join('/'):'DD/MM/AAAA'}</span><span className="club-date-icon" aria-hidden="true">▦</span>
  </button>
  <input ref={native} type="date" className="club-select-native club-date-native" style={{width:1,height:1,minHeight:1,padding:0,margin:0}} tabIndex={-1} aria-hidden="true" name={name} value={valor||''} required={required} min={min} max={max} disabled={disabled} readOnly={readOnly} autoComplete={autoComplete} onChange={e=>{if(value===undefined)setInterno(e.target.value);onChange?.(e);}} onFocus={()=>trigger.current?.focus({preventScroll:true})} onInvalid={e=>{e.preventDefault();setInvalid(true);const firstInvalid=e.currentTarget.form?.querySelector('input:invalid, select:invalid, textarea:invalid');if(!firstInvalid||firstInvalid===e.currentTarget){trigger.current?.focus();start();}}}/>
  {open&&createPortal(<dialog ref={dialog} id={control} className="club-date-dialog" aria-labelledby={title} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}>
   <h2 id={title}>{nombre}</h2><p className="club-date-selected" aria-live="polite">{draft?draft.split('-').reverse().join('/'):'Elige día, mes y año'}</p>
   <div className="club-date-navigation">
    <button type="button" aria-label="Mes anterior" disabled={!monthAllowed(new Date(year,month-1,1).getFullYear(),new Date(year,month-1,1).getMonth())} onClick={()=>mover(-1)}>‹</button>
    <ClubSelect aria-label="Mes" value={String(month)} onChange={e=>cambiarMes(year,Number(e.target.value))}>{MESES.map((m,i)=><option key={m} value={i} disabled={!monthAllowed(year,i)}>{m}</option>)}</ClubSelect>
    <label className="club-date-year"><span>Año</span><input aria-label="Año" type="text" inputMode="numeric" maxLength={4} value={yearInput} onChange={e=>actualizarAnyo(e.target.value.replace(/\D/g,''))} onBlur={()=>setYearInput(String(year))}/></label>
    <button type="button" aria-label="Mes siguiente" disabled={!monthAllowed(new Date(year,month+1,1).getFullYear(),new Date(year,month+1,1).getMonth())} onClick={()=>mover(1)}>›</button>
   </div>
   <div className="club-date-grid">
    {['L','M','X','J','V','S','D'].map(d=><span className="club-date-weekday" key={d}>{d}</span>)}
    {Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}
    {Array.from({length:days},(_,i)=>{const date=year+'-'+pad(month+1)+'-'+pad(i+1);return <button key={date} type="button" disabled={!valido(date)} aria-label={(i+1)+' de '+MESES[month]+' de '+year} aria-pressed={draft===date} onClick={()=>setDraft(date)}>{i+1}</button>;})}
   </div>
   <div className="club-date-actions"><button type="button" onClick={close}>Cancelar</button>{!required&&<button type="button" onClick={()=>elegir('')}>Borrar</button>}<button type="button" className="club-date-confirm" disabled={!valido(draft)} onClick={()=>elegir(draft)}>Aceptar</button></div>
  </dialog>,document.getElementById('root')||document.body)}
 </div>;
}
