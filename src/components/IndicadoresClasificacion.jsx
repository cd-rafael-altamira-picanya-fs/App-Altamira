import React from 'react';

const entero = v => (typeof v === 'number' || typeof v === 'string' && /^\d+$/.test(v.trim())) && Number.isSafeInteger(Number(v)) && Number(v) >= 0 ? Number(v) : null;
export default function IndicadoresClasificacion({ actual = {}, anterior = {}, totalEquipos, racha = [] }) {
  const pos = entero(actual.posicion);
  const previa = entero(anterior.posicion);
  const total = entero(totalEquipos);
  const cambio = pos > 0 && previa > 0 ? previa - pos : null;
  const gf = entero(actual.golesFavor), gc = entero(actual.golesContra);
  const diferencia = gf !== null && gc !== null ? gf-gc : null;
  const puntos = entero(actual.puntos);
  const resultados = Array.isArray(racha) ? racha.filter(r=>['V','E','D'].includes(r)).slice(-5) : [];
  const datos = [
    ['Posición',pos > 0 ? pos + (total >= pos ? ' / '+total : '') : '—'],
    ['Puntos',puntos ?? '—'],
    ['Evolución',cambio === null ? 'Sin comparación' : cambio > 0 ? '↑ '+cambio : cambio < 0 ? '↓ '+Math.abs(cambio) : 'Sin cambios'],
    ['Diferencia de goles',diferencia === null ? '—' : (diferencia > 0 ? '+' : '')+diferencia]
  ];
  return <section aria-label="Indicadores de clasificación" className="altamira-modulo-controles altamira-indicadores-liga">
    <h3 style={{color:'#d4af37'}}>Situación en liga</h3>
    <dl className="altamira-indicadores-metricas">
      {datos.map(([label,value])=><div key={label} style={{padding:12,border:'1px solid #d4af3750',borderRadius:8}}><dt>{label}</dt><dd data-tendencia={label==="Evolución"?(cambio>0?"sube":cambio<0?"baja":"neutra"):undefined} style={{margin:0,fontWeight:700,fontSize:18,color:label==="Evolución"?(cambio>0?"#86efac":cambio<0?"#fca5a5":"#cbd5e1"):undefined}}>{value}</dd></div>)}
    </dl>
    <h4>Últimos resultados</h4>
    <div style={{display:'flex',gap:6}}>{resultados.length ? resultados.map((r,i)=><span key={i} aria-label={{V:'Victoria',E:'Empate',D:'Derrota'}[r]} style={{padding:'6px 10px',borderRadius:6,color:'#fff',background:{V:'#166534',E:'#52525b',D:'#991b1b'}[r]}}>{r}</span>) : 'Sin resultados disponibles'}</div>
    <small>Indicadores calculados a partir de los datos facilitados. La evolución requiere una clasificación anterior comparable.</small>
  </section>;
}
