import React, { useEffect, useState, useRef } from 'react';
import FelicitacionCumpleanos from './FelicitacionCumpleanos.jsx';
import { edadEnCumpleanos, esCumpleanosAltamira, claveFelicitacionAltamira, fechaLocalAltamira } from '../utils/cumpleanosAltamira.js';

const vistasSesion = new Set();

export default function CumpleanosPersonal({ uid, nacimiento, nombre, foto, escudo, indicadorPrivado, onCambioDia }) {
  const [ahora, setAhora] = useState(() => new Date());
  const cambioDiaRef=useRef(onCambioDia);
  cambioDiaRef.current=onCambioDia;
  const [cerrada, setCerrada] = useState(null);
  useEffect(() => {
    const actualizar = () => setAhora(new Date());
    const intervalo = setInterval(actualizar, 30000);
    window.addEventListener('focus', actualizar);
    document.addEventListener('visibilitychange', actualizar);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('focus', actualizar);
      document.removeEventListener('visibilitychange', actualizar);
    };
  }, []);
  const dia=fechaLocalAltamira(ahora);
  useEffect(()=>{
    if(indicadorPrivado?.diaCumpleanosConsulta && indicadorPrivado.diaCumpleanosConsulta!==dia && cambioDiaRef.current)cambioDiaRef.current();
  },[dia,indicadorPrivado?.diaCumpleanosConsulta]);
  const clave = uid && String(uid).trim() ? claveFelicitacionAltamira(uid, ahora) : null;
  const cumple = indicadorPrivado != null ? indicadorPrivado.cumpleanosHoy === true && indicadorPrivado.diaCumpleanosConsulta === fechaLocalAltamira(ahora) : esCumpleanosAltamira(nacimiento, ahora);
  if (!clave || !nombre || !cumple) return null;
  // No compartir la confirmación entre perfiles familiares o de gestión.
  let vista = vistasSesion.has(clave);
  try { vista = vista || localStorage.getItem(clave) === '1'; } catch {}
  if (vista || cerrada === clave) return null;
  const cerrar = () => {
    vistasSesion.add(clave);
    try { localStorage.setItem(clave, '1'); } catch {}
    setCerrada(clave);
  };
  return <FelicitacionCumpleanos key={clave} nombre={nombre} edad={indicadorPrivado!=null?indicadorPrivado.edadCumpleanos:edadEnCumpleanos(nacimiento,ahora)} foto={foto} escudo={escudo} onCerrar={cerrar} />;
}
