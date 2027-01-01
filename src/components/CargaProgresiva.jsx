import { ESCUDO_CLUB } from '../escudo-club.js';
import React,{Suspense,useState} from 'react';

export function IndicadorCarga({texto='Cargando contenido…',corporativo=false}){
 return <div role="status" aria-live="polite" className={"altamira-indicador-carga"+(corporativo?" altamira-carga-marca":"")} style={{padding:16,border:'1px solid #caaa35',borderRadius:12,background:'#102b4e',color:'#fff',minWidth:0}}>
  <style>{`@media screen{html body #root .altamira-indicador-carga .carga-texto{color:#f4d36a!important;-webkit-text-fill-color:#f4d36a!important;font-weight:750;line-height:1.5;overflow-wrap:break-word}.altamira-indicador-carga progress{accent-color:#f4d36a}}@media screen and (prefers-reduced-motion:reduce){.altamira-indicador-carga progress{display:none!important}}`}</style>
  {corporativo&&<img src={ESCUDO_CLUB} alt="" width="44" height="44"/>}<span className="carga-texto">{texto}</span><progress aria-label={texto} style={{display:'block',width:'100%',height:10,marginTop:10}}/>
 </div>;
}
export function PantallaProgresiva({children,texto}){
 return <Suspense fallback={<IndicadorCarga texto={texto}/>}>{children}</Suspense>;
}
export function ImagenProgresiva(props){
 return <ImagenProgresivaInterna key={typeof props.src==='string'?props.src:''} {...props}/>;
}
function ImagenProgresivaInterna({src,alt='',width,height,prioritaria=false,fit='contain'}){
 const [cargada,setCargada]=useState(null);
 const [fallida,setFallida]=useState(null);
 const valida=typeof src==='string' && src.trim().length>0;
 const dimensionesValidas=Number.isFinite(Number(width))&&Number.isFinite(Number(height))&&Number(width)>0&&Number(height)>0;
 const visible=valida && fallida!==src;
 return <div style={{position:'relative',width:'100%',aspectRatio:dimensionesValidas?Number(width)+'/'+Number(height):'4/3',background:'#142740',borderRadius:8,overflow:'hidden'}}>
  {(!visible || cargada!==src) && <div aria-hidden={visible} style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#fff'}}>{visible?'Cargando imagen…':(alt?`Imagen no disponible: ${alt}`:'Imagen no disponible')}</div>}
  {visible && <img src={src} alt={alt} width={dimensionesValidas?Number(width):undefined} height={dimensionesValidas?Number(height):undefined} loading={prioritaria?'eager':'lazy'} fetchPriority={prioritaria?'high':'auto'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setCargada(src)} onError={()=>setFallida(src)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:fit,opacity:cargada===src?1:0}}/>}
 </div>;
}
