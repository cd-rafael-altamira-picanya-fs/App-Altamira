// Resolución conservadora de identidad, sin acceso a red ni escrituras.
export function tokensIdentidad(v) {
  return String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
}
const normal = v => tokensIdentidad(v).sort().join(' ');
const dorsal = v => String(v ?? '').trim().replace(/^#/,'').replace(/^0+(?=\d)/,'');
const federativo = p => String(p?.idFederativo ?? p?.licenciaFederativa ?? '').trim();
function compatible(a,b) {
  if(a.length>b.length) return compatible(b,a);
  const usados=new Set();
  function buscar(i) {
    if(i===a.length)return true;
    return b.some((t,k)=>{
      if(usados.has(k)||!(a[i]===t||(a[i].length===1&&t.startsWith(a[i]))||(t.length===1&&a[i].startsWith(t))))return false;
      usados.add(k);const ok=buscar(i+1);usados.delete(k);return ok;
    });
  }
  return buscar(0);
}
export function resolverIdentidadJugador(origen, plantilla, normalizarCategoria=normal) {
  const categoria=normalizarCategoria(origen?.categoria);
  if(!categoria)return {jugador:null,motivo:'categoria-ausente'};
  const candidatos=(plantilla||[]).filter(p=>p?.id&&normalizarCategoria(p.categoria)===categoria&&!/directiva|entrenador|reserva|delegado|staff|tecnico/.test(normal(p.rol)));
  const fid=federativo(origen), id=String(origen?.jugadorId??'');
  const compatibles=candidatos.filter(p=>!fid||!federativo(p)||fid===federativo(p));
  const niveles=[
    ['federativo',compatibles.filter(p=>fid&&federativo(p)===fid)],
    ['id-plantilla',compatibles.filter(p=>id&&String(p.id)===id)],
    ['nombre-completo',compatibles.filter(p=>tokensIdentidad(origen.nombre).length>=2&&normal(p.nombre)===normal(origen.nombre))],
    ['nombre-abreviado-dorsal',compatibles.filter(p=>{
      const a=tokensIdentidad(origen.nombre), b=tokensIdentidad(p.nombre);
      const d=dorsal(origen.dorsal);
      if(!d||d!==dorsal(p.dorsal)||candidatos.filter(q=>dorsal(q.dorsal)===d).length!==1)return false;
      const comunes=new Set(a.filter(t=>t.length>1&&b.includes(t)));
      const iniciales=a.filter(t=>t.length===1).some(t=>b.some(u=>u.length>1&&u.startsWith(t)))||b.filter(t=>t.length===1).some(t=>a.some(u=>u.length>1&&u.startsWith(t)));
      return comunes.size>=1&&iniciales&&compatible(a,b);
    })],
    ['nombre-dorsal',compatibles.filter(p=>{
      const a=tokensIdentidad(origen.nombre),b=tokensIdentidad(p.nombre);
      return a.length>=2&&b.length>=2&&a.some(t=>t.length>1&&b.includes(t))&&dorsal(origen.dorsal)&&dorsal(origen.dorsal)===dorsal(p.dorsal)&& (compatible(a,b) || (new Set(a.filter(t=>t.length>1&&b.includes(t))).size>=2 && candidatos.filter(q=>dorsal(q.dorsal)===dorsal(origen.dorsal)).length===1));
    })],
    ['nombre-abreviado-unico',compatibles.filter(p=>{
      const a=tokensIdentidad(origen.nombre),b=tokensIdentidad(p.nombre);
      if(dorsal(origen.dorsal)&&dorsal(p.dorsal)&&dorsal(origen.dorsal)!==dorsal(p.dorsal))return false;
      return new Set(a.filter(t=>t.length>1&&b.includes(t))).size>=2&&compatible(a,b);
    })]
  ];
  for(const [motivo,lista] of niveles){
    if(lista.length>1)return {jugador:null,motivo:'ambiguo'};
    if(lista.length===1)return {jugador:lista[0],motivo};
  }
  return {jugador:null,motivo:'sin-coincidencia'};
}

 // Identidad deportiva independiente de la cuenta. No crea usuarios ni concede premios.
export function identidadDeportivaActa(origen, plantilla=[], normalizarCategoria=normal) {
  const categoria=normalizarCategoria(origen?.categoria);
  const nombre=normal(origen?.nombre);
  const numero=dorsal(origen?.dorsal);
  const fid=federativo(origen);
  if(!categoria||tokensIdentidad(nombre).filter(t=>t.length>1).length<2||(!fid&&!/^\d{1,3}$/.test(numero)))return {identidad:null,motivo:'datos-insuficientes'};
  const vinculo=resolverIdentidadJugador(origen,plantilla,normalizarCategoria);
  if(vinculo.motivo==='ambiguo')return {identidad:null,motivo:'ambiguo'};
  const clave=JSON.stringify(fid?['ffcv',fid]:['acta',categoria,nombre,numero]);
  return {identidad:{clave,nombre:origen.nombre,categoria,dorsal:numero,jugadorId:vinculo.jugador?.id||null},motivo:vinculo.jugador?'vinculado':'sin-cuenta'};
}
