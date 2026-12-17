import { pathToFileURL } from 'node:url';

const endpoint='https://app-altamira-fuj8-git-pruebas-app-altamira.vercel.app/api/send-aviso';
const cursorValido=v=>v===null||(typeof v==='string'&&/^[A-Za-z0-9_-]{1,180}$/.test(v));

export async function ejecutarProgramadorCuotas({env={},fetcher=globalThis.fetch,maxPaginas=10,cursor=null}={}) {
  if (!cursorValido(cursor)) throw new Error('Cursor no válido.');
  if (env.ALTAMIRA_CUOTAS_EJECUTOR_HABILITADO !== 'true')
    return {modo:'simulacion',paginas:0,revisadas:0,enviadas:0,omitidas:0,siguiente:cursor};
  if (typeof env.ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET!=='string'||env.ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET.length<32||env.ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET.length>256)
    throw new Error('Falta el secreto del programador de pruebas.');
  if (!Number.isInteger(maxPaginas)||maxPaginas<1||maxPaginas>10) throw new Error('Máximo de páginas no válido.');
  const resumen={modo:'pruebas',paginas:0,revisadas:0,enviadas:0,omitidas:0,siguiente:cursor};
  const vistos=new Set([cursor]);
  for(let i=0;i<maxPaginas;i++){
    const response=await fetcher(endpoint,{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.ALTAMIRA_CUOTAS_PROGRAMADOR_SECRET},
      body:JSON.stringify({accion:'programar_recordatorios_cuotas',cursor})
    });
    if(!response.ok) throw new Error('Programador rechazado (HTTP '+response.status+'). No reintentar automáticamente.');
    const data=await response.json();
    if(data?.ok!==true||data.errores!==0||!cursorValido(data.siguiente)||
      !['revisadas','enviadas','omitidas'].every(k=>Number.isInteger(data[k])&&data[k]>=0&&data[k]<=5)||
      data.enviadas+data.omitidas>data.revisadas||
      (data.siguiente!==null&&vistos.has(data.siguiente))) throw new Error('Respuesta inválida. Ejecución detenida.');
    resumen.paginas++; resumen.revisadas+=data.revisadas; resumen.enviadas+=data.enviadas; resumen.omitidas+=data.omitidas;
    resumen.siguiente=data.siguiente;
    if(data.siguiente===null) break;
    cursor=data.siguiente;vistos.add(cursor);
  }
  return resumen;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const r=await ejecutarProgramadorCuotas({env:process.env,cursor:process.env.ALTAMIRA_CUOTAS_CURSOR||null});
    console.log(JSON.stringify(r));
  }catch(e){console.error('Programador detenido. Revisa el entorno y la última ejecución antes de reanudar.');process.exitCode=1;}
}
