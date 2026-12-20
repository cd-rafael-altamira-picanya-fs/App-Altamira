const texto=v=>typeof v==='string'||typeof v==='number'?String(v).trim():'';
function textoFicha(v){
 const t=texto(v);
 return t&&!/^(?:por confirmar|no consta|null|undefined|pendiente|n\/d|[-—]+)$/i.test(t)&&!/^\d+$/.test(t)?t:'';
}
export function fechaOficialFfcv(v){
 const t=texto(v);
 const iso=/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(t);
 const eu=/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(t);
 if(!iso&&!eu)return '';
 const [y,m,d]=iso?[+iso[1],+iso[2],+iso[3]]:[+eu[3],+eu[2],+eu[1]];
 const fecha=new Date(Date.UTC(y,m-1,d));
 if(y<1900||y>2200||fecha.getUTCFullYear()!==y||fecha.getUTCMonth()!==m-1||fecha.getUTCDate()!==d)return '';
 return String(d).padStart(2,'0')+'/'+String(m).padStart(2,'0')+'/'+y;
}
export function horaOficialFfcv(v){
 const m=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(texto(v));
 return m&&+m[1]<24&&+m[2]<60&&(!m[3]||+m[3]<60)?m[1].padStart(2,'0')+':'+m[2]:'';
}
export function jornadaOficialFfcv(v){
 const m=/^(?:jornada\s+|j\s*)?(\d{1,3})$/i.exec(texto(v));
 return m&&+m[1]>0?String(+m[1]):'';
}
/** Prioridad por campo; nunca sustituir información válida por una cadena vacía o un ID. */
export function conservarMetadatosActaFfcv(...fuentes){
 const out={};
 const campos={competicion:textoFicha,grupo:textoFicha,temporada:textoFicha,pabellon:textoFicha,jornada:jornadaOficialFfcv,fecha:fechaOficialFfcv,hora:horaOficialFfcv};
 for(const fuente of fuentes)for(const [k,fn] of Object.entries(campos)){
  if(!out[k]){const v=fn(fuente?.[k]);if(v)out[k]=v;}
 }
 return out;
}
export function estadoEspecialEncuentroFfcv(partido){
 const t=[partido?.estadoFederativoEspecial,partido?.estadoFederativoOriginal,partido?.estado].map(texto).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/\b(cancelad[oa]s?|anulad[oa]s?|anul[·.]?lat[sa]?)\b/.test(t))return 'Cancelado';
 if(/\b(suspendid[oa]s?|suspes[oa]?)\b/.test(t))return 'Suspendido';
 if(/\b(aplazad[oa]s?|ajornat[sa]?)\b/.test(t))return 'Aplazado';
 return '';
}
