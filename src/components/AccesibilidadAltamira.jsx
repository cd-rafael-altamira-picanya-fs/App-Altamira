import ClubSelect from './ClubSelect.jsx';
import React from 'react';
import {PREFERENCIAS_INICIALES,validarPreferencias} from '../preferencias-altamira.js';
export const preferenciasAccesiblesIniciales=PREFERENCIAS_INICIALES;
export const validarPreferenciasAccesibles=validarPreferencias;
export function AccesibilidadAltamira({preferencias=preferenciasAccesiblesIniciales,onChange}){
 const actualizar=(k,v)=>onChange?.({...preferencias,[k]:v});
 return <fieldset className="b3-opciones-accesibles"><legend>Preferencias de lectura</legend><label>Tamaño de texto<ClubSelect disabled={!onChange} value={preferencias.texto} onChange={e=>actualizar('texto',Number(e.target.value))}>{[100,115,130,150].map(n=><option key={n} value={n}>{n}%</option>)}</ClubSelect></label><label className="b3-check"><input type="checkbox" disabled={!onChange} checked={!!preferencias.contraste} onChange={e=>actualizar('contraste',e.target.checked)}/> Contraste alto</label><label className="b3-check"><input type="checkbox" disabled={!onChange} checked={!!preferencias.reducirMovimiento} onChange={e=>actualizar('reducirMovimiento',e.target.checked)}/> Reducir animaciones</label><button type="button" disabled={!onChange} onClick={()=>onChange({...preferenciasAccesiblesIniciales})}>Restablecer preferencias</button></fieldset>;
}
export function ContenedorAccesible({preferencias=preferenciasAccesiblesIniciales,children}){
 return <div className="altamira-accesible" style={{fontSize:validarPreferencias(preferencias).texto+'%'}}>{children}</div>;
}