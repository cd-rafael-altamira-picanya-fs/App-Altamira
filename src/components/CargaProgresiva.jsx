import React,{Suspense,useState} from 'react';

export function IndicadorCarga({texto='Cargando contenido…'}){
 return <div role="status" aria-live="polite" style={{padding:16,border:'1px solid #d4af3760',borderRadius:10,background:'#142740',color:'#fff'}}>{texto}<progress aria-label={texto} style={{display:'block',width:'100%',marginTop:8}}/></div>;
}
export function PantallaProgresiva({children,texto}){
 return <Suspense fallback={<IndicadorCarga texto={texto}/>}>{children}</Suspense>;
}
export function ImagenProgresiva({src,alt='',width,height,prioritaria=false,fit='contain'}){
 const [cargada,setCargada]=useState(null);
 const [fallida,setFallida]=useState(null);
 const valida=typeof src==='string' && src.trim().length>0;
 const visible=valida && fallida!==src;
 return <div style={{position:'relative',width:'100%',aspectRatio:width>0 && height>0?width+'/'+height:'4/3',background:'#142740',borderRadius:8,overflow:'hidden'}}>
  {(!visible || cargada!==src) && <div aria-hidden={visible} style={{position:'absolute',inset:0,display:'grid',placeItems:'center',color:'#fff'}}>{visible?'Cargando imagen…':'Imagen no disponible'}</div>}
  {visible && <img src={src} alt={alt} width={width} height={height} loading={prioritaria?'eager':'lazy'} fetchPriority={prioritaria?'high':'auto'} decoding="async" referrerPolicy="no-referrer" onLoad={()=>setCargada(src)} onError={()=>setFallida(src)} style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:fit,opacity:cargada===src?1:0}}/>}
 </div>;
}
