// Comparte una lectura pendiente únicamente dentro del mismo alcance de permisos.
export function crearConsultaCompartida(){
 let activa=null;
 function cancelar(){
  const anterior=activa;
  activa=null;
  anterior?.controlador.abort();
 }
 function ejecutar(clave,consulta){
  if(activa?.clave===clave)return activa.promesa;
  cancelar();
  const controlador=new AbortController();
  const entrada={clave,controlador,promesa:null};
  activa=entrada;
  entrada.promesa=Promise.resolve().then(()=>{
   if(!controlador.signal.aborted)return consulta(controlador);
  }).finally(()=>{if(activa===entrada)activa=null;});
  return entrada.promesa;
 }
 return {ejecutar,cancelar};
}
