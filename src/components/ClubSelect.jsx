import React,{useState,useRef,useEffect} from 'react';
export default function ClubSelect({ children, value: valorControlado, defaultValue, onChange, required = false, className = '', style = {}, placeholder = 'Selecciona…', ...props }) {
  const [valorInterno,setValorInterno]=useState(defaultValue);
  const value=valorControlado!==undefined?valorControlado:valorInterno;
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef(null);
  const botonRef = useRef(null);
  const opciones = React.Children.toArray(children)
    .filter((child) => React.isValidElement(child) && child.type === 'option')
    .map((child) => ({ value: String(child.props.value ?? child.props.children ?? ''), label: child.props.children, disabled: Boolean(child.props.disabled) }));
  const seleccionada = opciones.find((opcion) => opcion.value === String(value ?? opciones[0]?.value ?? ''));
  useEffect(() => {
    if (!abierto) return undefined;
    const cerrarFuera = (event) => {
      if (contenedorRef.current && !contenedorRef.current.contains(event.target)) setAbierto(false);
    };
    const cerrarEscape = (event) => {
      if (event.key === 'Escape') { setAbierto(false); botonRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, [abierto]);
  const elegir = (nuevoValor) => {
    if (props.disabled || opciones.find(o => o.value === nuevoValor)?.disabled) return;
    if(valorControlado===undefined)setValorInterno(nuevoValor);
    onChange?.({ target: { value: nuevoValor, name:props.name, id:props.id }, currentTarget:{value:nuevoValor,name:props.name,id:props.id} });
    setAbierto(false);
    botonRef.current?.focus();
  };
  return (
    <div ref={contenedorRef} className={`club-select ${className}`} style={style}>
      <select
        {...props}
        className="club-select-native"
        value={value ?? opciones[0]?.value ?? ''}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        onChange={() => {}}
        onInvalid={(event) => { event.preventDefault(); setAbierto(true); botonRef.current?.focus(); }}
      >
        {children}
      </select>
      <button
        ref={botonRef}
        type="button"
        className="club-select-trigger"
        role="combobox"
        disabled={Boolean(props.disabled)}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-label={props['aria-label'] || props['ariaLabel']}
        aria-controls={props.id ? `${props.id}-opciones` : undefined}
        onClick={() => setAbierto((actual) => !actual)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setAbierto(true);
          }
        }}
      >
        <span className={seleccionada ? '' : 'club-select-placeholder'}>{typeof seleccionada?.label === "string" ? seleccionada.label : seleccionada?.label || placeholder}</span>
        <span className="club-select-chevron" aria-hidden="true">⌄</span>
      </button>
      {abierto && !props.disabled && (
        <div id={props.id ? `${props.id}-opciones` : undefined} className="club-select-menu" style={{position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",width:"min(92vw,480px)",maxHeight:"min(65dvh,520px)",overflowY:"auto",overscrollBehavior:"contain",zIndex:12500,boxSizing:"border-box",margin:0}} role="listbox" aria-label={props['aria-label'] || 'Opciones'}>
          {opciones.map((opcion) => (
            <button
              key={opcion.value}
              type="button"
              role="option"
              aria-selected={String(value ?? '') === opcion.value}
              disabled={opcion.disabled}
              className={`club-select-option ${String(value ?? '') === opcion.value ? 'is-selected' : ''}`}
              onClick={() => elegir(opcion.value)}
            >
              {typeof opcion.label === "string" ? opcion.label : opcion.label}
              {String(value ?? '') === opcion.value && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

