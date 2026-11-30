import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { db } from './firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  Calendar,
  Bell,
  Trash2,
  Trophy,
  Unlock,
  User,
  Award,
  Camera,
  KeyRound,
  Navigation,
  LogOut,
  UserPlus,
  Phone,
  RefreshCw,
  ExternalLink,
  Pencil
} from 'lucide-react';

const NOMBRE_CLUB_APP = 'C.D. Rafael Altamira Picanya';
const NOMBRE_CREADOR_APP = '@dagakol';
const PIN_INICIAL_OBLIGATORIO = '1234';
const PIN_DIRECTIVA_INICIAL = '1980';
const MAX_PERFILES_ESPECIALES_DIRECTIVA = 4;
const TTL_SINCRONIZACION_MS = 6 * 60 * 60 * 1000;
const URL_FFCV_BENJAMIN =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052';

const REDES_SOCIALES_CLUB = [
  {
    nombre: 'Facebook Oficial',
    detalle: 'Noticias, fotos y actualidad del club',
    url: 'https://www.facebook.com/share/1EGbswnnTm/',
    color: '#1877F2'
  },
  {
    nombre: 'Instagram Oficial',
    detalle: 'Resultados, crónicas y día a día',
    url: 'https://www.instagram.com/altamirapicanyafsf?dmpr=MWV4c3F2YnpnYmxxag==',
    color: '#E1306C'
  },
  {
    nombre: 'Instagram Femenino',
    detalle: 'Sección femenina · C.D. Rafael Altamira',
    url: 'https://www.instagram.com/altamirapicanya2020?avpt=a2t3eDA5Y3F1d3li',
    color: '#db2777'
  }
];

const CATEGORIAS_BASE = [
  'Juvenil',
  'Cadete',
  'Infantil',
  'Alevín',
  'Benjamín',
  'Prebenjamín'
];

const CATEGORIAS_CLUB = [
  ...CATEGORIAS_BASE.flatMap((cat) => [`${cat} ♂`, `${cat} ♀`]),
  'Promoción Valenta ♀'
];

const CATEGORIAS_VISIBLES_CLUB = [
  'Benjamín ♂',
  'Juvenil ♂',
  'Alevín ♂',
  'Promoción Valenta ♀'
];

const PARTIDOS_BENJAMIN_FFCV_INICIALES = [
  {
    id: 'ffcv_ben_j1',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Por confirmar (FFCV · Jornada 1)',
    resultado: '0 - 0'
  },
  {
    id: 'ffcv_ben_j2',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '15/11/2026',
    hora: '',
    pabellon: 'Jornada 2 · Descansa',
    resultado: 'Descansa'
  },
  {
    id: 'ffcv_ben_j3',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '',
    pabellon: 'Por confirmar (FFCV · Jornada 3)',
    resultado: '0 - 0'
  },
  {
    id: 'ffcv_ben_j4',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Visitante',
    fecha: '27/11/2026',
    hora: '',
    pabellon: 'Por confirmar (FFCV · Jornada 4)',
    resultado: '0 - 0'
  },
  {
    id: 'ffcv_ben_j5',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 5)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j6',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '10:00',
    pabellon: 'Por confirmar (FFCV · Jornada 6)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j7',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Visitante',
    fecha: '08/01/2027',
    hora: '18:00',
    pabellon: 'Por confirmar (FFCV · Jornada 7)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j8',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Local',
    fecha: '16/01/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 8)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j9',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Visitante',
    fecha: '23/01/2027',
    hora: '09:00',
    pabellon: 'Por confirmar (FFCV · Jornada 9)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j10',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Local',
    fecha: '30/01/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 10)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j11',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Visitante',
    fecha: '06/02/2027',
    hora: '09:00',
    pabellon: 'Por confirmar (FFCV · Jornada 11)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j12',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Visitante',
    fecha: '13/02/2027',
    hora: '11:15',
    pabellon: 'Por confirmar (FFCV · Jornada 12)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j13',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: 'Descansa',
    condicion: 'Descanso',
    fecha: '20/02/2027',
    hora: '10:45',
    pabellon: 'Jornada 13 · Descansa',
    resultado: 'Descansa'
  },
  {
    id: 'ffcv_ben_j14',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Visitante',
    fecha: '26/02/2027',
    hora: '18:00',
    pabellon: 'Por confirmar (FFCV · Jornada 14)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j15',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Local',
    fecha: '06/03/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 15)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j16',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Visitante',
    fecha: '12/03/2027',
    hora: '18:00',
    pabellon: 'Por confirmar (FFCV · Jornada 16)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j17',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: 'C.D. Juan Comenius',
    condicion: 'Local',
    fecha: '10/04/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 17)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j18',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Niño Jesús 'A'",
    condicion: 'Local',
    fecha: '17/04/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 18)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j19',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.B. Inmaculada Corazon de María 'A'",
    condicion: 'Visitante',
    fecha: '24/04/2027',
    hora: '09:00',
    pabellon: 'Por confirmar (FFCV · Jornada 19)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j20',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.E. La Anunciación 'A'",
    condicion: 'Local',
    fecha: '08/05/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 20)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j21',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "C.D. Sagrada Familia 'A'",
    condicion: 'Visitante',
    fecha: '14/05/2027',
    hora: '18:00',
    pabellon: 'Por confirmar (FFCV · Jornada 21)',
    asistencia: {}
  },
  {
    id: 'ffcv_ben_j22',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "EDELWEISS SCHOOL 'A'",
    condicion: 'Local',
    fecha: '22/05/2027',
    hora: '10:45',
    pabellon: 'Por confirmar (FFCV · Jornada 22)',
    asistencia: {}
  }
];

function guardarLocalSeguro(clave, valor) {
  try {
    const serializado = typeof valor === 'string' ? valor : JSON.stringify(valor);
    localStorage.setItem(clave, serializado);
  } catch {
  }
}

function leerListaLocal(clave, respaldo) {
  try {
    const saved = localStorage.getItem(clave);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
  }
  return respaldo;
}

function limpiarTelefono(tel) {
  return String(tel || '').replace(/[^\d+]/g, '').trim();
}

function normalizarEdad(edad) {
  const num = Number(String(edad ?? '').trim());
  if (!Number.isInteger(num) || num < 1 || num > 99) return '';
  return String(num);
}

function formatearEtiquetaUsuarioCabecera(perfilObj, mostrarDorsal, dorsalValor) {
  const nombre = String(perfilObj?.nombre || '').trim();
  const rol = String(perfilObj?.rol || '').trim();
  const esDir =
    rol.toLowerCase() === 'directiva' ||
    nombre.toLowerCase() === 'directiva';

  if (esDir) {
    return 'Directiva';
  }

  if (mostrarDorsal) {
    return `${nombre} · #${dorsalValor}`;
  }

  if (rol && rol.toLowerCase() !== nombre.toLowerCase()) {
    return `${nombre} · ${rol}`;
  }

  return nombre || rol || 'Usuario';
}

function TextoConSignoGenero({ texto }) {
  if (!texto) return null;
  const partes = String(texto).split(/(♀|♂)/g);
  return (
    <>
      {partes.map((parte, idx) => {
        if (parte === '♀') {
          return (
            <span key={idx} className="signo-mujer">
              ♀
            </span>
          );
        }
        if (parte === '♂') {
          return (
            <span key={idx} className="signo-hombre">
              ♂
            </span>
          );
        }
        return <React.Fragment key={idx}>{parte}</React.Fragment>;
      })}
    </>
  );
}

