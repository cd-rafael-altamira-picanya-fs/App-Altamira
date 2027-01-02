import React from 'react';

const transitorio=e=>[408,429,502,503,504].includes(e?.status)||['unavailable','deadline-exceeded','network-request-failed','auth/network-request-failed'].includes(e?.code);
export async function reintentarLectura(lectura,{intentos=3,signal}={}){
 const limite=Math.min(3,Math.max(1,Number.isInteger(intentos)?intentos:3));
 for(let i=0;i<limite;i++){
  if(signal?.aborted)throw new DOMException('Cancelado','AbortError');
  try{return await lectura({signal});}catch(e){
   if(signal?.aborted||!transitorio(e)||i===limite-1)throw e;
   await new Promise((resolve,reject)=>{
    const cancelar=()=>{clearTimeout(timer);signal?.removeEventListener('abort',cancelar);reject(new DOMException('Cancelado','AbortError'));};
    const timer=setTimeout(()=>{signal?.removeEventListener('abort',cancelar);resolve();},1000*2**i);
    signal?.addEventListener('abort',cancelar,{once:true});if(signal?.aborted)cancelar();
   });
  }
 }
}
export default class RecuperacionErrores extends React.Component{
 state={error:false,version:0};
 static getDerivedStateFromError(){return {error:true};}
 render(){
  if(this.state.error)return <section role="alert" style={{padding:16,border:'1px solid #d4af37',borderRadius:12,background:'#142740',color:'#fff'}}><h3 style={{color:'#d4af37'}}>No se ha podido mostrar esta pantalla</h3><p>Intenta volver a cargar esta sección. Esta acción no elimina registros guardados.</p><button className="recuperar-seccion" type="button" onClick={()=>this.setState(s=>({error:false,version:s.version+1}))}>Reintentar</button>{this.state.version>0&&<><p>La sección sigue sin responder. Al recargar se perderán los cambios sin guardar.</p><button className="recuperar-seccion" type="button" onClick={()=>window.location.reload()}>Recargar aplicación</button></>}</section>;
  return <React.Fragment key={this.state.version}>{this.props.children}</React.Fragment>;
 }
}
