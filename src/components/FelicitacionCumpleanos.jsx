import React, { useEffect, useRef } from 'react';
import './FelicitacionCumpleanos.css';

export default function FelicitacionCumpleanos({ nombre, foto, escudo, onCerrar, edad }) {
  const dialogo = useRef(null);
  useEffect(() => {
    const nodo = dialogo.current;
    if (nodo && !nodo.open) nodo.showModal();
    return () => { if (nodo?.open) nodo.close(); };
  }, []);
  return (
    <dialog ref={dialogo} className="altamira-cumple" aria-labelledby="altamira-cumple-titulo" onCancel={e => { e.preventDefault(); onCerrar?.(); }}>
      <div className="altamira-cumple-confeti" aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => <i key={i} style={{ '--x': (i * 37 % 100) + '%', '--delay': -(i % 7) + 's', '--dur': (4 + i % 4) + 's', '--tono': ['#e5c779', '#fff', '#75a9ff'][i % 3] }} />)}
      </div>
      <div className="altamira-cumple-contenido">
        {escudo && <img className="altamira-cumple-escudo" src={escudo} alt="Escudo Altamira" />}
        <p>FAMILIA ALTAMIRA</p>
        <div className="altamira-cumple-tarta" aria-hidden="true">🎈 🎂 🎈</div>
        <h2 id="altamira-cumple-titulo">{Number.isInteger(edad)&&edad>0&&edad<=120?`¡Felices ${edad} años!`:'¡Feliz cumpleaños!'}</h2>
        {foto && <img className="altamira-cumple-foto" src={foto} alt="" loading="lazy" />}
        <h3>{nombre}</h3>
        <p>Hoy celebramos algo más que un cumpleaños. Celebramos tenerte en nuestro equipo.</p>
        <strong>¡Que todos tus sueños se conviertan en goles!</strong>
        <p>Un equipo, una familia, un sentimiento. 💙💛</p>
        <button type="button" onClick={()=>window.open("https://wa.me/?text="+encodeURIComponent("¡Hoy celebro mi cumpleaños con la familia Altamira! Un equipo, una familia, un sentimiento. 💙💛"),"_blank","noopener,noreferrer")}>Compartir por WhatsApp</button>
        <button type="button" onClick={onCerrar} autoFocus>¡Muchas gracias!</button>
      </div>
    </dialog>
  );
}
