import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

function textoOpcion(nodo) {
  if (Array.isArray(nodo)) return nodo.map(textoOpcion).join('');
  if (React.isValidElement(nodo)) return textoOpcion(nodo.props.children);
  return nodo == null || typeof nodo === 'boolean' ? '' : String(nodo);
}

export default function ClubSelect({ children, value: valorControlado, defaultValue, onChange, required = false, className = '', style = {}, placeholder = 'Selecciona…', renderLabel, disabled = false, ariaLabel, ...props }) {
  const [valorInterno, setValorInterno] = useState(defaultValue);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [invalido, setInvalido] = useState(false);
  const [etiqueta, setEtiqueta] = useState('');
  const contenedorRef = useRef(null);
  const botonRef = useRef(null);
  const nativeRef = useRef(null);
  const menuRef = useRef(null);
  const popupRef = useRef(null);
  const busqueda = useRef({ texto: '', tiempo: 0 });
  const uid = useId();
  const menuId = uid + '-opciones';
  const valorId = uid + '-valor';
  const opciones = React.Children.toArray(children)
    .filter(child => React.isValidElement(child) && child.type === 'option')
    .map(child => ({ value: String(child.props.value ?? textoOpcion(child.props.children)), label: child.props.children, disabled: Boolean(child.props.disabled) }));
  const value = String(valorControlado !== undefined ? valorControlado : (valorInterno ?? opciones[0]?.value ?? ''));
  const seleccionado = opciones.findIndex(opcion => opcion.value === value);
  const seleccionada = opciones[seleccionado];
  const habilitados = opciones.map((opcion, i) => opcion.disabled ? -1 : i).filter(i => i >= 0);
  const puedeAbrir = !disabled && habilitados.length > 0;
  const nombre = props['aria-label'] || ariaLabel || etiqueta || 'Seleccionar opción';
  const mostrar = label => typeof label === 'string' && renderLabel ? renderLabel(label) : label;
  const cerrar = () => { setAbierto(false); busqueda.current = { texto: '', tiempo: 0 }; };
  const abrir = (preferido = seleccionado) => {
    if (!puedeAbrir || botonRef.current?.matches(':disabled')) return;
    setActivo(habilitados.includes(preferido) ? preferido : habilitados[0]);
    setAbierto(true);
  };
  const elegir = i => {
    if (disabled || botonRef.current?.matches(':disabled') || !opciones[i] || opciones[i].disabled) return;
    const nuevoValor = opciones[i].value;
    if (valorControlado === undefined) setValorInterno(nuevoValor);
    if (nuevoValor !== value) {
      const target = { value: nuevoValor, name: props.name, id: props.id };
      onChange?.({ target, currentTarget: target });
    }
    setInvalido(required && !nuevoValor);
    cerrar();
    botonRef.current?.focus({ preventScroll: true });
  };

  // El control nativo oculto conserva validación, nombre, envío del formulario y autocompletado.
  useEffect(() => {
    const label = botonRef.current?.labels?.[0] || contenedorRef.current?.closest('label');
    if (!label) return;
    const copia = label.cloneNode(true);
    copia.querySelectorAll('.club-select, input, select, textarea, button').forEach(n => n.remove());
    setEtiqueta(copia.textContent?.trim() || '');
  });
  useEffect(() => {
    if (valorControlado !== undefined) return;
    const form = nativeRef.current?.form;
    const reset = () => { setValorInterno(defaultValue); setInvalido(false); cerrar(); };
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [valorControlado, defaultValue]);
  useEffect(() => {
    if (!abierto) return;
    if (!puedeAbrir || botonRef.current?.matches(':disabled')) { cerrar(); return; }
    if (!habilitados.includes(activo)) setActivo(habilitados.includes(seleccionado) ? seleccionado : habilitados[0]);
  });
  useEffect(() => {
    if (!abierto || !puedeAbrir) return;
    const popup=popupRef.current;
    const dialogo=botonRef.current?.closest('dialog[open]');
    // Un dialog nativo ocupa la top layer: el portal debe pertenecer a él.
    // Popover manual evita el recorte de los contenedores desplazables.
    if (popup?.showPopover) {
      popup.setAttribute('popover','manual');
      try { popup.showPopover(); } catch { popup.removeAttribute('popover'); }
    }
    const cerrarPadre=()=>cerrar();
    dialogo?.addEventListener('close',cerrarPadre);
    return ()=>{dialogo?.removeEventListener('close',cerrarPadre);if(popup?.hidePopover){try{popup.hidePopover();}catch{}}};
  }, [abierto, puedeAbrir]);
  useEffect(() => {
    if (abierto) menuRef.current?.querySelector('[data-option-index="' + activo + '"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [abierto, activo]);
  useEffect(() => {
    if (required && value) setInvalido(false);
  }, [required, value]);

  function teclado(event) {
    if (event.key === 'Tab') { cerrar(); return; }
    if (event.key === 'Escape' && abierto) { event.preventDefault(); event.stopPropagation(); cerrar(); return; }
    if (!puedeAbrir) return;
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (!abierto) { abrir(event.key === 'End' ? habilitados.at(-1) : event.key === 'Home' ? habilitados[0] : seleccionado >= 0 ? seleccionado : event.key === 'ArrowUp' ? habilitados.at(-1) : habilitados[0]); return; }
      const i = habilitados.indexOf(activo);
      const siguiente = event.key === 'Home' ? 0 : event.key === 'End' ? habilitados.length - 1 : (i + (event.key === 'ArrowDown' ? 1 : -1) + habilitados.length) % habilitados.length;
      setActivo(habilitados[siguiente]); return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (abierto) elegir(activo); else abrir();
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const ahora = Date.now();
      const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es');
      const anterior = ahora - busqueda.current.tiempo < 650 ? busqueda.current.texto : '';
      const letra = normalizar(event.key);
      const q = anterior + letra;
      busqueda.current = { texto: q, tiempo: ahora };
      const actual = habilitados.indexOf(abierto ? activo : seleccionado);
      const orden = [...habilitados.slice(actual + 1), ...habilitados.slice(0, actual + 1)];
      const buscar = consulta => orden.find(i => normalizar(textoOpcion(opciones[i].label)).startsWith(consulta));
      const i = buscar(q) ?? buscar(letra);
      if (i !== undefined) { if (!abierto) abrir(i); else setActivo(i); }
    }
  }

  return (
    <div ref={contenedorRef} className={`club-select ${className}`} style={style}>
      <button ref={botonRef} id={props.id} type="button" className="club-select-trigger" role="combobox"
        disabled={!puedeAbrir} aria-haspopup="listbox" aria-expanded={abierto && puedeAbrir}
        aria-label={props['aria-labelledby'] ? undefined : nombre} aria-labelledby={props['aria-labelledby']}
        aria-describedby={[props['aria-describedby'], valorId].filter(Boolean).join(' ')}
        aria-required={required || undefined} aria-invalid={invalido || props['aria-invalid'] || undefined}
        aria-controls={abierto && puedeAbrir ? menuId : undefined} aria-activedescendant={abierto && puedeAbrir && activo >= 0 ? menuId + '-' + activo : undefined}
        onClick={() => abierto ? cerrar() : abrir()} onKeyDown={teclado}
        onBlur={event => { if (!menuRef.current?.contains(event.relatedTarget)) cerrar(); }}>
        <span id={valorId} className={seleccionada ? '' : 'club-select-placeholder'}>{!habilitados.length ? 'Sin opciones disponibles' : seleccionada ? mostrar(seleccionada.label) : placeholder}</span>
        <span className="club-select-chevron" aria-hidden="true">{abierto ? '⌃' : '⌄'}</span>
      </button>
      <select {...props} id={undefined} ref={nativeRef} className="club-select-native" value={value}
        disabled={disabled} required={required} tabIndex={-1} aria-hidden="true"
        onFocus={() => botonRef.current?.focus({ preventScroll: true })}
        onChange={event => {
          if (valorControlado === undefined) setValorInterno(event.target.value);
          setInvalido(required && !event.target.value);
          onChange?.(event);
        }}
        onInvalid={event => {
          event.preventDefault();
          setInvalido(true);
          const primero = event.currentTarget.form?.querySelector('input:invalid, select:invalid, textarea:invalid');
          if (!primero || primero === event.currentTarget) { botonRef.current?.focus(); abrir(); }
        }}>
        {children}
      </select>
      {abierto && puedeAbrir && createPortal(
        <div ref={popupRef} className="club-select club-select-popup" onClick={event => event.stopPropagation()} onPointerDown={event => { event.stopPropagation(); if (event.target === event.currentTarget) { event.preventDefault(); cerrar(); botonRef.current?.focus({ preventScroll: true }); } }}>
          <div id={menuId} ref={menuRef} className="club-select-menu" role="listbox" aria-label={nombre}>
            {opciones.map((opcion, i) => <div key={i} id={menuId + '-' + i} data-option-index={i} role="option"
              aria-selected={i === seleccionado} aria-disabled={opcion.disabled || undefined}
              className={`club-select-option ${i === seleccionado ? 'is-selected' : ''} ${i === activo ? 'is-active' : ''}`}
              onPointerDown={event => event.preventDefault()}
              onClick={event => { event.preventDefault(); event.stopPropagation(); elegir(i); }}>
              <span>{mostrar(opcion.label)}</span>{i === seleccionado && <span aria-hidden="true">✓</span>}
            </div>)}
          </div>
        </div>, botonRef.current?.closest('dialog[open]') || document.getElementById('root') || document.body)}
    </div>
  );
}
