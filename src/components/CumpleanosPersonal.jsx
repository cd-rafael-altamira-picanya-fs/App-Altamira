import React, { useEffect, useState } from 'react';
import FelicitacionCumpleanos from './FelicitacionCumpleanos.jsx';
import { esCumpleanosAltamira, claveFelicitacionAltamira, fechaLocalAltamira } from '../utils/cumpleanosAltamira.js';

const vistasSesion = new Set();

export default function CumpleanosPersonal({ uid, nacimiento, nombre, foto, escudo }) {
  const [ahora, setAhora] = useState(() => new Date());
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
  const clave = uid ? claveFelicitacionAltamira(uid, ahora) : null;
  if (!clave || !nombre || !esCumpleanosAltamira(nacimiento, ahora)) return null;
  let vista = vistasSesion.has(clave);
  try { vista = vista || localStorage.getItem(clave) === '1'; } catch {}
  if (vista || cerrada === clave) return null;
  const cerrar = () => {
    vistasSesion.add(clave);
    try { localStorage.setItem(clave, '1'); } catch {}
    setCerrada(clave);
  };
  return <FelicitacionCumpleanos key={clave} nombre={nombre} foto={foto} escudo={escudo} onCerrar={cerrar} />;
}
