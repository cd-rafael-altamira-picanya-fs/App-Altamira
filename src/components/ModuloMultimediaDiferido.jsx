import React,{useState} from 'react';
const CentroMultimedia=React.lazy(()=>import('./CentroMultimediaAltamira.jsx'));
class LimiteMultimedia extends React.Component{
 constructor(props){super(props);this.state={error:false};}
 static getDerivedStateFromError(){return {error:true};}
 render(){return this.state.error?<p role="alert">No se ha podido abrir el centro multimedia. Puedes seguir utilizando la app; vuelve a cargar cuando tengas conexión.</p>:this.props.children;}
}
export default function ModuloMultimediaDiferido(props){
 const [abierto,setAbierto]=useState(false),[cargado,setCargado]=useState(false);
 return <details className="b3-multimedia-acordeon" onToggle={e=>{const open=e.currentTarget.open;setAbierto(open);if(open)setCargado(true);}}><summary>Multimedia y memoria Altamira</summary>{cargado&&abierto&&<LimiteMultimedia><React.Suspense fallback={<p role="status">Cargando centro multimedia…</p>}><CentroMultimedia {...props}/></React.Suspense></LimiteMultimedia>}</details>;
}