function SelectorCategoriaYGenero({ valorActual, onChangeValor }) {
  const textoActual = String(valorActual || '');
  const generoActual = textoActual.endsWith('♀')
    ? '♀'
    : textoActual.endsWith('♂')
    ? '♂'
    : '';
  const baseActual = CATEGORIAS_BASE.find((c) => textoActual.startsWith(c)) || '';

  const seleccionar = (nuevaBase, nuevoGenero) => {
    const baseElegida = nuevaBase || baseActual || 'Juvenil';
    const generoElegido = nuevoGenero || generoActual || '♂';
    onChangeValor(`${baseElegida} ${generoElegido}`);
  };

  return (
    <div style={{ marginTop: 4 }}>
      <select
        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
        value={valorActual}
        onChange={(e) => onChangeValor(e.target.value)}
        required
      >
        <option value="">Selecciona tu categoría *</option>
        {CATEGORIAS_CLUB.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      <div className="selector-genero-grid">
        <button
          type="button"
          className={`btn-genero ${generoActual === '♂' ? 'activo-hombre' : ''}`}
          onClick={() => seleccionar(baseActual, '♂')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-hombre">♂</span>
        </button>
        <button
          type="button"
          className={`btn-genero ${generoActual === '♀' ? 'activo-mujer' : ''}`}
          onClick={() => seleccionar(baseActual, '♀')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-mujer">♀</span>
        </button>
      </div>
    </div>
  );
}

const ROLES_ESPECIALES_DIRECTIVA = [
  { value: 'Entrenador', label: 'Entrenador' },
  { value: '2º Entrenador', label: '2º Entrenador' },
  { value: 'Reserva Directiva 1', label: 'Reserva Directiva 1' },
  { value: 'Reserva Directiva 2', label: 'Reserva Directiva 2' }
];

function esDirectiva(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('directiva');
}

function esStaffPrioritario(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('entrenador') || Boolean(perfilItem?.esReservaDirectiva);
}

function esPerfilFemenino(perfilItem) {
  const cat = String(perfilItem?.categoria || '').trim().toLowerCase();
  const nombre = String(perfilItem?.nombre || '').trim().toLowerCase();
  if (cat.endsWith('♀') || cat.includes('femenin') || cat.includes('valenta')) return true;
  if (cat.endsWith('♂') || cat.includes('masculin')) return false;
  if (nombre.includes('femenin')) return true;
  return false;
}

function esRolSinDorsal(rol) {
  const r = String(rol || '').toLowerCase();
  return r.includes('entrenador') || r.includes('directiva') || r.includes('reserva');
}

function normalizarCategoria(cat) {
  return String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarDorsal(dorsal) {
  return String(dorsal || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^0+(?=\d)/, '');
}

function mismaCategoriaYDorsal(dorsalA, catA, dorsalB, catB) {
  const d1 = normalizarDorsal(dorsalA);
  const d2 = normalizarDorsal(dorsalB);
  if (!d1 || !d2 || d1 === '0' || d2 === '0' || d1 !== d2) return false;

  const c1 = normalizarCategoria(catA);
  const c2 = normalizarCategoria(catB);
  if (!c1 || !c2) return false;

  return c1 === c2;
}

function procesarFotoCircular(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 96;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      callback(canvas.toDataURL('image/jpeg', 0.5));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function slugBase(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function crearIdPerfil(nombre, dorsal, correo = '', rol = '') {
  const esEspecial = esRolSinDorsal(rol) || esRolSinDorsal(dorsal);
  const nombreSlug = slugBase(nombre);
  if (esEspecial) {
    const rolSlug = slugBase(esRolSinDorsal(rol) ? rol : dorsal) || 'staff';
    return `${nombreSlug || 'usuario'}_${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(dorsal) || 'sin_dorsal';
  return `${nombreSlug || 'usuario'}_${dorsalSlug}`;
}

function obtenerClaveUnicaPerfil(item) {
  const nombreSlug = slugBase(item?.nombre);
  if (esRolSinDorsal(item?.rol) || item?.esReservaDirectiva) {
    const rolSlug = slugBase(item?.rol || item?.categoria || 'staff');
    return `staff:${nombreSlug}:${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(item?.dorsal) || 'sin_dorsal';
  const catSlug = slugBase(item?.categoria || '');
  if (nombreSlug && catSlug) {
    return `jugador:${nombreSlug}:${catSlug}:${dorsalSlug}`;
  }
  return `id:${item?.id || `${nombreSlug}_${dorsalSlug}`}`;
}

function AvatarCircular({ src, alt, letra, tamano = 48 }) {
  return (
    <div
      className="avatar-circular-box"
      style={{
        width: `${tamano}px`,
        height: `${tamano}px`,
        minWidth: `${tamano}px`,
        minHeight: `${tamano}px`,
        borderRadius: '9999px',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        backgroundColor: '#1e3a8a',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: `${Math.max(11, Math.round(tamano * 0.36))}px`,
        border: '3px solid #ec4899'
      }}
    >
      {src ? (
        <img
          src={src}
          alt={alt || 'Foto de perfil'}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center'
          }}
        />
      ) : (
        <span>{letra || 'U'}</span>
      )}
    </div>
  );
}

function TarjetaMiPerfil({
  perfil,
  sinDorsalUsuarioActual,
  handleAbrirEditarPerfil
}) {
  const dorsalLimpio = String(perfil?.dorsal || '').trim();
  const mostrarDorsal = !sinDorsalUsuarioActual && dorsalLimpio !== '' && dorsalLimpio !== '0';
  const edadLimpia = normalizarEdad(perfil?.edad || '');

  return (
    <div className="card mi-perfil-card">
      <div className="mi-perfil-foto-wrap">
        <AvatarCircular
          src={perfil.foto}
          alt={perfil.nombre || 'Foto de perfil'}
          letra={perfil.nombre?.[0] || 'U'}
          tamano={72}
        />
      </div>

      <div className="mi-perfil-texto-wrap">
        {mostrarDorsal && (
          <div className="mi-perfil-dorsal">#{dorsalLimpio}</div>
        )}
        <div className="mi-perfil-nombre">{perfil.nombre}</div>
        <div className="mi-perfil-rol">
          {sinDorsalUsuarioActual ? (
            <TextoConSignoGenero texto={perfil.categoria || perfil.rol} />
          ) : (
            <>
              {perfil.rol} · <TextoConSignoGenero texto={perfil.categoria || 'Sin categoría'} />
              {edadLimpia ? ` · ${edadLimpia} años` : ''}
            </>
          )}
        </div>
        {perfil.telefono && (
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
            Tel: {perfil.telefono}
          </div>
        )}
        <button type="button" className="btn-primary" onClick={handleAbrirEditarPerfil}>
          Editar foto, nombre, dorsal, edad, teléfono o contraseña
        </button>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
          App creada por <strong>{NOMBRE_CREADOR_APP}</strong>
        </div>
      </div>
    </div>
  );
}

const DEMO_PLANTILLA = [
  { id: 'p1', dorsal: '10', nombre: 'Marc Navarro', posicion: 'Pívot', categoria: 'Juvenil ♂', edad: '17', goles: 14, foto: '', telefono: '' },
  { id: 'p2', dorsal: '7', nombre: 'Alejandro Ruiz', posicion: 'Ala', categoria: 'Juvenil ♂', edad: '17', goles: 11, foto: '', telefono: '' },
  { id: 'p3', dorsal: '4', nombre: 'Javier Gómez', posicion: 'Cierre', categoria: 'Juvenil ♂', edad: '18', goles: 6, foto: '', telefono: '' },
  { id: 'p4', dorsal: '1', nombre: 'Carlos Martínez', posicion: 'Portero', categoria: 'Juvenil ♂', edad: '17', goles: 1, foto: '', telefono: '' }
];

const DEMO_AVISOS = [
  {
    id: 'a1',
    titulo: 'Convocatoria Jornada Fin de Semana',
    mensaje: 'Todos los convocados deben estar 45 minutos antes en el pabellón con equipación azul.',
    urgente: true,
    autor: 'Directiva'
  },
  {
    id: 'a2',
    titulo: 'Cuotas y Reconocimientos Médicos',
    mensaje: 'Recordamos entregar la ficha médica firmada en la oficina del club.',
    urgente: false,
    autor: 'Directiva'
  }
];

const PABELLONES = [
  {
    nombre: 'Pabellón Municipal de Picanya',
    zona: 'Picanya · Sede principal',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+Municipal+Picanya'
  },
  {
    nombre: 'Pabellón El Vedat',
    zona: 'Torrent · Desplazamientos',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+El+Vedat+Torrent'
  }
];

const ENTRENOS = [
  { categoria: 'Juvenil / Cadete ♂ / ♀', dias: 'Lunes y Miércoles · 18:30 - 20:00' },
  { categoria: 'Alevín / Benjamín ♂ / ♀', dias: 'Martes y Jueves · 17:30 - 18:45' }
];

function perfilJugadorCompleto(p) {
  if (!p) return false;
  if (esRolSinDorsal(p.rol)) {
    return Boolean(p.nombre && p.nombre.trim().length >= 2 && p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  }
  const nombreOk = Boolean(p.nombre && p.nombre.trim().length >= 2);
  const dorsalOk = Boolean(p.dorsal && String(p.dorsal).trim().length > 0 && String(p.dorsal).trim() !== '0');
  const categoriaOk = Boolean(p.categoria && String(p.categoria).trim().length > 0);
  const telefonoOk = Boolean(limpiarTelefono(p.telefono).length >= 6);
  const edadOk = Boolean(normalizarEdad(p.edad));
  const pinOk = Boolean(p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  return nombreOk && dorsalOk && categoriaOk && telefonoOk && edadOk && pinOk;
}

function deduplicarPerfilesLista(lista) {
  const mapa = new Map();
  for (const item of lista || []) {
    if (!item || (!item.nombre && !item.dorsal && !item.foto && !item.rol)) continue;
    const clave = obtenerClaveUnicaPerfil(item);
    const existente = mapa.get(clave);
    if (!existente) {
      mapa.set(clave, item);
    } else {
      mapa.set(clave, {
        ...existente,
        ...item,
        foto: item.foto || existente.foto || '',
        telefono: limpiarTelefono(item.telefono || existente.telefono || ''),
        edad: normalizarEdad(item.edad || existente.edad || ''),
        pinUsuario: item.pinUsuario || existente.pinUsuario || ''
      });
    }
  }
  return Array.from(mapa.values());
}

export default function App() {
  const [tab, setTabState] = useState(() => {
    const savedTab = localStorage.getItem('cdra_tab_activa') || 'partidos';
    return savedTab === 'chat' ? 'partidos' : savedTab;
  });
  const setTab = (nuevaTab) => {
    const segura = nuevaTab === 'chat' ? 'partidos' : nuevaTab;
    setTabState(segura);
    guardarLocalSeguro('cdra_tab_activa', segura);
  };

  const irAAvisosAlEntrar = () => {
    setAvisosSubtab('avisos');
    setTab('avisos');
  };

  const [categoriaActiva, setCategoriaActiva] = useState(() => {
    const guardada = localStorage.getItem('cdra_categoria_activa') || '';
    if (guardada && CATEGORIAS_VISIBLES_CLUB.some((c) => normalizarCategoria(c) === normalizarCategoria(guardada))) {
      return guardada;
    }
    return CATEGORIAS_VISIBLES_CLUB[0];
  });

  const seleccionarCategoria = (cat) => {
    const valida =
      CATEGORIAS_VISIBLES_CLUB.find((c) => normalizarCategoria(c) === normalizarCategoria(cat)) ||
      CATEGORIAS_VISIBLES_CLUB[0];
    setCategoriaActiva(valida);
    guardarLocalSeguro('cdra_categoria_activa', valida);
  };

  const [partidosSubtab, setPartidosSubtab] = useState('por-jugar');
  const [partidosLista, setPartidosLista] = useState(() => {
    const guardada = leerListaLocal('cdra_partidos_local_ffcv_v2', []);
    if (guardada.length > 0) return guardada;
    return PARTIDOS_BENJAMIN_FFCV_INICIALES;
  });

  const [nuevoPartidoForm, setNuevoPartidoForm] = useState({
    categoria: categoriaActiva || 'Benjamín ♂',
    rival: '',
    condicion: 'Local',
    fecha: '',
    hora: '',
    pabellon: 'Pabellón Municipal de Picanya',
    estado: 'por-jugar',
    resultado: ''
  });

  const [resultadoEdicionMap, setResultadoEdicionMap] = useState({});

  const guardarPartidosSeguros = (lista) => {
    const segura = Array.isArray(lista) ? lista : [];
    setPartidosLista(segura);
    guardarLocalSeguro('cdra_partidos_local_ffcv_v2', segura);
  };

  const handleCrearPartidoRapido = (e) => {
    e.preventDefault();
    const rivalLimpio = String(nuevoPartidoForm.rival || '').trim();
    if (!rivalLimpio) {
      alert('Escribe el rival del partido.');
      return;
    }

    const estadoElegido = nuevoPartidoForm.estado === 'jugados' ? 'jugados' : 'por-jugar';
    const nuevoItem = {
      id: `pt_${Date.now()}`,
      categoria: nuevoPartidoForm.categoria || categoriaActiva || 'Benjamín ♂',
      estado: estadoElegido,
      rival: rivalLimpio,
      condicion: nuevoPartidoForm.condicion || 'Local',
      fecha: String(nuevoPartidoForm.fecha || '').trim() || 'Por confirmar',
      hora: String(nuevoPartidoForm.hora || '').trim(),
      pabellon: String(nuevoPartidoForm.pabellon || '').trim() || 'Por confirmar',
      ...(estadoElegido === 'jugados'
        ? { resultado: String(nuevoPartidoForm.resultado || '').trim() || '0 - 0' }
        : { asistencia: {} })
    };

    const listaActual = Array.isArray(partidosLista) ? partidosLista : [];
    guardarPartidosSeguros([...listaActual, nuevoItem]);
    setNuevoPartidoForm((prev) => ({
      ...prev,
      rival: '',
      fecha: '',
      hora: '',
      resultado: ''
    }));
    alert('Partido añadido correctamente.');
  };

  const handleMarcarPartidoJugado = (partidoId, marcadorTexto) => {
    const marcadorLimpio = String(marcadorTexto || '').trim() || '0 - 0';
    const listaActual = Array.isArray(partidosLista) ? partidosLista : [];
    const actualizada = listaActual.map((pt) => {
      if (!pt || pt.id !== partidoId) return pt;
      return {
        ...pt,
        estado: 'jugados',
        resultado: marcadorLimpio
      };
    });
    guardarPartidosSeguros(actualizada);
  };

  const handleRestaurarBenjaminFFCV = () => {
    const listaActual = Array.isArray(partidosLista) ? partidosLista : [];
    const sinBenjamin = listaActual.filter(
      (pt) => normalizarCategoria(pt?.categoria || '') !== normalizarCategoria('Benjamín ♂')
    );
    guardarPartidosSeguros([...PARTIDOS_BENJAMIN_FFCV_INICIALES, ...sinBenjamin]);
    seleccionarCategoria('Benjamín ♂');
    setPartidosSubtab('por-jugar');
    alert('Calendario de Benjamín ♂ (Jornadas 1 a 22) restaurado.');
  };

  const [ligaSubtab, setLigaSubtab] = useState('tabla');
  const [avisosSubtab, setAvisosSubtab] = useState('avisos');
  const [perfilSubtab, setPerfilSubtab] = useState('mi-perfil');
  const [generoPerfilesTab, setGeneroPerfilesTab] = useState('masculina');
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('cdra_admin_activa') === '1');
  const [firebaseOk, setFirebaseOk] = useState(false);
  const [refrescandoDatos, setRefrescandoDatos] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [escudoCargado, setEscudoCargado] = useState(true);

  const [permisoNotifMovil, setPermisoNotifMovil] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [alertaAvisoEntrante, setAlertaAvisoEntrante] = useState(null);
  const avisosVistosRef = useRef(new Set());
  const inicializadoAvisosRef = useRef(false);
  const nombreUsuarioActualRef = useRef('');

  const [pinDirectiva, setPinDirectiva] = useState(() => {
    return localStorage.getItem('cdra_pin_directiva') || PIN_DIRECTIVA_INICIAL;
  });
  const [pinDirActualInput, setPinDirActualInput] = useState('');
  const [pinDirNuevoInput, setPinDirNuevoInput] = useState('');
  const [pinDirConfirmInput, setPinDirConfirmInput] = useState('');

  const [perfil, setPerfil] = useState(() => {
    const saved = localStorage.getItem('cdra_perfil');
    return saved
      ? JSON.parse(saved)
      : {
          nombre: '',
          correo: '',
          rol: 'Jugador',
          categoria: '',
          dorsal: '',
          telefono: '',
          edad: '',
          foto: '',
          pinUsuario: '',
          esReservaDirectiva: false
        };
  });

  useEffect(() => {
    nombreUsuarioActualRef.current = (perfil?.nombre || '').trim().toLowerCase();
  }, [perfil?.nombre]);

  const [perfilesClub, setPerfilesClub] = useState(() =>
    deduplicarPerfilesLista(leerListaLocal('cdra_perfiles_club', []))
  );

  const [sesionIniciada, setSesionIniciada] = useState(() => {
    return localStorage.getItem('cdra_sesion_activa') === '1';
  });

  const [identificadorLoginInput, setIdentificadorLoginInput] = useState('');
  const [pinLoginInput, setPinLoginInput] = useState('');
  const [modoRegistroJugador, setModoRegistroJugador] = useState(false);
  const [forzarOnboarding, setForzarOnboarding] = useState(false);

  const [formNombre, setFormNombre] = useState(perfil.nombre || '');
  const [formCorreo, setFormCorreo] = useState(perfil.correo || '');
  const [formRol, setFormRol] = useState(perfil.rol || 'Jugador');
  const [formCategoria, setFormCategoria] = useState(perfil.categoria || '');
  const [formDorsal, setFormDorsal] = useState(perfil.dorsal === '0' ? '' : (perfil.dorsal || ''));
  const [formTelefono, setFormTelefono] = useState(perfil.telefono || '');
  const [formEdad, setFormEdad] = useState(perfil.edad || '');
  const [formFoto, setFormFoto] = useState(perfil.foto || '');
  const [formPinNuevo, setFormPinNuevo] = useState(perfil.pinUsuario || '');
  const [formPinConfirm, setFormPinConfirm] = useState(perfil.pinUsuario || '');

  const [nuevoPerfilEspecial, setNuevoPerfilEspecial] = useState({
    rolEspecial: 'Entrenador',
    nombre: '',
    pinUsuario: '',
    foto: ''
  });

  const rolActual = String(perfil?.rol || '').toLowerCase();
  const puedeVerTelefonosPrivados =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedeGestionarAlaYGoles =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedePublicarAvisos =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const sinDorsalUsuarioActual = esRolSinDorsal(perfil?.rol);

  const [plantilla, setPlantilla] = useState(() => leerListaLocal('cdra_plantilla_local', DEMO_PLANTILLA));
  const [avisos, setAvisos] = useState(() => leerListaLocal('cdra_avisos_local', DEMO_AVISOS));
  const [editandoAvisoId, setEditandoAvisoId] = useState(null);
  const [formEdicionAviso, setFormEdicionAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  const plantillaLenRef = useRef(plantilla.length);

  useEffect(() => {
    plantillaLenRef.current = plantilla.length;
  }, [plantilla.length]);

  const dispararNotificacionMovilAviso = useCallback((avisoObj) => {
    if (!avisoObj) return;
    setAlertaAvisoEntrante({
      id: avisoObj.id || `noti_${Date.now()}`,
      titulo: avisoObj.titulo || 'Nuevo aviso del club',
      mensaje: avisoObj.mensaje || '',
      urgente: Boolean(avisoObj.urgente),
      autor: avisoObj.autor || 'Directiva / Entrenador'
    });

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const prefijo = avisoObj.urgente ? '🚨 URGENTE · ' : '🔔 ';
        const noti = new Notification(`${prefijo}${avisoObj.titulo || 'Aviso C.D. Rafael Altamira'}`, {
          body: `${avisoObj.mensaje || ''}${avisoObj.autor ? ` (${avisoObj.autor})` : ''}`,
          icon: '/escudo.png',
          tag: avisoObj.id || `aviso_${Date.now()}`
        });
        noti.onclick = () => {
          window.focus();
          setTab('avisos');
          setAvisosSubtab('avisos');
        };
      } catch {
      }
    }
  }, []);

  const solicitarPermisoNotificacionesMovil = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Este navegador no soporta notificaciones nativas del sistema, pero verás las alertas destacadas dentro de la app.');
      return;
    }
    try {
      const resultado = await Notification.requestPermission();
      setPermisoNotifMovil(resultado);
      if (resultado === 'granted') {
        new Notification(NOMBRE_CLUB_APP, {
          body: 'Notificaciones activadas. Te avisaremos cuando haya un aviso nuevo.',
          icon: '/escudo.png'
        });
      } else if (resultado === 'denied') {
        alert('Has bloqueado las notificaciones del navegador. Puedes activarlas en los ajustes del sitio en tu móvil.');
      }
    } catch {
      alert('No se pudo solicitar el permiso de notificaciones en este dispositivo.');
    }
  };

  const guardarPlantillaLocal = (lista) => {
    setPlantilla(lista);
    guardarLocalSeguro('cdra_plantilla_local', lista);
  };

  const guardarAvisosLocal = (lista) => {
    setAvisos(lista);
    guardarLocalSeguro('cdra_avisos_local', lista);
  };

  const guardarPerfilesLocal = (lista) => {
    const limpia = deduplicarPerfilesLista(lista);
    setPerfilesClub(limpia);
    guardarLocalSeguro('cdra_perfiles_club', limpia);
  };

  const sincronizarPerfilEnPlantilla = async (perfilActualizado, perfilAnterior = null) => {
    const esStaff = esRolSinDorsal(perfilActualizado.rol);
    const dorsalLimpio = esStaff ? '' : normalizarDorsal(perfilActualizado.dorsal);
    const edadLimpia = normalizarEdad(perfilActualizado.edad);
    const telefonoLimpio = limpiarTelefono(perfilActualizado.telefono);
    const nombreLimpio = (perfilActualizado.nombre || '').trim();
    const categoriaLimpia = (perfilActualizado.categoria || '').trim();

    if (!esStaff && (!nombreLimpio || !dorsalLimpio || dorsalLimpio === '0')) return;

    const listaBase = Array.isArray(plantilla) ? plantilla : [];
    const idxExistente = listaBase.findIndex((j) => {
      if (perfilAnterior) {
        const mismoIdAnterior = j.id && perfilAnterior.id && j.id === perfilAnterior.id;
        const mismoNombreAnterior =
          (j.nombre || '').trim().toLowerCase() === (perfilAnterior.nombre || '').trim().toLowerCase() &&
          mismaCategoriaYDorsal(j.dorsal, j.categoria, perfilAnterior.dorsal, perfilAnterior.categoria);
        if (mismoIdAnterior || mismoNombreAnterior) return true;
      }
      if (esStaff) {
        return (j.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase();
      }
      const mismoNombre = (j.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase();
      const mismoDorsalCat = mismaCategoriaYDorsal(j.dorsal, j.categoria, dorsalLimpio, categoriaLimpia);
      return mismoNombre || mismoDorsalCat;
    });

    if (esStaff) return;

    if (idxExistente >= 0) {
      const actual = listaBase[idxExistente];
      const jugadorActualizado = {
        ...actual,
        dorsal: dorsalLimpio,
        nombre: nombreLimpio,
        categoria: categoriaLimpia || actual.categoria || 'Juvenil ♂',
        edad: edadLimpia || actual.edad || '',
        foto: perfilActualizado.foto || actual.foto || '',
        telefono: telefonoLimpio || actual.telefono || ''
      };
      const nuevaLista = [...listaBase];
      nuevaLista[idxExistente] = jugadorActualizado;
      guardarPlantillaLocal(nuevaLista);

      if (firebaseOk && actual.id && !String(actual.id).startsWith('p')) {
        try {
          await updateDoc(doc(db, 'plantilla', String(actual.id)), {
            dorsal: jugadorActualizado.dorsal,
            nombre: jugadorActualizado.nombre,
            categoria: jugadorActualizado.categoria,
            edad: jugadorActualizado.edad,
            foto: jugadorActualizado.foto,
            telefono: jugadorActualizado.telefono
          });
        } catch {
        }
      }
    } else {
      const nuevoJugador = {
        id: `jug_${Date.now()}`,
        dorsal: dorsalLimpio,
        nombre: nombreLimpio,
        posicion: 'Ala',
        categoria: categoriaLimpia || 'Juvenil ♂',
        edad: edadLimpia || '',
        goles: 0,
        foto: perfilActualizado.foto || '',
        telefono: telefonoLimpio || ''
      };
      const nuevaLista = [nuevoJugador, ...listaBase];
      guardarPlantillaLocal(nuevaLista);

      if (firebaseOk) {
        try {
          const docRef = await addDoc(collection(db, 'plantilla'), {
            dorsal: nuevoJugador.dorsal,
            nombre: nuevoJugador.nombre,
            posicion: nuevoJugador.posicion,
            categoria: nuevoJugador.categoria,
            edad: nuevoJugador.edad,
            goles: nuevoJugador.goles,
            foto: nuevoJugador.foto,
            telefono: nuevoJugador.telefono,
            creadoEn: serverTimestamp()
          });
          const conIdReal = nuevaLista.map((item) =>
            item.id === nuevoJugador.id ? { ...item, id: docRef.id } : item
          );
          guardarPlantillaLocal(conIdReal);
        } catch {
        }
      }
    }
  };

  const guardarPerfilEnDirectorio = async (perfilObj, esDirectivaFlag = false) => {
    const nombreLimpio = (perfilObj?.nombre || '').trim();
    const rolLimpio = (perfilObj?.rol || 'Jugador').trim();
    const esEspecial = esRolSinDorsal(rolLimpio) || Boolean(perfilObj?.esReservaDirectiva);
    const dorsalLimpio = esEspecial ? '' : normalizarDorsal(perfilObj?.dorsal || '');
    const edadLimpia = normalizarEdad(perfilObj?.edad || '');
    const telefonoLimpio = limpiarTelefono(perfilObj?.telefono || '');
    const categoriaLimpia = esEspecial
      ? (perfilObj?.categoria || rolLimpio || 'Directiva').trim()
      : (perfilObj?.categoria || '').trim();

    if (!nombreLimpio) return null;
    if (!esEspecial && (!dorsalLimpio || dorsalLimpio === '0' || !categoriaLimpia || !telefonoLimpio || !edadLimpia)) {
      return null;
    }

    const pinLimpio = String(perfilObj?.pinUsuario || '').trim() || PIN_INICIAL_OBLIGATORIO;
    const docId = crearIdPerfil(nombreLimpio, dorsalLimpio, perfilObj?.correo || '', rolLimpio);

    const registro = {
      id: docId,
      nombre: nombreLimpio,
      correo: (perfilObj?.correo || '').trim(),
      rol: rolLimpio,
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      foto: perfilObj?.foto || '',
      pinUsuario: pinLimpio,
      esDirectiva: Boolean(esDirectivaFlag || esDirectiva({ rol: rolLimpio, categoria: categoriaLimpia })),
      esReservaDirectiva: Boolean(perfilObj?.esReservaDirectiva)
    };

    const listaSinDuplicados = perfilesClub.filter((p) => {
      if (!p) return false;
      const mismoId = p.id && p.id === docId;
      const mismaClave = obtenerClaveUnicaPerfil(p) === obtenerClaveUnicaPerfil(registro);
      const mismoJugador =
        !esEspecial &&
        (p.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase() &&
        mismaCategoriaYDorsal(p.dorsal, p.categoria, dorsalLimpio, categoriaLimpia);
      return !(mismoId || mismaClave || mismoJugador);
    });

    const actualizada = deduplicarPerfilesLista([registro, ...listaSinDuplicados]);
    guardarPerfilesLocal(actualizada);

    try {
      await setDoc(doc(db, 'perfiles_club', docId), {
        ...registro,
        actualizadoEn: serverTimestamp()
      });
    } catch {
    }

    return registro;
  };

  const cargarPerfilesSiToca = useCallback(async (forzar = false) => {
    const ahora = Date.now();
    const ultimaSyncPerfiles = Number(localStorage.getItem('cdra_last_sync_perfiles_at') || '0');
    if (!forzar && ahora - ultimaSyncPerfiles < TTL_SINCRONIZACION_MS) {
      return;
    }
    try {
      const snapPerfiles = await getDocs(query(collection(db, 'perfiles_club'), limit(120)));
      const listaPerfiles = [];
      snapPerfiles.forEach((d) => {
        const data = d.data() || {};
        listaPerfiles.push({
          id: d.id,
          ...data,
          dorsal: esRolSinDorsal(data.rol) ? '' : normalizarDorsal(data.dorsal || ''),
          edad: normalizarEdad(data.edad || ''),
          telefono: limpiarTelefono(data.telefono || ''),
          pinUsuario: data.pinUsuario || PIN_INICIAL_OBLIGATORIO
        });
      });

      const localesActuales = leerListaLocal('cdra_perfiles_club', []);
      const combinados = deduplicarPerfilesLista([...listaPerfiles, ...localesActuales]);
      setPerfilesClub(combinados);
      guardarLocalSeguro('cdra_perfiles_club', combinados);
      guardarLocalSeguro('cdra_last_sync_perfiles_at', String(Date.now()));
    } catch {
    }
  }, []);

  const cargarDatosClub = useCallback(async (forzar = false) => {
    const ahora = Date.now();
    const ultimaSync = Number(localStorage.getItem('cdra_last_sync_at') || '0');
    if (!forzar && ahora - ultimaSync < TTL_SINCRONIZACION_MS) {
      setFirebaseOk(true);
      await cargarPerfilesSiToca(false);
      return;
    }

    try {
      const [snapPlantilla, snapAvisos] = await Promise.all([
        getDocs(query(collection(db, 'plantilla'), limit(100))),
        getDocs(query(collection(db, 'avisos'), limit(100)))
      ]);

      setFirebaseOk(true);
      guardarLocalSeguro('cdra_last_sync_at', String(Date.now()));

      const listaPlantilla = [];
      snapPlantilla.forEach((d) => listaPlantilla.push({ id: d.id, ...d.data() }));
      if (listaPlantilla.length > 0) {
        guardarPlantillaLocal(listaPlantilla);
      } else {
        const localesPlantilla = leerListaLocal('cdra_plantilla_local', []);
        if (localesPlantilla.length > 0) {
          setPlantilla(localesPlantilla);
        } else {
          guardarPlantillaLocal(DEMO_PLANTILLA);
        }
      }

      const listaAvisos = [];
      snapAvisos.forEach((d) => listaAvisos.push({ id: d.id, ...d.data() }));
      if (listaAvisos.length > 0) {
        guardarAvisosLocal(listaAvisos);

        const vistos = avisosVistosRef.current;
        if (!inicializadoAvisosRef.current) {
          listaAvisos.forEach((av) => {
            if (av?.id) vistos.add(String(av.id));
          });
          inicializadoAvisosRef.current = true;
        } else {
          const nuevosAvisos = listaAvisos.filter((av) => av?.id && !vistos.has(String(av.id)));
          listaAvisos.forEach((av) => {
            if (av?.id) vistos.add(String(av.id));
          });
          if (nuevosAvisos.length > 0) {
            const usuarioActual = nombreUsuarioActualRef.current;
            const avisoAjeno = nuevosAvisos.find(
              (av) => (av.autor || '').trim().toLowerCase() !== usuarioActual
            );
            if (avisoAjeno) {
              dispararNotificacionMovilAviso(avisoAjeno);
            }
          }
        }
      } else if (!inicializadoAvisosRef.current) {
        avisos.forEach((av) => {
          if (av?.id) avisosVistosRef.current.add(String(av.id));
        });
        inicializadoAvisosRef.current = true;
      }

      await cargarPerfilesSiToca(forzar);
    } catch {
      setFirebaseOk(false);
    }
  }, [avisos, cargarPerfilesSiToca, dispararNotificacionMovilAviso]);

  useEffect(() => {
    cargarDatosClub(false);
  }, [cargarDatosClub]);

  const handleRefrescarTodo = async () => {
    setRefrescandoDatos(true);
    try {
      await cargarDatosClub(true);
    } finally {
      setRefrescandoDatos(false);
    }
  };

  const [nuevoJugador, setNuevoJugador] = useState({
    dorsal: '',
    nombre: '',
    posicion: 'Ala',
    categoria: categoriaActiva || 'Benjamín ♂',
    edad: '',
    telefono: '',
    foto: ''
  });
  const [nuevoAviso, setNuevoAviso] = useState({ titulo: '', mensaje: '', urgente: false });

  useEffect(() => {
    setNuevoJugador((prev) => ({ ...prev, categoria: categoriaActiva || 'Benjamín ♂' }));
    setNuevoPartidoForm((prev) => ({ ...prev, categoria: categoriaActiva || 'Benjamín ♂' }));
  }, [categoriaActiva]);

  const perfilesEspecialesCreados = useMemo(() => {
    return perfilesClub.filter(
      (p) =>
        Boolean(p?.esReservaDirectiva) ||
        ['entrenador', '2º entrenador', 'reserva directiva 1', 'reserva directiva 2'].includes(
          String(p?.rol || '').trim().toLowerCase()
        )
    );
  }, [perfilesClub]);

  const buscarCuentaPorIdentificador = (identificadorRaw, pinRaw) => {
    const idLimpio = String(identificadorRaw || '').trim();
    const idLower = idLimpio.toLowerCase();
    const pinLimpio = String(pinRaw || '').trim();

    if (!idLimpio || !pinLimpio) {
      return { ok: false, error: 'Introduce tu nombre o dorsal y tu contraseña.' };
    }

    if (idLower === 'directiva') {
      if (pinLimpio !== pinDirectiva) {
        return { ok: false, error: 'Contraseña de Directiva incorrecta.' };
      }
      return {
        ok: true,
        esDirectiva: true,
        perfil: {
          id: 'directiva_club',
          nombre: 'Directiva',
          correo: '',
          rol: 'Directiva',
          categoria: 'Directiva',
          dorsal: '',
          telefono: '',
          edad: '',
          foto: perfil.rol === 'Directiva' ? perfil.foto || '' : '',
          pinUsuario: pinDirectiva,
          esReservaDirectiva: false
        }
      };
    }

    const dorsalBuscado = normalizarDorsal(idLimpio);
    const coincidencias = perfilesClub.filter((p) => {
      if (!p) return false;
      const coincideNombre = (p.nombre || '').trim().toLowerCase() === idLower;
      const coincideDorsal =
        !esRolSinDorsal(p.rol) &&
        dorsalBuscado &&
        dorsalBuscado !== '0' &&
        normalizarDorsal(p.dorsal) === dorsalBuscado;
      return coincideNombre || coincideDorsal;
    });

    if (coincidencias.length === 0) {
      return {
        ok: false,
        error: 'No existe ninguna cuenta con ese nombre o dorsal. Si eres jugador/a nuevo/a, pulsa "Crear cuenta de jugador/a".'
      };
    }

    const valida = coincidencias.find((p) => {
      const pinGuardado = String(p.pinUsuario || PIN_INICIAL_OBLIGATORIO).trim();
      return pinGuardado === pinLimpio;
    });

    if (!valida) {
      return {
        ok: false,
        error: 'Contraseña incorrecta para ese usuario o dorsal.'
      };
    }

    const esDirCuenta = Boolean(valida.esDirectiva) || esDirectiva(valida);
    return {
      ok: true,
      esDirectiva: esDirCuenta,
      perfil: {
        ...valida,
        dorsal: esRolSinDorsal(valida.rol) ? '' : normalizarDorsal(valida.dorsal || ''),
        edad: normalizarEdad(valida.edad || ''),
        telefono: limpiarTelefono(valida.telefono || ''),
        pinUsuario: String(valida.pinUsuario || PIN_INICIAL_OBLIGATORIO).trim()
      }
    };
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const resultado = buscarCuentaPorIdentificador(identificadorLoginInput, pinLoginInput);
    if (!resultado.ok) {
      alert(resultado.error);
      return;
    }

    const cuenta = resultado.perfil;
    setPerfil(cuenta);
    guardarLocalSeguro('cdra_perfil', cuenta);
    setFormNombre(cuenta.nombre || '');
    setFormCorreo(cuenta.correo || '');
    setFormRol(cuenta.rol || 'Jugador');
    setFormCategoria(cuenta.categoria || '');
    setFormDorsal(cuenta.dorsal || '');
    setFormTelefono(cuenta.telefono || '');
    setFormEdad(cuenta.edad || '');
    setFormFoto(cuenta.foto || '');
    setFormPinNuevo(cuenta.pinUsuario || '');
    setFormPinConfirm(cuenta.pinUsuario || '');

    setIsAdmin(resultado.esDirectiva);
    guardarLocalSeguro('cdra_admin_activa', resultado.esDirectiva ? '1' : '0');
    setSesionIniciada(true);
    guardarLocalSeguro('cdra_sesion_activa', '1');
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setIdentificadorLoginInput('');
    setPinLoginInput('');
  };

  const handleGuardarPerfil = async (e) => {
    e.preventDefault();
    const nombreLimpio = formNombre.trim();
    const rolLimpio = (formRol || 'Jugador').trim();
    const esEspecial = esRolSinDorsal(rolLimpio) || Boolean(perfil?.esReservaDirectiva);
    const dorsalLimpio = esEspecial ? '' : normalizarDorsal(formDorsal);
    const edadLimpia = normalizarEdad(formEdad);
    const telefonoLimpio = limpiarTelefono(formTelefono);
    const categoriaLimpia = esEspecial
      ? (formCategoria || rolLimpio || 'Directiva').trim()
      : formCategoria.trim();
    const pinNuevoLimpio = String(formPinNuevo || '').trim();
    const pinConfirmLimpio = String(formPinConfirm || '').trim();

    if (!nombreLimpio) {
      alert('Por favor, introduce tu nombre.');
      return;
    }
    if (!esEspecial && (!dorsalLimpio || dorsalLimpio === '0')) {
      alert('Por favor, introduce tu número de dorsal.');
      return;
    }
    if (!esEspecial && !categoriaLimpia) {
      alert('Por favor, selecciona tu categoría.');
      return;
    }
    if (!esEspecial && telefonoLimpio.length < 6) {
      alert('Por favor, introduce un número de teléfono válido.');
      return;
    }
    if (!esEspecial && !edadLimpia) {
      alert('Por favor, introduce tu edad.');
      return;
    }
    if (pinNuevoLimpio.length < 4) {
      alert('Crea una contraseña de al menos 4 caracteres para iniciar sesión.');
      return;
    }
    if (pinNuevoLimpio !== pinConfirmLimpio) {
      alert('La contraseña y su confirmación no coinciden.');
      return;
    }

    if (!esEspecial) {
      const conflictoDorsal = perfilesClub.find((p) => {
        if (!p || esRolSinDorsal(p.rol)) return false;
        const mismoNombre = (p.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase();
        const mismoDorsalCat = mismaCategoriaYDorsal(p.dorsal, p.categoria, dorsalLimpio, categoriaLimpia);
        return mismoDorsalCat && !mismoNombre;
      });
      if (conflictoDorsal) {
        alert(
          `El dorsal #${dorsalLimpio} en ${categoriaLimpia} ya está asignado a ${conflictoDorsal.nombre}. Elige otro dorsal.`
        );
        return;
      }
    }

    const perfilAnterior = { ...perfil };
    const actualizado = {
      ...perfil,
      id: crearIdPerfil(nombreLimpio, dorsalLimpio, formCorreo.trim(), rolLimpio),
      nombre: nombreLimpio,
      correo: formCorreo.trim(),
      rol: rolLimpio,
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      foto: formFoto,
      pinUsuario: pinNuevoLimpio,
      esReservaDirectiva: Boolean(perfil?.esReservaDirectiva)
    };

    const esDirPerfil = Boolean(isAdmin) || esDirectiva(actualizado);
    setPerfil(actualizado);
    guardarLocalSeguro('cdra_perfil', actualizado);
    setSesionIniciada(true);
    guardarLocalSeguro('cdra_sesion_activa', '1');
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setShowForm(false);

    await guardarPerfilEnDirectorio(actualizado, esDirPerfil);
    await sincronizarPerfilEnPlantilla(actualizado, perfilAnterior);

    if (!esEspecial && categoriaLimpia) {
      seleccionarCategoria(categoriaLimpia);
    }
    alert('Perfil guardado correctamente.');
  };

  const handleCrearPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Solo la Directiva puede crear perfiles especiales.');
      return;
    }

    if (perfilesEspecialesCreados.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      alert(`Solo se permiten ${MAX_PERFILES_ESPECIALES_DIRECTIVA} perfiles especiales en total.`);
      return;
    }

    const nombreLimpio = (nuevoPerfilEspecial.nombre || '').trim();
    const pinLimpio = String(nuevoPerfilEspecial.pinUsuario || '').trim();
    const rolElegido = nuevoPerfilEspecial.rolEspecial || 'Entrenador';
    const esReserva = rolElegido.toLowerCase().includes('reserva');

    if (!nombreLimpio) {
      alert('Escribe el nombre del perfil.');
      return;
    }
    if (pinLimpio.length < 4) {
      alert('Asigna una contraseña de al menos 4 caracteres para este perfil.');
      return;
    }

    const perfilCreado = {
      id: crearIdPerfil(nombreLimpio, '', '', rolElegido),
      nombre: nombreLimpio,
      correo: '',
      rol: rolElegido,
      categoria: rolElegido,
      dorsal: '',
      telefono: '',
      edad: '',
      foto: nuevoPerfilEspecial.foto || '',
      pinUsuario: pinLimpio,
      esDirectiva: esReserva,
      esReservaDirectiva: esReserva
    };

    await guardarPerfilEnDirectorio(perfilCreado, esReserva);
    setNuevoPerfilEspecial({
      rolEspecial: 'Entrenador',
      nombre: '',
      pinUsuario: '',
      foto: ''
    });
    alert(`Perfil "${nombreLimpio}" (${rolElegido}) creado correctamente.`);
  };

  const handleEliminarPerfilEspecial = async (perfilItem) => {
    if (!isAdmin) return;
    if (!window.confirm(`¿Eliminar el perfil especial "${perfilItem.nombre}"?`)) return;

    const filtrados = perfilesClub.filter((p) => obtenerClaveUnicaPerfil(p) !== obtenerClaveUnicaPerfil(perfilItem));
    guardarPerfilesLocal(filtrados);

    if (perfilItem.id) {
      try {
        await deleteDoc(doc(db, 'perfiles_club', String(perfilItem.id)));
      } catch {
      }
    }
  };

  const handleCerrarSesion = () => {
    setSesionIniciada(false);
    guardarLocalSeguro('cdra_sesion_activa', '0');
    setIsAdmin(false);
    guardarLocalSeguro('cdra_admin_activa', '0');
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setIdentificadorLoginInput('');
    setPinLoginInput('');
    setShowForm(false);
  };

  const handleCambiarPinDirectiva = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      alert('Solo la Directiva puede cambiar la contraseña de Directiva.');
      return;
    }
    const actual = pinDirActualInput.trim();
    const nuevo = pinDirNuevoInput.trim();
    const confirm = pinDirConfirmInput.trim();

    if (actual !== pinDirectiva) {
      alert('La contraseña actual de Directiva no es correcta.');
      return;
    }
    if (nuevo.length < 4) {
      alert('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (nuevo !== confirm) {
      alert('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    setPinDirectiva(nuevo);
    guardarLocalSeguro('cdra_pin_directiva', nuevo);
    if (perfil.rol === 'Directiva') {
      const perfilActualizado = { ...perfil, pinUsuario: nuevo };
      setPerfil(perfilActualizado);
      guardarLocalSeguro('cdra_perfil', perfilActualizado);
      await guardarPerfilEnDirectorio(perfilActualizado, true);
    }
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    alert('Contraseña de Directiva actualizada correctamente.');
  };

  const handleAbrirEditarPerfil = () => {
    const esStaff = esRolSinDorsal(perfil.rol);
    setFormNombre(perfil.nombre || '');
    setFormCorreo(perfil.correo || '');
    setFormRol(perfil.rol || 'Jugador');
    setFormCategoria(perfil.categoria || '');
    setFormDorsal(esStaff || perfil.dorsal === '0' ? '' : (perfil.dorsal || ''));
    setFormTelefono(perfil.telefono || '');
    setFormEdad(perfil.edad || '');
    setFormFoto(perfil.foto || '');
    setFormPinNuevo(perfil.pinUsuario || '');
    setFormPinConfirm(perfil.pinUsuario || '');
    setShowForm(true);
  };

  const handleFotoPerfilChange = (e) => {
    const file = e.target.files?.[0];
    procesarFotoCircular(file, (dataUrl) => setFormFoto(dataUrl));
  };

  const handleFotoNuevoJugadorChange = (e) => {
    const file = e.target.files?.[0];
    procesarFotoCircular(file, (dataUrl) => setNuevoJugador((prev) => ({ ...prev, foto: dataUrl })));
  };

  const handleFotoJugadorExistente = async (jugadorId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    procesarFotoCircular(file, async (dataUrl) => {
      const actualizada = plantilla.map((j) => (j.id === jugadorId ? { ...j, foto: dataUrl } : j));
      guardarPlantillaLocal(actualizada);
      if (firebaseOk && jugadorId && !String(jugadorId).startsWith('p')) {
        try {
          await updateDoc(doc(db, 'plantilla', String(jugadorId)), { foto: dataUrl });
        } catch {
        }
      }
    });
  };

  const handleCambiarPosicionJugador = async (jugadorId, nuevaPosicion) => {
    if (!puedeGestionarAlaYGoles) {
      alert('Solo la Directiva o un Entrenador pueden cambiar la posición.');
      return;
    }
    const actualizada = plantilla.map((j) =>
      j.id === jugadorId ? { ...j, posicion: nuevaPosicion } : j
    );
    guardarPlantillaLocal(actualizada);
    if (firebaseOk && jugadorId && !String(jugadorId).startsWith('p')) {
      try {
        await updateDoc(doc(db, 'plantilla', String(jugadorId)), { posicion: nuevaPosicion });
      } catch {
      }
    }
  };

  const handleSumarGolJugador = async (jugadorId, delta = 1) => {
    if (!puedeGestionarAlaYGoles) {
      alert('Solo la Directiva o un Entrenador pueden sumar o restar goles.');
      return;
    }
    let nuevoTotal = 0;
    const actualizada = plantilla.map((j) => {
      if (j.id !== jugadorId) return j;
      const actualGoles = Number(j.goles) || 0;
      nuevoTotal = Math.max(0, actualGoles + delta);
      return { ...j, goles: nuevoTotal };
    });
    guardarPlantillaLocal(actualizada);
    if (firebaseOk && jugadorId && !String(jugadorId).startsWith('p')) {
      try {
        await updateDoc(doc(db, 'plantilla', String(jugadorId)), { goles: nuevoTotal });
      } catch {
      }
    }
  };

  const handleAgregarJugador = async (e) => {
    e.preventDefault();
    if (!isAdmin) return alert('Solo la Directiva puede añadir jugadores.');
    const dorsalLimpio = normalizarDorsal(nuevoJugador.dorsal);
    const nombreLimpio = nuevoJugador.nombre.trim();
    const edadLimpia = normalizarEdad(nuevoJugador.edad);
    const telefonoLimpio = limpiarTelefono(nuevoJugador.telefono);
    const categoriaJugador = (nuevoJugador.categoria || categoriaActiva || 'Benjamín ♂').trim();

    if (!dorsalLimpio || dorsalLimpio === '0' || !nombreLimpio || !edadLimpia || telefonoLimpio.length < 6) {
      alert('Completa dorsal, nombre, edad y teléfono del jugador.');
      return;
    }

    const duplicado = plantilla.find(
      (j) =>
        mismaCategoriaYDorsal(j.dorsal, j.categoria, dorsalLimpio, categoriaJugador) ||
        (j.nombre || '').trim().toLowerCase() === nombreLimpio.toLowerCase()
    );
    if (duplicado) {
      alert(`Ya existe un jugador con ese dorsal o nombre en ${categoriaJugador} (${duplicado.nombre} #${duplicado.dorsal}).`);
      return;
    }

    const item = {
      id: `local_${Date.now()}`,
      dorsal: dorsalLimpio,
      nombre: nombreLimpio,
      posicion: nuevoJugador.posicion || 'Ala',
      categoria: categoriaJugador,
      edad: edadLimpia,
      telefono: telefonoLimpio,
      goles: 0,
      foto: nuevoJugador.foto || ''
    };
    const nuevaLista = [item, ...plantilla];
    guardarPlantillaLocal(nuevaLista);
    setNuevoJugador({
      dorsal: '',
      nombre: '',
      posicion: 'Ala',
      categoria: categoriaJugador,
      edad: '',
      telefono: '',
      foto: ''
    });

    if (firebaseOk) {
      try {
        const docRef = await addDoc(collection(db, 'plantilla'), {
          dorsal: item.dorsal,
          nombre: item.nombre,
          posicion: item.posicion,
          categoria: item.categoria,
          edad: item.edad,
          telefono: item.telefono,
          goles: 0,
          foto: item.foto,
          creadoEn: serverTimestamp()
        });
        guardarPlantillaLocal(
          nuevaLista.map((j) => (j.id === item.id ? { ...j, id: docRef.id } : j))
        );
      } catch {
      }
    }
  };

  const handleEliminarJugador = async (id) => {
    if (!isAdmin) return alert('Solo la Directiva puede eliminar jugadores.');
    const filtrada = plantilla.filter((j) => j.id !== id);
    guardarPlantillaLocal(filtrada);
    if (firebaseOk && id && !String(id).startsWith('p') && !String(id).startsWith('local_')) {
      try {
        await deleteDoc(doc(db, 'plantilla', String(id)));
      } catch {
      }
    }
  };

  const handleCrearAviso = async (e) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      alert('Solo la Directiva o un Entrenador pueden publicar avisos.');
      return;
    }
    if (!nuevoAviso.titulo.trim() || !nuevoAviso.mensaje.trim()) return;

    const autorTexto = isAdmin
      ? 'Directiva'
      : `${perfil.nombre || 'Entrenador'} (${perfil.rol})`;

    const item = {
      id: `av_${Date.now()}`,
      titulo: nuevoAviso.titulo.trim(),
      mensaje: nuevoAviso.mensaje.trim(),
      urgente: Boolean(nuevoAviso.urgente),
      autor: autorTexto
    };
    avisosVistosRef.current.add(String(item.id));
    const actualizada = [item, ...avisos];
    guardarAvisosLocal(actualizada);
    setNuevoAviso({ titulo: '', mensaje: '', urgente: false });

    if (firebaseOk) {
      try {
        const docRef = await addDoc(collection(db, 'avisos'), {
          titulo: item.titulo,
          mensaje: item.mensaje,
          urgente: item.urgente,
          autor: item.autor,
          creadoEn: serverTimestamp()
        });
        avisosVistosRef.current.add(String(docRef.id));
        guardarAvisosLocal(
          actualizada.map((a) => (a.id === item.id ? { ...a, id: docRef.id } : a))
        );
      } catch {
      }
    }
  };

  const handleIniciarEdicionAviso = (avisoItem) => {
    if (!puedePublicarAvisos) return;
    setEditandoAvisoId(avisoItem.id);
    setFormEdicionAviso({
      titulo: avisoItem.titulo || '',
      mensaje: avisoItem.mensaje || '',
      urgente: Boolean(avisoItem.urgente)
    });
  };

  const handleGuardarEdicionAviso = async (avisoId) => {
    if (!puedePublicarAvisos) return;
    const tituloLimpio = String(formEdicionAviso.titulo || '').trim();
    const mensajeLimpio = String(formEdicionAviso.mensaje || '').trim();
    if (!tituloLimpio || !mensajeLimpio) {
      alert('El título y el mensaje del aviso no pueden estar vacíos.');
      return;
    }

    const actualizada = avisos.map((a) =>
      a.id === avisoId
        ? {
            ...a,
            titulo: tituloLimpio,
            mensaje: mensajeLimpio,
            urgente: Boolean(formEdicionAviso.urgente)
          }
        : a
    );
    guardarAvisosLocal(actualizada);
    setEditandoAvisoId(null);

    if (firebaseOk && avisoId && !String(avisoId).startsWith('a') && !String(avisoId).startsWith('av_')) {
      try {
        await updateDoc(doc(db, 'avisos', String(avisoId)), {
          titulo: tituloLimpio,
          mensaje: mensajeLimpio,
          urgente: Boolean(formEdicionAviso.urgente)
        });
      } catch {
      }
    }
  };

  const handleEliminarAviso = async (id) => {
    if (!puedePublicarAvisos) {
      alert('Solo la Directiva o un Entrenador pueden eliminar avisos.');
      return;
    }
    const filtrada = avisos.filter((a) => a.id !== id);
    guardarAvisosLocal(filtrada);
    if (editandoAvisoId === id) {
      setEditandoAvisoId(null);
    }
    if (firebaseOk && id && !String(id).startsWith('a') && !String(id).startsWith('av_')) {
      try {
        await deleteDoc(doc(db, 'avisos', String(id)));
      } catch {
      }
    }
  };

  const partidosCategoriaActual = useMemo(() => {
    const lista = Array.isArray(partidosLista) ? partidosLista : [];
    const catNorm = normalizarCategoria(categoriaActiva);
    const filtrados = lista.filter((pt) => normalizarCategoria(pt?.categoria || '') === catNorm);
    if (filtrados.length > 0) return filtrados;
    if (catNorm === normalizarCategoria('Benjamín ♂')) return PARTIDOS_BENJAMIN_FFCV_INICIALES;
    return filtrados;
  }, [partidosLista, categoriaActiva]);

  const partidosPorJugar = useMemo(
    () => partidosCategoriaActual.filter((pt) => pt.estado !== 'jugados'),
    [partidosCategoriaActual]
  );

  const partidosJugados = useMemo(
    () => partidosCategoriaActual.filter((pt) => pt.estado === 'jugados'),
    [partidosCategoriaActual]
  );

  const plantillaFiltradaCategoria = useMemo(() => {
    const catNorm = normalizarCategoria(categoriaActiva);
    if (!catNorm) return plantilla;
    const coinciden = plantilla.filter((j) => {
      const jCat = normalizarCategoria(j.categoria || '');
      return !jCat || jCat === catNorm;
    });
    return coinciden.length > 0 ? coinciden : plantilla;
  }, [plantilla, categoriaActiva]);

  const clasificacionOrdenada = useMemo(() => {
    return [...plantillaFiltradaCategoria].sort((a, b) => (Number(b.goles) || 0) - (Number(a.goles) || 0));
  }, [plantillaFiltradaCategoria]);

  const perfilesOrdenados = useMemo(() => {
    return [...perfilesClub].sort((a, b) => {
      const dirA = esDirectiva(a) ? 0 : 1;
      const dirB = esDirectiva(b) ? 0 : 1;
      if (dirA !== dirB) return dirA - dirB;

      const staffA = esStaffPrioritario(a) ? 0 : 1;
      const staffB = esStaffPrioritario(b) ? 0 : 1;
      if (staffA !== staffB) return staffA - staffB;

      const dA = parseInt(normalizarDorsal(a.dorsal) || '999', 10);
      const dB = parseInt(normalizarDorsal(b.dorsal) || '999', 10);
      if (dA !== dB) return dA - dB;
      return String(a.nombre || '').localeCompare(String(b.nombre || ''));
    });
  }, [perfilesClub]);

  const perfilesFiltradosPorGenero = useMemo(() => {
    return perfilesOrdenados.filter((p) => {
      if (esDirectiva(p) || esStaffPrioritario(p)) return true;
      const esFem = esPerfilFemenino(p);
      return generoPerfilesTab === 'femenina' ? esFem : !esFem;
    });
  }, [perfilesOrdenados, generoPerfilesTab]);

  const tienePerfilCompleto = perfilJugadorCompleto(perfil);
  const mostrarPantallaAcceso = !sesionIniciada || forzarOnboarding || (!isAdmin && !sinDorsalUsuarioActual && !tienePerfilCompleto);

  const dorsalCabeceraLimpio = String(perfil?.dorsal || '').trim();
  const mostrarDorsalCabecera =
    !sinDorsalUsuarioActual && dorsalCabeceraLimpio !== '' && dorsalCabeceraLimpio !== '0';

  if (mostrarPantallaAcceso) {
    return (
      <div className="app-shell">
        <div className="card" style={{ marginTop: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            {escudoCargado ? (
              <img
                src="/escudo.png"
                alt={NOMBRE_CLUB_APP}
                className="escudo-club"
                onError={() => setEscudoCargado(false)}
              />
            ) : (
              <div className="escudo-fallback">CDRA</div>
            )}
            <div>
              <h2 style={{ margin: 0, fontSize: 19 }}>{NOMBRE_CLUB_APP}</h2>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {modoRegistroJugador || forzarOnboarding
                  ? 'Crea tu cuenta de jugador/a con tu contraseña'
                  : 'Inicia sesión con tu nombre o dorsal y tu contraseña'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                App creada por <strong>{NOMBRE_CREADOR_APP}</strong>
              </div>
            </div>
          </div>

          {!modoRegistroJugador && !forzarOnboarding ? (
            <form onSubmit={handleLoginSubmit} style={{ display: 'grid', gap: 10 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Nombre o Dorsal *</label>
                <input
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                  placeholder="Ej: Marc Navarro, 10 o Directiva"
                  value={identificadorLoginInput}
                  onChange={(e) => setIdentificadorLoginInput(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Contraseña *</label>
                <input
                  type="password"
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                  placeholder="Tu contraseña"
                  value={pinLoginInput}
                  onChange={(e) => setPinLoginInput(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: 4 }}>
                Iniciar sesión
              </button>

              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setFormNombre('');
                  setFormCorreo('');
                  setFormRol('Jugador');
                  setFormCategoria('');
                  setFormDorsal('');
                  setFormTelefono('');
                  setFormEdad('');
                  setFormFoto('');
                  setFormPinNuevo('');
                  setFormPinConfirm('');
                  setModoRegistroJugador(true);
                }}
              >
                Crear cuenta de jugador/a
              </button>
            </form>
          ) : (
            <form onSubmit={handleGuardarPerfil} style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <AvatarCircular
                  src={formFoto}
                  alt="Foto de perfil"
                  letra={formNombre?.[0] || 'J'}
                  tamano={64}
                />
                <label className="btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Camera size={15} /> Subir foto de perfil
                  <input type="file" accept="image/*" onChange={handleFotoPerfilChange} style={{ display: 'none' }} />
                </label>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Nombre completo *</label>
                <input
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                  placeholder="Ej: Carlos Pérez"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Correo electrónico (opcional)</label>
                <input
                  type="email"
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                  placeholder="ejemplo@correo.com"
                  value={formCorreo}
                  onChange={(e) => setFormCorreo(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Categoría *</label>
                <SelectorCategoriaYGenero
                  valorActual={formCategoria}
                  onChangeValor={setFormCategoria}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Dorsal *</label>
                  <input
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                    placeholder="Ej: 10"
                    value={formDorsal}
                    onChange={(e) => setFormDorsal(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Edad *</label>
                  <input
                    type="number"
                    min="4"
                    max="99"
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                    placeholder="Ej: 16"
                    value={formEdad}
                    onChange={(e) => setFormEdad(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 12, fontWeight: 700 }}>Teléfono *</label>
                <input
                  type="tel"
                  style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                  placeholder="Ej: 600123456"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Contraseña *</label>
                  <input
                    type="password"
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                    placeholder="Mín. 4 caracteres"
                    value={formPinNuevo}
                    onChange={(e) => setFormPinNuevo(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Confirmar contraseña *</label>
                  <input
                    type="password"
                    style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                    placeholder="Repite la contraseña"
                    value={formPinConfirm}
                    onChange={(e) => setFormPinConfirm(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: 6 }}>
                Crear cuenta y entrar
              </button>

              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setModoRegistroJugador(false);
                  setForzarOnboarding(false);
                }}
              >
                Volver a iniciar sesión
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          {escudoCargado ? (
            <img
              src="/escudo.png"
              alt={NOMBRE_CLUB_APP}
              className="escudo-club"
              onError={() => setEscudoCargado(false)}
            />
          ) : (
            <div className="escudo-fallback">CDRA</div>
          )}
          <div>
            <h1>{NOMBRE_CLUB_APP}</h1>
            <p className="sub">
              {formatearEtiquetaUsuarioCabecera(perfil, mostrarDorsalCabecera, dorsalCabeceraLimpio)}
            </p>
          </div>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="btn-refrescar-top"
            onClick={handleRefrescarTodo}
            title="Actualizar datos del club"
            disabled={refrescandoDatos}
          >
            <RefreshCw size={14} className={refrescandoDatos ? 'icono-girando' : ''} />
            <span>{refrescandoDatos ? 'Actualizando...' : 'Actualizar'}</span>
          </button>

          <button
            type="button"
            className="btn-noti-top"
            onClick={irAAvisosAlEntrar}
            title="Ver avisos del club"
          >
            <Bell size={16} />
            {avisos.length > 0 && <span className="badge-noti">{avisos.length}</span>}
          </button>

          <button
            type="button"
            className="btn-cerrar-sesion-top"
            onClick={handleCerrarSesion}
            title="Cerrar sesión"
          >
            <LogOut size={14} />
            <span>Salir</span>
          </button>
        </div>
      </header>

      {alertaAvisoEntrante && (
        <div className={`alerta-aviso-banner ${alertaAvisoEntrante.urgente ? 'urgente' : ''}`}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 13 }}>
              {alertaAvisoEntrante.urgente ? '🚨 AVISO URGENTE: ' : '🔔 NUEVO AVISO: '}
              {alertaAvisoEntrante.titulo}
            </div>
            <div style={{ fontSize: 12, marginTop: 2 }}>{alertaAvisoEntrante.mensaje}</div>
            <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>
              Publicado por {alertaAvisoEntrante.autor}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              className="btn-ver-aviso-banner"
              onClick={() => {
                setAlertaAvisoEntrante(null);
                irAAvisosAlEntrar();
              }}
            >
              Ver
            </button>
            <button
              type="button"
              className="btn-cerrar-aviso-banner"
              onClick={() => setAlertaAvisoEntrante(null)}
              aria-label="Cerrar alerta"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main className="content">
        <div className="categoria-selector-card">
          <div className="categoria-selector-header">
            <span className="categoria-selector-label">Categoría activa</span>
            <span className="categoria-selector-actual">
              <TextoConSignoGenero texto={categoriaActiva} />
            </span>
          </div>
          <div className="categoria-chips-row">
            {CATEGORIAS_VISIBLES_CLUB.map((cat) => {
              const activa = normalizarCategoria(categoriaActiva) === normalizarCategoria(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  className={`categoria-chip ${activa ? 'activa' : ''}`}
                  onClick={() => seleccionarCategoria(cat)}
                >
                  <TextoConSignoGenero texto={cat} />
                </button>
              );
            })}
          </div>
        </div>

        {tab === 'partidos' && (
          <section>
            <div className="subtabs">
              <button
                type="button"
                className={partidosSubtab === 'por-jugar' ? 'active' : ''}
                onClick={() => setPartidosSubtab('por-jugar')}
              >
                Por jugar ({partidosPorJugar.length})
              </button>
              <button
                type="button"
                className={partidosSubtab === 'jugados' ? 'active' : ''}
                onClick={() => setPartidosSubtab('jugados')}
              >
                Jugados ({partidosJugados.length})
              </button>
              <button
                type="button"
                className={partidosSubtab === 'actualizar' ? 'active' : ''}
                onClick={() => setPartidosSubtab('actualizar')}
              >
                Actualizar
              </button>
            </div>

            {partidosSubtab === 'por-jugar' && (
              <>
                {partidosPorJugar.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: 24 }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>
                      No hay partidos por jugar en <TextoConSignoGenero texto={categoriaActiva} />
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                      Puedes añadir un partido o restaurar el calendario de Benjamín ♂ desde la pestaña Actualizar.
                    </div>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setPartidosSubtab('actualizar')}
                    >
                      Ir a Actualizar partidos
                    </button>
                  </div>
                ) : (
                  partidosPorJugar.map((pt) => (
                    <div key={pt.id} className="card partido-card">
                      <div className="partido-top">
                        <span className="badge">{pt.condicion}</span>
                        <span className="hora">
                          {pt.fecha}
                          {pt.hora ? ` · ${pt.hora}` : ''}
                        </span>
                      </div>
                      <h3>
                        {NOMBRE_CLUB_APP} <TextoConSignoGenero texto={pt.categoria || categoriaActiva} /> vs {pt.rival}
                      </h3>
                      <p className="pabellon">📍 {pt.pabellon}</p>
                    </div>
                  ))
                )}
              </>
            )}

            {partidosSubtab === 'jugados' && (
              <>
                {partidosJugados.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: 24 }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>
                      No hay partidos jugados en <TextoConSignoGenero texto={categoriaActiva} />
                    </div>
                  </div>
                ) : (
                  partidosJugados.map((pt) => (
                    <div key={pt.id} className="card partido-card">
                      <div className="partido-top">
                        <span className="badge">{pt.condicion}</span>
                        <span className="hora">{pt.fecha}</span>
                      </div>
                      <h3>
                        {NOMBRE_CLUB_APP} <TextoConSignoGenero texto={pt.categoria || categoriaActiva} /> vs {pt.rival}
                      </h3>
                      <div className="resultado-pill">Resultado: {pt.resultado || '0 - 0'}</div>
                      <p className="pabellon">📍 {pt.pabellon}</p>
                    </div>
                  ))
                )}
              </>
            )}

            {partidosSubtab === 'actualizar' && (
              <>
                <div className="card">
                  <h3 style={{ marginTop: 0, marginBottom: 6 }}>
                    Añadir partido · <TextoConSignoGenero texto={categoriaActiva} />
                  </h3>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0, marginBottom: 12 }}>
                    Registra nuevos encuentros por jugar o ya jugados en la categoría seleccionada.
                  </p>
                  <form onSubmit={handleCrearPartidoRapido} style={{ display: 'grid', gap: 10 }}>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>Categoría *</label>
                      <select
                        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                        value={nuevoPartidoForm.categoria}
                        onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, categoria: e.target.value }))}
                      >
                        {CATEGORIAS_VISIBLES_CLUB.map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>Rival *</label>
                      <input
                        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                        placeholder="Ej: C.D. Picanya 'A'"
                        value={nuevoPartidoForm.rival}
                        onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, rival: e.target.value }))}
                        required
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700 }}>Condición</label>
                        <select
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                          value={nuevoPartidoForm.condicion}
                          onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, condicion: e.target.value }))}
                        >
                          <option value="Local">Local</option>
                          <option value="Visitante">Visitante</option>
                          <option value="Descanso">Descanso</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700 }}>Estado</label>
                        <select
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                          value={nuevoPartidoForm.estado}
                          onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, estado: e.target.value }))}
                        >
                          <option value="por-jugar">Por jugar</option>
                          <option value="jugados">Jugado</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700 }}>Fecha</label>
                        <input
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                          placeholder="Ej: 12/12/2026"
                          value={nuevoPartidoForm.fecha}
                          onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, fecha: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700 }}>Hora</label>
                        <input
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                          placeholder="Ej: 10:45"
                          value={nuevoPartidoForm.hora}
                          onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, hora: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700 }}>Pabellón</label>
                      <input
                        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                        value={nuevoPartidoForm.pabellon}
                        onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, pabellon: e.target.value }))}
                      />
                    </div>

                    {nuevoPartidoForm.estado === 'jugados' && (
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700 }}>Resultado</label>
                        <input
                          style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)', marginTop: 4 }}
                          placeholder="Ej: 4 - 2"
                          value={nuevoPartidoForm.resultado}
                          onChange={(e) => setNuevoPartidoForm((prev) => ({ ...prev, resultado: e.target.value }))}
                        />
                      </div>
                    )}

                    <button type="submit" className="btn-primary">
                      Guardar partido
                    </button>
                  </form>
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0, marginBottom: 6 }}>Marcar resultado de partido pendiente</h3>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0, marginBottom: 12 }}>
                    Pasa un partido de <strong>Por jugar</strong> a <strong>Jugados</strong> con su marcador.
                  </p>
                  {partidosPorJugar.length === 0 ? (
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      No hay partidos pendientes en esta categoría.
                    </div>
                  ) : (
                    partidosPorJugar.map((pt) => (
                      <div
                        key={pt.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 0',
                          borderBottom: '1px solid var(--border)'
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 700, fontSize: 13 }}>
                            vs {pt.rival}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {pt.fecha} · {pt.condicion}
                          </div>
                        </div>
                        <input
                          style={{
                            width: 78,
                            padding: 6,
                            borderRadius: 6,
                            border: '1px solid var(--border)',
                            fontSize: 12
                          }}
                          placeholder="0 - 0"
                          value={resultadoEdicionMap[pt.id] ?? ''}
                          onChange={(e) =>
                            setResultadoEdicionMap((prev) => ({ ...prev, [pt.id]: e.target.value }))
                          }
                        />
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() =>
                            handleMarcarPartidoJugado(pt.id, resultadoEdicionMap[pt.id] || '0 - 0')
                          }
                        >
                          Jugado
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0, marginBottom: 6 }}>Calendario oficial FFCV · Benjamín ♂</h3>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 0, marginBottom: 12 }}>
                    Consulta la ficha oficial en la FFCV o restaura las 22 jornadas iniciales de Benjamín ♂.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <a
                      href={URL_FFCV_BENJAMIN}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-outline"
                      style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <ExternalLink size={14} /> Ver en FFCV
                    </a>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={handleRestaurarBenjaminFFCV}
                    >
                      Restaurar 22 jornadas Benjamín ♂
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        )}

        {tab === 'liga' && (
          <section>
            <div className="subtabs">
              <button type="button" className={ligaSubtab === 'tabla' ? 'active' : ''} onClick={() => setLigaSubtab('tabla')}>
                Goleadores
              </button>
              <button type="button" className={ligaSubtab === 'plantilla' ? 'active' : ''} onClick={() => setLigaSubtab('plantilla')}>
                Plantilla ({plantillaFiltradaCategoria.length})
              </button>
            </div>

            {ligaSubtab === 'tabla' && (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ margin: 0 }}>
                    Máximos goleadores · <TextoConSignoGenero texto={categoriaActiva} />
                  </h3>
                  <Trophy size={18} color="#d97706" />
                </div>
                {clasificacionOrdenada.map((j, idx) => (
                  <div key={j.id} className="fila-liga">
                    <div className="fila-liga-izq">
                      <span className="pos">{idx + 1}</span>
                      <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={36} />
                      <div>
                        <div className="nombre">
                          #{j.dorsal} {j.nombre}
                        </div>
                        <div className="equipo">
                          {j.posicion}
                          {j.edad ? ` · ${j.edad} años` : ''}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {puedeGestionarAlaYGoles && (
                        <button
                          type="button"
                          className="btn-gol-control"
                          onClick={() => handleSumarGolJugador(j.id, -1)}
                          title="Restar gol"
                        >
                          -
                        </button>
                      )}
                      <span className="pts">{Number(j.goles) || 0} goles</span>
                      {puedeGestionarAlaYGoles && (
                        <button
                          type="button"
                          className="btn-gol-control"
                          onClick={() => handleSumarGolJugador(j.id, 1)}
                          title="Sumar gol"
                        >
                          +
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {ligaSubtab === 'plantilla' && (
              <>
                {isAdmin && (
                  <form onSubmit={handleAgregarJugador} className="card form-grid">
                    <h3>
                      Añadir jugador · <TextoConSignoGenero texto={categoriaActiva} />
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AvatarCircular
                        src={nuevoJugador.foto}
                        alt="Foto nuevo jugador"
                        letra={nuevoJugador.nombre?.[0] || 'J'}
                        tamano={48}
                      />
                      <label className="btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Camera size={14} /> Foto jugador
                        <input type="file" accept="image/*" onChange={handleFotoNuevoJugadorChange} style={{ display: 'none' }} />
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        placeholder="Dorsal (ej: 9)"
                        value={nuevoJugador.dorsal}
                        onChange={(e) => setNuevoJugador({ ...nuevoJugador, dorsal: e.target.value })}
                        required
                      />
                      <input
                        type="number"
                        min="4"
                        max="99"
                        placeholder="Edad (ej: 16)"
                        value={nuevoJugador.edad}
                        onChange={(e) => setNuevoJugador({ ...nuevoJugador, edad: e.target.value })}
                        required
                      />
                    </div>
                    <input
                      placeholder="Nombre completo"
                      value={nuevoJugador.nombre}
                      onChange={(e) => setNuevoJugador({ ...nuevoJugador, nombre: e.target.value })}
                      required
                    />
                    <input
                      type="tel"
                      placeholder="Teléfono (ej: 600123456)"
                      value={nuevoJugador.telefono}
                      onChange={(e) => setNuevoJugador({ ...nuevoJugador, telefono: e.target.value })}
                      required
                    />
                    <select
                      value={nuevoJugador.posicion}
                      onChange={(e) => setNuevoJugador({ ...nuevoJugador, posicion: e.target.value })}
                    >
                      <option value="Portero">Portero</option>
                      <option value="Cierre">Cierre</option>
                      <option value="Ala">Ala</option>
                      <option value="Pívot">Pívot</option>
                    </select>
                    <button type="submit" className="btn-primary">Añadir a la plantilla</button>
                  </form>
                )}

                {plantillaFiltradaCategoria.map((j) => (
                  <div key={j.id} className="card jugador-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                      <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                      <div style={{ minWidth: 0 }}>
                        <div className="jugador-nombre">
                          #{j.dorsal} · {j.nombre}
                        </div>
                        <div className="jugador-meta">
                          {j.posicion}
                          {j.edad ? ` · ${j.edad} años` : ''}
                          {' · '}
                          {Number(j.goles) || 0} goles
                          {puedeVerTelefonosPrivados && j.telefono ? ` · Tel: ${j.telefono}` : ''}
                        </div>
                        {puedeGestionarAlaYGoles && (
                          <div style={{ marginTop: 4 }}>
                            <select
                              value={j.posicion || 'Ala'}
                              onChange={(e) => handleCambiarPosicionJugador(j.id, e.target.value)}
                              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 12 }}
                            >
                              <option value="Portero">Portero</option>
                              <option value="Cierre">Cierre</option>
                              <option value="Ala">Ala</option>
                              <option value="Pívot">Pívot</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {isAdmin && (
                        <>
                          <label className="btn-foto-mini" title="Cambiar foto">
                            <Camera size={14} />
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleFotoJugadorExistente(j.id, e)}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <button type="button" className="btn-icon" onClick={() => handleEliminarJugador(j.id)} title="Eliminar">
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </section>
        )}

        {tab === 'avisos' && (
          <section>
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>Alertas en tu dispositivo</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Estado:{' '}
                  {permisoNotifMovil === 'granted'
                    ? 'Notificaciones activadas'
                    : permisoNotifMovil === 'denied'
                    ? 'Bloqueadas en el navegador'
                    : 'Pendientes de activar'}
                </div>
              </div>
              {permisoNotifMovil !== 'granted' && (
                <button type="button" className="btn-outline" onClick={solicitarPermisoNotificacionesMovil}>
                  Activar avisos
                </button>
              )}
            </div>

            <div className="subtabs">
              <button type="button" className={avisosSubtab === 'avisos' ? 'active' : ''} onClick={() => setAvisosSubtab('avisos')}>
                Avisos ({avisos.length})
              </button>
              <button type="button" className={avisosSubtab === 'info' ? 'active' : ''} onClick={() => setAvisosSubtab('info')}>
                Pabellones y Entrenos
              </button>
            </div>

            {avisosSubtab === 'avisos' && (
              <>
                {puedePublicarAvisos && (
                  <form onSubmit={handleCrearAviso} className="card form-grid">
                    <h3>Publicar aviso del club</h3>
                    <input
                      placeholder="Título del aviso"
                      value={nuevoAviso.titulo}
                      onChange={(e) => setNuevoAviso({ ...nuevoAviso, titulo: e.target.value })}
                      required
                    />
                    <textarea
                      rows={3}
                      placeholder="Escribe el mensaje para jugadores y familias..."
                      value={nuevoAviso.mensaje}
                      onChange={(e) => setNuevoAviso({ ...nuevoAviso, mensaje: e.target.value })}
                      required
                    />
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={nuevoAviso.urgente}
                        onChange={(e) => setNuevoAviso({ ...nuevoAviso, urgente: e.target.checked })}
                      />
                      Marcar como aviso urgente
                    </label>
                    <button type="submit" className="btn-primary">Publicar aviso</button>
                  </form>
                )}

                {avisos.map((a) => (
                  <div key={a.id} className={`card aviso-card ${a.urgente ? 'urgente' : ''}`}>
                    {editandoAvisoId === a.id && puedePublicarAvisos ? (
                      <div style={{ display: 'grid', gap: 8 }}>
                        <input
                          value={formEdicionAviso.titulo}
                          onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, titulo: e.target.value })}
                          placeholder="Título del aviso"
                        />
                        <textarea
                          rows={3}
                          value={formEdicionAviso.mensaje}
                          onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, mensaje: e.target.value })}
                          placeholder="Mensaje del aviso"
                        />
                        <label className="check-row">
                          <input
                            type="checkbox"
                            checked={formEdicionAviso.urgente}
                            onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, urgente: e.target.checked })}
                          />
                          Marcar como aviso urgente
                        </label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={() => handleGuardarEdicionAviso(a.id)}
                          >
                            Guardar cambios
                          </button>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => setEditandoAvisoId(null)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="partido-top">
                          <span className={`badge ${a.urgente ? 'badge-urgente' : ''}`}>
                            {a.urgente ? 'URGENTE' : 'AVISO'}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span className="hora">{a.autor || 'Directiva'}</span>
                            {puedePublicarAvisos && (
                              <>
                                <button
                                  type="button"
                                  className="btn-icon"
                                  onClick={() => handleIniciarEdicionAviso(a)}
                                  title="Editar aviso"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  type="button"
                                  className="btn-icon"
                                  onClick={() => handleEliminarAviso(a.id)}
                                  title="Eliminar aviso"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <h3>{a.titulo}</h3>
                        <p>{a.mensaje}</p>
                      </>
                    )}
                  </div>
                ))}
              </>
            )}

            {avisosSubtab === 'info' && (
              <>
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Pabellones</h3>
                  {PABELLONES.map((p) => (
                    <div key={p.nombre} className="info-item">
                      <div>
                        <div className="nombre">{p.nombre}</div>
                        <div className="sub">{p.zona}</div>
                      </div>
                      <a href={p.mapa} target="_blank" rel="noreferrer" className="btn-mapa">
                        <Navigation size={14} /> Mapa
                      </a>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Horarios de entrenamiento</h3>
                  {ENTRENOS.map((en) => (
                    <div key={en.categoria} className="info-item">
                      <div>
                        <div className="nombre">
                          <TextoConSignoGenero texto={en.categoria} />
                        </div>
                        <div className="sub">{en.dias}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Redes sociales oficiales</h3>
                  {REDES_SOCIALES_CLUB.map((red) => (
                    <div key={red.nombre} className="info-item">
                      <div>
                        <div className="nombre" style={{ color: red.color }}>{red.nombre}</div>
                        <div className="sub">{red.detalle}</div>
                      </div>
                      <a href={red.url} target="_blank" rel="noreferrer" className="btn-mapa">
                        <ExternalLink size={14} /> Abrir
                      </a>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {tab === 'perfil' && (
          <section>
            <div className="subtabs">
              <button
                type="button"
                className={perfilSubtab === 'mi-perfil' ? 'active' : ''}
                onClick={() => setPerfilSubtab('mi-perfil')}
              >
                Mi Perfil
              </button>
              <button
                type="button"
                className={perfilSubtab === 'perfiles-club' ? 'active' : ''}
                onClick={() => {
                  setPerfilSubtab('perfiles-club');
                  cargarPerfilesSiToca(true);
                }}
              >
                Perfiles ({perfilesClub.length})
              </button>
            </div>

            {perfilSubtab === 'mi-perfil' && (
              <>
                <TarjetaMiPerfil
                  perfil={perfil}
                  sinDorsalUsuarioActual={sinDorsalUsuarioActual}
                  handleAbrirEditarPerfil={handleAbrirEditarPerfil}
                />

                {showForm && (
                  <form onSubmit={handleGuardarPerfil} className="card form-grid">
                    <h3>Editar mi perfil</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <AvatarCircular src={formFoto} alt="Foto perfil" letra={formNombre?.[0] || 'U'} tamano={56} />
                      <label className="btn-outline" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Camera size={14} /> Cambiar foto
                        <input type="file" accept="image/*" onChange={handleFotoPerfilChange} style={{ display: 'none' }} />
                      </label>
                    </div>

                    <input
                      placeholder="Nombre completo"
                      value={formNombre}
                      onChange={(e) => setFormNombre(e.target.value)}
                      required
                    />
                    <input
                      type="email"
                      placeholder="Correo electrónico"
                      value={formCorreo}
                      onChange={(e) => setFormCorreo(e.target.value)}
                    />

                    {!sinDorsalUsuarioActual && (
                      <>
                        <SelectorCategoriaYGenero
                          valorActual={formCategoria}
                          onChangeValor={setFormCategoria}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                          <input
                            placeholder="Dorsal"
                            value={formDorsal}
                            onChange={(e) => setFormDorsal(e.target.value)}
                            required
                          />
                          <input
                            type="number"
                            min="4"
                            max="99"
                            placeholder="Edad"
                            value={formEdad}
                            onChange={(e) => setFormEdad(e.target.value)}
                            required
                          />
                        </div>
                        <input
                          type="tel"
                          placeholder="Teléfono"
                          value={formTelefono}
                          onChange={(e) => setFormTelefono(e.target.value)}
                          required
                        />
                      </>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <input
                        type="password"
                        placeholder="Contraseña (mín. 4)"
                        value={formPinNuevo}
                        onChange={(e) => setFormPinNuevo(e.target.value)}
                        required
                      />
                      <input
                        type="password"
                        placeholder="Confirmar contraseña"
                        value={formPinConfirm}
                        onChange={(e) => setFormPinConfirm(e.target.value)}
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="btn-primary">Guardar cambios</button>
                      <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>Cancelar</button>
                    </div>
                  </form>
                )}

                {isAdmin && (
                  <>
                    <div className="card">
                      <div className="admin-head">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Unlock size={18} color="#16a34a" />
                          <strong>Modo Directiva activo</strong>
                        </div>
                      </div>

                      <form onSubmit={handleCambiarPinDirectiva} className="form-grid" style={{ marginTop: 10 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700 }}>
                          <KeyRound size={15} /> Cambiar contraseña de Directiva
                        </div>
                        <input
                          type="password"
                          placeholder="Contraseña actual de Directiva"
                          value={pinDirActualInput}
                          onChange={(e) => setPinDirActualInput(e.target.value)}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Nueva contraseña (mín. 4 caracteres)"
                          value={pinDirNuevoInput}
                          onChange={(e) => setPinDirNuevoInput(e.target.value)}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Confirmar nueva contraseña"
                          value={pinDirConfirmInput}
                          onChange={(e) => setPinDirConfirmInput(e.target.value)}
                          required
                        />
                        <button type="submit" className="btn-primary">Actualizar contraseña de Directiva</button>
                      </form>
                    </div>

                    <div className="card">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <UserPlus size={16} />
                          <strong>Perfiles especiales ({perfilesEspecialesCreados.length}/{MAX_PERFILES_ESPECIALES_DIRECTIVA})</strong>
                        </div>
                      </div>

                      <form onSubmit={handleCrearPerfilEspecialDirectiva} className="form-grid">
                        <select
                          value={nuevoPerfilEspecial.rolEspecial}
                          onChange={(e) => setNuevoPerfilEspecial((prev) => ({ ...prev, rolEspecial: e.target.value }))}
                        >
                          {ROLES_ESPECIALES_DIRECTIVA.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </select>
                        <input
                          placeholder="Nombre del entrenador o perfil"
                          value={nuevoPerfilEspecial.nombre}
                          onChange={(e) => setNuevoPerfilEspecial((prev) => ({ ...prev, nombre: e.target.value }))}
                          required
                        />
                        <input
                          type="password"
                          placeholder="Contraseña de acceso (mín. 4)"
                          value={nuevoPerfilEspecial.pinUsuario}
                          onChange={(e) => setNuevoPerfilEspecial((prev) => ({ ...prev, pinUsuario: e.target.value }))}
                          required
                        />
                        <button type="submit" className="btn-primary">
                          Crear perfil especial
                        </button>
                      </form>

                      {perfilesEspecialesCreados.length > 0 && (
                        <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                          {perfilesEspecialesCreados.map((esp) => (
                            <div key={obtenerClaveUnicaPerfil(esp)} className="info-item">
                              <div>
                                <div className="nombre">{esp.nombre}</div>
                                <div className="sub">{esp.rol}</div>
                              </div>
                              <button
                                type="button"
                                className="btn-icon"
                                onClick={() => handleEliminarPerfilEspecial(esp)}
                                title="Eliminar perfil especial"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {perfilSubtab === 'perfiles-club' && (
              <>
                <div className="subtabs">
                  <button
                    type="button"
                    className={generoPerfilesTab === 'masculina' ? 'active' : ''}
                    onClick={() => setGeneroPerfilesTab('masculina')}
                  >
                    Masculina <span className="signo-hombre">♂</span>
                  </button>
                  <button
                    type="button"
                    className={generoPerfilesTab === 'femenina' ? 'active' : ''}
                    onClick={() => setGeneroPerfilesTab('femenina')}
                  >
                    Femenina <span className="signo-mujer">♀</span>
                  </button>
                </div>

                {perfilesFiltradosPorGenero.length === 0 ? (
                  <div className="card" style={{ textAlign: 'center', padding: 20, color: 'var(--muted)' }}>
                    No hay perfiles registrados en esta sección todavía.
                  </div>
                ) : (
                  perfilesFiltradosPorGenero.map((item) => {
                    const sinDorsal = esRolSinDorsal(item.rol) || esRolSinDorsal(item.categoria);
                    const dorsalVal = normalizarDorsal(item.dorsal);
                    const mostrarDorsalItem = !sinDorsal && dorsalVal && dorsalVal !== '0';
                    const edadItem = normalizarEdad(item.edad);
                    return (
                      <div key={obtenerClaveUnicaPerfil(item)} className="card jugador-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <AvatarCircular src={item.foto} alt={item.nombre} letra={item.nombre?.[0] || 'U'} tamano={46} />
                          <div>
                            <div className="jugador-nombre">
                              {mostrarDorsalItem ? `#${dorsalVal} · ` : ''}
                              {item.nombre}
                            </div>
                            <div className="jugador-meta">
                              <TextoConSignoGenero texto={item.categoria || item.rol} />
                              {edadItem ? ` · ${edadItem} años` : ''}
                              {puedeVerTelefonosPrivados && item.telefono ? ` · Tel: ${item.telefono}` : ''}
                            </div>
                          </div>
                        </div>
                        {puedeVerTelefonosPrivados && item.telefono && (
                          <a
                            href={`tel:${limpiarTelefono(item.telefono)}`}
                            className="btn-mapa"
                            style={{ textDecoration: 'none' }}
                          >
                            <Phone size={13} /> Llamar
                          </a>
                        )}
                      </div>
                    );
                  })
                )}
              </>
            )}
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button type="button" className={tab === 'partidos' ? 'active' : ''} onClick={() => setTab('partidos')}>
          <Calendar size={19} />
          <span>Partidos</span>
        </button>
        <button type="button" className={tab === 'liga' ? 'active' : ''} onClick={() => setTab('liga')}>
          <Award size={19} />
          <span>Liga</span>
        </button>
        <button type="button" className={tab === 'avisos' ? 'active' : ''} onClick={() => setTab('avisos')}>
          <Bell size={19} />
          <span>Avisos</span>
        </button>
        <button type="button" className={tab === 'perfil' ? 'active' : ''} onClick={() => setTab('perfil')}>
          <User size={19} />
          <span>Perfil</span>
        </button>
      </nav>
    </div>
  );
} React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { db } from './firebase';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  Calendar,
  Bell,
  Shield,
  Trash2,
  Trophy,
  Lock,
  Unlock,
  User,
  Award,
  Camera,
  KeyRound,
  Navigation,
  LogOut,
  UserPlus,
  Phone,
  RefreshCw,
  ExternalLink,
  Pencil
} from 'lucide-react';

const NOMBRE_CLUB_APP = 'C.D. Rafael Altamira Picanya';
const NOMBRE_CREADOR_APP = '@dagakol';
const PIN_INICIAL_OBLIGATORIO = '1234';
const PIN_DIRECTIVA_INICIAL = '1980';
const MAX_PERFILES_ESPECIALES_DIRECTIVA = 4;
const TTL_SINCRONIZACION_MS = 6 * 60 * 60 * 1000;

const REDES_SOCIALES_CLUB = [
  {
    nombre: 'Facebook Oficial',
    detalle: 'Noticias, fotos y actualidad del club',
    url: 'https://www.facebook.com/share/1EGbswnnTm/',
    color: '#1877F2'
  },
  {
    nombre: 'Instagram Oficial',
    detalle: 'Resultados, crónicas y día a día',
    url: 'https://www.instagram.com/altamirapicanyafsf?dmpr=MWV4c3F2YnpnYmxxag==',
    color: '#E1306C'
  },
  {
    nombre: 'Instagram Femenino',
    detalle: 'Sección femenina · C.D. Rafael Altamira',
    url: 'https://www.instagram.com/altamirapicanya2020?avpt=a2t3eDA5Y3F1d3li',
    color: '#db2777'
  }
];

const CATEGORIAS_BASE = [
  'Juvenil',
  'Cadete',
  'Infantil',
  'Alevín',
  'Benjamín',
  'Prebenjamín'
];

const CATEGORIAS_CLUB = [
  ...CATEGORIAS_BASE.flatMap((cat) => [`${cat} ♂`, `${cat} ♀`]),
  'Promoción Valenta ♀'
];

const CATEGORIAS_VISIBLES_CLUB = [
  'Benjamín ♂',
  'Juvenil ♂',
  'Alevín ♂',
  'Promoción Valenta ♀'
];

function decodificarEntidadesHtml(texto) {
  let str = String(texto || '');
  if (!str.includes('&')) return str;

  for (let i = 0; i < 4; i++) {
    const antes = str;
    str = str
      .replace(/&#x([0-9a-fA-F]+);?/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#(\d+);?/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&aacute;/gi, 'á')
      .replace(/&eacute;/gi, 'é')
      .replace(/&iacute;/gi, 'í')
      .replace(/&oacute;/gi, 'ó')
      .replace(/&uacute;/gi, 'ú')
      .replace(/&ntilde;/gi, 'ñ')
      .replace(/&Aacute;/gi, 'Á')
      .replace(/&Eacute;/gi, 'É')
      .replace(/&Iacute;/gi, 'Í')
      .replace(/&Oacute;/gi, 'Ó')
      .replace(/&Uacute;/gi, 'Ú')
      .replace(/&Ntilde;/gi, 'Ñ');

    if (typeof document !== 'undefined' && str.includes('&')) {
      try {
        const el = document.createElement('textarea');
        el.innerHTML = str;
        str = el.value;
      } catch {
      }
    }

    if (str === antes || !str.includes('&')) break;
  }

  return str;
}

function guardarLocalSeguro(clave, valor) {
  try {
    const serializado = typeof valor === 'string' ? valor : JSON.stringify(valor);
    localStorage.setItem(clave, serializado);
  } catch {
  }
}

function leerListaLocal(clave, respaldo) {
  try {
    const saved = localStorage.getItem(clave);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
  }
  return respaldo;
}

function limpiarTelefono(tel) {
  return String(tel || '').replace(/[^\d+]/g, '').trim();
}

function normalizarEdad(edad) {
  const num = Number(String(edad ?? '').trim());
  if (!Number.isInteger(num) || num < 1 || num > 99) return '';
  return String(num);
}

function formatearEtiquetaUsuarioCabecera(perfilObj, mostrarDorsal, dorsalValor) {
  const nombre = String(perfilObj?.nombre || '').trim();
  const rol = String(perfilObj?.rol || '').trim();
  const esDir =
    rol.toLowerCase() === 'directiva' ||
    nombre.toLowerCase() === 'directiva';

  if (esDir) {
    return 'Directiva';
  }

  if (mostrarDorsal) {
    return `${nombre} · #${dorsalValor}`;
  }

  if (rol && rol.toLowerCase() !== nombre.toLowerCase()) {
    return `${nombre} · ${rol}`;
  }

  return nombre || rol || 'Usuario';
}

function TextoConSignoGenero({ texto }) {
  if (!texto) return null;
  const partes = String(texto).split(/(♀|♂)/g);
  return (
    <>
      {partes.map((parte, idx) => {
        if (parte === '♀') {
          return (
            <span key={idx} className="signo-mujer">
              ♀
            </span>
          );
        }
        if (parte === '♂') {
          return (
            <span key={idx} className="signo-hombre">
              ♂
            </span>
          );
        }
        return <React.Fragment key={idx}>{parte}</React.Fragment>;
      })}
    </>
  );
}

function SelectorCategoriaYGenero({ valorActual, onChangeValor }) {
  const textoActual = String(valorActual || '');
  const generoActual = textoActual.endsWith('♀')
    ? '♀'
    : textoActual.endsWith('♂')
    ? '♂'
    : '';
  const baseActual = CATEGORIAS_BASE.find((c) => textoActual.startsWith(c)) || '';

  const seleccionar = (nuevaBase, nuevoGenero) => {
    const baseElegida = nuevaBase || baseActual || 'Juvenil';
    const generoElegido = nuevoGenero || generoActual || '♂';
    onChangeValor(`${baseElegida} ${generoElegido}`);
  };

  return (
    <div style={{ marginTop: 4 }}>
      <select
        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}
        value={valorActual}
        onChange={(e) => onChangeValor(e.target.value)}
        required
      >
        <option value="">Selecciona tu categoría *</option>
        {CATEGORIAS_CLUB.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      <div className="selector-genero-grid">
        <button
          type="button"
          className={`btn-genero ${generoActual === '♂' ? 'activo-hombre' : ''}`}
          onClick={() => seleccionar(baseActual, '♂')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-hombre">♂</span>
        </button>
        <button
          type="button"
          className={`btn-genero ${generoActual === '♀' ? 'activo-mujer' : ''}`}
          onClick={() => seleccionar(baseActual, '♀')}
        >
          <span>{baseActual || 'Categoría'}</span>
          <span className="signo-mujer">♀</span>
        </button>
      </div>
    </div>
  );
}

const ROLES_ESPECIALES_DIRECTIVA = [
  { value: 'Entrenador', label: 'Entrenador' },
  { value: '2º Entrenador', label: '2º Entrenador' },
  { value: 'Reserva Directiva 1', label: 'Reserva Directiva 1' },
  { value: 'Reserva Directiva 2', label: 'Reserva Directiva 2' }
];

function esDirectiva(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('directiva');
}

function esEntrenador(perfilItem) {
  const r = String(perfilItem?.rol || perfilItem?.categoria || '').toLowerCase();
  return r.includes('entrenador');
}

function esStaffPrioritario(perfilItem) {
  return esDirectiva(perfilItem) || esEntrenador(perfilItem) || Boolean(perfilItem?.esReservaDirectiva);
}

function esPerfilFemenino(perfilItem) {
  const cat = String(perfilItem?.categoria || '').trim().toLowerCase();
  const nombre = String(perfilItem?.nombre || '').trim().toLowerCase();
  if (cat.endsWith('♀') || cat.includes('femenin') || cat.includes('valenta')) return true;
  if (cat.endsWith('♂') || cat.includes('masculin')) return false;
  if (nombre.includes('femenin')) return true;
  return false;
}

function esRolSinDorsal(rol) {
  const r = String(rol || '').toLowerCase();
  return r.includes('entrenador') || r.includes('directiva') || r.includes('reserva');
}

function normalizarCategoria(cat) {
  return String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizarDorsal(dorsal) {
  const limpio = String(dorsal || '')
    .trim()
    .replace(/^#/, '')
    .replace(/^0+(?=\d)/, '');
  return limpio;
}

function mismaCategoriaYDorsal(dorsalA, catA, dorsalB, catB) {
  const d1 = normalizarDorsal(dorsalA);
  const d2 = normalizarDorsal(dorsalB);
  if (!d1 || !d2 || d1 === '0' || d2 === '0' || d1 !== d2) return false;

  const c1 = normalizarCategoria(catA);
  const c2 = normalizarCategoria(catB);
  if (!c1 || !c2) return false;

  return c1 === c2;
}

function procesarFotoCircular(file, callback) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const size = 96;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      callback(canvas.toDataURL('image/jpeg', 0.5));
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function slugBase(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

function crearIdPerfil(nombre, dorsal, correo = '', rol = '') {
  const esEspecial = esRolSinDorsal(rol) || esRolSinDorsal(dorsal);
  const nombreSlug = slugBase(nombre);
  if (esEspecial) {
    const rolSlug = slugBase(esRolSinDorsal(rol) ? rol : dorsal) || 'staff';
    return `${nombreSlug || 'usuario'}_${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(dorsal) || 'sin_dorsal';
  return `${nombreSlug || 'usuario'}_${dorsalSlug}`;
}

function obtenerClaveUnicaPerfil(item) {
  const nombreSlug = slugBase(item?.nombre);
  if (esRolSinDorsal(item?.rol) || item?.esReservaDirectiva) {
    const rolSlug = slugBase(item?.rol || item?.categoria || 'staff');
    return `staff:${nombreSlug}:${rolSlug}`;
  }
  const dorsalSlug = normalizarDorsal(item?.dorsal) || 'sin_dorsal';
  const catSlug = slugBase(item?.categoria || '');
  if (nombreSlug && catSlug) {
    return `jugador:${nombreSlug}:${catSlug}:${dorsalSlug}`;
  }
  return `id:${item?.id || `${nombreSlug}_${dorsalSlug}`}`;
}

function AvatarCircular({ src, alt, letra, tamano = 48 }) {
  return (
    <div
      className="avatar-circular-box"
      style={{
        width: `${tamano}px`,
        height: `${tamano}px`,
        minWidth: `${tamano}px`,
        minHeight: `${tamano}px`,
        borderRadius: '9999px',
        overflow: 'hidden',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        backgroundColor: '#1e3a8a',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: `${Math.max(11, Math.round(tamano * 0.36))}px`,
        border: '3px solid #ec4899'
      }}
    >
      {src ? (
        <img
          src={src}
          alt={alt || 'Foto de perfil'}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center'
          }}
        />
      ) : (
        <span>{letra || 'U'}</span>
      )}
    </div>
  );
}

function TarjetaMiPerfil({
  perfil,
  sinDorsalUsuarioActual,
  handleAbrirEditarPerfil
}) {
  const dorsalLimpio = String(perfil?.dorsal || '').trim();
  const mostrarDorsal = !sinDorsalUsuarioActual && dorsalLimpio !== '' && dorsalLimpio !== '0';
  const edadLimpia = normalizarEdad(perfil?.edad || '');

  return (
    <div className="card mi-perfil-card">
      <div className="mi-perfil-foto-wrap">
        <AvatarCircular
          src={perfil.foto}
          alt={perfil.nombre || 'Foto de perfil'}
          letra={perfil.nombre?.[0] || 'U'}
          tamano={72}
        />
      </div>

      <div className="mi-perfil-texto-wrap">
        {mostrarDorsal && (
          <div className="mi-perfil-dorsal">#{dorsalLimpio}</div>
        )}
        <div className="mi-perfil-nombre">{perfil.nombre}</div>
        <div className="mi-perfil-rol">
          {sinDorsalUsuarioActual ? (
            <TextoConSignoGenero texto={perfil.categoria || perfil.rol} />
          ) : (
            <>
              {perfil.rol} · <TextoConSignoGenero texto={perfil.categoria || 'Sin categoría'} />
              {edadLimpia ? ` · ${edadLimpia} años` : ''}
            </>
          )}
        </div>
        {perfil.telefono && (
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
            Tel: {perfil.telefono}
          </div>
        )}
        <button type="button" className="btn-primary" onClick={handleAbrirEditarPerfil}>
          Editar foto, nombre, dorsal, edad, teléfono o contraseña
        </button>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
          App creada por <strong>{NOMBRE_CREADOR_APP}</strong>
        </div>
      </div>
    </div>
  );
}

const DEMO_PLANTILLA = [
  { id: 'p1', dorsal: '10', nombre: 'Marc Navarro', posicion: 'Pívot', categoria: 'Juvenil ♂', edad: '17', goles: 14, foto: '', telefono: '' },
  { id: 'p2', dorsal: '7', nombre: 'Alejandro Ruiz', posicion: 'Ala', categoria: 'Juvenil ♂', edad: '17', goles: 11, foto: '', telefono: '' },
  { id: 'p3', dorsal: '4', nombre: 'Javier Gómez', posicion: 'Cierre', categoria: 'Juvenil ♂', edad: '18', goles: 6, foto: '', telefono: '' },
  { id: 'p4', dorsal: '1', nombre: 'Carlos Martínez', posicion: 'Portero', categoria: 'Juvenil ♂', edad: '17', goles: 1, foto: '', telefono: '' }
];

const DEMO_AVISOS = [
  {
    id: 'a1',
    titulo: 'Convocatoria Jornada Fin de Semana',
    mensaje: 'Todos los convocados deben estar 45 minutos antes en el pabellón con equipación azul.',
    urgente: true,
    autor: 'Directiva'
  },
  {
    id: 'a2',
    titulo: 'Cuotas y Reconocimientos Médicos',
    mensaje: 'Recordamos entregar la ficha médica firmada en la oficina del club.',
    urgente: false,
    autor: 'Directiva'
  }
];

const PABELLONES = [
  {
    nombre: 'Pabellón Municipal de Picanya',
    zona: 'Picanya · Sede principal',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+Municipal+Picanya'
  },
  {
    nombre: 'Pabellón El Vedat',
    zona: 'Torrent · Desplazamientos',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Pabellon+El+Vedat+Torrent'
  }
];

const ENTRENOS = [
  { categoria: 'Juvenil / Cadete ♂ / ♀', dias: 'Lunes y Miércoles · 18:30 - 20:00' },
  { categoria: 'Alevín / Benjamín ♂ / ♀', dias: 'Martes y Jueves · 17:30 - 18:45' }
];

function perfilJugadorCompleto(p) {
  if (!p) return false;
  if (esRolSinDorsal(p.rol)) {
    return Boolean(p.nombre && p.nombre.trim().length >= 2 && p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  }
  const nombreOk = Boolean(p.nombre && p.nombre.trim().length >= 2);
  const dorsalOk = Boolean(p.dorsal && String(p.dorsal).trim().length > 0 && String(p.dorsal).trim() !== '0');
  const categoriaOk = Boolean(p.categoria && String(p.categoria).trim().length > 0);
  const telefonoOk = Boolean(limpiarTelefono(p.telefono).length >= 6);
  const edadOk = Boolean(normalizarEdad(p.edad));
  const pinOk = Boolean(p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  return nombreOk && dorsalOk && categoriaOk && telefonoOk && edadOk && pinOk;
}

function deduplicarPerfilesLista(lista) {
  const mapa = new Map();
  for (const item of lista || []) {
    if (!item || (!item.nombre && !item.dorsal && !item.foto && !item.rol)) continue;
    const clave = obtenerClaveUnicaPerfil(item);
    const existente = mapa.get(clave);
    if (!existente) {
      mapa.set(clave, item);
    } else {
      mapa.set(clave, {
        ...existente,
        ...item,
        foto: item.foto || existente.foto || '',
        telefono: limpiarTelefono(item.telefono || existente.telefono || ''),
        edad: normalizarEdad(item.edad || existente.edad || ''),
        pinUsuario: item.pinUsuario || existente.pinUsuario || ''
      });
    }
  }
  return Array.from(mapa.values());
}

export default function App() {
  const [tab, setTabState] = useState(() => {
    const savedTab = localStorage.getItem('cdra_tab_activa') || 'partidos';
    return savedTab === 'chat' ? 'partidos' : savedTab;
  });
  const setTab = (nuevaTab) => {
    const segura = nuevaTab === 'chat' ? 'partidos' : nuevaTab;
    setTabState(segura);
    guardarLocalSeguro('cdra_tab_activa', segura);
  };

  const irAAvisosAlEntrar = () => {
    setAvisosSubtab('avisos');
    setTab('avisos');
  };

  const [categoriaActiva, setCategoriaActiva] = useState(() => {
    const guardada = localStorage.getItem('cdra_categoria_activa') || '';
    if (guardada && CATEGORIAS_VISIBLES_CLUB.some((c) => normalizarCategoria(c) === normalizarCategoria(guardada))) {
      return guardada;
    }
    return CATEGORIAS_VISIBLES_CLUB[0];
  });

  const seleccionarCategoria = (cat) => {
    const valida =
      CATEGORIAS_VISIBLES_CLUB.find((c) => normalizarCategoria(c) === normalizarCategoria(cat)) ||
      CATEGORIAS_VISIBLES_CLUB[0];
    setCategoriaActiva(valida);
    guardarLocalSeguro('cdra_categoria_activa', valida);
  };

  const [partidosSubtab, setPartidosSubtab] = useState('por-jugar');
  const [partidosLista, setPartidosLista] = useState(() =>
    leerListaLocal('cdra_partidos_local_ffcv_v2', [
      {
        id: 'ffcv_ben_j1',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: "Col. Trinitarias Valencia 'A'",
        condicion: 'Local',
        fecha: '07/11/2026',
        hora: '',
        pabellon: 'Por confirmar (FFCV · Jornada 1)',
        resultado: '0 - 0'
      },
      {
        id: 'ffcv_ben_j2',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: 'Descansa',
        condicion: 'Descanso',
        fecha: '15/11/2026',
        hora: '',
        pabellon: 'Jornada 2 · Descansa',
        resultado: 'Descansa'
      },
      {
        id: 'ffcv_ben_j3',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: "S.D. San Pedro Pascual 'A'",
        condicion: 'Local',
        fecha: '21/11/2026',
        hora: '',
        pabellon: 'Por confirmar (FFCV · Jornada 3)',
        resultado: '0 - 0'
      },
      {
        id: 'ffcv_ben_j4',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: "Salesianos San Antonio Abad 'A'",
        condicion: 'Visitante',
        fecha: '27/11/2026',
        hora: '',
        pabellon: 'Por confirmar (FFCV · Jornada 4)',
        resultado: '0 - 0'
      },
      {
        id: 'ffcv_ben_j5',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Col. Santo Villanueva (Agustinos) 'A'",
        condicion: 'Local',
        fecha: '12/12/2026',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 5)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j6',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: 'C.D. Juan Comenius',
        condicion: 'Visitante',
        fecha: '19/12/2026',
        hora: '10:00',
        pabellon: 'Por confirmar (FFCV · Jornada 6)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j7',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Col. Niño Jesús 'A'",
        condicion: 'Visitante',
        fecha: '08/01/2027',
        hora: '18:00',
        pabellon: 'Por confirmar (FFCV · Jornada 7)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j8',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.B. Inmaculada Corazon de María 'A'",
        condicion: 'Local',
        fecha: '16/01/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 8)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j9',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.E. La Anunciación 'A'",
        condicion: 'Visitante',
        fecha: '23/01/2027',
        hora: '09:00',
        pabellon: 'Por confirmar (FFCV · Jornada 9)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j10',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.D. Sagrada Familia 'A'",
        condicion: 'Local',
        fecha: '30/01/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 10)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j11',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "EDELWEISS SCHOOL 'A'",
        condicion: 'Visitante',
        fecha: '06/02/2027',
        hora: '09:00',
        pabellon: 'Por confirmar (FFCV · Jornada 11)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j12',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Col. Trinitarias Valencia 'A'",
        condicion: 'Visitante',
        fecha: '13/02/2027',
        hora: '11:15',
        pabellon: 'Por confirmar (FFCV · Jornada 12)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j13',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: 'Descansa',
        condicion: 'Descanso',
        fecha: '20/02/2027',
        hora: '10:45',
        pabellon: 'Jornada 13 · Descansa',
        resultado: 'Descansa'
      },
      {
        id: 'ffcv_ben_j14',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "S.D. San Pedro Pascual 'A'",
        condicion: 'Visitante',
        fecha: '26/02/2027',
        hora: '18:00',
        pabellon: 'Por confirmar (FFCV · Jornada 14)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j15',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Salesianos San Antonio Abad 'A'",
        condicion: 'Local',
        fecha: '06/03/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 15)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j16',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Col. Santo Villanueva (Agustinos) 'A'",
        condicion: 'Visitante',
        fecha: '12/03/2027',
        hora: '18:00',
        pabellon: 'Por confirmar (FFCV · Jornada 16)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j17',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: 'C.D. Juan Comenius',
        condicion: 'Local',
        fecha: '10/04/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 17)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j18',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "Col. Niño Jesús 'A'",
        condicion: 'Local',
        fecha: '17/04/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 18)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j19',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.B. Inmaculada Corazon de María 'A'",
        condicion: 'Visitante',
        fecha: '24/04/2027',
        hora: '09:00',
        pabellon: 'Por confirmar (FFCV · Jornada 19)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j20',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.E. La Anunciación 'A'",
        condicion: 'Local',
        fecha: '08/05/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 20)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j21',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "C.D. Sagrada Familia 'A'",
        condicion: 'Visitante',
        fecha: '14/05/2027',
        hora: '18:00',
        pabellon: 'Por confirmar (FFCV · Jornada 21)',
        asistencia: {}
      },
      {
        id: 'ffcv_ben_j22',
        categoria: 'Benjamín ♂',
        estado: 'por-jugar',
        rival: "EDELWEISS SCHOOL 'A'",
        condicion: 'Local',
        fecha: '22/05/2027',
        hora: '10:45',
        pabellon: 'Por confirmar (FFCV · Jornada 22)',
        asistencia: {}
      }
    ])
  );

  const marcarAsistenciaPartido = (partidoId, estadoAsis) => {
    const claveUsr = miClavePerfil || 'usuario_actual';
    const nombreUsr = perfil?.nombre || 'Jugador';
    const baseLista = Array.isArray(partidosLista) ? partidosLista : [];
    const actualizada = baseLista.map((pt) => {
      if (!pt || pt.id !== partidoId) return pt;
      const asistenciaPrevia =
        pt.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {};
      return {
        ...pt,
        asistencia: {
          ...asistenciaPrevia,
          [claveUsr]: { nombre: nombreUsr, estado: estadoAsis }
        }
      };
    });
    setPartidosLista(actualizada);
    guardarLocalSeguro('cdra_partidos_local_ffcv_v2', actualizada);
  };
  const [ligaSubtab, setLigaSubtab] = useState('tabla');
  const [avisosSubtab, setAvisosSubtab] = useState('avisos');
  const [perfilSubtab, setPerfilSubtab] = useState('mi-perfil');
  const [generoPerfilesTab, setGeneroPerfilesTab] = useState('masculina');
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('cdra_admin_activa') === '1');
  const [firebaseOk, setFirebaseOk] = useState(false);
  const [refrescandoDatos, setRefrescandoDatos] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [escudoCargado, setEscudoCargado] = useState(true);

  const [permisoNotifMovil, setPermisoNotifMovil] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });
  const [alertaAvisoEntrante, setAlertaAvisoEntrante] = useState(null);
  const avisosVistosRef = useRef(new Set());
  const inicializadoAvisosRef = useRef(false);
  const nombreUsuarioActualRef = useRef('');

  const [pinDirectiva, setPinDirectiva] = useState(() => {
    return localStorage.getItem('cdra_pin_directiva') || PIN_DIRECTIVA_INICIAL;
  });
  const [pinDirActualInput, setPinDirActualInput] = useState('');
  const [pinDirNuevoInput, setPinDirNuevoInput] = useState('');
  const [pinDirConfirmInput, setPinDirConfirmInput] = useState('');

  const [perfil, setPerfil] = useState(() => {
    const saved = localStorage.getItem('cdra_perfil');
    return saved
      ? JSON.parse(saved)
      : {
          nombre: '',
          correo: '',
          rol: 'Jugador',
          categoria: '',
          dorsal: '',
          telefono: '',
          edad: '',
          foto: '',
          pinUsuario: '',
          esReservaDirectiva: false
        };
  });

  useEffect(() => {
    nombreUsuarioActualRef.current = (perfil?.nombre || '').trim().toLowerCase();
  }, [perfil?.nombre]);

  const [perfilesClub, setPerfilesClub] = useState(() =>
    deduplicarPerfilesLista(leerListaLocal('cdra_perfiles_club', []))
  );

  const [sesionIniciada, setSesionIniciada] = useState(() => {
    return localStorage.getItem('cdra_sesion_activa') === '1';
  });

  const [identificadorLoginInput, setIdentificadorLoginInput] = useState('');
  const [pinLoginInput, setPinLoginInput] = useState('');
  const [modoRegistroJugador, setModoRegistroJugador] = useState(false);
  const [forzarOnboarding, setForzarOnboarding] = useState(false);

  const [formNombre, setFormNombre] = useState(perfil.nombre || '');
  const [formCorreo, setFormCorreo] = useState(perfil.correo || '');
  const [formRol, setFormRol] = useState(perfil.rol || 'Jugador');
  const [formCategoria, setFormCategoria] = useState(perfil.categoria || '');
  const [formDorsal, setFormDorsal] = useState(perfil.dorsal === '0' ? '' : (perfil.dorsal || ''));
  const [formTelefono, setFormTelefono] = useState(perfil.telefono || '');
  const [formEdad, setFormEdad] = useState(perfil.edad || '');
  const [formFoto, setFormFoto] = useState(perfil.foto || '');
  const [formPinNuevo, setFormPinNuevo] = useState(perfil.pinUsuario || '');
  const [formPinConfirm, setFormPinConfirm] = useState(perfil.pinUsuario || '');

  const [nuevoPerfilEspecial, setNuevoPerfilEspecial] = useState({
    rolEspecial: 'Entrenador',
    nombre: '',
    pinUsuario: '',
    foto: ''
  });

  const rolActual = String(perfil?.rol || '').toLowerCase();
  const puedeVerTelefonosPrivados =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedeGestionarAlaYGoles =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const puedePublicarAvisos =
    Boolean(isAdmin) ||
    rolActual.includes('entrenador') ||
    rolActual.includes('directiva');
  const sinDorsalUsuarioActual = esRolSinDorsal(perfil?.rol);

  const [plantilla, setPlantilla] = useState(() => leerListaLocal('cdra_plantilla_local', DEMO_PLANTILLA));
  const [avisos, setAvisos] = useState(() => leerListaLocal('cdra_avisos_local', DEMO_AVISOS));
  const [editandoAvisoId, setEditandoAvisoId] = useState(null);
  const [formEdicionAviso, setFormEdicionAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  const plantillaLenRef = useRef(plantilla.length);

  useEffect(() => {
    plantillaLenRef.current = plantilla.length;
  }, [plantilla.length]);

  const dispararNotificacionMovilAviso = useCallback((avisoObj) => {
    if (!avisoObj) return;
    setAlertaAvisoEntrante({
      id: avisoObj.id || `noti_${Date.now()}`,
      titulo: avisoObj.titulo || 'Nuevo aviso del club',
      mensaje: avisoObj.mensaje || '',
      urgente: Boolean(avisoObj.urgente),
      autor: avisoObj.autor || 'Directiva / Entrenador'
    });

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const prefijo = avisoObj.urgente ? '🚨 URGENTE · ' : '🔔 ';
        const noti = new Notification(`${prefijo}${avisoObj.titulo || 'Aviso C.D. Rafael Altamira'}`, {
          body: `${avisoObj.mensaje || ''}${avisoObj.autor ? ` (${avisoObj.autor})` : ''}`,
          icon: '/escudo.png',
          tag: avisoObj.id || `aviso_${Date.now()}`
        });
        noti.onclick = () => {
          window.focus();
          setTab('avisos');
          setAvisosSubtab('avisos');
        };
      } catch {
      }
    }
  }, []);

  const solicitarPermisoNotificacionesMovil = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Este navegador no soporta notificaciones nativas del sistema, pero verás las alertas destacadas dentro de la app.');
      return;
    }
    try {
      const resultado = await Notification.requestPermission();
      setPermisoNotifMovil(resultado);
      if (resultado === 'granted') {
        new Notification(NOMBRE_CLUB_APP, {
          body: 'Notificaciones activadas. Te avisaremos cuando haya un aviso nuevo.',
          icon: '/escudo.png'
        });
      } else if (resultado === 'denied') {
        alert('Has bloqueado las notificaciones del navegador. Puedes activarlas en los ajustes del sitio en tu móvil.');
      }
    } catch {
      alert('No se pudo solicitar el permiso de notificaciones en este dispositivo.');
    }
  };

  const guardarPlantillaLocal = (lista) => {
    setPlantilla(lista);
    guardarLocalSeguro('cdra_plantilla_local', lista);
  };

  const guardarAvisosLocal = (lista) => {
    setAvisos(lista);
    guardarLocalSeguro('cdra_avisos_local', lista);
  };

  const guardarPerfilesLocal = (lista) => {
    const limpia = deduplicarPerfilesLista(lista);
    setPerfilesClub(limpia);
    guardarLocalSeguro('cdra_perfiles_club', limpia);
  };

  const cargarPerfilesSiToca = useCallback(async (forzar = false) => {
    const ahora = Date.now();
    const ultimaSyncPerfiles = Number(localStorage.getItem('cdra_last_sync_perfiles_at') || '0');
    if (!forzar && ahora - ultimaSyncPerfiles < TTL_SINCRONIZACION_MS) {
      return;
    }
    try {
      const snapPerfiles = await getDocs(query(collection(db, 'perfiles'), limit(25)));
      setFirebaseOk(true);
      guardarLocalSeguro('cdra_last_sync_perfiles_at', String(Date.now()));
      if (!snapPerfiles.empty) {
        const docsPerfiles = snapPerfiles.docs.map((d) => ({ id: d.id, ...d.data() }));
        const limpia = deduplicarPerfilesLista(docsPerfiles);
        setPerfilesClub(limpia);
        guardarLocalSeguro('cdra_perfiles_club', limpia);
      }
    } catch {
    }
  }, []);

  const cargarDatosUnaVez = useCallback(async (forzar = false, incluirPerfiles = false) => {
    const ahora = Date.now();
    const ultimaSync = Number(localStorage.getItem('cdra_last_sync_at') || '0');
    const tieneDatosLocales = plantillaLenRef.current > 0;

    if (!forzar && tieneDatosLocales && ahora - ultimaSync < TTL_SINCRONIZACION_MS) {
      setFirebaseOk(true);
      if (incluirPerfiles) {
        await cargarPerfilesSiToca(false);
      }
      return;
    }

    setRefrescandoDatos(true);
    try {
      const peticiones = [
        getDocs(query(collection(db, 'plantilla'), orderBy('createdAt', 'asc'), limit(25))),
        getDocs(query(collection(db, 'avisos'), orderBy('createdAt', 'desc'), limit(8)))
      ];
      if (incluirPerfiles || forzar) {
        peticiones.push(getDocs(query(collection(db, 'perfiles'), limit(25))));
      }

      const resultados = await Promise.all(peticiones);
      const [snapPlantilla, snapAvisos, snapPerfiles] = resultados;

      setFirebaseOk(true);
      const ahoraSync = String(Date.now());
      guardarLocalSeguro('cdra_last_sync_at', ahoraSync);

      if (!snapPlantilla.empty) {
        const docsPlantilla = snapPlantilla.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPlantilla(docsPlantilla);
        guardarLocalSeguro('cdra_plantilla_local', docsPlantilla);
      }

      if (!snapAvisos.empty) {
        const docsAvisos = snapAvisos.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAvisos(docsAvisos);
        guardarLocalSeguro('cdra_avisos_local', docsAvisos);

        if (!inicializadoAvisosRef.current) {
          docsAvisos.forEach((item) => avisosVistosRef.current.add(item.id));
          inicializadoAvisosRef.current = true;
        } else {
          const nuevosAvisos = docsAvisos.filter((item) => !avisosVistosRef.current.has(item.id));
          docsAvisos.forEach((item) => avisosVistosRef.current.add(item.id));
          if (nuevosAvisos.length > 0) {
            const ultimo = nuevosAvisos[0];
            const autorActual = nombreUsuarioActualRef.current;
            const autorAviso = (ultimo.autor || '').trim().toLowerCase();
            if (!autorActual || !autorAviso || autorActual !== autorAviso) {
              dispararNotificacionMovilAviso(ultimo);
            }
          }
        }
      }

      if (snapPerfiles) {
        guardarLocalSeguro('cdra_last_sync_perfiles_at', ahoraSync);
        if (!snapPerfiles.empty) {
          const docsPerfiles = snapPerfiles.docs.map((d) => ({ id: d.id, ...d.data() }));
          const limpia = deduplicarPerfilesLista(docsPerfiles);
          setPerfilesClub(limpia);
          guardarLocalSeguro('cdra_perfiles_club', limpia);
        }
      }
    } catch {
      setFirebaseOk(false);
    } finally {
      setRefrescandoDatos(false);
    }
  }, [cargarPerfilesSiToca, dispararNotificacionMovilAviso]);

  useEffect(() => {
    if (sesionIniciada && tab === 'perfil') {
      cargarPerfilesSiToca(false);
    }
  }, [sesionIniciada, tab, cargarPerfilesSiToca]);

  const existeDorsalEnCategoria = (dorsalCandidato, categoriaCandidata, idAExcluir = '', nombreAExcluir = '') => {
    const dNorm = normalizarDorsal(dorsalCandidato);
    const cNorm = normalizarCategoria(categoriaCandidata);
    if (!dNorm || dNorm === '0' || !cNorm) return false;

    const nombreExcluido = String(nombreAExcluir || '').trim().toLowerCase();

    const chocaEnPerfiles = perfilesClub.some((item) => {
      if (esRolSinDorsal(item.rol)) return false;
      if (idAExcluir && item.id === idAExcluir) return false;
      if (nombreExcluido && item.nombre && item.nombre.trim().toLowerCase() === nombreExcluido) {
        return false;
      }
      return mismaCategoriaYDorsal(dNorm, cNorm, item.dorsal, item.categoria);
    });

    if (chocaEnPerfiles) return true;

    const idJugadorExcluido = idAExcluir ? `reg_${idAExcluir}` : '';
    const chocaEnPlantilla = plantilla.some((jug) => {
      if (idJugadorExcluido && jug.id === idJugadorExcluido) return false;
      if (nombreExcluido && jug.nombre && jug.nombre.trim().toLowerCase() === nombreExcluido) {
        return false;
      }
      return mismaCategoriaYDorsal(dNorm, cNorm, jug.dorsal, jug.categoria);
    });

    if (chocaEnPlantilla) return true;

    if (perfil && !esRolSinDorsal(perfil.rol) && perfil.nombre) {
      const idPerfilActivo = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
      const mismoUsuario =
        (idAExcluir && idPerfilActivo === idAExcluir) ||
        (nombreExcluido && perfil.nombre.trim().toLowerCase() === nombreExcluido);
      if (!mismoUsuario && mismaCategoriaYDorsal(dNorm, cNorm, perfil.dorsal, perfil.categoria)) {
        return true;
      }
    }

    return false;
  };

  const sincronizarJugadorEnPlantilla = async (perfilDatos, incluirFoto = true) => {
    if (esRolSinDorsal(perfilDatos.rol)) return;
    const idJugador = `reg_${crearIdPerfil(perfilDatos.nombre, perfilDatos.dorsal, perfilDatos.correo || '', perfilDatos.rol || '')}`;
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = normalizarEdad(perfilDatos.edad);
    const existente = plantilla.find((j) => j.id === idJugador);
    const jugadorDoc = {
      dorsal: String(perfilDatos.dorsal).trim(),
      nombre: perfilDatos.nombre.trim(),
      posicion: existente?.posicion || 'Sin asignar',
      categoria: perfilDatos.categoria || '',
      telefono: telefonoLimpio,
      edad: edadLimpia,
      goles: existente?.goles ?? 0,
      ...(incluirFoto ? { foto: perfilDatos.foto || '' } : {}),
      createdAt: serverTimestamp()
    };

    const sinDuplicado = plantilla.filter((j) => j.id !== idJugador);
    const nuevaPlantilla = [
      ...sinDuplicado,
      { id: idJugador, ...jugadorDoc, foto: perfilDatos.foto || existente?.foto || '' }
    ];
    guardarPlantillaLocal(nuevaPlantilla);

    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'plantilla', idJugador), jugadorDoc, { merge: true });
      } catch {
      }
    }
  };

  const sincronizarPerfilEnClub = async (perfilDatos, fotoAnterior = '') => {
    const esEspecial = esRolSinDorsal(perfilDatos.rol);
    const dorsalRaw = String(perfilDatos.dorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (perfilDatos.rol || 'Entrenador') : (perfilDatos.categoria || '');
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(perfilDatos.edad);
    const idDoc = crearIdPerfil(perfilDatos.nombre, dorsalLimpio, perfilDatos.correo || '', perfilDatos.rol || '');
    const fotoNueva = perfilDatos.foto || '';
    const fotoHaCambiado = fotoNueva !== (fotoAnterior || '');

    const registroPublico = {
      id: idDoc,
      nombre: perfilDatos.nombre.trim(),
      correo: (perfilDatos.correo || '').trim().toLowerCase(),
      rol: perfilDatos.rol || 'Jugador',
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      ...(fotoHaCambiado ? { foto: fotoNueva } : {}),
      pinUsuario: perfilDatos.pinUsuario || '',
      esReservaDirectiva: Boolean(perfilDatos.esReservaDirectiva || esEspecial),
      tipoSlot: perfilDatos.tipoSlot || (esEspecial ? perfilDatos.rol : ''),
      actualizadoEn: serverTimestamp()
    };

    const claveNueva = obtenerClaveUnicaPerfil(registroPublico);
    const sinDuplicado = perfilesClub.filter(
      (item) => item.id !== idDoc && obtenerClaveUnicaPerfil(item) !== claveNueva
    );
    const nuevaLista = [{ ...registroPublico, foto: fotoNueva }, ...sinDuplicado];
    guardarPerfilesLocal(nuevaLista);

    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'perfiles', idDoc), registroPublico, { merge: true });
      } catch {
      }
    }

    if (!esEspecial) {
      await sincronizarJugadorEnPlantilla(
        {
          ...perfilDatos,
          dorsal: dorsalLimpio,
          categoria: categoriaLimpia,
          telefono: telefonoLimpio,
          edad: edadLimpia
        },
        fotoHaCambiado
      );
    }
  };

  const handleIniciarSesion = (e) => {
    e.preventDefault();
    const idRaw = identificadorLoginInput.trim();
    const idIntroducido = idRaw.toLowerCase();
    const pinIntroducido = pinLoginInput.trim();

    if (!pinIntroducido) {
      alert('Introduce tu contraseña o PIN.');
      return;
    }

    const candidatos = deduplicarPerfilesLista([
      ...perfilesClub,
      ...(perfil && perfil.nombre ? [perfil] : [])
    ]);

    const coincidenciaIdentidad = idIntroducido
      ? candidatos.find((item) => {
          const nombreMatch = item.nombre && item.nombre.trim().toLowerCase() === idIntroducido;
          const correoMatch = item.correo && item.correo.trim().toLowerCase() === idIntroducido;
          return nombreMatch || correoMatch;
        })
      : null;

    const esPinDirectivaValido =
      pinIntroducido === pinDirectiva || pinIntroducido === PIN_DIRECTIVA_INICIAL;

    if (coincidenciaIdentidad) {
      const esCuentaDirectiva =
        coincidenciaIdentidad.rol === 'Directiva' ||
        coincidenciaIdentidad.nombre.trim().toLowerCase() === 'directiva';

      const pinGuardadoUsuario = String(coincidenciaIdentidad.pinUsuario || '').trim();
      const pinCoincide = esCuentaDirectiva
        ? (pinGuardadoUsuario === pinIntroducido || esPinDirectivaValido)
        : pinGuardadoUsuario === pinIntroducido;

      if (!pinCoincide) {
        alert('La contraseña o PIN no coincide con ese nombre o seudónimo.');
        return;
      }

      const esEspecial = esRolSinDorsal(coincidenciaIdentidad.rol);
      const dorsalItem = String(coincidenciaIdentidad.dorsal || '').trim();
      const perfilRecuperado = {
        nombre: coincidenciaIdentidad.nombre || idRaw,
        correo: coincidenciaIdentidad.correo || (idIntroducido.includes('@') ? idIntroducido : ''),
        rol: esCuentaDirectiva ? 'Directiva' : (coincidenciaIdentidad.rol || 'Jugador'),
        categoria: esCuentaDirectiva
          ? 'Directiva'
          : esEspecial
          ? (coincidenciaIdentidad.rol || 'Entrenador')
          : (coincidenciaIdentidad.categoria || ''),
        dorsal: (esCuentaDirectiva || esEspecial || dorsalItem === '0') ? '' : dorsalItem,
        telefono: limpiarTelefono(coincidenciaIdentidad.telefono || ''),
        edad: (esCuentaDirectiva || esEspecial) ? '' : normalizarEdad(coincidenciaIdentidad.edad || ''),
        foto: coincidenciaIdentidad.foto || '',
        pinUsuario: pinGuardadoUsuario || pinIntroducido,
        esReservaDirectiva: Boolean(coincidenciaIdentidad.esReservaDirectiva || esEspecial),
        tipoSlot: coincidenciaIdentidad.tipoSlot || ''
      };

      setPerfil(perfilRecuperado);
      guardarLocalSeguro('cdra_perfil', perfilRecuperado);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      if (esCuentaDirectiva) {
        guardarLocalSeguro('cdra_admin_activa', '1');
      } else {
        localStorage.removeItem('cdra_admin_activa');
      }
      setIsAdmin(esCuentaDirectiva);
      setSesionIniciada(true);
      const completo = esCuentaDirectiva || perfilJugadorCompleto(perfilRecuperado);
      setForzarOnboarding(!completo);
      setPinLoginInput('');
      if (completo) {
        irAAvisosAlEntrar();
      }
      return;
    }

    if (esPinDirectivaValido && (!idIntroducido || idIntroducido === 'directiva')) {
      const perfilDir = {
        nombre: idRaw || 'Directiva',
        correo: '',
        rol: 'Directiva',
        categoria: 'Directiva',
        dorsal: '',
        telefono: '',
        edad: '',
        foto: '',
        pinUsuario: pinIntroducido,
        esReservaDirectiva: false
      };
      setPerfil(perfilDir);
      guardarLocalSeguro('cdra_perfil', perfilDir);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      guardarLocalSeguro('cdra_admin_activa', '1');
      setIsAdmin(true);
      setSesionIniciada(true);
      setForzarOnboarding(false);
      setPinLoginInput('');
      irAAvisosAlEntrar();
      return;
    }

    if (!idIntroducido) {
      alert('Introduce tu nombre o seudónimo.');
      return;
    }

    if (pinIntroducido === PIN_INICIAL_OBLIGATORIO) {
      const perfilInicial = {
        nombre: idRaw,
        correo: idIntroducido.includes('@') ? idIntroducido : '',
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: '',
        edad: '',
        foto: '',
        pinUsuario: '',
        esReservaDirectiva: false
      };
      setPerfil(perfilInicial);
      setFormNombre(perfilInicial.nombre);
      setFormCorreo(perfilInicial.correo);
      setFormRol('Jugador');
      setFormCategoria('');
      setFormDorsal('');
      setFormTelefono('');
      setFormEdad('');
      setFormFoto('');
      setFormPinNuevo('');
      setFormPinConfirm('');
      guardarLocalSeguro('cdra_perfil', perfilInicial);
      guardarLocalSeguro('cdra_sesion_activa', '1');
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setSesionIniciada(true);
      setForzarOnboarding(true);
      setPinLoginInput('');
      return;
    }

    alert('No se encontró ese usuario. Puedes registrarte como jugador o usar el PIN inicial 1234.');
  };

  const handleGuardarConfiguracionObligatoria = async (e) => {
    e.preventDefault();
    const nombreLimpio = formNombre.trim();
    const correoLimpio = formCorreo.trim().toLowerCase();
    const esEspecial = esRolSinDorsal(formRol);
    const dorsalRaw = String(formDorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (formRol || 'Entrenador') : String(formCategoria).trim();
    const telefonoLimpio = limpiarTelefono(formTelefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(formEdad);
    const pinLimpio = formPinNuevo.trim();

    if (nombreLimpio.length < 2) {
      alert('El campo Nombre / Seudónimo * es obligatorio.');
      return;
    }
    if (!esEspecial && !dorsalLimpio) {
      alert('El campo Dorsal * es obligatorio (y distinto de 0).');
      return;
    }
    if (!esEspecial && !categoriaLimpia) {
      alert('El campo Categoría * es obligatorio.');
      return;
    }
    if (!esEspecial && telefonoLimpio.length < 6) {
      alert('El campo Teléfono * es obligatorio para la ficha del club (mínimo 6 dígitos).');
      return;
    }
    if (!esEspecial && !edadLimpia) {
      alert('El campo Edad * es obligatorio (entre 1 y 99 años).');
      return;
    }
    const idActualPerfil = perfil?.nombre
      ? crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '')
      : '';
    if (
      !esEspecial &&
      existeDorsalEnCategoria(dorsalLimpio, categoriaLimpia, idActualPerfil, perfil?.nombre || '')
    ) {
      alert(`ERROR: Ya existe un jugador con el dorsal #${dorsalLimpio} en ${categoriaLimpia}. No puede haber dos dorsales iguales en la misma categoría.`);
      return;
    }
    if (pinLimpio.length < 4 || pinLimpio === PIN_INICIAL_OBLIGATORIO) {
      alert('El campo Contraseña / PIN * es obligatorio (mínimo 4 caracteres y distinto de 1234).');
      return;
    }
    if (pinLimpio !== formPinConfirm.trim()) {
      alert('La confirmación de la contraseña / PIN no coincide.');
      return;
    }

    const fotoAnterior = perfil?.foto || '';
    const perfilActualizado = {
      nombre: nombreLimpio,
      correo: correoLimpio,
      rol: esEspecial ? formRol : 'Jugador',
      categoria: categoriaLimpia,
      dorsal: dorsalLimpio,
      telefono: telefonoLimpio,
      edad: edadLimpia,
      foto: formFoto || '',
      pinUsuario: pinLimpio,
      esReservaDirectiva: esEspecial
    };

    setPerfil(perfilActualizado);
    guardarLocalSeguro('cdra_perfil', perfilActualizado);
    guardarLocalSeguro('cdra_sesion_activa', '1');
    if (!esEspecial) {
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
    }
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setSesionIniciada(true);
    irAAvisosAlEntrar();
    await sincronizarPerfilEnClub(perfilActualizado, fotoAnterior);
    alert('¡Perfil guardado correctamente!');
  };

  const handleCrearPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    const perfilesEspecialesActuales = deduplicarPerfilesLista(
      perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
    );
    if (perfilesEspecialesActuales.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      alert('Ya has creado el máximo de 4 perfiles especiales. Borra uno si quieres crear otro.');
      return;
    }

    const nombreLimpio = nuevoPerfilEspecial.nombre.trim();
    const pinLimpio = nuevoPerfilEspecial.pinUsuario.trim();
    const rolElegido = nuevoPerfilEspecial.rolEspecial || 'Entrenador';

    if (nombreLimpio.length < 2) {
      alert('Escribe el nombre o seudónimo del perfil.');
      return;
    }
    if (pinLimpio.length < 4) {
      alert('Escribe una contraseña o PIN de al menos 4 caracteres.');
      return;
    }

    const idDoc = crearIdPerfil(nombreLimpio, '', '', rolElegido);
    const registroEspecial = {
      id: idDoc,
      nombre: nombreLimpio,
      correo: '',
      rol: rolElegido,
      categoria: rolElegido,
      dorsal: '',
      telefono: '',
      edad: '',
      foto: nuevoPerfilEspecial.foto || '',
      pinUsuario: pinLimpio,
      esReservaDirectiva: true,
      tipoSlot: rolElegido,
      actualizadoEn: serverTimestamp()
    };

    const claveNueva = obtenerClaveUnicaPerfil(registroEspecial);
    const nuevaLista = [
      registroEspecial,
      ...perfilesClub.filter((item) => item.id !== idDoc && obtenerClaveUnicaPerfil(item) !== claveNueva)
    ];
    guardarPerfilesLocal(nuevaLista);
    if (firebaseOk) {
      try {
        await setDoc(doc(db, 'perfiles', idDoc), registroEspecial, { merge: true });
      } catch {
      }
    }

    setNuevoPerfilEspecial({
      rolEspecial: '2º Entrenador',
      nombre: '',
      pinUsuario: '',
      foto: ''
    });
    alert(`Perfil de ${rolElegido} creado correctamente sin dorsal.`);
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem('cdra_sesion_activa');
    localStorage.removeItem('cdra_admin_activa');
    setSesionIniciada(false);
    setIsAdmin(false);
    setShowForm(false);
    setEditandoAvisoId(null);
    setForzarOnboarding(false);
    setModoRegistroJugador(false);
    setIdentificadorLoginInput('');
    setPinLoginInput('');
  };

  const handleAbrirEditarPerfil = () => {
    const dorsalActual = String(perfil.dorsal || '').trim();
    setFormNombre(perfil.nombre || '');
    setFormCorreo(perfil.correo || '');
    setFormRol(perfil.rol || 'Jugador');
    setFormCategoria(perfil.categoria || '');
    setFormDorsal(dorsalActual === '0' ? '' : dorsalActual);
    setFormTelefono(perfil.telefono || '');
    setFormEdad(perfil.edad || '');
    setFormFoto(perfil.foto || '');
    setFormPinNuevo(perfil.pinUsuario || '');
    setFormPinConfirm(perfil.pinUsuario || '');
    setForzarOnboarding(true);
  };

  const handleCambiarPinDirectiva = (e) => {
    e.preventDefault();
    if (pinDirActualInput !== pinDirectiva && pinDirActualInput !== PIN_DIRECTIVA_INICIAL) {
      alert('El PIN actual de directiva no es correcto');
      return;
    }
    if (pinDirNuevoInput.trim().length < 4) {
      alert('El nuevo PIN de directiva debe tener al menos 4 caracteres');
      return;
    }
    if (pinDirNuevoInput !== pinDirConfirmInput) {
      alert('La confirmación del nuevo PIN de directiva no coincide');
      return;
    }
    const nuevoPin = pinDirNuevoInput.trim();
    guardarLocalSeguro('cdra_pin_directiva', nuevoPin);
    setPinDirectiva(nuevoPin);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    alert('PIN de directiva actualizado correctamente');
  };

  const handleRestablecerPinDirectiva = () => {
    guardarLocalSeguro('cdra_pin_directiva', PIN_DIRECTIVA_INICIAL);
    setPinDirectiva(PIN_DIRECTIVA_INICIAL);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    alert(`PIN de directiva restablecido a ${PIN_DIRECTIVA_INICIAL}`);
  };

  const [nuevoAviso, setNuevoAviso] = useState({
    titulo: '',
    mensaje: '',
    urgente: false
  });

  useEffect(() => {
    if (!sesionIniciada) return;
    cargarDatosUnaVez(false, false);
  }, [sesionIniciada, cargarDatosUnaVez]);

  const toggleAdmin = () => {
    if (isAdmin) {
      localStorage.removeItem('cdra_admin_activa');
      setIsAdmin(false);
      setShowForm(false);
      setEditandoAvisoId(null);
      return;
    }
    const pin = window.prompt('Introduce el PIN de Directiva:');
    if (pin === null) return;
    if (pin === pinDirectiva || pin === PIN_DIRECTIVA_INICIAL) {
      if (pin === PIN_DIRECTIVA_INICIAL && pinDirectiva !== PIN_DIRECTIVA_INICIAL) {
        guardarLocalSeguro('cdra_pin_directiva', PIN_DIRECTIVA_INICIAL);
        setPinDirectiva(PIN_DIRECTIVA_INICIAL);
      }
      guardarLocalSeguro('cdra_admin_activa', '1');
      setIsAdmin(true);
    } else {
      alert('PIN de directiva incorrecto');
    }
  };

  const sumarGol = async (jugador, delta) => {
    if (!puedeGestionarAlaYGoles) return;
    const nuevosGoles = Math.max(0, Number(jugador.goles || 0) + delta);
    const actualizada = plantilla.map((j) => (j.id === jugador.id ? { ...j, goles: nuevosGoles } : j));
    guardarPlantillaLocal(actualizada);
    if (firebaseOk && !jugador.id.startsWith('p')) {
      try {
        await updateDoc(doc(db, 'plantilla', jugador.id), { goles: nuevosGoles });
      } catch {
      }
    }
  };

  const handleAddAviso = async (e) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      alert('Solo Directiva o un entrenador pueden publicar avisos.');
      return;
    }
    if (!nuevoAviso.titulo || !nuevoAviso.mensaje) return;

    const autorAviso = perfil.nombre || (isAdmin ? 'Directiva' : perfil.rol || 'Entrenador');
    const item = {
      ...nuevoAviso,
      autor: autorAviso,
      rolAutor: isAdmin ? 'Directiva' : (perfil.rol || 'Entrenador'),
      createdAt: serverTimestamp()
    };
    const idTemporal = `av_${Date.now()}`;
    avisosVistosRef.current.add(idTemporal);
    const actualizada = [{ id: idTemporal, ...item }, ...avisos];
    guardarAvisosLocal(actualizada);
    setShowForm(false);
    setNuevoAviso({ titulo: '', mensaje: '', urgente: false });

    if (firebaseOk) {
      try {
        const ref = await addDoc(collection(db, 'avisos'), item);
        avisosVistosRef.current.add(ref.id);
        guardarAvisosLocal(actualizada.map((a) => (a.id === idTemporal ? { ...a, id: ref.id } : a)));
      } catch {
      }
    }
  };

  const handleIniciarEdicionAviso = (aviso) => {
    if (!puedePublicarAvisos) return;
    setShowForm(false);
    setEditandoAvisoId(aviso.id);
    setFormEdicionAviso({
      titulo: aviso.titulo || '',
      mensaje: aviso.mensaje || '',
      urgente: Boolean(aviso.urgente)
    });
  };

  const handleCancelarEdicionAviso = () => {
    setEditandoAvisoId(null);
    setFormEdicionAviso({ titulo: '', mensaje: '', urgente: false });
  };

  const handleGuardarEdicionAviso = async (e, avisoId) => {
    e.preventDefault();
    if (!puedePublicarAvisos) {
      alert('Solo Directiva o un entrenador pueden editar avisos.');
      return;
    }
    const tituloLimpio = String(formEdicionAviso.titulo || '').trim();
    const mensajeLimpio = String(formEdicionAviso.mensaje || '').trim();
    if (!tituloLimpio || !mensajeLimpio) {
      alert('El título y el mensaje del aviso son obligatorios.');
      return;
    }

    const cambios = {
      titulo: tituloLimpio,
      mensaje: mensajeLimpio,
      urgente: Boolean(formEdicionAviso.urgente)
    };

    const actualizada = avisos.map((a) => (a.id === avisoId ? { ...a, ...cambios } : a));
    guardarAvisosLocal(actualizada);
    setEditandoAvisoId(null);
    setFormEdicionAviso({ titulo: '', mensaje: '', urgente: false });

    if (firebaseOk && !/^a\d+$/.test(String(avisoId || ''))) {
      try {
        await updateDoc(doc(db, 'avisos', avisoId), cambios);
      } catch {
      }
    }
  };

  const handleDelete = async (col, id) => {
    if (col === 'avisos' && editandoAvisoId === id) {
      handleCancelarEdicionAviso();
    }
    if (col === 'plantilla') {
      guardarPlantillaLocal(plantilla.filter((x) => x.id !== id));
    } else if (col === 'avisos') {
      guardarAvisosLocal(avisos.filter((x) => x.id !== id));
    } else if (col === 'perfiles') {
      const objetivo = perfilesClub.find((x) => x.id === id);
      const claveObjetivo = objetivo ? obtenerClaveUnicaPerfil(objetivo) : '';
      guardarPerfilesLocal(
        perfilesClub.filter(
          (x) => x.id !== id && (!claveObjetivo || obtenerClaveUnicaPerfil(x) !== claveObjetivo)
        )
      );
    }

    if (
      firebaseOk &&
      id &&
      !/^(demo|c|p|a|m)\d+$/.test(String(id)) &&
      !String(id).startsWith('demo_')
    ) {
      try {
        await deleteDoc(doc(db, col, String(id)));
      } catch {
      }
    }
  };

  const categoriasDisponibles = useMemo(() => {
    const vistas = new Set();
    const lista = [];
    for (const cat of CATEGORIAS_VISIBLES_CLUB) {
      const norm = normalizarCategoria(cat);
      if (norm && !vistas.has(norm) && !norm.startsWith('senior')) {
        vistas.add(norm);
        lista.push(cat);
      }
    }
    return lista;
  }, []);

  const goleadoresOrdenados = useMemo(
    () => [...plantilla].sort((a, b) => Number(b.goles || 0) - Number(a.goles || 0)),
    [plantilla]
  );

  const miIdPerfil = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
  const miClavePerfil = obtenerClaveUnicaPerfil({ ...perfil, id: miIdPerfil });

  const {
    directivasVisibles,
    entrenadoresVisibles,
    usuariosMasculinosOrdenados,
    usuariosFemeninosOrdenados,
    totalPerfilesVisibles
  } = useMemo(() => {
    const mapa = new Map();
    for (const p of deduplicarPerfilesLista(perfilesClub)) {
      if (p.nombre || p.dorsal || p.foto || p.rol) {
        mapa.set(obtenerClaveUnicaPerfil(p), p);
      }
    }
    if (perfil.nombre || perfil.dorsal || perfil.foto || perfil.rol) {
      const dorsalPerfil = String(perfil.dorsal || '').trim();
      const perfilActualObj = {
        id: miIdPerfil,
        nombre: perfil.nombre || 'Sin nombre',
        correo: perfil.correo || '',
        rol: perfil.rol || 'Jugador',
        categoria: esRolSinDorsal(perfil.rol) ? (perfil.rol || 'Entrenador') : (perfil.categoria || 'Sin categoría'),
        dorsal: (esRolSinDorsal(perfil.rol) || dorsalPerfil === '0') ? '' : dorsalPerfil,
        telefono: limpiarTelefono(perfil.telefono || ''),
        edad: esRolSinDorsal(perfil.rol) ? '' : normalizarEdad(perfil.edad || ''),
        foto: perfil.foto || '',
        esReservaDirectiva: Boolean(perfil.esReservaDirectiva)
      };
      const prev = mapa.get(miClavePerfil);
      mapa.set(miClavePerfil, {
        ...(prev || {}),
        ...perfilActualObj,
        foto: perfilActualObj.foto || prev?.foto || ''
      });
    }

    const todos = Array.from(mapa.values());
    const directivas = todos.filter((item) => esDirectiva(item));
    const entrenadores = todos.filter((item) => !esDirectiva(item) && esStaffPrioritario(item));
    const restoUsuarios = todos.filter((item) => !esDirectiva(item) && !esStaffPrioritario(item));

    const femeninos = restoUsuarios
      .filter((item) => esPerfilFemenino(item))
      .sort((a, b) =>
        String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', {
          sensitivity: 'base'
        })
      );

    const masculinos = restoUsuarios
      .filter((item) => !esPerfilFemenino(item))
      .sort((a, b) =>
        String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', {
          sensitivity: 'base'
        })
      );

    return {
      directivasVisibles: directivas,
      entrenadoresVisibles: entrenadores,
      usuariosMasculinosOrdenados: masculinos,
      usuariosFemeninosOrdenados: femeninos,
      totalPerfilesVisibles: todos.length
    };
  }, [perfilesClub, perfil, miIdPerfil, miClavePerfil]);

  const usuariosPorGeneroActual =
    generoPerfilesTab === 'femenina'
      ? usuariosFemeninosOrdenados
      : usuariosMasculinosOrdenados;

  const renderSelectorCategorias = () => (
    <div className="category-bar">
      {categoriasDisponibles.map((cat) => {
        const activa = normalizarCategoria(categoriaActiva) === normalizarCategoria(cat);
        return (
          <button
            key={cat}
            type="button"
            className={`subtab category-pill ${activa ? 'active' : ''}`}
            onClick={() => seleccionarCategoria(cat)}
          >
            <TextoConSignoGenero texto={cat} />
          </button>
        );
      })}
    </div>
  );

  const renderFilaPerfil = (item) => {
    const esEspecialItem = esRolSinDorsal(item.rol);
    const dorsalItem = String(item.dorsal || '').trim();
    const telefonoItem = limpiarTelefono(item.telefono || '');
    const edadItem = normalizarEdad(item.edad || '');
    const esUsuarioActual = obtenerClaveUnicaPerfil(item) === miClavePerfil;
    return (
      <div key={obtenerClaveUnicaPerfil(item)} className="card player-row">
        <div className="player-info">
          <div className="player-avatar-col">
            <AvatarCircular src={item.foto} alt={item.nombre} letra={item.nombre?.[0] || 'U'} tamano={46} />
            {!esEspecialItem && dorsalItem && dorsalItem !== '0' && (
              <span className="player-dorsal-label">#{dorsalItem}</span>
            )}
          </div>
          <div>
            <div className="player-name">
              {item.nombre} {esUsuarioActual ? '(Tú)' : ''}
            </div>
            <div className="player-sub">
              {esEspecialItem ? (
                <TextoConSignoGenero texto={item.categoria || item.rol} />
              ) : (
                <>
                  {item.rol} · <TextoConSignoGenero texto={item.categoria || 'Sin categoría'} />
                  {edadItem ? ` · ${edadItem} años` : ''}
                </>
              )}
            </div>
            {puedeVerTelefonosPrivados && !esEspecialItem && telefonoItem && (
              <div className="player-phone">
                <a href={`tel:${telefonoItem}`} className="player-phone-link">
                  <Phone size={12} /> {telefonoItem}
                </a>
              </div>
            )}
          </div>
        </div>
        {isAdmin && (
          <button className="btn-danger" onClick={() => handleDelete('perfiles', item.id)}>
            <Trash2 size={14} />
          </button>
        )}
      </div>
    );
  };

  const perfilesEspecialesCreados = deduplicarPerfilesLista(
    perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
  );

  if (!sesionIniciada) {
    return (
      <div>
        <header className="header">
          {escudoCargado ? (
            <img
              src="/escudo.png"
              alt={`Escudo ${NOMBRE_CLUB_APP}`}
              className="escudo-img"
              onError={() => setEscudoCargado(false)}
            />
          ) : (
            <div className="badge-escudo">CDRA</div>
          )}
          <div className="header-content">
            <h1>{NOMBRE_CLUB_APP}</h1>
            <p>Picanya Fútbol Sala · Acceso del Club</p>
          </div>
        </header>

        <main className="container">
          {!modoRegistroJugador ? (
            <form className="card auth-card" onSubmit={handleIniciarSesion}>
              <div className="section-title">
                <Lock size={19} /> Iniciar Sesión
              </div>
              <p className="auth-help">
                Entra con tu <strong>nombre o seudónimo</strong> y tu <strong>contraseña / PIN</strong> (o usa el PIN inicial <strong>1234</strong> para configurar un perfil nuevo).
              </p>
              <input
                type="text"
                placeholder="Nombre o seudónimo *"
                className="auth-input auth-input-lg"
                value={identificadorLoginInput}
                onChange={(e) => setIdentificadorLoginInput(e.target.value)}
              />
              <input
                type="password"
                placeholder="Contraseña o PIN * (inicio: 1234)"
                className="auth-input auth-input-lg"
                value={pinLoginInput}
                onChange={(e) => setPinLoginInput(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => {
                  setModoRegistroJugador(true);
                  setFormNombre('');
                  setFormDorsal('');
                  setFormCategoria('');
                  setFormTelefono('');
                  setFormEdad('');
                  setFormFoto('');
                  setFormPinNuevo('');
                  setFormPinConfirm('');
                }}
              >
                <UserPlus size={14} /> Registrarse como Jugador
              </button>
            </form>
          ) : (
            <form className="card auth-card auth-card-register" onSubmit={handleGuardarConfiguracionObligatoria}>
              <div className="section-title">
                <UserPlus size={19} /> Registro de Jugador
              </div>
              <p className="auth-note">
                Los campos con * son obligatorios. La foto es <strong>opcional</strong>. Tu teléfono solo será visible para Directiva y entrenadores.
              </p>

              <div className="avatar-upload-box">
                <AvatarCircular
                  src={formFoto}
                  alt="Vista previa"
                  letra={formNombre?.[0] || 'J'}
                  tamano={72}
                />
                <div className="avatar-dorsal-preview">
                  Dorsal: #{formDorsal || '-'}
                </div>
                <label className="btn-primary file-upload-label">
                  <Camera size={15} /> Subir foto (opcional)
                  <input
                    type="file"
                    accept="image/*"
                    className="file-input-hidden"
                    onChange={(e) => procesarFotoCircular(e.target.files[0], (dataUrl) => setFormFoto(dataUrl))}
                  />
                </label>
              </div>

              <div className="field-group">
                <label className="field-label">Nombre o seudónimo *</label>
                <input
                  className="field-input"
                  placeholder="Ej. Dani o Daniel López *"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Número de dorsal *</label>
                <input
                  className="field-input"
                  placeholder="Ej. 10 *"
                  value={formDorsal}
                  onChange={(e) => setFormDorsal(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Edad *</label>
                <input
                  type="number"
                  min="1"
                  max="99"
                  className="field-input"
                  placeholder="Ej. 16 *"
                  value={formEdad}
                  onChange={(e) => setFormEdad(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Teléfono de contacto (ficha del club) *</label>
                <input
                  type="tel"
                  className="field-input"
                  placeholder="Ej. 600123456 *"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Equipo / Categoría *</label>
                <SelectorCategoriaYGenero
                  valorActual={formCategoria}
                  onChangeValor={(val) => setFormCategoria(val)}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Contraseña / PIN personal (mín. 4 caracteres) *</label>
                <input
                  type="password"
                  className="field-input"
                  placeholder="Tu contraseña o PIN *"
                  value={formPinNuevo}
                  onChange={(e) => setFormPinNuevo(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar contraseña / PIN *</label>
                <input
                  type="password"
                  className="field-input"
                  placeholder="Repite tu contraseña o PIN *"
                  value={formPinConfirm}
                  onChange={(e) => setFormPinConfirm(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary">Completar Registro y Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => setModoRegistroJugador(false)}
              >
                Volver a Iniciar Sesión
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  if (forzarOnboarding || (!sinDorsalUsuarioActual && !perfilJugadorCompleto(perfil))) {
    const editandoEspecial = esRolSinDorsal(formRol);
    return (
      <div>
        <header className="header">
          {escudoCargado ? (
            <img
              src="/escudo.png"
              alt={`Escudo ${NOMBRE_CLUB_APP}`}
              className="escudo-img"
              onError={() => setEscudoCargado(false)}
            />
          ) : (
            <div className="badge-escudo">CDRA</div>
          )}
          <div className="header-content">
            <h1>{NOMBRE_CLUB_APP}</h1>
            <div className="header-actions">
              <button type="button" className="admin-btn" onClick={handleCerrarSesion}>
                <LogOut size={14} /> Salir
              </button>
            </div>
            <p className="header-usuario">
              {editandoEspecial ? `Perfil de ${formRol}` : 'Configuración del jugador'}
            </p>
          </div>
        </header>

        <main className="container">
          <form className="card onboarding-form" onSubmit={handleGuardarConfiguracionObligatoria}>
            <div className="section-title">
              <KeyRound size={19} /> {editandoEspecial ? `Editar Perfil (${formRol})` : 'Completa tu Perfil de Jugador'}
            </div>

            <div className="avatar-upload-box">
              <AvatarCircular
                src={formFoto}
                alt="Vista previa"
                letra={formNombre?.[0] || 'U'}
                tamano={72}
              />
              {!editandoEspecial && (
                <div className="avatar-dorsal-preview">
                  Dorsal: #{formDorsal || '-'}
                </div>
              )}
              <label className="btn-primary file-upload-label">
                <Camera size={15} /> Subir foto (opcional)
                <input
                  type="file"
                  accept="image/*"
                  className="file-input-hidden"
                  onChange={(e) => procesarFotoCircular(e.target.files[0], (dataUrl) => setFormFoto(dataUrl))}
                />
              </label>
            </div>

            <div className="field-group">
              <label className="field-label">Nombre o seudónimo *</label>
              <input
                className="field-input"
                placeholder="Nombre o seudónimo *"
                value={formNombre}
                onChange={(e) => setFormNombre(e.target.value)}
                required
              />
            </div>

            {!editandoEspecial && (
              <>
                <div className="field-group">
                  <label className="field-label">Número de dorsal *</label>
                  <input
                    className="field-input"
                    placeholder="Ej. 10 *"
                    value={formDorsal}
                    onChange={(e) => setFormDorsal(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Edad *</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    className="field-input"
                    placeholder="Ej. 16 *"
                    value={formEdad}
                    onChange={(e) => setFormEdad(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Teléfono de contacto (ficha del club) *</label>
                  <input
                    type="tel"
                    className="field-input"
                    placeholder="Ej. 600123456 *"
                    value={formTelefono}
                    onChange={(e) => setFormTelefono(e.target.value)}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label">Equipo / Categoría *</label>
                  <SelectorCategoriaYGenero
                    valorActual={formCategoria}
                    onChangeValor={(val) => setFormCategoria(val)}
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label">Contraseña / PIN personal (mín. 4, distinto de 1234) *</label>
              <input
                type="password"
                className="field-input"
                placeholder="Nueva contraseña o PIN *"
                value={formPinNuevo}
                onChange={(e) => setFormPinNuevo(e.target.value)}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label">Confirmar contraseña / PIN *</label>
              <input
                type="password"
                className="field-input"
                placeholder="Repite tu contraseña o PIN *"
                value={formPinConfirm}
                onChange={(e) => setFormPinConfirm(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-primary">Guardar y Entrar a la App</button>
          </form>
        </main>
      </div>
    );
  }

  const dorsalCabecera = String(perfil?.dorsal || '').trim();
  const mostrarDorsalCabecera = !sinDorsalUsuarioActual && dorsalCabecera !== '' && dorsalCabecera !== '0';
  const etiquetaUsuarioCabecera = formatearEtiquetaUsuarioCabecera(
    perfil,
    mostrarDorsalCabecera,
    dorsalCabecera
  );

  return (
    <div>
      <header className="header">
        {escudoCargado ? (
          <img
            src="/escudo.png"
            alt={`Escudo ${NOMBRE_CLUB_APP}`}
            className="escudo-img"
            onError={() => setEscudoCargado(false)}
          />
        ) : (
          <div className="badge-escudo">CDRA</div>
        )}

        <div className="header-content">
          <h1>{NOMBRE_CLUB_APP}</h1>

          <div className="header-actions">
            <button
              type="button"
              className="admin-btn"
              title="Actualizar datos desde Firebase"
              onClick={() => cargarDatosUnaVez(true, true)}
              disabled={refrescandoDatos}
            >
              <RefreshCw size={14} /> {refrescandoDatos ? '...' : 'Sync'}
            </button>
            <button
              type="button"
              className="admin-btn"
              onClick={() => {
                setTab('perfil');
                setShowForm(false);
                setEditandoAvisoId(null);
              }}
            >
              <User size={14} /> Perfil
            </button>
            <button
              type="button"
              className={`admin-btn ${isAdmin ? 'active' : ''}`}
              onClick={toggleAdmin}
            >
              {isAdmin ? <Unlock size={14} /> : <Lock size={14} />}
              {isAdmin ? 'Directiva' : 'PIN'}
            </button>
          </div>

          <p className="header-usuario">{etiquetaUsuarioCabecera}</p>
        </div>
      </header>

      <main className="container">
        {alertaAvisoEntrante && (
          <div className={`card alert-banner ${alertaAvisoEntrante.urgente ? 'is-urgent' : 'is-normal'}`}>
            <div className="alert-banner-top">
              <span className={`tag ${alertaAvisoEntrante.urgente ? 'urgent' : ''}`}>
                {alertaAvisoEntrante.urgente ? '🚨 Aviso Urgente' : '🔔 Nuevo Aviso del Club'}
              </span>
              <button
                type="button"
                className="alert-banner-close"
                onClick={() => setAlertaAvisoEntrante(null)}
              >
                ✕
              </button>
            </div>
            <div className="alert-banner-title">{alertaAvisoEntrante.titulo}</div>
            <div className="alert-banner-body">{alertaAvisoEntrante.mensaje}</div>
            <div className="alert-banner-author">
              Publicado por {alertaAvisoEntrante.autor}
            </div>
          </div>
        )}

        {tab === 'partidos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Calendar size={19} /> Partidos y Asistencia</h2>
            </div>

            {renderSelectorCategorias()}

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'por-jugar' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('por-jugar')}
              >
                Por jugar
              </button>
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'jugados' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('jugados')}
              >
                Jugados
              </button>
            </div>

            {(() => {
              const listaSegura = Array.isArray(partidosLista) ? partidosLista : [];
              const filtrados = listaSegura.filter(
                (pt) =>
                  pt &&
                  typeof pt === 'object' &&
                  normalizarCategoria(pt.categoria || '') === normalizarCategoria(categoriaActiva || '') &&
                  String(pt.estado || '') === partidosSubtab
              );
              const claveUsr = miClavePerfil || 'usuario_actual';

              if (filtrados.length === 0) {
                return (
                  <div className="card empty-state-card">
                    No hay partidos {partidosSubtab === 'por-jugar' ? 'por jugar' : 'jugados'} en{' '}
                    <TextoConSignoGenero texto={categoriaActiva} />.
                  </div>
                );
              }

              return filtrados.map((pt, idx) => {
                const asistenciaObj =
                  pt?.asistencia && typeof pt.asistencia === 'object' ? pt.asistencia : {};
                const miEstadoAsis = asistenciaObj?.[claveUsr]?.estado || '';
                const confirmadosCount = Object.values(asistenciaObj).filter(
                  (v) => v && typeof v === 'object' && v.estado === 'si'
                ).length;
                const condicionSegura = String(pt?.condicion || 'Local');
                const rivalSeguro = String(pt?.rival || 'Rival por confirmar');
                const fechaSegura = String(pt?.fecha || 'Por confirmar');
                const horaSegura = String(pt?.hora || 'Por confirmar');
                const pabellonSegura = String(pt?.pabellon || 'Por confirmar');
                const resultadoSeguro = String(pt?.resultado || '');

                return (
                  <div key={pt?.id || `pt_${idx}`} className="card">
                    <div className="aviso-card-top">
                      <span className="tag">
                        {condicionSegura} · <TextoConSignoGenero texto={pt?.categoria || categoriaActiva} />
                      </span>
                      {partidosSubtab === 'jugados' && resultadoSeguro && (
                        <span className="tag result">{resultadoSeguro}</span>
                      )}
                    </div>
                    <h3 className="aviso-heading">
                      {condicionSegura === 'Descanso' || rivalSeguro === 'Descansa'
                        ? `Descansa · ${NOMBRE_CLUB_APP}`
                        : condicionSegura === 'Local'
                        ? `${NOMBRE_CLUB_APP} vs ${rivalSeguro}`
                        : `${rivalSeguro} vs ${NOMBRE_CLUB_APP}`}
                    </h3>
                    <p className="aviso-body">
                      📅 {fechaSegura}{horaSegura && horaSegura !== 'Por confirmar' ? ` · 🕒 ${horaSegura}` : ''} · 📍 {pabellonSegura}
                    </p>
                    {partidosSubtab === 'por-jugar' && (
                      <div className="edit-aviso-actions" style={{ marginTop: 10 }}>
                        <button
                          type="button"
                          className={`btn-rsvp ${miEstadoAsis === 'si' ? 'yes active' : ''}`}
                          onClick={() => marcarAsistenciaPartido(pt.id, 'si')}
                        >
                          Asisto
                        </button>
                        <button
                          type="button"
                          className={`btn-rsvp ${miEstadoAsis === 'no' ? 'active' : ''}`}
                          onClick={() => marcarAsistenciaPartido(pt.id, 'no')}
                        >
                          No asisto
                        </button>
                        <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 'auto' }}>
                          Confirmados: {confirmadosCount}
                        </span>
                      </div>
                    )}
                  </div>
                );
              });
            })()}
          </div>
        )}

        {tab === 'liga' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Trophy size={19} /> Clasificación y Goles</h2>
            </div>

            {ligaSubtab === 'tabla' && renderSelectorCategorias()}

            <div className="subtabs">
              <button className={`subtab ${ligaSubtab === 'tabla' ? 'active' : ''}`} onClick={() => setLigaSubtab('tabla')}>
                Tabla de Liga
              </button>
              <button className={`subtab ${ligaSubtab === 'goles' ? 'active' : ''}`} onClick={() => setLigaSubtab('goles')}>
                Pichichi / Goles
              </button>
            </div>

            {ligaSubtab === 'tabla' && (
              <div className="card empty-state-card">
                Clasificación de <TextoConSignoGenero texto={categoriaActiva} /> vacía y lista para configurar desde cero.
              </div>
            )}

            {ligaSubtab === 'goles' && (
              <div>
                {goleadoresOrdenados.map((j, idx) => (
                  <div key={j.id} className="card player-row">
                    <div className="player-info">
                      <div className="player-avatar-col">
                        <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                        {j.dorsal && j.dorsal !== '0' && (
                          <span className="player-dorsal-label">#{j.dorsal}</span>
                        )}
                      </div>
                      <div>
                        <div className="player-name">
                          {idx + 1}º · {j.nombre}
                        </div>
                        <div className="player-sub">
                          <TextoConSignoGenero texto={j.categoria} />
                          {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="goal-controls">
                      <span className="tag result"><Award size={12} className="goal-award-icon" /> {j.goles || 0}</span>
                      {puedeGestionarAlaYGoles && (
                        <>
                          <button className="btn-rsvp" onClick={() => sumarGol(j, -1)}>-</button>
                          <button className="btn-rsvp yes" onClick={() => sumarGol(j, 1)}>+</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'plantilla' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Shield size={19} /> Equipos y Plantilla</h2>
            </div>

            {plantilla.map((j) => {
              const telJugador = limpiarTelefono(j.telefono || '');
              const edadJugador = normalizarEdad(j.edad || '');
              return (
                <div key={j.id} className="card player-row">
                  <div className="player-info">
                    <div className="player-avatar-col">
                      <AvatarCircular src={j.foto} alt={j.nombre} letra={j.nombre?.[0] || 'J'} tamano={46} />
                      {j.dorsal && j.dorsal !== '0' && (
                        <span className="player-dorsal-label">#{j.dorsal}</span>
                      )}
                    </div>
                    <div>
                      <div className="player-name">{j.nombre}</div>
                      <div className="player-sub">
                        <TextoConSignoGenero texto={j.categoria} />
                        {edadJugador ? ` · ${edadJugador} años` : ''}
                        {puedeGestionarAlaYGoles && j.posicion && j.posicion !== 'Sin asignar' ? ` · ${j.posicion}` : ''}
                        {puedeGestionarAlaYGoles ? ` · ${j.goles || 0} goles` : ''}
                      </div>
                      {puedeVerTelefonosPrivados && telJugador && (
                        <div className="player-phone">
                          <a href={`tel:${telJugador}`} className="player-phone-link">
                            <Phone size={12} /> {telJugador}
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                  {isAdmin && (
                    <button className="btn-danger" onClick={() => handleDelete('plantilla', j.id)}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'avisos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Bell size={19} /> Club y Avisos</h2>
              <div className="section-header-actions">
                {permisoNotifMovil !== 'granted' && (
                  <button type="button" className="btn-rsvp" onClick={solicitarPermisoNotificacionesMovil}>
                    <Bell size={14} /> Activar alertas móvil
                  </button>
                )}
                {puedePublicarAvisos && avisosSubtab === 'avisos' && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setShowForm(!showForm);
                      setEditandoAvisoId(null);
                    }}
                  >
                    + Aviso
                  </button>
                )}
              </div>
            </div>

            <div className="subtabs">
              <button className={`subtab ${avisosSubtab === 'avisos' ? 'active' : ''}`} onClick={() => setAvisosSubtab('avisos')}>
                Avisos
              </button>
              <button className={`subtab ${avisosSubtab === 'pistas' ? 'active' : ''}`} onClick={() => setAvisosSubtab('pistas')}>
                Pabellones, Horarios y Redes
              </button>
            </div>

            {avisosSubtab === 'avisos' && (
              <>
                {puedePublicarAvisos && showForm && (
                  <form className="form-box" onSubmit={handleAddAviso}>
                    <input placeholder="Título del aviso *" required value={nuevoAviso.titulo} onChange={(e) => setNuevoAviso({ ...nuevoAviso, titulo: e.target.value })} />
                    <textarea rows="3" placeholder="Mensaje para jugadores y familias *" required value={nuevoAviso.mensaje} onChange={(e) => setNuevoAviso({ ...nuevoAviso, mensaje: e.target.value })} />
                    <label className="checkbox-inline">
                      <input type="checkbox" className="checkbox-auto" checked={nuevoAviso.urgente} onChange={(e) => setNuevoAviso({ ...nuevoAviso, urgente: e.target.checked })} />
                      Marcar como Urgente
                    </label>
                    <button type="submit" className="btn-primary">Publicar Aviso</button>
                  </form>
                )}

                {avisos.map((a) => {
                  const estaEditando = editandoAvisoId === a.id && puedePublicarAvisos;
                  return (
                    <div key={a.id} className="card">
                      {estaEditando ? (
                        <form
                          onSubmit={(e) => handleGuardarEdicionAviso(e, a.id)}
                          className="edit-aviso-form"
                        >
                          <div className="edit-aviso-title">
                            Editar aviso
                          </div>
                          <input
                            placeholder="Título del aviso *"
                            className="field-input"
                            value={formEdicionAviso.titulo}
                            onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, titulo: e.target.value })}
                            required
                          />
                          <textarea
                            rows="3"
                            placeholder="Mensaje para jugadores y familias *"
                            className="field-input"
                            value={formEdicionAviso.mensaje}
                            onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, mensaje: e.target.value })}
                            required
                          />
                          <label className="checkbox-inline">
                            <input
                              type="checkbox"
                              className="checkbox-auto"
                              checked={formEdicionAviso.urgente}
                              onChange={(e) => setFormEdicionAviso({ ...formEdicionAviso, urgente: e.target.checked })}
                            />
                            Marcar como Urgente
                          </label>
                          <div className="edit-aviso-actions">
                            <button type="submit" className="btn-primary">
                              Guardar cambios
                            </button>
                            <button
                              type="button"
                              className="btn-rsvp"
                              onClick={handleCancelarEdicionAviso}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="aviso-card-top">
                            <span className={`tag ${a.urgente ? 'urgent' : ''}`}>
                              {a.urgente ? 'Urgente' : 'Comunicado'}
                            </span>
                            {(puedePublicarAvisos || isAdmin) && (
                              <div className="aviso-card-actions">
                                {puedePublicarAvisos && (
                                  <button
                                    type="button"
                                    className="btn-rsvp"
                                    title="Editar aviso"
                                    onClick={() => handleIniciarEdicionAviso(a)}
                                  >
                                    <Pencil size={13} /> Editar
                                  </button>
                                )}
                                {isAdmin && (
                                  <button className="btn-danger" onClick={() => handleDelete('avisos', a.id)}>
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <h3 className="aviso-heading">{a.titulo}</h3>
                          <p className="aviso-body">{a.mensaje}</p>
                        </>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {avisosSubtab === 'pistas' && (
              <div>
                <div className="card">
                  <div className="info-card-title">
                    Redes Sociales del Club
                  </div>
                  <div className="info-card-sub">
                    Sigue toda la actividad, fotos y resultados oficiales
                  </div>
                  <div className="social-links-stack">
                    {REDES_SOCIALES_CLUB.map((red) => (
                      <a
                        key={red.nombre}
                        href={red.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary social-link-btn"
                        style={{ backgroundColor: red.color }}
                      >
                        <span>
                          <TextoConSignoGenero texto={red.nombre} />
                        </span>
                        <ExternalLink size={14} />
                      </a>
                    ))}
                  </div>
                </div>

                {PABELLONES.map((pb) => (
                  <div key={pb.nombre} className="card">
                    <div className="info-card-title">{pb.nombre}</div>
                    <div className="info-card-sub">{pb.zona}</div>
                    <a
                      href={pb.mapa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary maps-link-btn"
                    >
                      <Navigation size={14} /> Abrir en Maps
                    </a>
                  </div>
                ))}

                {ENTRENOS.map((en) => (
                  <div key={en.categoria} className="card">
                    <div className="training-cat">
                      <TextoConSignoGenero texto={en.categoria} />
                    </div>
                    <div className="training-days">{en.dias}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'perfil' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><User size={19} /> Mi Perfil y Usuarios</h2>
              <button type="button" className="btn-rsvp" onClick={handleCerrarSesion}>
                <LogOut size={14} /> Cerrar sesión
              </button>
            </div>

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${perfilSubtab === 'mi-perfil' ? 'active' : ''}`}
                onClick={() => setPerfilSubtab('mi-perfil')}
              >
                Mi perfil
              </button>
              <button
                type="button"
                className={`subtab ${perfilSubtab === 'usuarios' ? 'active' : ''}`}
                onClick={() => {
                  setPerfilSubtab('usuarios');
                  cargarPerfilesSiToca(true);
                }}
              >
                Usuarios del club ({totalPerfilesVisibles})
              </button>
            </div>

            {perfilSubtab === 'mi-perfil' && (
              <div>
                <TarjetaMiPerfil
                  perfil={perfil}
                  sinDorsalUsuarioActual={sinDorsalUsuarioActual}
                  handleAbrirEditarPerfil={handleAbrirEditarPerfil}
                />

                {isAdmin && (
                  <div className="card form-box">
                    <div className="info-card-title">
                      Perfiles especiales sin dorsal ({perfilesEspecialesCreados.length}/{MAX_PERFILES_ESPECIALES_DIRECTIVA})
                    </div>
                    <div className="info-card-sub">
                      Crea hasta 4 perfiles de entrenadores o reservas de directiva sin número de dorsal.
                    </div>
                    <form onSubmit={handleCrearPerfilEspecialDirectiva} className="edit-aviso-form">
                      <select
                        className="field-input"
                        value={nuevoPerfilEspecial.rolEspecial}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, rolEspecial: e.target.value })
                        }
                      >
                        {ROLES_ESPECIALES_DIRECTIVA.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <input
                        className="field-input"
                        placeholder="Nombre o seudónimo *"
                        value={nuevoPerfilEspecial.nombre}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, nombre: e.target.value })
                        }
                        required
                      />
                      <input
                        type="password"
                        className="field-input"
                        placeholder="Contraseña o PIN (mín. 4) *"
                        value={nuevoPerfilEspecial.pinUsuario}
                        onChange={(e) =>
                          setNuevoPerfilEspecial({ ...nuevoPerfilEspecial, pinUsuario: e.target.value })
                        }
                        required
                      />
                      <button type="submit" className="btn-primary">
                        Crear perfil especial
                      </button>
                    </form>
                  </div>
                )}

                {isAdmin && (
                  <form className="card form-box" onSubmit={handleCambiarPinDirectiva}>
                    <div className="info-card-title">Seguridad de Directiva</div>
                    <div className="info-card-sub">
                      Cambia el PIN de acceso de Directiva cuando lo necesites.
                    </div>
                    <input
                      type="password"
                      className="field-input"
                      placeholder="PIN actual de directiva *"
                      value={pinDirActualInput}
                      onChange={(e) => setPinDirActualInput(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      className="field-input"
                      placeholder="Nuevo PIN de directiva (mín. 4) *"
                      value={pinDirNuevoInput}
                      onChange={(e) => setPinDirNuevoInput(e.target.value)}
                      required
                    />
                    <input
                      type="password"
                      className="field-input"
                      placeholder="Confirmar nuevo PIN de directiva *"
                      value={pinDirConfirmInput}
                      onChange={(e) => setPinDirConfirmInput(e.target.value)}
                      required
                    />
                    <div className="edit-aviso-actions">
                      <button type="submit" className="btn-primary">
                        Guardar nuevo PIN
                      </button>
                      <button
                        type="button"
                        className="btn-rsvp"
                        onClick={handleRestablecerPinDirectiva}
                      >
                        Restablecer ({PIN_DIRECTIVA_INICIAL})
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {perfilSubtab === 'usuarios' && (
              <div>
                {directivasVisibles.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="info-card-title" style={{ marginBottom: 6 }}>
                      Directiva
                    </div>
                    {directivasVisibles.map((item) => renderFilaPerfil(item))}
                  </div>
                )}

                {entrenadoresVisibles.length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div className="info-card-title" style={{ marginBottom: 6 }}>
                      Cuerpo técnico y perfiles especiales
                    </div>
                    {entrenadoresVisibles.map((item) => renderFilaPerfil(item))}
                  </div>
                )}

                <div className="subtabs">
                  <button
                    type="button"
                    className={`subtab ${generoPerfilesTab === 'masculina' ? 'active' : ''}`}
                    onClick={() => setGeneroPerfilesTab('masculina')}
                  >
                    Masculina ♂ ({usuariosMasculinosOrdenados.length})
                  </button>
                  <button
                    type="button"
                    className={`subtab ${generoPerfilesTab === 'femenina' ? 'active' : ''}`}
                    onClick={() => setGeneroPerfilesTab('femenina')}
                  >
                    Femenina ♀ ({usuariosFemeninosOrdenados.length})
                  </button>
                </div>

                {usuariosPorGeneroActual.length === 0 ? (
                  <div className="card empty-state-card">
                    No hay perfiles registrados en esta sección.
                  </div>
                ) : (
                  usuariosPorGeneroActual.map((item) => renderFilaPerfil(item))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Calendar />
          Partidos
        </button>
        <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Trophy />
          Liga/Goles
        </button>
        <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Shield />
          Plantilla
        </button>
        <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}>
          <Bell />
          Avisos
        </button>
      </nav>
    </div>
  );
}
