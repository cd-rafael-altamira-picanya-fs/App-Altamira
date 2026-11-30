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
const CLAVE_STORAGE_PARTIDOS = 'cdra_partidos_local_ffcv_v3';

const URLS_FFCV_POR_CATEGORIA = {
  'Benjamín ♂':
    'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614%26returnTo%3Dhttps%253A%252F%252Fffcv.es%252Fcompeticiones%252Fequipos%252Fequipo.php%253Fcod_equipo%253D26848%2526returnTo%253Dhttps%25253A%25252F%25252Fffcv.es%25252Fcompeticiones%25252Fapi%25252Fclubes%25252Fclub.php%25253Fcod_club%25253D2614'
};
const URL_FFCV_EQUIPO = URLS_FFCV_POR_CATEGORIA['Benjamín ♂'];
const ENDPOINT_SINCRONIZAR_PARTIDOS = '/api/sincronizar-partidos';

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

function clavePartido(pt, categoriaRespaldo = 'Benjamín ♂') {
  if (pt?.id) return String(pt.id).trim();
  const cat = normalizarCategoria(pt?.categoria || categoriaRespaldo);
  const fecha = String(pt?.fecha || '').trim();
  const rival = slugBase(pt?.rival || '');
  return `pt_${cat}_${fecha}_${rival}`;
}

function esMarcadorValidoPartido(resStr) {
  const limpio = String(resStr || '').trim();
  if (!limpio) return false;
  if (limpio.toLowerCase() === 'descansa') return true;
  return /^\d+\s*-\s*\d+$/.test(limpio);
}

function normalizarListaPersonasActa(lista) {
  if (!Array.isArray(lista)) return [];
  return lista
    .map((p) => {
      if (!p || typeof p !== 'object') return null;
      const nombre = String(p.nombre || '').trim();
      const posicion = String(p.posicion || p.rol || '').trim();
      const dorsal = String(p.dorsal || '').trim();
      const badge = String(p.badge || '').trim();
      const badgeColor = String(p.badgeColor || '').trim();
      const foto = String(p.foto || '').trim();
      if (!nombre && !posicion && !dorsal) return null;
      return {
        nombre,
        posicion,
        dorsal,
        ...(badge ? { badge } : {}),
        ...(badgeColor ? { badgeColor } : {}),
        foto
      };
    })
    .filter(Boolean);
}

function normalizarPlantillaPartido(rawPlantilla) {
  if (!rawPlantilla || typeof rawPlantilla !== 'object') return null;
  const guardametas = normalizarListaPersonasActa(rawPlantilla.guardametas);
  const cierres = normalizarListaPersonasActa(rawPlantilla.cierres);
  const alas = normalizarListaPersonasActa(rawPlantilla.alas);
  const pivots = normalizarListaPersonasActa(rawPlantilla.pivots);
  const otrosTecnicos = normalizarListaPersonasActa(rawPlantilla.otrosTecnicos);
  const delegados = normalizarListaPersonasActa(rawPlantilla.delegados);
  const titulares = normalizarListaPersonasActa(rawPlantilla.titulares);
  const suplentes = normalizarListaPersonasActa(rawPlantilla.suplentes);
  const cuerpoTecnico = normalizarListaPersonasActa(rawPlantilla.cuerpoTecnico);

  const totalItems =
    guardametas.length +
    cierres.length +
    alas.length +
    pivots.length +
    otrosTecnicos.length +
    delegados.length +
    titulares.length +
    suplentes.length +
    cuerpoTecnico.length;

  if (totalItems === 0) return null;

  return {
    sistema: String(rawPlantilla.sistema || '1-1-2-1').trim(),
    guardametas,
    cierres,
    alas,
    pivots,
    otrosTecnicos,
    delegados,
    titulares,
    suplentes,
    cuerpoTecnico
  };
}

function fusionarPartidosFfcv(actuales, entrantes, categoriaActiva) {
  const listaActual = Array.isArray(actuales) ? actuales : [];
  const listaEntrante = Array.isArray(entrantes) ? entrantes : [];

  const mapaActual = new Map();
  for (const pt of listaActual) {
    if (!pt || typeof pt !== 'object') continue;
    mapaActual.set(clavePartido(pt, categoriaActiva), pt);
  }

  let nuevosCount = 0;
  let pasadosAJugadosCount = 0;
  const vistos = new Set();
  const fusion = [];

  for (const raw of listaEntrante) {
    if (!raw || typeof raw !== 'object') continue;
    const cat = raw.categoria || categoriaActiva || 'Benjamín ♂';
    const rival = String(raw.rival || 'Rival por confirmar').trim();
    const condicion = String(raw.condicion || 'Local').trim();
    const fecha = String(raw.fecha || 'Por confirmar').trim();
    const hora = String(raw.hora || '').trim();
    const pabellon = String(raw.pabellon || 'Por confirmar (FFCV)').trim();
    const id = String(raw.id || clavePartido({ ...raw, categoria: cat }, cat)).trim();

    const previo = mapaActual.get(id);
    if (!previo) nuevosCount += 1;

    const esDescanso = condicion === 'Descanso' || rival.toLowerCase() === 'descansa';
    const resultadoEntrante = String(raw.resultado || '').trim();
    const resultadoPrevio = String(previo?.resultado || '').trim();

    const resultadoPropio = esDescanso
      ? 'Descansa'
      : esMarcadorValidoPartido(resultadoEntrante)
      ? resultadoEntrante
      : esMarcadorValidoPartido(resultadoPrevio)
      ? resultadoPrevio
      : '';

    const estadoFinal =
      esDescanso || Boolean(resultadoPropio) || raw.estado === 'jugados'
        ? 'jugados'
        : 'por-jugar';

    if (previo?.estado !== 'jugados' && estadoFinal === 'jugados') {
      pasadosAJugadosCount += 1;
    }

    const asistenciaFinal =
      previo?.asistencia && typeof previo.asistencia === 'object'
        ? previo.asistencia
        : raw.asistencia && typeof raw.asistencia === 'object'
        ? raw.asistencia
        : {};

    const plantillaLocalFinal =
      estadoFinal === 'jugados' && !esDescanso
        ? normalizarPlantillaPartido(raw.plantillaLocal) ||
          normalizarPlantillaPartido(previo?.plantillaLocal)
        : null;
    const plantillaVisitanteFinal =
      estadoFinal === 'jugados' && !esDescanso
        ? normalizarPlantillaPartido(raw.plantillaVisitante) ||
          normalizarPlantillaPartido(previo?.plantillaVisitante)
        : null;

    vistos.add(id);
    fusion.push({
      ...(previo || {}),
      ...raw,
      id,
      codPartido: String(raw.codPartido || previo?.codPartido || '').trim(),
      categoria: cat,
      rival,
      condicion,
      fecha,
      hora,
      pabellon:
        raw.pabellon && !/^por confirmar/i.test(String(raw.pabellon).trim())
          ? String(raw.pabellon).trim()
          : previo?.pabellon && !/^por confirmar/i.test(String(previo.pabellon).trim())
          ? String(previo.pabellon).trim()
          : pabellon,
      posLocal: estadoFinal === 'jugados' ? String(raw.posLocal || previo?.posLocal || '').trim() : '',
      posVisitante:
        estadoFinal === 'jugados' ? String(raw.posVisitante || previo?.posVisitante || '').trim() : '',
      arbitro: estadoFinal === 'jugados' ? String(raw.arbitro || previo?.arbitro || '').trim() : '',
      estado: estadoFinal,
      resultado: estadoFinal === 'jugados' ? resultadoPropio : '',
      plantillaLocal: estadoFinal === 'jugados' ? plantillaLocalFinal : null,
      plantillaVisitante: estadoFinal === 'jugados' ? plantillaVisitanteFinal : null,
      asistencia: asistenciaFinal
    });
  }

  for (const previo of listaActual) {
    if (!previo || typeof previo !== 'object') continue;
    const id = clavePartido(previo, categoriaActiva);
    if (vistos.has(id)) continue;

    const esDescanso =
      previo.condicion === 'Descanso' || String(previo.rival || '').toLowerCase() === 'descansa';
    const resultadoPrevio = String(previo.resultado || '').trim();
    const tieneResultadoReal = esDescanso || esMarcadorValidoPartido(resultadoPrevio);
    const estadoFinal = tieneResultadoReal ? 'jugados' : 'por-jugar';

    if (previo.estado !== 'jugados' && estadoFinal === 'jugados') {
      pasadosAJugadosCount += 1;
    }

    fusion.push({
      ...previo,
      id,
      estado: estadoFinal,
      resultado:
        estadoFinal === 'jugados'
          ? esDescanso
            ? 'Descansa'
            : resultadoPrevio
          : '',
      plantillaLocal:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarPlantillaPartido(previo.plantillaLocal)
          : null,
      plantillaVisitante:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarPlantillaPartido(previo.plantillaVisitante)
          : null
    });
  }

  return { partidos: fusion, nuevosCount, pasadosAJugadosCount };
}

function formatearFechaCortaSeleccionada(fechaStr) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(fechaStr || '').trim());
  if (!match) return String(fechaStr || '').trim();
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const dia = String(Number(match[1])).padStart(2, '0');
  const mes = meses[Number(match[2]) - 1] || match[2];
  return `${dia} ${mes}`;
}

function extraerJornadaSeleccionada(pt) {
  const texto = `${pt?.pabellon || ''} ${pt?.id || ''}`;
  const match = /jornada\s*(\d+)/i.exec(texto) || /_j(\d+)/i.exec(texto);
  return match ? `Jornada ${match[1]}` : '';
}

function extraerPabellonSeleccionado(pt) {
  const raw = String(pt?.pabellon || '').trim();
  if (!raw || /^por confirmar/i.test(raw) || /^jornada\s*\d+/i.test(raw)) return '';
  return raw;
}

function EscudoEquipoDetalle({ nombreEquipo, escudoCargado, tamano = 42 }) {
  const esClub = nombreEquipo === NOMBRE_CLUB_APP;
  if (esClub && escudoCargado) {
    return (
      <div
        style={{
          width: tamano,
          height: tamano,
          borderRadius: '9999px',
          overflow: 'hidden',
          backgroundColor: '#ffffff',
          border: '2px solid rgba(191, 219, 254, 0.9)',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <img
          src="/escudo.png"
          alt={nombreEquipo}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />
      </div>
    );
  }

  const iniciales = String(nombreEquipo || 'EQ')
    .replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || 'EQ';

  return (
    <div
      style={{
        width: tamano,
        height: tamano,
        borderRadius: '9999px',
        background: 'linear-gradient(145deg, #1e40af 0%, #0f172a 100%)',
        border: '2px solid rgba(147, 197, 253, 0.65)',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.45)',
        color: '#ffffff',
        fontWeight: 800,
        fontSize: Math.max(11, Math.round(tamano * 0.3)),
        letterSpacing: 0.5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      {iniciales}
    </div>
  );
}

function FilaJugadorAlineacion({ jugador, mostrarDorsal = true }) {
  const inicial = String(jugador?.nombre || 'J').trim()[0]?.toUpperCase() || 'J';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '10px 12px',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '9999px',
            overflow: 'hidden',
            backgroundColor: '#e2e8f0',
            color: '#0f172a',
            fontWeight: 800,
            fontSize: 15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: '1.5px solid #cbd5e1'
          }}
        >
          {jugador?.foto ? (
            <img
              src={jugador.foto}
              alt={jugador.nombre}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <span>{inicial}</span>
          )}
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: '#0f172a',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {jugador?.nombre || ''}
          </div>
          {jugador?.posicion && (
            <div style={{ fontSize: 12.5, color: '#64748b', fontWeight: 500, marginTop: 1 }}>
              {jugador.posicion}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
        {jugador?.badge && (
          <span
            style={{
              backgroundColor: jugador.badgeColor || '#06b6d4',
              color: '#ffffff',
              fontSize: 11.5,
              fontWeight: 800,
              padding: '4px 8px',
              borderRadius: 6,
              letterSpacing: 0.4
            }}
          >
            {jugador.badge}
          </span>
        )}
        {mostrarDorsal && jugador?.dorsal && (
          <span
            style={{
              backgroundColor: '#07154b',
              color: '#ffffff',
              fontSize: 12,
              fontWeight: 800,
              padding: '4px 9px',
              borderRadius: 6
            }}
          >
            #{jugador.dorsal}
          </span>
        )}
      </div>
    </div>
  );
}

function BloqueDemarcacion({ titulo, icono, personas, mostrarDorsal = true }) {
  if (!Array.isArray(personas) || personas.length === 0) return null;
  return (
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 14.5,
          fontWeight: 800,
          color: '#0f172a',
          marginBottom: 9
        }}
      >
        {icono && <span>{icono}</span>}
        <span>{titulo} :</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {personas.map((persona, i) => (
          <FilaJugadorAlineacion
            key={`${titulo}_${i}_${persona.nombre || i}`}
            jugador={persona}
            mostrarDorsal={mostrarDorsal}
          />
        ))}
      </div>
    </div>
  );
}

function PantallaDetallePartidoSeleccionado({
  partido,
  escudoCargado,
  categoriaActiva,
  onCerrar
}) {
  const [seccionActiva, setSeccionActiva] = useState('info');
  const [equipoAlineacionTab, setEquipoAlineacionTab] = useState('local');

  const esPartidoJugado = partido?.estado === 'jugados';
  const condicion = String(partido?.condicion || 'Local');
  const rival = String(partido?.rival || '');
  const esDescanso = condicion === 'Descanso' || rival.toLowerCase() === 'descansa';

  const plantillaLocal =
    esPartidoJugado && !esDescanso ? normalizarPlantillaPartido(partido?.plantillaLocal) : null;
  const plantillaVisitante =
    esPartidoJugado && !esDescanso ? normalizarPlantillaPartido(partido?.plantillaVisitante) : null;

  useEffect(() => {
    if (!partido) return;
    setSeccionActiva('info');
    setEquipoAlineacionTab('local');
  }, [partido]);

  if (!partido) return null;

  const fechaCorta = formatearFechaCortaSeleccionada(partido.fecha);
  const jornadaTexto = extraerJornadaSeleccionada(partido);
  const pabellonTexto = extraerPabellonSeleccionado(partido);

  const equipoLocal = esDescanso
    ? NOMBRE_CLUB_APP
    : condicion === 'Visitante'
    ? rival
    : NOMBRE_CLUB_APP;

  const equipoVisitante = esDescanso
    ? ''
    : condicion === 'Visitante'
    ? NOMBRE_CLUB_APP
    : rival;

  const resultadoPropio =
    esPartidoJugado && esMarcadorValidoPartido(partido.resultado)
      ? String(partido.resultado).trim()
      : '';

  const partesMarcador = /^\d+\s*-\s*\d+$/.test(resultadoPropio)
    ? resultadoPropio.split(/\s*-\s*/)
    : null;

  const competicionTitulo = `Campionat ${String(partido.categoria || categoriaActiva || 'Benjamín ♂').replace(/[♂♀]/g, '').trim()} Futsal Escolar - Grup - 4`;

  const plantillaActual =
    equipoAlineacionTab === 'visitante' && plantillaVisitante
      ? plantillaVisitante
      : plantillaLocal;
  const nombreEquipoActual =
    equipoAlineacionTab === 'visitante' && equipoVisitante ? equipoVisitante : equipoLocal;

  const pestanasDisponibles = [
    { id: 'info', label: 'Información del partido' },
    ...(esPartidoJugado && !esDescanso
      ? [
          { id: 'clasificacion', label: 'Clasificación' },
          { id: 'plantillas', label: 'Plantillas' },
          { id: 'alineaciones', label: 'Alineaciones' }
        ]
      : [])
  ];

  return (
    <div
      onClick={onCerrar}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(2, 6, 23, 0.9)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '92vh',
          overflowY: 'auto',
          borderRadius: 18,
          backgroundColor: '#f8fafc',
          border: '1px solid rgba(147, 197, 253, 0.45)',
          boxShadow: '0 26px 64px rgba(0, 0, 0, 0.75)'
        }}
      >
        <div
          style={{
            position: 'relative',
            background:
              'radial-gradient(circle at 20% 18%, rgba(59, 130, 246, 0.34), transparent 48%), radial-gradient(circle at 86% 78%, rgba(14, 165, 233, 0.25), transparent 52%), linear-gradient(130deg, #050f38 0%, #091d6e 52%, #050d2e 100%)',
            color: '#ffffff',
            padding: '16px 16px 0'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 0.7,
                textTransform: 'uppercase',
                color: '#93c5fd',
                backgroundColor: 'rgba(29, 78, 216, 0.45)',
                border: '1px solid rgba(147, 197, 253, 0.35)',
                padding: '3px 9px',
                borderRadius: 9999
              }}
            >
              {esPartidoJugado ? 'FFCV · Partido Jugado' : 'FFCV · Partido por Jugar'}
            </span>
            <button
              type="button"
              onClick={onCerrar}
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                color: '#ffffff',
                border: '1px solid rgba(147, 197, 253, 0.4)',
                borderRadius: 10,
                padding: '4px 11px',
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: 19,
              fontWeight: 900,
              lineHeight: 1.2,
              marginBottom: 10,
              textShadow: '0 2px 12px rgba(0, 0, 0, 0.45)'
            }}
          >
            {competicionTitulo}
          </div>

          {(fechaCorta || jornadaTexto) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: 12.5,
                fontWeight: 700,
                color: '#dbeafe',
                marginBottom: 6
              }}
            >
              {fechaCorta && <span>{fechaCorta}</span>}
              {fechaCorta && jornadaTexto && <span>·</span>}
              {jornadaTexto && <span>{jornadaTexto}</span>}
            </div>
          )}

          {pabellonTexto && (
            <div
              style={{
                textAlign: 'center',
                fontSize: 12.5,
                fontWeight: 600,
                color: '#e2e8f0',
                marginBottom: 10
              }}
            >
              {pabellonTexto}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              border: '1px solid rgba(147, 197, 253, 0.28)',
              borderRadius: 14,
              padding: '12px 12px',
              marginBottom: 14
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
              <EscudoEquipoDetalle nombreEquipo={equipoLocal} escudoCargado={escudoCargado} tamano={42} />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 800,
                    lineHeight: 1.2,
                    color: '#ffffff',
                    wordBreak: 'break-word'
                  }}
                >
                  {equipoLocal}
                </div>
                <div style={{ fontSize: 10.5, color: '#93c5fd', fontWeight: 700, marginTop: 2 }}>
                  LOCAL
                </div>
              </div>
            </div>

            {partesMarcador ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
                  border: '1px solid rgba(191, 219, 254, 0.5)',
                  borderRadius: 10,
                  padding: '6px 12px',
                  flexShrink: 0,
                  boxShadow: '0 6px 16px rgba(29, 78, 216, 0.5)'
                }}
              >
                <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{partesMarcador[0]}</span>
                <span style={{ fontSize: 10, opacity: 0.85, lineHeight: 1 }}>—</span>
                <span style={{ fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>{partesMarcador[1]}</span>
              </div>
            ) : resultadoPropio ? (
              <div
                style={{
                  background: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
                  border: '1px solid rgba(191, 219, 254, 0.5)',
                  borderRadius: 10,
                  padding: '6px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  flexShrink: 0
                }}
              >
                {resultadoPropio}
              </div>
            ) : (
              <div
                style={{
                  background: 'rgba(15, 23, 42, 0.65)',
                  border: '1px solid rgba(147, 197, 253, 0.35)',
                  borderRadius: 10,
                  padding: '6px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#93c5fd',
                  flexShrink: 0
                }}
              >
                {partido.hora ? partido.hora : 'Por jugar'}
              </div>
            )}

            {equipoVisitante ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: 8,
                  flex: 1,
                  minWidth: 0,
                  textAlign: 'right'
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 800,
                      lineHeight: 1.2,
                      color: '#ffffff',
                      wordBreak: 'break-word'
                    }}
                  >
                    {equipoVisitante}
                  </div>
                  <div style={{ fontSize: 10.5, color: '#93c5fd', fontWeight: 700, marginTop: 2 }}>
                    VISITANTE
                  </div>
                </div>
                <EscudoEquipoDetalle nombreEquipo={equipoVisitante} escudoCargado={escudoCargado} tamano={42} />
              </div>
            ) : (
              <div style={{ flex: 1, textAlign: 'right', fontSize: 12, color: '#93c5fd', fontWeight: 700 }}>
                Descansa
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              overflowX: 'auto',
              borderTop: '1px solid rgba(147, 197, 253, 0.2)'
            }}
          >
            {pestanasDisponibles.map((pestana) => {
              const activa = seccionActiva === pestana.id;
              return (
                <button
                  key={pestana.id}
                  type="button"
                  onClick={() => setSeccionActiva(pestana.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activa ? '3px solid #f97316' : '3px solid transparent',
                    color: activa ? '#ffffff' : '#cbd5e1',
                    fontSize: 12,
                    fontWeight: activa ? 800 : 600,
                    padding: '10px 2px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  {pestana.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ padding: 14 }}>
          {seccionActiva === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pabellonTexto && (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 14,
                    padding: '12px 14px',
                    color: '#0f172a',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)'
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800 }}>📍 {pabellonTexto}</div>
                  <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                    {competicionTitulo}
                  </div>
                </div>
              )}

              <div
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: 14,
                  padding: '12px 14px',
                  color: '#0f172a',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)'
                }}
              >
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#1e293b' }}>
                  📅 {partido.fecha || 'Por confirmar'}
                  {jornadaTexto ? ` · ${jornadaTexto}` : ''}
                </div>
                {partido.hora && (
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', marginTop: 6 }}>
                    🕒 {partido.hora}
                  </div>
                )}
              </div>

              {esPartidoJugado && (partido.posLocal || partido.posVisitante) && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div
                    style={{
                      backgroundColor: '#e0ecff',
                      border: '1px solid #bfdbfe',
                      borderRadius: 12,
                      padding: '10px 12px',
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: '#0f172a',
                      lineHeight: 1.35
                    }}
                  >
                    {equipoLocal} : {partido.posLocal}
                  </div>
                  {equipoVisitante && (
                    <div
                      style={{
                        backgroundColor: '#e0ecff',
                        border: '1px solid #bfdbfe',
                        borderRadius: 12,
                        padding: '10px 12px',
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: '#0f172a',
                        lineHeight: 1.35
                      }}
                    >
                      {equipoVisitante} : {partido.posVisitante}
                    </div>
                  )}
                </div>
              )}

              {esPartidoJugado && partido.arbitro && (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 14,
                    padding: '12px 14px',
                    boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)'
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>
                    whistle · Equipo arbitral
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        backgroundColor: '#06b6d4',
                        color: '#ffffff',
                        fontSize: 12,
                        fontWeight: 800,
                        padding: '5px 10px',
                        borderRadius: 8
                      }}
                    >
                      Árbitro principal
                    </span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                      {partido.arbitro}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {seccionActiva === 'plantillas' && esPartidoJugado && !esDescanso && (
            <>
              {!plantillaLocal && !plantillaVisitante ? (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: 16,
                    color: '#475569',
                    fontSize: 13.5,
                    textAlign: 'center',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                  }}
                >
                  Sin plantilla cargada en el acta de este partido.
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: equipoVisitante ? '1fr 1fr' : '1fr',
                      gap: 8,
                      marginBottom: 12
                    }}
                  >
                    {plantillaLocal && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('local')}
                        style={{
                          backgroundColor: equipoAlineacionTab === 'local' ? '#07154b' : '#ffffff',
                          color: equipoAlineacionTab === 'local' ? '#ffffff' : '#334155',
                          border: '1px solid #cbd5e1',
                          borderRadius: 12,
                          padding: '10px',
                          fontSize: 12.5,
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {equipoLocal}
                      </button>
                    )}
                    {equipoVisitante && plantillaVisitante && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('visitante')}
                        style={{
                          backgroundColor: equipoAlineacionTab === 'visitante' ? '#07154b' : '#ffffff',
                          color: equipoAlineacionTab === 'visitante' ? '#ffffff' : '#334155',
                          border: '1px solid #cbd5e1',
                          borderRadius: 12,
                          padding: '10px',
                          fontSize: 12.5,
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        {equipoVisitante}
                      </button>
                    )}
                  </div>

                  {plantillaActual && (
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '14px 12px',
                        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                      }}
                    >
                      <BloqueDemarcacion titulo="Guardametas" icono="⚽" personas={plantillaActual.guardametas} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Cierres" icono="➖" personas={plantillaActual.cierres} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Alas" icono="✈️" personas={plantillaActual.alas} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Pivots" icono="🎯" personas={plantillaActual.pivots} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Otros Técnicos" icono="🛠️" personas={plantillaActual.otrosTecnicos} mostrarDorsal={false} />
                      <BloqueDemarcacion titulo="Delegados" icono="📋" personas={plantillaActual.delegados} mostrarDorsal={false} />
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {seccionActiva === 'alineaciones' && esPartidoJugado && !esDescanso && (
            <>
              {!plantillaLocal && !plantillaVisitante ? (
                <div
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 16,
                    padding: 16,
                    color: '#475569',
                    fontSize: 13.5,
                    textAlign: 'center',
                    boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                  }}
                >
                  Aún no hay nombres de jugadores ni entrenadores cargados en el acta de este partido.
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: equipoVisitante ? '1fr 1fr' : '1fr',
                      gap: 8,
                      marginBottom: 12
                    }}
                  >
                    {plantillaLocal && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('local')}
                        style={{
                          backgroundColor: equipoAlineacionTab === 'local' ? '#ffffff' : '#f1f5f9',
                          color: '#0f172a',
                          border:
                            equipoAlineacionTab === 'local'
                              ? '1px solid #cbd5e1'
                              : '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'local'
                              ? '3px solid #f97316'
                              : '1px solid #e2e8f0',
                          borderRadius: 12,
                          padding: '10px',
                          fontSize: 12.5,
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        <div>{equipoLocal}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                          ({plantillaLocal.sistema || '1-1-2-1'})
                        </div>
                      </button>
                    )}
                    {equipoVisitante && plantillaVisitante && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('visitante')}
                        style={{
                          backgroundColor: equipoAlineacionTab === 'visitante' ? '#ffffff' : '#f1f5f9',
                          color: '#0f172a',
                          border:
                            equipoAlineacionTab === 'visitante'
                              ? '1px solid #cbd5e1'
                              : '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'visitante'
                              ? '3px solid #f97316'
                              : '1px solid #e2e8f0',
                          borderRadius: 12,
                          padding: '10px',
                          fontSize: 12.5,
                          fontWeight: 800,
                          cursor: 'pointer'
                        }}
                      >
                        <div>{equipoVisitante}</div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                          ({plantillaVisitante.sistema || '1-1-2-1'})
                        </div>
                      </button>
                    )}
                  </div>

                  {plantillaActual && (
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '14px 12px',
                        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                      }}
                    >
                      <div style={{ fontSize: 18, fontWeight: 900, color: '#0f172a', marginBottom: 12 }}>
                        {nombreEquipoActual}
                      </div>
                      <BloqueDemarcacion titulo="Titulares" icono="" personas={plantillaActual.titulares} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Suplentes" icono="=" personas={plantillaActual.suplentes} mostrarDorsal={true} />
                      <BloqueDemarcacion titulo="Cuerpo técnico" icono="" personas={plantillaActual.cuerpoTecnico} mostrarDorsal={false} />
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {seccionActiva === 'clasificacion' && esPartidoJugado && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                padding: 16,
                color: '#475569',
                fontSize: 13.5,
                textAlign: 'center',
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
              }}
            >
              Clasificación del grupo disponible al sincronizar con la FFCV.
            </div>
          )}
        </div>
      </div>
    </div>
  );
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
  const [partidoSeleccionadoDetalle, setPartidoSeleccionadoDetalle] = useState(null);
  const [partidosLista, setPartidosLista] = useState(() =>
    leerListaLocal(CLAVE_STORAGE_PARTIDOS, [
      {
        id: 'ffcv_ben_j1',
        codPartido: '26577306',
        categoria: 'Benjamín ♂',
        estado: 'jugados',
        rival: "Col. Trinitarias Valencia 'A'",
        condicion: 'Local',
        fecha: '07/11/2026',
        hora: '10:00',
        pabellon: 'Polideportivo de Picanya Pista Techada',
        posLocal: 'Posición 10° · 0 pts',
        posVisitante: 'Posición 2° · 0 pts',
        arbitro: 'Pablo Gonzalez',
        resultado: '0 - 0',
        plantillaLocal: {
          sistema: '1-1-2-1',
          guardametas: [
            { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '23', foto: '' }
          ],
          cierres: [
            { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', foto: '' },
            { nombre: 'MORENO LOPEZ. GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
          ],
          alas: [
            { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
            { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
            { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' },
            { nombre: 'CHITA , ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' }
          ],
          pivots: [
            { nombre: 'FERNANDEZ CALZADO, ADAY', posicion: 'Pivot', dorsal: '2', foto: '' },
            { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' },
            { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', foto: '' }
          ],
          otrosTecnicos: [
            { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Otro Técnico', dorsal: '', foto: '' }
          ],
          delegados: [
            { nombre: 'ANGEL LOZANO, JOSE ANGEL', posicion: 'Delegado', dorsal: '', foto: '' }
          ],
          titulares: [
            { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '18', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
            { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Pivot', dorsal: '4', badge: 'C', badgeColor: '#f97316', foto: '' },
            { nombre: 'ACERO BENITEZ, MARC', posicion: 'Alas', dorsal: '7', foto: '' },
            { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Cierre', dorsal: '10', foto: '' },
            { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
          ],
          suplentes: [
            { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Alas', dorsal: '6', foto: '' },
            { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
            { nombre: 'CHITA, ADRIAN', posicion: 'Pivot', dorsal: '19', foto: '' },
            { nombre: 'MORENO LOPEZ, GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
          ],
          cuerpoTecnico: [
            { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
            { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
          ]
        },
        plantillaVisitante: {
          sistema: '1-1-2-1',
          guardametas: [
            { nombre: 'ARRIBAS SAEZ, JOSE', posicion: 'Portero/a', dorsal: '21', foto: '' }
          ],
          cierres: [
            { nombre: 'VASQUEZ LANCHE, LUCAS JAVIER', posicion: 'Cierre', dorsal: '18', foto: '' }
          ],
          alas: [
            { nombre: 'DIMITROV , PLAMEN PLAMENOV', posicion: 'Alas', dorsal: '9', foto: '' },
            { nombre: 'ELVIAS FAYOS, ALEJANDRA', posicion: 'Alas', dorsal: '12', foto: '' }
          ],
          pivots: [
            { nombre: 'FABREGAT MILLET, DANIEL', posicion: 'Pivot', dorsal: '7', foto: '' }
          ],
          otrosTecnicos: [],
          delegados: [
            { nombre: 'MERCADER BAUDES, MANUEL', posicion: 'Delegado', dorsal: '', foto: '' }
          ],
          titulares: [
            { nombre: 'ARRIBAS SAEZ, JOSE', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
            { nombre: 'FRANCES BOLUMAR, PAULA', posicion: 'Cierre', dorsal: '10', foto: '' },
            { nombre: 'ELVIAS FAYOS, ALEJANDRA', posicion: 'Alas', dorsal: '12', foto: '' },
            { nombre: 'VALIENTE SANZ, VICENT', posicion: 'Alas', dorsal: '19', badge: 'C', badgeColor: '#f97316', foto: '' },
            { nombre: 'GARCIA GAONA, MATEO', posicion: 'Pivot', dorsal: '22', foto: '' }
          ],
          suplentes: [
            { nombre: 'FABREGAT MILLET, DANIEL', posicion: 'Pivot', dorsal: '7', foto: '' },
            { nombre: 'FLORES VACA, ELIAS', posicion: 'Sin posición', dorsal: '8', foto: '' },
            { nombre: 'DIMITROV, PLAMEN PLAMENOV', posicion: 'Alas', dorsal: '9', foto: '' },
            { nombre: 'VASQUEZ LANCHE, LUCAS JAVIER', posicion: 'Cierre', dorsal: '18', foto: '' }
          ],
          cuerpoTecnico: [
            { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
            { nombre: 'MERCADER BAUDES, MANUEL', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
          ]
        }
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
        resultado: 'Descansa',
        plantillaLocal: null,
        plantillaVisitante: null
      }
    ])
  );
  const [sincronizandoFfcv, setSincronizandoFfcv] = useState(false);
  const [estadoSincronizacion, setEstadoSincronizacion] = useState('');
  const sincronizacionEnCursoRef = useRef(false);

  const [nuevoRival, setNuevoRival] = useState('');
  const [nuevaCondicion, setNuevaCondicion] = useState('Local');
  const [nuevaFecha, setNuevaFecha] = useState('');
  const [nuevaHora, setNuevaHora] = useState('');
  const [nuevoPabellon, setNuevoPabellon] = useState('');

  const [avisosSubtab, setAvisosSubtab] = useState('avisos');
  const [avisos, setAvisos] = useState(() => leerListaLocal('cdra_avisos_local', DEMO_AVISOS));
  const [tituloAviso, setTituloAviso] = useState('');
  const [mensajeAviso, setMensajeAviso] = useState('');
  const [urgenteAviso, setUrgenteAviso] = useState(false);
  const [editandoAvisoId, setEditandoAvisoId] = useState(null);
  const [editTituloAviso, setEditTituloAviso] = useState('');
  const [editMensajeAviso, setEditMensajeAviso] = useState('');
  const [editUrgenteAviso, setEditUrgenteAviso] = useState(false);

  const [plantilla, setPlantilla] = useState(() => leerListaLocal('cdra_plantilla_local', DEMO_PLANTILLA));
  const [jugadoresRegistrados, setJugadoresRegistrados] = useState(() =>
    deduplicarPerfilesLista(leerListaLocal('cdra_jugadores_registrados_local', []))
  );

  const [perfil, setPerfil] = useState(() => {
    try {
      const saved = localStorage.getItem('cdra_perfil_usuario');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          telefono: limpiarTelefono(parsed?.telefono || ''),
          edad: normalizarEdad(parsed?.edad || '')
        };
      }
    } catch {
    }
    return null;
  });

  const [sesionIniciada, setSesionIniciada] = useState(() => localStorage.getItem('cdra_sesion_activa') === '1');
  const [modoAcceso, setModoAcceso] = useState('login');
  const [loginNombre, setLoginNombre] = useState('');
  const [loginDorsal, setLoginDorsal] = useState('');
  const [loginCategoria, setLoginCategoria] = useState('');
  const [loginRol, setLoginRol] = useState('Jugador');
  const [loginPin, setLoginPin] = useState('');
  const [errorAcceso, setErrorAcceso] = useState('');
  const [recuperarAbierto, setRecuperarAbierto] = useState(false);
  const [recNombre, setRecNombre] = useState('');
  const [recDorsal, setRecDorsal] = useState('');
  const [recTelefono, setRecTelefono] = useState('');
  const [recNuevoPin, setRecNuevoPin] = useState('');
  const [recConfirmPin, setRecConfirmPin] = useState('');
  const [recMensaje, setRecMensaje] = useState('');

  const [regNombre, setRegNombre] = useState('');
  const [regDorsal, setRegDorsal] = useState('');
  const [regCategoria, setRegCategoria] = useState('');
  const [regEdad, setRegEdad] = useState('');
  const [regRol, setRegRol] = useState('Jugador');
  const [regTelefono, setRegTelefono] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regFoto, setRegFoto] = useState('');

  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);
  const [editNombre, setEditNombre] = useState('');
  const [editDorsal, setEditDorsal] = useState('');
  const [editCategoria, setEditCategoria] = useState('');
  const [editEdad, setEditEdad] = useState('');
  const [editTelefono, setEditTelefono] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editFoto, setEditFoto] = useState('');

  const [esDirectivaDesbloqueada, setEsDirectivaDesbloqueada] = useState(
    () => localStorage.getItem('cdra_directiva_auth') === '1'
  );
  const [pinDirectivaGuardado, setPinDirectivaGuardado] = useState(
    () => localStorage.getItem('cdra_pin_directiva') || PIN_DIRECTIVA_INICIAL
  );
  const [modalPinAbierto, setModalPinAbierto] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [errorPin, setErrorPin] = useState('');
  const [cambiarPinAbierto, setCambiarPinAbierto] = useState(false);
  const [pinActualInput, setPinActualInput] = useState('');
  const [nuevoPinInput, setNuevoPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [mensajeCambioPin, setMensajeCambioPin] = useState('');

  const [nuevoJugadorNombre, setNuevoJugadorNombre] = useState('');
  const [nuevoJugadorDorsal, setNuevoJugadorDorsal] = useState('');
  const [nuevoJugadorPosicion, setNuevoJugadorPosicion] = useState('Jugador');
  const [nuevoJugadorCategoria, setNuevoJugadorCategoria] = useState('Juvenil ♂');
  const [nuevoJugadorEdad, setNuevoJugadorEdad] = useState('');
  const [nuevoJugadorTelefono, setNuevoJugadorTelefono] = useState('');
  const [nuevoJugadorFoto, setNuevoJugadorFoto] = useState('');
  const [mensajeGestionPlantilla, setMensajeGestionPlantilla] = useState('');
  const [editandoJugadorId, setEditandoJugadorId] = useState(null);
  const [editJugNombre, setEditJugNombre] = useState('');
  const [editJugDorsal, setEditJugDorsal] = useState('');
  const [editJugPosicion, setEditJugPosicion] = useState('');
  const [editJugCategoria, setEditJugCategoria] = useState('');
  const [editJugEdad, setEditJugEdad] = useState('');
  const [editJugTelefono, setEditJugTelefono] = useState('');
  const [editJugGoles, setEditJugGoles] = useState(0);
  const [editJugFoto, setEditJugFoto] = useState('');
  const [perfilesEspecialesDirectiva, setPerfilesEspecialesDirectiva] = useState(() =>
    leerListaLocal('cdra_perfiles_especiales_directiva', [])
  );
  const [especialRolSeleccionado, setEspecialRolSeleccionado] = useState('Entrenador');
  const [especialNombreInput, setEspecialNombreInput] = useState('');
  const [especialTelefonoInput, setEspecialTelefonoInput] = useState('');
  const [especialFotoInput, setEspecialFotoInput] = useState('');
  const [mensajeEspecialDirectiva, setMensajeEspecialDirectiva] = useState('');
  const [escudoCargado, setEscudoCargado] = useState(true);
  const [busquedaPlantilla, setBusquedaPlantilla] = useState('');
  const [filtroCategoriaPlantilla, setFiltroCategoriaPlantilla] = useState('TODAS');
  const [filtroGeneroPlantilla, setFiltroGeneroPlantilla] = useState('TODOS');
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState(false);

  const [resultadosPorPartido, setResultadosPorPartido] = useState(() => {
    try {
      const saved = localStorage.getItem('cdra_resultados_partidos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {
    }
    return {};
  });
  const [editandoResultadoId, setEditandoResultadoId] = useState(null);
  const [resultadoInput, setResultadoInput] = useState('');
  const [errorResultado, setErrorResultado] = useState('');
  const [notificacionesActivas, setNotificacionesActivas] = useState(false);
  const [bannerAviso, setBannerAviso] = useState(null);
  const [alertaEntrenamiento, setAlertaEntrenamiento] = useState(null);
  const avisosConocidosRef = useRef(new Set());
  const cargaInicialAvisosRef = useRef(true);

  const esUsuarioDirectiva = useMemo(
    () => esDirectiva(perfil) || esDirectiva({ rol: loginRol }),
    [perfil, loginRol]
  );

  const esUsuarioEntrenador = useMemo(() => esEntrenador(perfil), [perfil]);
  const puedeGestionarPlantilla = esDirectivaDesbloqueada || esUsuarioDirectiva || esUsuarioEntrenador;
  const sinDorsalUsuarioActual = useMemo(
    () => esRolSinDorsal(perfil?.rol) || Boolean(perfil?.esReservaDirectiva),
    [perfil]
  );

  const mostrarBannerTemporal = useCallback((titulo, cuerpo) => {
    setBannerAviso({ titulo, cuerpo });
  }, []);

  const dispararNotificacionNativa = useCallback(
    (titulo, cuerpo, tag = 'cdra-aviso') => {
      mostrarBannerTemporal(titulo, cuerpo);
      if (typeof window === 'undefined' || !('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;
      try {
        if (navigator.serviceWorker && navigator.serviceWorker.ready) {
          navigator.serviceWorker.ready
            .then((reg) => {
              if (reg && typeof reg.showNotification === 'function') {
                reg.showNotification(titulo, {
                  body: cuerpo,
                  icon: '/escudo.png',
                  badge: '/escudo.png',
                  tag,
                  renotify: true
                });
              } else {
                new Notification(titulo, { body: cuerpo, icon: '/escudo.png', tag });
              }
            })
            .catch(() => {
              try {
                new Notification(titulo, { body: cuerpo, icon: '/escudo.png', tag });
              } catch {
              }
            });
        } else {
          new Notification(titulo, { body: cuerpo, icon: '/escudo.png', tag });
        }
      } catch {
      }
    },
    [mostrarBannerTemporal]
  );

  const activarNotificaciones = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      mostrarBannerTemporal('Avisos en la app', 'Tu navegador no soporta notificaciones del sistema, pero verás las alertas aquí dentro.');
      return;
    }
    if (Notification.permission === 'granted') {
      setNotificacionesActivas(true);
      dispararNotificacionNativa(
        NOMBRE_CLUB_APP,
        'Las notificaciones de avisos y entrenamientos ya están activas.',
        'cdra-test'
      );
      return;
    }
    try {
      const permiso = await Notification.requestPermission();
      if (permiso === 'granted') {
        setNotificacionesActivas(true);
        dispararNotificacionNativa(
          NOMBRE_CLUB_APP,
          '¡Notificaciones activadas! Te avisaremos de novedades y entrenamientos.',
          'cdra-activadas'
        );
      } else {
        setNotificacionesActivas(false);
        mostrarBannerTemporal(
          'Permiso pendiente',
          'Si activas las notificaciones en los ajustes del navegador también recibirás alertas fuera de la app.'
        );
      }
    } catch {
      mostrarBannerTemporal('Aviso', 'No se pudo solicitar el permiso de notificación en este dispositivo.');
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificacionesActivas(Notification.permission === 'granted');
    }
  }, []);

  useEffect(() => {
    if (!bannerAviso) return;
    const timer = setTimeout(() => setBannerAviso(null), 6500);
    return () => clearTimeout(timer);
  }, [bannerAviso]);

  useEffect(() => {
    const comprobarEntrenamientos = () => {
      const ahora = new Date();
      const dia = ahora.getDay();
      const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();

      let franjaHoy = null;
      if (dia === 1 || dia === 3) {
        franjaHoy = {
          titulo: 'Entrenamiento hoy · Lunes / Miércoles',
          horario: '18:30 - 20:00',
          categorias: 'Juvenil / Cadete ♂ / ♀',
          inicioMin: 18 * 60 + 30,
          finMin: 20 * 60
        };
      } else if (dia === 2 || dia === 4) {
        franjaHoy = {
          titulo: 'Entrenamiento hoy · Martes / Jueves',
          horario: '17:30 - 18:45',
          categorias: 'Alevín / Benjamín ♂ / ♀',
          inicioMin: 17 * 60 + 30,
          finMin: 18 * 60 + 45
        };
      }

      if (!franjaHoy) {
        setAlertaEntrenamiento(null);
        return;
      }

      const enPrevia = minutosActuales >= franjaHoy.inicioMin - 120 && minutosActuales < franjaHoy.inicioMin;
      const enCurso = minutosActuales >= franjaHoy.inicioMin && minutosActuales <= franjaHoy.finMin;

      if (enPrevia || enCurso) {
        const estadoTexto = enCurso ? '¡EN JUEGO / ENTRENANDO AHORA!' : '¡HOY TOCA ENTRENO!';
        setAlertaEntrenamiento({
          ...franjaHoy,
          estadoTexto
        });

        const claveHoy = `entreno_${ahora.toISOString().slice(0, 10)}_${enCurso ? 'curso' : 'previa'}`;
        if (!localStorage.getItem(claveHoy)) {
          localStorage.setItem(claveHoy, '1');
          dispararNotificacionNativa(
            `${estadoTexto} · ${franjaHoy.horario}`,
            `${franjaHoy.categorias} en Pabellón Municipal de Picanya.`,
            claveHoy
          );
        }
      } else {
        setAlertaEntrenamiento(null);
      }
    };

    comprobarEntrenamientos();
    const intervalo = setInterval(comprobarEntrenamientos, 60000);
    return () => clearInterval(intervalo);
  }, [dispararNotificacionNativa]);

  const sincronizarPartidosDesdeFfcv = useCallback(
    async ({ forzar = false, silencioso = false } = {}) => {
      if (sincronizacionEnCursoRef.current) return;
      const urlFfcvCategoria = URLS_FFCV_POR_CATEGORIA[categoriaActiva] || URL_FFCV_EQUIPO;
      const claveUltimaSync = `cdra_ultima_sync_ffcv_${slugBase(categoriaActiva || 'benjamin')}`;
      const ultimaSync = Number(localStorage.getItem(claveUltimaSync) || '0');
      const dentroDeTtl = !forzar && ultimaSync > 0 && Date.now() - ultimaSync < TTL_SINCRONIZACION_MS;

      if (dentroDeTtl) {
        if (!silencioso) {
          setEstadoSincronizacion(`Partidos (${categoriaActiva}) al día con la FFCV.`);
        }
        return;
      }

      sincronizacionEnCursoRef.current = true;
      setSincronizandoFfcv(true);
      if (!silencioso) {
        setEstadoSincronizacion(`Actualizando partidos (${categoriaActiva}) desde la FFCV...`);
      }

      try {
        const endpointConCategoria = `${ENDPOINT_SINCRONIZAR_PARTIDOS}?url=${encodeURIComponent(
          urlFfcvCategoria
        )}&categoria=${encodeURIComponent(categoriaActiva)}`;
        const resp = await fetch(endpointConCategoria, {
          method: 'GET',
          headers: { Accept: 'application/json' }
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const data = await resp.json();
        const partidosFfcv = Array.isArray(data?.partidos) ? data.partidos : [];

        if (partidosFfcv.length === 0) {
          if (!silencioso) {
            setEstadoSincronizacion(
              'No se recibieron partidos nuevos de la FFCV; se mantienen los guardados.'
            );
          }
          return;
        }

        let resumenCambio = '';
        setPartidosLista((prev) => {
          const otrosCategorias = prev.filter(
            (pt) => normalizarCategoria(pt?.categoria || 'Benjamín ♂') !== normalizarCategoria(categoriaActiva)
          );
          const deEstaCategoria = prev.filter(
            (pt) => normalizarCategoria(pt?.categoria || 'Benjamín ♂') === normalizarCategoria(categoriaActiva)
          );
          const { partidos: fusionCategoria, nuevosCount, pasadosAJugadosCount } = fusionarPartidosFfcv(
            deEstaCategoria,
            partidosFfcv,
            categoriaActiva
          );
          guardarLocalSeguro(claveUltimaSync, String(Date.now()));

          if (nuevosCount > 0 || pasadosAJugadosCount > 0) {
            resumenCambio = `FFCV (${categoriaActiva}): +${nuevosCount} partido(s), ${pasadosAJugadosCount} pasado(s) a Jugados.`;
          } else {
            resumenCambio = `Partidos (${categoriaActiva}) sincronizados con la FFCV.`;
          }
          return [...otrosCategorias, ...fusionCategoria];
        });

        if (!silencioso && resumenCambio) {
          setEstadoSincronizacion(resumenCambio);
        }
      } catch {
        if (!silencioso) {
          setEstadoSincronizacion(
            'Sin conexión directa con la FFCV ahora mismo; se muestran los partidos guardados.'
          );
        }
      } finally {
        sincronizacionEnCursoRef.current = false;
        setSincronizandoFfcv(false);
      }
    },
    [categoriaActiva]
  );

  useEffect(() => {
    guardarLocalSeguro(CLAVE_STORAGE_PARTIDOS, partidosLista);
  }, [partidosLista]);

  useEffect(() => {
    if (!sesionIniciada) return;
    sincronizarPartidosDesdeFfcv({ forzar: false, silencioso: true });
  }, [sesionIniciada, categoriaActiva, sincronizarPartidosDesdeFfcv]);

  useEffect(() => {
    guardarLocalSeguro('cdra_avisos_local', avisos);
  }, [avisos]);

  useEffect(() => {
    guardarLocalSeguro('cdra_plantilla_local', plantilla);
  }, [plantilla]);

  useEffect(() => {
    guardarLocalSeguro('cdra_jugadores_registrados_local', jugadoresRegistrados);
  }, [jugadoresRegistrados]);

  useEffect(() => {
    guardarLocalSeguro('cdra_perfiles_especiales_directiva', perfilesEspecialesDirectiva);
  }, [perfilesEspecialesDirectiva]);

  useEffect(() => {
    guardarLocalSeguro('cdra_resultados_partidos', resultadosPorPartido);
  }, [resultadosPorPartido]);

  useEffect(() => {
    if (perfil) {
      guardarLocalSeguro('cdra_perfil_usuario', perfil);
    }
  }, [perfil]);

  const cargarDatosIniciales = useCallback(async () => {
    try {
      const snapCfg = await getDocs(query(collection(db, 'configuracion'), limit(10)));
      snapCfg.forEach((d) => {
        if (d.id === 'directiva' && d.data()?.pin) {
          setPinDirectivaGuardado(String(d.data().pin));
          guardarLocalSeguro('cdra_pin_directiva', String(d.data().pin));
        }
      });
    } catch {
    }

    try {
      const qAvisos = query(collection(db, 'avisos'), orderBy('createdAt', 'desc'), limit(30));
      const snapAvisos = await getDocs(qAvisos);
      if (!snapAvisos.empty) {
        const lista = snapAvisos.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAvisos(lista);

        const idsActuales = lista.map((a) => String(a.id));
        if (cargaInicialAvisosRef.current) {
          avisosConocidosRef.current = new Set(idsActuales);
          cargaInicialAvisosRef.current = false;
        } else {
          const nuevos = lista.filter((a) => !avisosConocidosRef.current.has(String(a.id)));
          idsActuales.forEach((id) => avisosConocidosRef.current.add(id));
          if (nuevos.length > 0) {
            const primero = nuevos[0];
            dispararNotificacionNativa(
              primero.urgente ? `🚨 URGENTE: ${primero.titulo}` : `📢 Nuevo aviso: ${primero.titulo}`,
              primero.mensaje || 'Hay un nuevo aviso publicado en el club.',
              `aviso_${primero.id}`
            );
          }
        }
      } else {
        cargaInicialAvisosRef.current = false;
      }
    } catch {
      cargaInicialAvisosRef.current = false;
    }

    try {
      const snapJug = await getDocs(query(collection(db, 'jugadores'), limit(100)));
      if (!snapJug.empty) {
        const listaJug = snapJug.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          telefono: limpiarTelefono(d.data()?.telefono || ''),
          edad: normalizarEdad(d.data()?.edad || '')
        }));
        const unicos = deduplicarPerfilesLista(listaJug);
        setJugadoresRegistrados(unicos);
        setPlantilla((prev) => {
          const prevMap = new Map(prev.map((item) => [String(item.id), item]));
          const base = unicos
            .filter((j) => !esRolSinDorsal(j.rol))
            .map((j) => {
              const anterior = prevMap.get(String(j.id));
              return {
                id: j.id,
                dorsal: j.dorsal || '0',
                nombre: j.nombre || 'Jugador',
                posicion: j.posicion || j.rol || 'Jugador',
                categoria: j.categoria || 'Juvenil ♂',
                edad: normalizarEdad(j.edad || anterior?.edad || ''),
                goles: typeof j.goles === 'number' ? j.goles : anterior?.goles || 0,
                foto: j.foto || anterior?.foto || '',
                telefono: limpiarTelefono(j.telefono || anterior?.telefono || '')
              };
            });
          return base.length > 0 ? base : prev;
        });
      }
    } catch {
    }
  }, [dispararNotificacionNativa]);

  useEffect(() => {
    if (!sesionIniciada) return;
    cargarDatosIniciales();
    const intervaloAvisos = setInterval(() => {
      cargarDatosIniciales();
    }, 25000);
    return () => clearInterval(intervalo);
  }, [sesionIniciada, cargarDatosIniciales]);

  const registrarJugadorEnCatalogo = async (datosJugador) => {
    const dorsalLimpio = esRolSinDorsal(datosJugador.rol)
      ? ''
      : normalizarDorsal(datosJugador.dorsal || '0') || '0';
    const telefonoLimpio = limpiarTelefono(datosJugador.telefono || '');
    const edadLimpia = normalizarEdad(datosJugador.edad || '');
    const idDoc = crearIdPerfil(
      datosJugador.nombre,
      dorsalLimpio,
      datosJugador.correo || '',
      datosJugador.rol || ''
    );
    const registro = {
      id: idDoc,
      nombre: datosJugador.nombre.trim(),
      dorsal: dorsalLimpio,
      rol: datosJugador.rol || 'Jugador',
      posicion: datosJugador.posicion || datosJugador.rol || 'Jugador',
      categoria: datosJugador.categoria || '',
      edad: edadLimpia,
      telefono: telefonoLimpio,
      pinUsuario: datosJugador.pinUsuario || PIN_INICIAL_OBLIGATORIO,
      foto: datosJugador.foto || '',
      goles: typeof datosJugador.goles === 'number' ? datosJugador.goles : 0
    };

    setJugadoresRegistrados((prev) => {
      const filtrados = prev.filter(
        (j) => j.id !== idDoc && obtenerClaveUnicaPerfil(j) !== obtenerClaveUnicaPerfil(registro)
      );
      return deduplicarPerfilesLista([registro, ...filtrados]);
    });

    if (!esRolSinDorsal(registro.rol)) {
      setPlantilla((prev) => {
        const existe = prev.some(
          (p) =>
            String(p.id) === String(idDoc) ||
            (normalizarDorsal(p.dorsal) === normalizarDorsal(registro.dorsal) &&
              normalizarCategoria(p.categoria) === normalizarCategoria(registro.categoria) &&
              slugBase(p.nombre) === slugBase(registro.nombre))
        );
        if (existe) {
          return prev.map((p) => {
            const coincide =
              String(p.id) === String(idDoc) ||
              (normalizarDorsal(p.dorsal) === normalizarDorsal(registro.dorsal) &&
                normalizarCategoria(p.categoria) === normalizarCategoria(registro.categoria) &&
                slugBase(p.nombre) === slugBase(registro.nombre));
            if (!coincide) return p;
            return {
              ...p,
              dorsal: registro.dorsal,
              nombre: registro.nombre,
              posicion: registro.posicion || p.posicion,
              categoria: registro.categoria || p.categoria,
              edad: registro.edad || p.edad || '',
              foto: registro.foto || p.foto || '',
              telefono: registro.telefono || p.telefono || ''
            };
          });
        }
        return [
          {
            id: idDoc,
            dorsal: registro.dorsal,
            nombre: registro.nombre,
            posicion: registro.posicion || 'Jugador',
            categoria: registro.categoria || 'Juvenil ♂',
            edad: registro.edad || '',
            goles: registro.goles || 0,
            foto: registro.foto || '',
            telefono: registro.telefono || ''
          },
          ...prev
        ];
      });
    }

    try {
      await setDoc(doc(db, 'jugadores', idDoc), registro, { merge: true });
    } catch {
    }
    return registro;
  };

  const buscarPerfilExistente = ({ nombre, dorsal, categoria, rol }) => {
    const nombreNorm = slugBase(nombre);
    const dorsalNorm = normalizarDorsal(dorsal);
    const catNorm = normalizarCategoria(categoria);
    const rolNorm = String(rol || '').trim().toLowerCase();

    const candidatos = deduplicarPerfilesLista([
      ...(perfil ? [perfil] : []),
      ...jugadoresRegistrados,
      ...perfilesEspecialesDirectiva,
      ...plantilla.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        dorsal: p.dorsal,
        categoria: p.categoria,
        edad: p.edad || '',
        rol: p.posicion || 'Jugador',
        telefono: p.telefono || '',
        foto: p.foto || ''
      }))
    ]);

    return (
      candidatos.find((item) => {
        const itemNombre = slugBase(item.nombre);
        const itemDorsal = normalizarDorsal(item.dorsal);
        const itemCat = normalizarCategoria(item.categoria);
        const itemRol = String(item.rol || item.posicion || '').trim().toLowerCase();

        if (esRolSinDorsal(rolNorm) || esRolSinDorsal(itemRol)) {
          const coincideNombre = nombreNorm && itemNombre === nombreNorm;
          const coincideRol = rolNorm && (itemRol.includes(rolNorm) || rolNorm.includes(itemRol));
          return coincideNombre || (coincideRol && !nombreNorm);
        }

        const coincideNombre = nombreNorm && itemNombre === nombreNorm;
        const coincideDorsalYCat =
          dorsalNorm &&
          itemDorsal === dorsalNorm &&
          (!catNorm || !itemCat || catNorm === itemCat);

        if (nombreNorm && dorsalNorm) {
          return coincideNombre && coincideDorsalYCat;
        }
        return coincideNombre || coincideDorsalYCat;
      }) || null
    );
  };

  const handleAccesoUsuario = async (e) => {
    e.preventDefault();
    setErrorAcceso('');

    const pinLimpio = pinInput.trim();
    if (!pinLimpio || pinLimpio.length < 4) {
      setErrorAcceso('Introduce tu contraseña o PIN (mínimo 4 caracteres).');
      return;
    }

    if (modoAcceso === 'login') {
      const nombreLimpio = loginNombre.trim();
      const dorsalLimpio = normalizarDorsal(loginDorsal);
      const esStaff = esRolSinDorsal(loginRol);

      if (!nombreLimpio && !dorsalLimpio) {
        setErrorAcceso('Introduce tu nombre o tu dorsal para iniciar sesión.');
        return;
      }

      if (!esStaff && !loginCategoria) {
        setErrorAcceso('Selecciona tu categoría para iniciar sesión.');
        return;
      }

      const encontrado = buscarPerfilExistente({
        nombre: nombreLimpio,
        dorsal: dorsalLimpio,
        categoria: loginCategoria,
        rol: loginRol
      });

      const esDirectivaLogin = esDirectiva({ rol: loginRol, nombre: nombreLimpio });
      const pinEsperado =
        encontrado?.pinUsuario ||
        (esDirectivaLogin ? pinDirectivaGuardado : PIN_INICIAL_OBLIGATORIO);

      if (pinLimpio !== String(pinEsperado).trim()) {
        setErrorAcceso(
          `Contraseña incorrecta. Si es tu primer acceso, usa "${
            esDirectivaLogin ? pinDirectivaGuardado : PIN_INICIAL_OBLIGATORIO
          }" o pulsa "¿Olvidaste tu contraseña?".`
        );
        return;
      }

      const perfilSesion = {
        id:
          encontrado?.id ||
          crearIdPerfil(
            nombreLimpio || (esDirectivaLogin ? 'Directiva' : 'Jugador'),
            dorsalLimpio,
            '',
            loginRol
          ),
        nombre: nombreLimpio || encontrado?.nombre || (esDirectivaLogin ? 'Directiva' : 'Jugador'),
        dorsal: esStaff ? '' : dorsalLimpio || encontrado?.dorsal || '',
        categoria: loginCategoria || encontrado?.categoria || (esDirectivaLogin ? 'Directiva' : 'Juvenil ♂'),
        edad: normalizarEdad(encontrado?.edad || ''),
        rol: encontrado?.rol || loginRol || 'Jugador',
        telefono: limpiarTelefono(encontrado?.telefono || ''),
        pinUsuario: pinLimpio,
        foto: encontrado?.foto || ''
      };

      setPerfil(perfilSesion);
      guardarLocalSeguro('cdra_perfil_usuario', perfilSesion);
      setSesionIniciada(true);
      guardarLocalSeguro('cdra_sesion_activa', '1');

      if (esDirectivaLogin) {
        setEsDirectivaDesbloqueada(true);
        guardarLocalSeguro('cdra_directiva_auth', '1');
      }

      await registrarJugadorEnCatalogo(perfilSesion);
      irAAvisosAlEntrar();
      return;
    }

    const nombreReg = regNombre.trim();
    const dorsalReg = normalizarDorsal(regDorsal);
    const telefonoReg = limpiarTelefono(regTelefono);
    const edadReg = normalizarEdad(regEdad);
    const esStaffReg = esRolSinDorsal(regRol);

    if (!nombreReg || nombreReg.length < 2) {
      setErrorAcceso('Escribe tu nombre completo para registrarte.');
      return;
    }
    if (!esStaffReg) {
      if (!dorsalReg || dorsalReg === '0') {
        setErrorAcceso('Introduce un dorsal válido (mayor que 0) para registrarte.');
        return;
      }
      if (!regCategoria) {
        setErrorAcceso('Selecciona tu categoría para registrarte.');
        return;
      }
      if (!edadReg) {
        setErrorAcceso('Introduce tu edad (entre 1 y 99 años) para registrarte.');
        return;
      }
      if (telefonoReg.length < 6) {
        setErrorAcceso('Introduce un número de teléfono válido para registrarte.');
        return;
      }
    }

    const duplicado = jugadoresRegistrados.find((j) => {
      if (esStaffReg) {
        return slugBase(j.nombre) === slugBase(nombreReg) && esRolSinDorsal(j.rol);
      }
      return mismaCategoriaYDorsal(j.dorsal, j.categoria, dorsalReg, regCategoria);
    });

    if (duplicado) {
      setErrorAcceso(
        `Ya existe un usuario registrado con el dorsal #${dorsalReg} en ${regCategoria} (${duplicado.nombre}). Usa "Iniciar sesión" o cambia de dorsal.`
      );
      return;
    }

    const nuevoPerfil = {
      id: crearIdPerfil(nombreReg, dorsalReg, '', regRol),
      nombre: nombreReg,
      dorsal: esStaffReg ? '' : dorsalReg,
      categoria: regCategoria || (esStaffReg ? regRol : 'Juvenil ♂'),
      edad: esStaffReg ? '' : edadReg,
      rol: regRol || 'Jugador',
      telefono: telefonoReg,
      pinUsuario: pinLimpio,
      foto: regFoto || ''
    };

    setPerfil(nuevoPerfil);
    guardarLocalSeguro('cdra_perfil_usuario', nuevoPerfil);
    setSesionIniciada(true);
    guardarLocalSeguro('cdra_sesion_activa', '1');

    if (esDirectiva(nuevoPerfil)) {
      setEsDirectivaDesbloqueada(true);
      guardarLocalSeguro('cdra_directiva_auth', '1');
    }

    await registrarJugadorEnCatalogo(nuevoPerfil);
    irAAvisosAlEntrar();
  };

  const handleRecuperarPassword = async (e) => {
    e.preventDefault();
    setRecMensaje('');

    const nombreLimpio = recNombre.trim();
    const dorsalLimpio = normalizarDorsal(recDorsal);
    const telefonoLimpio = limpiarTelefono(recTelefono);
    const nuevoPinLimpio = recNuevoPin.trim();
    const confirmPinLimpio = recConfirmPin.trim();

    if (!nombreLimpio && !dorsalLimpio) {
      setRecMensaje('Introduce tu nombre o tu dorsal.');
      return;
    }
    if (nuevoPinLimpio.length < 4) {
      setRecMensaje('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (nuevoPinLimpio !== confirmPinLimpio) {
      setRecMensaje('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    const objetivo = buscarPerfilExistente({
      nombre: nombreLimpio,
      dorsal: dorsalLimpio,
      categoria: '',
      rol: ''
    });

    if (objetivo?.telefono && telefonoLimpio && limpiarTelefono(objetivo.telefono) !== telefonoLimpio) {
      setRecMensaje('El teléfono no coincide con el registrado en ese perfil.');
      return;
    }

    const perfilActualizado = {
      id: objetivo?.id || crearIdPerfil(nombreLimpio || 'Usuario', dorsalLimpio),
      nombre: nombreLimpio || objetivo?.nombre || 'Usuario',
      dorsal: dorsalLimpio || objetivo?.dorsal || '',
      categoria: objetivo?.categoria || 'Juvenil ♂',
      edad: normalizarEdad(objetivo?.edad || ''),
      rol: objetivo?.rol || 'Jugador',
      telefono: telefonoLimpio || limpiarTelefono(objetivo?.telefono || ''),
      pinUsuario: nuevoPinLimpio,
      foto: objetivo?.foto || ''
    };

    await registrarJugadorEnCatalogo(perfilActualizado);
    if (perfil && obtenerClaveUnicaPerfil(perfil) === obtenerClaveUnicaPerfil(perfilActualizado)) {
      setPerfil(perfilActualizado);
      guardarLocalSeguro('cdra_perfil_usuario', perfilActualizado);
    }

    setLoginNombre(perfilActualizado.nombre);
    setLoginDorsal(perfilActualizado.dorsal);
    setPinInput(nuevoPinLimpio);
    setRecMensaje('Contraseña restablecida. Ya puedes iniciar sesión con tu nueva contraseña.');
    setRecNuevoPin('');
    setRecConfirmPin('');
  };

  const handleCerrarSesion = () => {
    setSesionIniciada(false);
    guardarLocalSeguro('cdra_sesion_activa', '0');
    setMenuPerfilAbierto(false);
    setPinInput('');
    setErrorAcceso('');
    setModoAcceso('login');
  };

  const handleAbrirEditarPerfil = () => {
    setEditNombre(perfil?.nombre || '');
    setEditDorsal(perfil?.dorsal || '');
    setEditCategoria(perfil?.categoria || 'Juvenil ♂');
    setEditEdad(normalizarEdad(perfil?.edad || ''));
    setEditTelefono(limpiarTelefono(perfil?.telefono || ''));
    setEditPin(perfil?.pinUsuario || '');
    setEditFoto(perfil?.foto || '');
    setModalEditarAbierto(true);
  };

  const handleGuardarPerfil = async (e) => {
    e.preventDefault();
    const nombreLimpio = editNombre.trim();
    const dorsalLimpio = sinDorsalUsuarioActual ? '' : normalizarDorsal(editDorsal);
    const telefonoLimpio = limpiarTelefono(editTelefono);
    const edadLimpia = sinDorsalUsuarioActual ? '' : normalizarEdad(editEdad);
    const pinLimpio = (editPin || perfil?.pinUsuario || PIN_INICIAL_OBLIGATORIO).trim();

    if (!nombreLimpio) return;

    if (!sinDorsalUsuarioActual) {
      if (!dorsalLimpio || dorsalLimpio === '0') {
        alert('Introduce un dorsal válido (mayor que 0).');
        return;
      }
      if (!editCategoria) {
        alert('Selecciona tu categoría.');
        return;
      }
      if (!edadLimpia) {
        alert('Introduce una edad válida (entre 1 y 99 años).');
        return;
      }
      if (telefonoLimpio.length < 6) {
        alert('Introduce un teléfono válido.');
        return;
      }
      const choque = jugadoresRegistrados.find(
        (j) =>
          obtenerClaveUnicaPerfil(j) !== obtenerClaveUnicaPerfil(perfil) &&
          mismaCategoriaYDorsal(j.dorsal, j.categoria, dorsalLimpio, editCategoria)
      );
      if (choque) {
        alert(
          `El dorsal #${dorsalLimpio} ya está ocupado en ${editCategoria} por ${choque.nombre}. Elige otro dorsal.`
        );
        return;
      }
    }

    if (pinLimpio.length < 4) {
      alert('La contraseña debe tener al menos 4 caracteres.');
      return;
    }

    const actualizado = {
      ...perfil,
      id: crearIdPerfil(nombreLimpio, dorsalLimpio, '', perfil?.rol || ''),
      nombre: nombreLimpio,
      dorsal: dorsalLimpio,
      categoria: sinDorsalUsuarioActual ? perfil?.categoria || perfil?.rol : editCategoria,
      edad: edadLimpia,
      telefono: telefonoLimpio,
      pinUsuario: pinLimpio,
      foto: editFoto
    };

    setPerfil(actualizado);
    guardarLocalSeguro('cdra_perfil_usuario', actualizado);
    await registrarJugadorEnCatalogo(actualizado);
    setModalEditarAbierto(false);
  };

  const handleSolicitarDirectiva = () => {
    if (esDirectivaDesbloqueada) {
      setEsDirectivaDesbloqueada(false);
      guardarLocalSeguro('cdra_directiva_auth', '0');
      setCambiarPinAbierto(false);
      return;
    }
    setPinInput('');
    setErrorPin('');
    setModalPinAbierto(true);
  };

  const handleVerificarPinDirectiva = (e) => {
    e.preventDefault();
    if (pinInput.trim() === pinDirectivaGuardado.trim()) {
      setEsDirectivaDesbloqueada(true);
      guardarLocalSeguro('cdra_directiva_auth', '1');
      setModalPinAbierto(false);
      setPinInput('');
      setErrorPin('');
    } else {
      setErrorPin('PIN de directiva incorrecto.');
    }
  };

  const handleCambiarPinDirectiva = async (e) => {
    e.preventDefault();
    setMensajeCambioPin('');
    if (pinActualInput.trim() !== pinDirectivaGuardado.trim()) {
      setMensajeCambioPin('El PIN actual no es correcto.');
      return;
    }
    if (nuevoPinInput.trim().length < 4) {
      setMensajeCambioPin('El nuevo PIN debe tener al menos 4 caracteres.');
      return;
    }
    if (nuevoPinInput.trim() !== confirmPinInput.trim()) {
      setMensajeCambioPin('La confirmación del nuevo PIN no coincide.');
      return;
    }
    const pinNuevoLimpio = nuevoPinInput.trim();
    setPinDirectivaGuardado(pinNuevoLimpio);
    guardarLocalSeguro('cdra_pin_directiva', pinNuevoLimpio);
    try {
      await setDoc(doc(db, 'configuracion', 'directiva'), { pin: pinNuevoLimpio }, { merge: true });
    } catch {
    }
    setPinActualInput('');
    setNuevoPinInput('');
    setConfirmPinInput('');
    setMensajeCambioPin('PIN de directiva actualizado correctamente.');
  };

  const handleAgregarJugadorPlantilla = async (e) => {
    e.preventDefault();
    setMensajeGestionPlantilla('');
    if (!puedeGestionarPlantilla) return;

    const nombreLimpio = nuevoJugadorNombre.trim();
    const dorsalLimpio = normalizarDorsal(nuevoJugadorDorsal);
    const telefonoLimpio = limpiarTelefono(nuevoJugadorTelefono);
    const edadLimpia = normalizarEdad(nuevoJugadorEdad);
    const posicionLimpia = nuevoJugadorPosicion.trim() || 'Jugador';
    const categoriaLimpia = nuevoJugadorCategoria || 'Juvenil ♂';

    if (!nombreLimpio || nombreLimpio.length < 2) {
      setMensajeGestionPlantilla('Escribe el nombre del jugador.');
      return;
    }
    if (!dorsalLimpio || dorsalLimpio === '0') {
      setMensajeGestionPlantilla('Indica un dorsal válido (mayor que 0).');
      return;
    }

    const duplicado = plantilla.find((p) =>
      mismaCategoriaYDorsal(p.dorsal, p.categoria, dorsalLimpio, categoriaLimpia)
    );
    if (duplicado) {
      setMensajeGestionPlantilla(
        `El dorsal #${dorsalLimpio} ya está asignado en ${categoriaLimpia} a ${duplicado.nombre}.`
      );
      return;
    }

    const idJugador = crearIdPerfil(nombreLimpio, dorsalLimpio, '', posicionLimpia);
    const nuevoMiembro = {
      id: idJugador,
      dorsal: dorsalLimpio,
      nombre: nombreLimpio,
      posicion: posicionLimpia,
      categoria: categoriaLimpia,
      edad: edadLimpia,
      goles: 0,
      foto: nuevoJugadorFoto || '',
      telefono: telefonoLimpio
    };

    setPlantilla((prev) => [nuevoMiembro, ...prev]);
    await registrarJugadorEnCatalogo({
      ...nuevoMiembro,
      rol: posicionLimpia,
      pinUsuario: PIN_INICIAL_OBLIGATORIO
    });

    setNuevoJugadorNombre('');
    setNuevoJugadorDorsal('');
    setNuevoJugadorPosicion('Jugador');
    setNuevoJugadorEdad('');
    setNuevoJugadorTelefono('');
    setNuevoJugadorFoto('');
    setMensajeGestionPlantilla(`Jugador #${dorsalLimpio} (${nombreLimpio}) añadido a la plantilla.`);
  };

  const handleIniciarEdicionJugador = (jug) => {
    if (!puedeGestionarPlantilla) return;
    setEditandoJugadorId(jug.id);
    setEditJugNombre(jug.nombre || '');
    setEditJugDorsal(normalizarDorsal(jug.dorsal || ''));
    setEditJugPosicion(jug.posicion || 'Jugador');
    setEditJugCategoria(jug.categoria || 'Juvenil ♂');
    setEditJugEdad(normalizarEdad(jug.edad || ''));
    setEditJugTelefono(limpiarTelefono(jug.telefono || ''));
    setEditJugGoles(typeof jug.goles === 'number' ? jug.goles : 0);
    setEditJugFoto(jug.foto || '');
    setMensajeGestionPlantilla('');
  };

  const handleGuardarEdicionJugador = async (e, idOriginal) => {
    e.preventDefault();
    if (!puedeGestionarPlantilla) return;

    const nombreLimpio = editJugNombre.trim();
    const dorsalLimpio = normalizarDorsal(editJugDorsal);
    const telefonoLimpio = limpiarTelefono(editJugTelefono);
    const edadLimpia = normalizarEdad(editJugEdad);
    const posicionLimpia = editJugPosicion.trim() || 'Jugador';
    const categoriaLimpia = editJugCategoria || 'Juvenil ♂';

    if (!nombreLimpio || nombreLimpio.length < 2) {
      setMensajeGestionPlantilla('El nombre del jugador debe tener al menos 2 caracteres.');
      return;
    }
    if (!dorsalLimpio || dorsalLimpio === '0') {
      setMensajeGestionPlantilla('Indica un dorsal válido (mayor que 0).');
      return;
    }

    const choque = plantilla.find(
      (p) =>
        String(p.id) !== String(idOriginal) &&
        mismaCategoriaYDorsal(p.dorsal, p.categoria, dorsalLimpio, categoriaLimpia)
    );
    if (choque) {
      setMensajeGestionPlantilla(
        `El dorsal #${dorsalLimpio} ya pertenece a ${choque.nombre} en ${categoriaLimpia}.`
      );
      return;
    }

    const jugadorActualizado = {
      id: idOriginal,
      nombre: nombreLimpio,
      dorsal: dorsalLimpio,
      posicion: posicionLimpia,
      categoria: categoriaLimpia,
      edad: edadLimpia,
      telefono: telefonoLimpio,
      goles: Number(editJugGoles) >= 0 ? Number(editJugGoles) : 0,
      foto: editJugFoto || ''
    };

    setPlantilla((prev) =>
      prev.map((p) => (String(p.id) === String(idOriginal) ? { ...p, ...jugadorActualizado } : p))
    );

    setJugadoresRegistrados((prev) =>
      prev.map((j) =>
        String(j.id) === String(idOriginal) ||
        (slugBase(j.nombre) === slugBase(nombreLimpio) &&
          normalizarCategoria(j.categoria) === normalizarCategoria(categoriaLimpia))
          ? {
              ...j,
              nombre: nombreLimpio,
              dorsal: dorsalLimpio,
              posicion: posicionLimpia,
              categoria: categoriaLimpia,
              edad: edadLimpia || j.edad || '',
              telefono: telefonoLimpio || j.telefono || '',
              foto: editJugFoto || j.foto || ''
            }
          : j
      )
    );

    try {
      await setDoc(
        doc(db, 'jugadores', String(idOriginal)),
        {
          nombre: nombreLimpio,
          dorsal: dorsalLimpio,
          posicion: posicionLimpia,
          rol: posicionLimpia,
          categoria: categoriaLimpia,
          edad: edadLimpia,
          telefono: telefonoLimpio,
          goles: jugadorActualizado.goles,
          foto: editJugFoto || ''
        },
        { merge: true }
      );
    } catch {
    }

    setEditandoJugadorId(null);
    setMensajeGestionPlantilla(`Datos de ${nombreLimpio} (#${dorsalLimpio}) actualizados.`);
  };

  const handleEliminarJugadorPlantilla = async (jug) => {
    if (!puedeGestionarPlantilla) return;
    if (!window.confirm(`¿Eliminar a ${jug.nombre} (#${jug.dorsal}) de la plantilla?`)) return;

    setPlantilla((prev) => prev.filter((p) => String(p.id) !== String(jug.id)));
    setJugadoresRegistrados((prev) =>
      prev.filter(
        (j) =>
          String(j.id) !== String(jug.id) &&
          !(
            slugBase(j.nombre) === slugBase(jug.nombre) &&
            normalizarDorsal(j.dorsal) === normalizarDorsal(jug.dorsal) &&
            normalizarCategoria(j.categoria) === normalizarCategoria(jug.categoria)
          )
      )
    );
    if (editandoJugadorId === jug.id) {
      setEditandoJugadorId(null);
    }

    try {
      await deleteDoc(doc(db, 'jugadores', String(jug.id)));
    } catch {
    }
    setMensajeGestionPlantilla(`Jugador ${jug.nombre} eliminado de la plantilla.`);
  };

  const handleGuardarPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    setMensajeEspecialDirectiva('');
    if (!esDirectivaDesbloqueada) return;

    const nombreLimpio = especialNombreInput.trim();
    const telefonoLimpio = limpiarTelefono(especialTelefonoInput);
    if (!nombreLimpio || nombreLimpio.length < 2) {
      setMensajeEspecialDirectiva('Escribe el nombre para este perfil especial de directiva.');
      return;
    }

    const rolObj =
      ROLES_ESPECIALES_DIRECTIVA.find((r) => r.value === especialRolSeleccionado) ||
      ROLES_ESPECIALES_DIRECTIVA[0];
    const idEspecial = `dir_esp_${slugBase(rolObj.value)}`;

    const existeYa = perfilesEspecialesDirectiva.some((item) => item.id === idEspecial);
    if (!existeYa && perfilesEspecialesDirectiva.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      setMensajeEspecialDirectiva(
        `Solo se permiten ${MAX_PERFILES_ESPECIALES_DIRECTIVA} perfiles especiales de directiva en total.`
      );
      return;
    }

    const nuevoEspecial = {
      id: idEspecial,
      nombre: nombreLimpio,
      rol: rolObj.value,
      categoria: rolObj.label,
      dorsal: '',
      telefono: telefonoLimpio,
      foto: especialFotoInput || '',
      pinUsuario: pinDirectivaGuardado,
      esReservaDirectiva: true
    };

    setPerfilesEspecialesDirectiva((prev) => {
      const sinEste = prev.filter((item) => item.id !== idEspecial);
      return [nuevoEspecial, ...sinEste].slice(0, MAX_PERFILES_ESPECIALES_DIRECTIVA);
    });

    await registrarJugadorEnCatalogo(nuevoEspecial);
    setEspecialNombreInput('');
    setEspecialTelefonoInput('');
    setEspecialFotoInput('');
    setMensajeEspecialDirectiva(
      `Perfil "${rolObj.label}" (${nombreLimpio}) guardado (${Math.min(
        perfilesEspecialesDirectiva.length + (existeYa ? 0 : 1),
        MAX_PERFILES_ESPECIALES_DIRECTIVA
      )}/${MAX_PERFILES_ESPECIALES_DIRECTIVA}).`
    );
  };

  const handleEliminarPerfilEspecialDirectiva = async (idEspecial) => {
    if (!esDirectivaDesbloqueada) return;
    setPerfilesEspecialesDirectiva((prev) => prev.filter((item) => item.id !== idEspecial));
    setJugadoresRegistrados((prev) => prev.filter((j) => j.id !== idEspecial));
    try {
      await deleteDoc(doc(db, 'jugadores', String(idEspecial)));
    } catch {
    }
    setMensajeEspecialDirectiva('Perfil especial eliminado.');
  };

  const handlePublicarAviso = async (e) => {
    e.preventDefault();
    if (!esDirectivaDesbloqueada || !tituloAviso.trim() || !mensajeAviso.trim()) return;
    const tituloLimpio = tituloAviso.trim();
    const mensajeLimpio = mensajeAviso.trim();
    const nuevo = {
      id: `av_${Date.now()}`,
      titulo: tituloLimpio,
      mensaje: mensajeLimpio,
      urgente: urgenteAviso,
      autor: perfil?.nombre || 'Directiva',
      createdAt: Date.now()
    };
    avisosConocidosRef.current.add(String(nuevo.id));
    setAvisos((prev) => [nuevo, ...prev]);
    setTituloAviso('');
    setMensajeAviso('');
    setUrgenteAviso(false);

    dispararNotificacionNativa(
      urgenteAviso ? `🚨 URGENTE: ${tituloLimpio}` : `📢 Nuevo aviso: ${tituloLimpio}`,
      mensajeLimpio,
      `aviso_${nuevo.id}`
    );

    try {
      await addDoc(collection(db, 'avisos'), {
        titulo: tituloLimpio,
        mensaje: mensajeLimpio,
        urgente: urgenteAviso,
        autor: perfil?.nombre || 'Directiva',
        createdAt: serverTimestamp()
      });
    } catch {
    }
  };

  const handleIniciarEdicionAviso = (av) => {
    if (!esDirectivaDesbloqueada) return;
    setEditandoAvisoId(av.id);
    setEditTituloAviso(av.titulo || '');
    setEditMensajeAviso(av.mensaje || '');
    setEditUrgenteAviso(Boolean(av.urgente));
  };

  const handleGuardarEdicionAviso = async (e, idAviso) => {
    e.preventDefault();
    if (!esDirectivaDesbloqueada || !editTituloAviso.trim() || !editMensajeAviso.trim()) return;
    const tituloLimpio = editTituloAviso.trim();
    const mensajeLimpio = editMensajeAviso.trim();

    setAvisos((prev) =>
      prev.map((a) =>
        String(a.id) === String(idAviso)
          ? { ...a, titulo: tituloLimpio, mensaje: mensajeLimpio, urgente: editUrgenteAviso }
          : a
      )
    );
    setEditandoAvisoId(null);

    try {
      await updateDoc(doc(db, 'avisos', String(idAviso)), {
        titulo: tituloLimpio,
        mensaje: mensajeLimpio,
        urgente: editUrgenteAviso
      });
    } catch {
    }
  };

  const handleBorrarAviso = async (id) => {
    if (!esDirectivaDesbloqueada) return;
    setAvisos((prev) => prev.filter((a) => String(a.id) !== String(id)));
    if (editandoAvisoId === id) setEditandoAvisoId(null);
    try {
      await deleteDoc(doc(db, 'avisos', String(id)));
    } catch {
    }
  };

  const handleCrearPartido = (e) => {
    e.preventDefault();
    if (!esDirectivaDesbloqueada || !nuevoRival.trim()) return;
    const fechaFinal = nuevaFecha.trim() || 'Por confirmar';
    const horaFinal = nuevaHora.trim() || 'Por confirmar';
    const pabellonFinal = nuevoPabellon.trim() || 'Pabellón Municipal de Picanya';
    const nuevo = {
      id: `pt_${Date.now()}`,
      categoria: categoriaActiva,
      estado: 'por-jugar',
      rival: nuevoRival.trim(),
      condicion: nuevaCondicion,
      fecha: fechaFinal,
      hora: horaFinal,
      pabellon: pabellonFinal,
      resultado: '',
      plantillaLocal: null,
      plantillaVisitante: null
    };
    setPartidosLista((prev) => [nuevo, ...prev]);
    setNuevoRival('');
    setNuevaFecha('');
    setNuevaHora('');
    setNuevoPabellon('');
    setPartidosSubtab('por-jugar');
  };

  const handleBorrarPartido = (idPartido) => {
    if (!esDirectivaDesbloqueada) return;
    if (!window.confirm('¿Eliminar este partido?')) return;
    setPartidosLista((prev) => prev.filter((pt) => pt.id !== idPartido));
    setResultadosPorPartido((prev) => {
      const copia = { ...prev };
      delete copia[idPartido];
      return copia;
    });
    if (editandoResultadoId === idPartido) {
      setEditandoResultadoId(null);
      setResultadoInput('');
      setErrorResultado('');
    }
  };

  const handleIniciarEdicionResultado = (pt) => {
    if (!esDirectivaDesbloqueada) return;
    setEditandoResultadoId(pt.id);
    setResultadoInput(resultadosPorPartido[pt.id] || pt.resultado || '');
    setErrorResultado('');
  };

  const handleGuardarResultadoPartido = (e, partidoObj) => {
    e.preventDefault();
    if (!esDirectivaDesbloqueada) return;
    const limpio = resultadoInput.trim();
    if (!limpio) {
      setErrorResultado('Introduce un resultado válido (ej. 4 - 2) o "Descansa".');
      return;
    }
    setResultadosPorPartido((prev) => ({
      ...prev,
      [partidoObj.id]: limpio
    }));
    setPartidosLista((prev) =>
      prev.map((pt) =>
        pt.id === partidoObj.id
          ? {
              ...pt,
              estado: 'jugados',
              resultado: limpio
            }
          : pt
      )
    );
    setEditandoResultadoId(null);
    setResultadoInput('');
    setErrorResultado('');
    setPartidosSubtab('jugados');
  };

  const partidosCategoriaActual = useMemo(
    () =>
      partidosLista.filter(
        (pt) => normalizarCategoria(pt?.categoria || 'Benjamín ♂') === normalizarCategoria(categoriaActiva)
      ),
    [partidosLista, categoriaActiva]
  );

  const partidosPorJugar = useMemo(
    () => partidosCategoriaActual.filter((pt) => pt.estado !== 'jugados'),
    [partidosCategoriaActual]
  );

  const partidosJugados = useMemo(
    () => partidosCategoriaActual.filter((pt) => pt.estado === 'jugados'),
    [partidosCategoriaActual]
  );

  const listaPlantillaUnificada = useMemo(() => {
    const mapa = new Map();

    const agregar = (item, origen) => {
      if (!item || (!item.nombre && !item.dorsal && !item.foto && !item.rol)) return;
      const dorsalLimpio = esRolSinDorsal(item.rol) ? '' : normalizarDorsal(item.dorsal || '');
      const rolLimpio = item.posicion || item.rol || 'Jugador';
      const catLimpia = item.categoria || (esRolSinDorsal(rolLimpio) ? rolLimpio : 'Juvenil ♂');
      const edadLimpia = normalizarEdad(item.edad || '');
      const candidato = {
        id: item.id || crearIdPerfil(item.nombre, dorsalLimpio, '', rolLimpio),
        dorsal: dorsalLimpio,
        nombre: item.nombre || 'Sin nombre',
        posicion: rolLimpio,
        categoria: catLimpia,
        edad: edadLimpia,
        goles: typeof item.goles === 'number' ? item.goles : 0,
        foto: item.foto || '',
        telefono: limpiarTelefono(item.telefono || ''),
        esStaff: esRolSinDorsal(rolLimpio) || Boolean(item.esReservaDirectiva),
        origen
      };

      const clave = obtenerClaveUnicaPerfil(candidato);
      const existente = mapa.get(clave);
      if (!existente) {
        mapa.set(clave, candidato);
      } else {
        mapa.set(clave, {
          ...existente,
          id: existente.id || candidato.id,
          nombre: candidato.nombre || existente.nombre,
          dorsal: candidato.dorsal || existente.dorsal,
          posicion: candidato.posicion || existente.posicion,
          categoria: candidato.categoria || existente.categoria,
          edad: candidato.edad || existente.edad || '',
          goles: Math.max(existente.goles || 0, candidato.goles || 0),
          foto: candidato.foto || existente.foto || '',
          telefono: candidato.telefono || existente.telefono || '',
          esStaff: existente.esStaff || candidato.esStaff
        });
      }
    };

    for (const p of plantilla) agregar(p, 'plantilla');
    for (const j of jugadoresRegistrados) agregar(j, 'registrado');
    for (const esp of perfilesEspecialesDirectiva) agregar(esp, 'especial');
    if (perfil && perfil.nombre) {
      agregar(
        {
          id: perfil.id,
          dorsal: sinDorsalUsuarioActual ? '' : perfil.dorsal,
          nombre: perfil.nombre,
          posicion: perfil.rol || 'Jugador',
          categoria: perfil.categoria || 'Juvenil ♂',
          edad: perfil.edad || '',
          foto: perfil.foto || '',
          telefono: perfil.telefono || ''
        },
        'perfil'
      );
    }

    return Array.from(mapa.values()).sort((a, b) => {
      const aStaff = esStaffPrioritario({ rol: a.posicion, categoria: a.categoria });
      const bStaff = esStaffPrioritario({ rol: b.posicion, categoria: b.categoria });
      if (aStaff !== bStaff) return aStaff ? -1 : 1;

      const numA = parseInt(normalizarDorsal(a.dorsal), 10);
      const numB = parseInt(normalizarDorsal(b.dorsal), 10);
      if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
        return numA - numB;
      }
      return String(a.nombre).localeCompare(String(b.nombre), 'es');
    });
  }, [
    plantilla,
    jugadoresRegistrados,
    perfilesEspecialesDirectiva,
    perfil,
    sinDorsalUsuarioActual
  ]);

  const categoriasDisponiblesFiltro = useMemo(() => {
    const setCats = new Set(CATEGORIAS_CLUB);
    for (const item of listaPlantillaUnificada) {
      if (item.categoria && !esRolSinDorsal(item.categoria)) {
        setCats.add(item.categoria);
      }
    }
    return Array.from(setCats);
  }, [listaPlantillaUnificada]);

  const plantillaFiltrada = useMemo(() => {
    const q = busquedaPlantilla.trim().toLowerCase();
    return listaPlantillaUnificada.filter((jug) => {
      const esStaffItem = esStaffPrioritario({ rol: jug.posicion, categoria: jug.categoria });

      if (filtroGeneroPlantilla === 'FEMENINO' && !esPerfilFemenino(jug)) {
        return false;
      }
      if (filtroGeneroPlantilla === 'MASCULINO' && esPerfilFemenino(jug)) {
        return false;
      }

      if (filtroCategoriaPlantilla !== 'TODAS') {
        if (filtroCategoriaPlantilla === 'STAFF') {
          if (!esStaffItem) return false;
        } else {
          if (esStaffItem) return false;
          if (normalizarCategoria(jug.categoria) !== normalizarCategoria(filtroCategoriaPlantilla)) {
            return false;
          }
        }
      }

      if (!q) return true;
      const dorsalSinHash = normalizarDorsal(jug.dorsal).toLowerCase();
      return (
        String(jug.nombre || '').toLowerCase().includes(q) ||
        String(jug.posicion || '').toLowerCase().includes(q) ||
        String(jug.categoria || '').toLowerCase().includes(q) ||
        dorsalSinHash.includes(q.replace(/^#/, ''))
      );
    });
  }, [
    listaPlantillaUnificada,
    busquedaPlantilla,
    filtroCategoriaPlantilla,
    filtroGeneroPlantilla
  ]);

  if (!sesionIniciada || !perfil) {
    return (
      <div className="app-shell acceso-shell">
        <div className="acceso-card">
          <div className="acceso-header">
            {escudoCargado && (
              <img
                src="/escudo.png"
                alt={NOMBRE_CLUB_APP}
                className="acceso-escudo"
                onError={() => setEscudoCargado(false)}
              />
            )}
            <div className="acceso-titulo">{NOMBRE_CLUB_APP}</div>
            <div className="acceso-subtitulo">
              Acceso privado para jugadores, cuerpo técnico y directiva · {NOMBRE_CREADOR_APP}
            </div>
          </div>

          <div className="acceso-tabs">
            <button
              type="button"
              className={`acceso-tab ${modoAcceso === 'login' ? 'activo' : ''}`}
              onClick={() => {
                setModoAcceso('login');
                setErrorAcceso('');
              }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={`acceso-tab ${modoAcceso === 'registro' ? 'activo' : ''}`}
              onClick={() => {
                setModoAcceso('registro');
                setErrorAcceso('');
              }}
            >
              Registrarse
            </button>
          </div>

          {modoAcceso === 'login' ? (
            <form onSubmit={handleAccesoUsuario} className="acceso-form">
              <label className="campo-label">Rol en el club</label>
              <select
                className="campo-input"
                value={loginRol}
                onChange={(e) => {
                  const nuevoRol = e.target.value;
                  setLoginRol(nuevoRol);
                  if (esRolSinDorsal(nuevoRol)) {
                    setLoginDorsal('');
                  }
                }}
              >
                <option value="Jugador">Jugador / Jugadora</option>
                <option value="Entrenador">Entrenador</option>
                <option value="2º Entrenador">2º Entrenador</option>
                <option value="Directiva">Directiva</option>
              </select>

              <label className="campo-label">Nombre o apodo</label>
              <input
                type="text"
                className="campo-input"
                placeholder={
                  esRolSinDorsal(loginRol)
                    ? 'Ej. Carlos / Directiva'
                    : 'Ej. Marc Navarro'
                }
                value={loginNombre}
                onChange={(e) => setLoginNombre(e.target.value)}
              />

              {!esRolSinDorsal(loginRol) && (
                <>
                  <label className="campo-label">Dorsal</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="campo-input"
                    placeholder="Ej. 10"
                    value={loginDorsal}
                    onChange={(e) => setLoginDorsal(e.target.value)}
                  />

                  <label className="campo-label">Categoría *</label>
                  <SelectorCategoriaYGenero
                    valorActual={loginCategoria}
                    onChangeValor={setLoginCategoria}
                  />
                </>
              )}

              <label className="campo-label">Contraseña o PIN</label>
              <input
                type="password"
                className="campo-input"
                placeholder={`Contraseña (por defecto: ${
                  esDirectiva({ rol: loginRol, nombre: loginNombre })
                    ? pinDirectivaGuardado
                    : PIN_INICIAL_OBLIGATORIO
                })`}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                required
              />

              {errorAcceso && <div className="acceso-error">{errorAcceso}</div>}

              <button type="submit" className="btn-primary acceso-submit">
                Entrar al club
              </button>

              <button
                type="button"
                className="btn-link-recuperar"
                onClick={() => {
                  setRecuperarAbierto((prev) => !prev);
                  setRecMensaje('');
                  setRecNombre(loginNombre);
                  setRecDorsal(loginDorsal);
                }}
              >
                ¿Olvidaste tu contraseña? Restablecerla aquí
              </button>

              {recuperarAbierto && (
                <div className="recuperar-box">
                  <div className="recuperar-titulo">Restablecer contraseña</div>
                  <input
                    type="text"
                    className="campo-input"
                    placeholder="Tu nombre"
                    value={recNombre}
                    onChange={(e) => setRecNombre(e.target.value)}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    className="campo-input"
                    placeholder="Tu dorsal (si aplica)"
                    value={recDorsal}
                    onChange={(e) => setRecDorsal(e.target.value)}
                  />
                  <input
                    type="tel"
                    className="campo-input"
                    placeholder="Teléfono registrado (opcional)"
                    value={recTelefono}
                    onChange={(e) => setRecTelefono(e.target.value)}
                  />
                  <input
                    type="password"
                    className="campo-input"
                    placeholder="Nueva contraseña (mín. 4 caracteres)"
                    value={recNuevoPin}
                    onChange={(e) => setRecNuevoPin(e.target.value)}
                  />
                  <input
                    type="password"
                    className="campo-input"
                    placeholder="Repite la nueva contraseña"
                    value={recConfirmPin}
                    onChange={(e) => setRecConfirmPin(e.target.value)}
                  />
                  {recMensaje && <div className="recuperar-mensaje">{recMensaje}</div>}
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleRecuperarPassword}
                  >
                    Guardar nueva contraseña
                  </button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleAccesoUsuario} className="acceso-form">
              <label className="campo-label">Nombre y apellidos *</label>
              <input
                type="text"
                className="campo-input"
                placeholder="Ej. Lucía Navarro"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                required
              />

              <label className="campo-label">Rol *</label>
              <select
                className="campo-input"
                value={regRol}
                onChange={(e) => {
                  const r = e.target.value;
                  setRegRol(r);
                  if (esRolSinDorsal(r)) setRegDorsal('');
                }}
              >
                <option value="Jugador">Jugador / Jugadora</option>
                <option value="Entrenador">Entrenador</option>
                <option value="2º Entrenador">2º Entrenador</option>
                <option value="Directiva">Directiva</option>
              </select>

              {!esRolSinDorsal(regRol) && (
                <>
                  <label className="campo-label">Dorsal *</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="campo-input"
                    placeholder="Ej. 8"
                    value={regDorsal}
                    onChange={(e) => setRegDorsal(e.target.value)}
                    required
                  />

                  <label className="campo-label">Categoría *</label>
                  <SelectorCategoriaYGenero
                    valorActual={regCategoria}
                    onChangeValor={setRegCategoria}
                  />

                  <label className="campo-label">Edad *</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    className="campo-input"
                    placeholder="Ej. 16"
                    value={regEdad}
                    onChange={(e) => setRegEdad(e.target.value)}
                    required
                  />

                  <label className="campo-label">Teléfono de contacto *</label>
                  <input
                    type="tel"
                    className="campo-input"
                    placeholder="Ej. 600123123"
                    value={regTelefono}
                    onChange={(e) => setRegTelefono(e.target.value)}
                    required
                  />
                </>
              )}

              <label className="campo-label">Crea tu contraseña o PIN *</label>
              <input
                type="password"
                className="campo-input"
                placeholder="Mínimo 4 caracteres"
                value={regPin}
                onChange={(e) => setRegPin(e.target.value)}
                required
              />

              <label className="campo-label">Foto de perfil (opcional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  procesarFotoCircular(e.target.files?.[0], (fotoData) => setRegFoto(fotoData))
                }
              />

              {errorAcceso && <div className="acceso-error">{errorAcceso}</div>}

              <button type="submit" className="btn-primary acceso-submit">
                Crear cuenta y entrar
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const dorsalPerfilLimpio = String(perfil?.dorsal || '').trim();
  const mostrarDorsalCabecera =
    !sinDorsalUsuarioActual && dorsalPerfilLimpio !== '' && dorsalPerfilLimpio !== '0';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-wrap">
          {escudoCargado && (
            <img
              src="/escudo.png"
              alt={NOMBRE_CLUB_APP}
              className="club-escudo-img"
              onError={() => setEscudoCargado(false)}
            />
          )}
          <div>
            <div className="brand-title">{NOMBRE_CLUB_APP}</div>
            <div className="brand-subtitle">
              Club de Fútbol Sala · <TextoConSignoGenero texto={perfil.categoria || 'Club'} /> ·{' '}
              {NOMBRE_CREADOR_APP}
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-noti"
            onClick={activarNotificaciones}
            title="Activar o probar notificaciones"
          >
            <Bell size={14} />
            <span>{notificacionesActivas ? 'Avisos ON' : 'Avisos'}</span>
          </button>

          <div className="perfil-menu-container">
            <button
              type="button"
              className="user-chip user-chip-btn"
              onClick={() => setMenuPerfilAbierto((prev) => !prev)}
              title="Opciones de cuenta y sesión"
            >
              <AvatarCircular
                src={perfil.foto}
                alt={perfil.nombre || 'Foto de perfil'}
                letra={perfil.nombre?.[0] || 'U'}
                tamano={32}
              />
              <span>
                {formatearEtiquetaUsuarioCabecera(
                  perfil,
                  mostrarDorsalCabecera,
                  dorsalPerfilLimpio
                )}
              </span>
            </button>

            {menuPerfilAbierto && (
              <div className="perfil-menu-dropdown">
                <button
                  type="button"
                  className="perfil-menu-item"
                  onClick={() => {
                    setMenuPerfilAbierto(false);
                    handleAbrirEditarPerfil();
                  }}
                >
                  <User size={14} />
                  <span>Editar mi perfil y contraseña</span>
                </button>
                <button
                  type="button"
                  className="perfil-menu-item perfil-menu-logout"
                  onClick={handleCerrarSesion}
                >
                  <LogOut size={14} />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`btn-directiva ${esDirectivaDesbloqueada ? 'activa' : ''}`}
            onClick={handleSolicitarDirectiva}
          >
            {esDirectivaDesbloqueada ? <Unlock size={14} /> : <Lock size={14} />}
            <span>{esDirectivaDesbloqueada ? 'Directiva ON' : 'Directiva'}</span>
          </button>
        </div>
      </header>

      {bannerAviso && (
        <div className="banner-aviso-flotante" role="status">
          <div>
            <div className="banner-aviso-titulo">{bannerAviso.titulo}</div>
            <div className="banner-aviso-cuerpo">{bannerAviso.cuerpo}</div>
          </div>
          <button
            type="button"
            className="banner-aviso-cerrar"
            onClick={() => setBannerAviso(null)}
            aria-label="Cerrar aviso"
          >
            ✕
          </button>
        </div>
      )}

      {alertaEntrenamiento && (
        <div className="alerta-entreno-box">
          <div className="alerta-entreno-badge">{alertaEntrenamiento.estadoTexto}</div>
          <div className="alerta-entreno-texto">
            <strong>{alertaEntrenamiento.titulo}</strong> · {alertaEntrenamiento.horario} ·{' '}
            <TextoConSignoGenero texto={alertaEntrenamiento.categorias} />
          </div>
        </div>
      )}

      <main className="main-content">
        {tab === 'partidos' && (
          <section>
            <div className="section-header-row">
              <h2>Partidos</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => sincronizarPartidosDesdeFfcv({ forzar: true, silencioso: false })}
                  disabled={sincronizandoFfcv}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <RefreshCw size={14} />
                  <span>{sincronizandoFfcv ? 'Actualizando...' : 'Actualizar'}</span>
                </button>
                <a
                  href={URLS_FFCV_POR_CATEGORIA[categoriaActiva] || URL_FFCV_EQUIPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    textDecoration: 'none'
                  }}
                >
                  <ExternalLink size={14} />
                  <span>FFCV</span>
                </a>
              </div>
            </div>

            <div className="subtabs" style={{ marginBottom: 10 }}>
              {CATEGORIAS_VISIBLES_CLUB.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`subtab ${
                    normalizarCategoria(categoriaActiva) === normalizarCategoria(cat) ? 'active' : ''
                  }`}
                  onClick={() => seleccionarCategoria(cat)}
                >
                  <TextoConSignoGenero texto={cat} />
                </button>
              ))}
            </div>

            {estadoSincronizacion && (
              <div
                className="card"
                style={{
                  padding: '8px 12px',
                  marginBottom: 10,
                  fontSize: 12.5,
                  color: 'var(--muted)'
                }}
              >
                {estadoSincronizacion}
              </div>
            )}

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'por-jugar' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('por-jugar')}
              >
                Por jugar ({partidosPorJugar.length})
              </button>
              <button
                type="button"
                className={`subtab ${partidosSubtab === 'jugados' ? 'active' : ''}`}
                onClick={() => setPartidosSubtab('jugados')}
              >
                Jugados ({partidosJugados.length})
              </button>
            </div>

            {esDirectivaDesbloqueada && (
              <form className="card form-grid" onSubmit={handleCrearPartido}>
                <h3>Añadir partido ({categoriaActiva})</h3>
                <input
                  type="text"
                  placeholder="Equipo rival"
                  value={nuevoRival}
                  onChange={(e) => setNuevoRival(e.target.value)}
                  required
                />
                <select value={nuevaCondicion} onChange={(e) => setNuevaCondicion(e.target.value)}>
                  <option value="Local">Local</option>
                  <option value="Visitante">Visitante</option>
                </select>
                <input
                  type="text"
                  placeholder="Fecha (ej. 15/11/2026)"
                  value={nuevaFecha}
                  onChange={(e) => setNuevaFecha(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Hora (ej. 18:00)"
                  value={nuevaHora}
                  onChange={(e) => setNuevaHora(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Pabellón"
                  value={nuevoPabellon}
                  onChange={(e) => setNuevoPabellon(e.target.value)}
                />
                <button type="submit" className="btn-primary">
                  Guardar partido
                </button>
              </form>
            )}

            <div className="cards-list">
              {(partidosSubtab === 'por-jugar' ? partidosPorJugar : partidosJugados).length === 0 ? (
                <div className="card" style={{ padding: 16, textAlign: 'center', color: 'var(--muted)' }}>
                  No hay partidos en {partidosSubtab === 'por-jugar' ? 'Por jugar' : 'Jugados'} para{' '}
                  <TextoConSignoGenero texto={categoriaActiva} />.
                </div>
              ) : (
                (partidosSubtab === 'por-jugar' ? partidosPorJugar : partidosJugados).map((pt) => {
                  const esJugado = pt.estado === 'jugados';
                  const resultadoMostrado = esJugado
                    ? resultadosPorPartido[pt.id] || pt.resultado || ''
                    : '';
                  const esDescanso =
                    pt.condicion === 'Descanso' || String(pt.rival || '').toLowerCase() === 'descansa';

                  return (
                    <div
                      key={pt.id}
                      className="card partido-card"
                      onClick={() => setPartidoSeleccionadoDetalle(pt)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="partido-top">
                        <span className="badge">
                          {esDescanso ? 'Descansa' : pt.condicion} ·{' '}
                          <TextoConSignoGenero texto={pt.categoria || categoriaActiva} />
                        </span>
                        <span className="fecha-txt">
                          {pt.fecha}
                          {pt.hora ? ` · ${pt.hora}` : ''}
                        </span>
                      </div>
                      <div className="partido-rival">
                        {esDescanso
                          ? `${NOMBRE_CLUB_APP} · Descansa`
                          : pt.condicion === 'Visitante'
                          ? `${pt.rival} vs ${NOMBRE_CLUB_APP}`
                          : `${NOMBRE_CLUB_APP} vs ${pt.rival}`}
                      </div>
                      <div className="partido-pabellon">📍 {pt.pabellon}</div>

                      {esJugado && resultadoMostrado && (
                        <div className="resultado-box">
                          <span>Resultado:</span>
                          <strong>{resultadoMostrado}</strong>
                        </div>
                      )}

                      {esDirectivaDesbloqueada && (
                        <div className="partido-acciones" onClick={(e) => e.stopPropagation()}>
                          {editandoResultadoId === pt.id ? (
                            <form
                              className="resultado-form"
                              onSubmit={(e) => handleGuardarResultadoPartido(e, pt)}
                            >
                              <input
                                type="text"
                                placeholder="Ej. 4 - 2"
                                value={resultadoInput}
                                onChange={(e) => setResultadoInput(e.target.value)}
                                required
                              />
                              <button type="submit" className="btn-primary btn-sm">
                                Guardar resultado
                              </button>
                              <button
                                type="button"
                                className="btn-secondary btn-sm"
                                onClick={() => {
                                  setEditandoResultadoId(null);
                                  setErrorResultado('');
                                }}
                              >
                                Cancelar
                              </button>
                            </form>
                          ) : (
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              onClick={() => handleIniciarEdicionResultado(pt)}
                            >
                              {resultadoMostrado ? 'Editar resultado' : 'Poner resultado'}
                            </button>
                          )}

                          <button
                            type="button"
                            className="btn-danger-sm"
                            onClick={() => handleBorrarPartido(pt.id)}
                          >
                            <Trash2 size={14} />
                            <span>Borrar</span>
                          </button>
                        </div>
                      )}

                      {errorResultado && editandoResultadoId === pt.id && (
                        <div className="error-txt">{errorResultado}</div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        {tab === 'avisos' && (
          <section>
            <div className="section-header-row">
              <h2>Avisos y Club</h2>
            </div>

            <div className="subtabs">
              <button
                type="button"
                className={`subtab ${avisosSubtab === 'avisos' ? 'active' : ''}`}
                onClick={() => setAvisosSubtab('avisos')}
              >
                Avisos
              </button>
              <button
                type="button"
                className={`subtab ${avisosSubtab === 'club' ? 'active' : ''}`}
                onClick={() => setAvisosSubtab('club')}
              >
                Club
              </button>
            </div>

            {avisosSubtab === 'avisos' ? (
              <>
                {esDirectivaDesbloqueada && (
                  <form className="card form-grid" onSubmit={handlePublicarAviso}>
                    <h3>Publicar nuevo aviso</h3>
                    <input
                      type="text"
                      placeholder="Título del aviso"
                      value={tituloAviso}
                      onChange={(e) => setTituloAviso(e.target.value)}
                      required
                    />
                    <textarea
                      rows={3}
                      placeholder="Escribe el mensaje para el club..."
                      value={mensajeAviso}
                      onChange={(e) => setMensajeAviso(e.target.value)}
                      required
                    />
                    <label className="check-row">
                      <input
                        type="checkbox"
                        checked={urgenteAviso}
                        onChange={(e) => setUrgenteAviso(e.target.checked)}
                      />
                      <span>Marcar como urgente</span>
                    </label>
                    <button type="submit" className="btn-primary">
                      Publicar aviso
                    </button>
                  </form>
                )}

                <div className="cards-list">
                  {avisos.map((av) => (
                    <article key={av.id} className={`card aviso-card ${av.urgente ? 'urgente' : ''}`}>
                      {editandoAvisoId === av.id && esDirectivaDesbloqueada ? (
                        <form className="form-grid" onSubmit={(e) => handleGuardarEdicionAviso(e, av.id)}>
                          <input
                            type="text"
                            value={editTituloAviso}
                            onChange={(e) => setEditTituloAviso(e.target.value)}
                            required
                          />
                          <textarea
                            rows={3}
                            value={editMensajeAviso}
                            onChange={(e) => setEditMensajeAviso(e.target.value)}
                            required
                          />
                          <label className="check-row">
                            <input
                              type="checkbox"
                              checked={editUrgenteAviso}
                              onChange={(e) => setEditUrgenteAviso(e.target.checked)}
                            />
                            <span>Marcar como urgente</span>
                          </label>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="submit" className="btn-primary btn-sm">
                              Guardar cambios
                            </button>
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              onClick={() => setEditandoAvisoId(null)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="aviso-top">
                            <span className={`badge ${av.urgente ? 'badge-urgente' : ''}`}>
                              {av.urgente ? 'URGENTE' : 'AVISO'}
                            </span>
                            <span className="autor-txt">{av.autor || 'Directiva'}</span>
                            {esDirectivaDesbloqueada && (
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn-secondary btn-sm"
                                  onClick={() => handleIniciarEdicionAviso(av)}
                                  title="Editar aviso"
                                >
                                  <Pencil size={13} />
                                  <span>Editar</span>
                                </button>
                                <button
                                  type="button"
                                  className="btn-danger-sm"
                                  onClick={() => handleBorrarAviso(av.id)}
                                  title="Borrar aviso"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            )}
                          </div>
                          <h3>{av.titulo}</h3>
                          <p>{av.mensaje}</p>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="cards-list">
                <div className="card">
                  <h3>Redes sociales oficiales del club</h3>
                  <p className="subtexto-card">
                    Sigue toda la actualidad de <strong>{NOMBRE_CLUB_APP}</strong> en sus canales oficiales:
                  </p>
                  <div className="redes-grid">
                    {REDES_SOCIALES_CLUB.map((red) => (
                      <a
                        key={red.nombre}
                        href={red.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="red-social-card"
                        style={{ '--color-red': red.color }}
                      >
                        <div className="red-social-nombre">{red.nombre}</div>
                        <div className="red-social-detalle">{red.detalle}</div>
                        <div className="red-social-link">Abrir enlace ↗</div>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3>Pabellones y ubicaciones</h3>
                  {PABELLONES.map((pab) => (
                    <div key={pab.nombre} className="info-item">
                      <div>
                        <div className="info-titulo">{pab.nombre}</div>
                        <div className="info-sub">{pab.zona}</div>
                      </div>
                      <a href={pab.mapa} target="_blank" rel="noopener noreferrer" className="btn-link">
                        <Navigation size={14} />
                        <span>Ver mapa</span>
                      </a>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3>Horarios habituales de entrenamiento</h3>
                  {ENTRENOS.map((ent) => (
                    <div key={ent.categoria} className="info-item">
                      <div>
                        <div className="info-titulo">
                          <TextoConSignoGenero texto={ent.categoria} />
                        </div>
                        <div className="info-sub">{ent.dias}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3>Seguridad y acceso de directiva</h3>
                  <p className="subtexto-card">
                    Cambia el PIN de directiva cuando lo necesites. Se guarda en el dispositivo y en el club.
                  </p>
                  {!esDirectivaDesbloqueada ? (
                    <button type="button" className="btn-primary" onClick={handleSolicitarDirectiva}>
                      Desbloquear modo directiva para cambiar PIN
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => {
                          setCambiarPinAbierto((prev) => !prev);
                          setMensajeCambioPin('');
                        }}
                      >
                        <KeyRound size={15} />
                        <span>{cambiarPinAbierto ? 'Ocultar cambio de PIN' : 'Cambiar PIN de directiva'}</span>
                      </button>

                      {cambiarPinAbierto && (
                        <form className="form-grid pin-change-form" onSubmit={handleCambiarPinDirectiva}>
                          <input
                            type="password"
                            placeholder="PIN actual"
                            value={pinActualInput}
                            onChange={(e) => setPinActualInput(e.target.value)}
                            required
                          />
                          <input
                            type="password"
                            placeholder="Nuevo PIN (mín. 4 caracteres)"
                            value={nuevoPinInput}
                            onChange={(e) => setNuevoPinInput(e.target.value)}
                            required
                          />
                          <input
                            type="password"
                            placeholder="Confirmar nuevo PIN"
                            value={confirmPinInput}
                            onChange={(e) => setConfirmPinInput(e.target.value)}
                            required
                          />
                          {mensajeCambioPin && <div className="info-msg">{mensajeCambioPin}</div>}
                          <button type="submit" className="btn-primary">
                            Guardar nuevo PIN
                          </button>
                        </form>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === 'plantilla' && (
          <section>
            <div className="section-header-row">
              <h2>Plantilla del Club</h2>
            </div>

            {puedeGestionarPlantilla && (
              <form className="card form-grid" onSubmit={handleAgregarJugadorPlantilla}>
                <h3>Añadir jugador a la plantilla</h3>
                <input
                  type="text"
                  placeholder="Nombre y apellidos del jugador *"
                  value={nuevoJugadorNombre}
                  onChange={(e) => setNuevoJugadorNombre(e.target.value)}
                  required
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Dorsal (ej. 14) *"
                  value={nuevoJugadorDorsal}
                  onChange={(e) => setNuevoJugadorDorsal(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Posición (ej. Pívot, Ala, Cierre, Portero)"
                  value={nuevoJugadorPosicion}
                  onChange={(e) => setNuevoJugadorPosicion(e.target.value)}
                />
                <SelectorCategoriaYGenero
                  valorActual={nuevoJugadorCategoria}
                  onChangeValor={setNuevoJugadorCategoria}
                />
                <input
                  type="number"
                  min="1"
                  max="99"
                  placeholder="Edad (opcional)"
                  value={nuevoJugadorEdad}
                  onChange={(e) => setNuevoJugadorEdad(e.target.value)}
                />
                <input
                  type="tel"
                  placeholder="Teléfono (opcional)"
                  value={nuevoJugadorTelefono}
                  onChange={(e) => setNuevoJugadorTelefono(e.target.value)}
                />
                <label className="campo-label">Foto del jugador (opcional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    procesarFotoCircular(e.target.files?.[0], (fotoData) =>
                      setNuevoJugadorFoto(fotoData)
                    )
                  }
                />
                {mensajeGestionPlantilla && (
                  <div className="info-msg">{mensajeGestionPlantilla}</div>
                )}
                <button type="submit" className="btn-primary">
                  <UserPlus size={15} />
                  <span>Añadir a plantilla</span>
                </button>
              </form>
            )}

            {esDirectivaDesbloqueada && (
              <form className="card form-grid" onSubmit={handleGuardarPerfilEspecialDirectiva}>
                <h3>
                  Perfiles especiales de directiva ({perfilesEspecialesDirectiva.length}/
                  {MAX_PERFILES_ESPECIALES_DIRECTIVA})
                </h3>
                <select
                  value={especialRolSeleccionado}
                  onChange={(e) => setEspecialRolSeleccionado(e.target.value)}
                >
                  {ROLES_ESPECIALES_DIRECTIVA.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Nombre de quien ocupa este puesto *"
                  value={especialNombreInput}
                  onChange={(e) => setEspecialNombreInput(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  placeholder="Teléfono (opcional)"
                  value={especialTelefonoInput}
                  onChange={(e) => setEspecialTelefonoInput(e.target.value)}
                />
                <label className="campo-label">Foto (opcional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    procesarFotoCircular(e.target.files?.[0], (fotoData) =>
                      setEspecialFotoInput(fotoData)
                    )
                  }
                />
                {mensajeEspecialDirectiva && (
                  <div className="info-msg">{mensajeEspecialDirectiva}</div>
                )}
                <button type="submit" className="btn-primary">
                  Guardar perfil especial
                </button>

                {perfilesEspecialesDirectiva.length > 0 && (
                  <div className="cards-list" style={{ marginTop: 6 }}>
                    {perfilesEspecialesDirectiva.map((esp) => (
                      <div key={esp.id} className="info-item">
                        <div>
                          <div className="info-titulo">
                            {esp.nombre} · <strong>{esp.rol}</strong>
                          </div>
                          {esp.telefono && <div className="info-sub">Tel: {esp.telefono}</div>}
                        </div>
                        <button
                          type="button"
                          className="btn-danger-sm"
                          onClick={() => handleEliminarPerfilEspecialDirectiva(esp.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </form>
            )}

            <div className="card" style={{ marginBottom: 12 }}>
              <div className="form-grid" style={{ gap: 8 }}>
                <input
                  type="text"
                  placeholder="Buscar por nombre, dorsal, categoría o puesto..."
                  value={busquedaPlantilla}
                  onChange={(e) => setBusquedaPlantilla(e.target.value)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select
                    value={filtroCategoriaPlantilla}
                    onChange={(e) => setFiltroCategoriaPlantilla(e.target.value)}
                  >
                    <option value="TODAS">Todas las categorías</option>
                    <option value="STAFF">Cuerpo técnico y directiva</option>
                    {categoriasDisponiblesFiltro.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filtroGeneroPlantilla}
                    onChange={(e) => setFiltroGeneroPlantilla(e.target.value)}
                  >
                    <option value="TODOS">Masculino y Femenino</option>
                    <option value="MASCULINO">Solo Masculino (♂)</option>
                    <option value="FEMENINO">Solo Femenino (♀)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="cards-list">
              {plantillaFiltrada.map((jug) => {
                const esStaffItem = esStaffPrioritario({
                  rol: jug.posicion,
                  categoria: jug.categoria
                });
                const dorsalLimpio = normalizarDorsal(jug.dorsal);
                const mostrarDorsal = !esStaffItem && dorsalLimpio && dorsalLimpio !== '0';
                const estaEditando = editandoJugadorId === jug.id && puedeGestionarPlantilla;

                return (
                  <div key={jug.id} className="card jugador-card">
                    <AvatarCircular
                      src={jug.foto}
                      alt={jug.nombre}
                      letra={jug.nombre?.[0] || 'J'}
                      tamano={48}
                    />
                    <div className="jugador-info" style={{ flex: 1, minWidth: 0 }}>
                      {estaEditando ? (
                        <form
                          className="form-grid"
                          style={{ marginTop: 4 }}
                          onSubmit={(e) => handleGuardarEdicionJugador(e, jug.id)}
                        >
                          <input
                            type="text"
                            value={editJugNombre}
                            onChange={(e) => setEditJugNombre(e.target.value)}
                            placeholder="Nombre"
                            required
                          />
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={editJugDorsal}
                              onChange={(e) => setEditJugDorsal(e.target.value)}
                              placeholder="Dorsal"
                              required
                            />
                            <input
                              type="number"
                              min="1"
                              max="99"
                              value={editJugEdad}
                              onChange={(e) => setEditJugEdad(e.target.value)}
                              placeholder="Edad"
                            />
                          </div>
                          <input
                            type="text"
                            value={editJugPosicion}
                            onChange={(e) => setEditJugPosicion(e.target.value)}
                            placeholder="Posición"
                          />
                          <SelectorCategoriaYGenero
                            valorActual={editJugCategoria}
                            onChangeValor={setEditJugCategoria}
                          />
                          <input
                            type="tel"
                            value={editJugTelefono}
                            onChange={(e) => setEditJugTelefono(e.target.value)}
                            placeholder="Teléfono"
                          />
                          <input
                            type="number"
                            min="0"
                            value={editJugGoles}
                            onChange={(e) => setEditJugGoles(e.target.value)}
                            placeholder="Goles"
                          />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              procesarFotoCircular(e.target.files?.[0], (fotoData) =>
                                setEditJugFoto(fotoData)
                              )
                            }
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="submit" className="btn-primary btn-sm">
                              Guardar
                            </button>
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              onClick={() => setEditandoJugadorId(null)}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="jugador-nombre">
                            {mostrarDorsal && <span className="dorsal-tag">#{dorsalLimpio}</span>}{' '}
                            <strong>{jug.nombre}</strong>
                          </div>
                          <div className="jugador-meta">
                            {jug.posicion} · <TextoConSignoGenero texto={jug.categoria} />
                            {jug.edad ? ` · ${jug.edad} años` : ''}
                          </div>
                          {jug.telefono && (
                            <div className="jugador-tel">
                              <Phone size={12} />
                              <span>{jug.telefono}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {!estaEditando && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        {!esStaffItem && (
                          <div className="goles-badge" title="Goles">
                            <Award size={14} />
                            <span>{jug.goles || 0}</span>
                          </div>
                        )}
                        {puedeGestionarPlantilla && (
                          <>
                            <button
                              type="button"
                              className="btn-secondary btn-sm"
                              onClick={() => handleIniciarEdicionJugador(jug)}
                              title="Editar jugador"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              className="btn-danger-sm"
                              onClick={() => handleEliminarJugadorPlantilla(jug)}
                              title="Eliminar jugador"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {tab === 'perfil' && (
          <section>
            <div className="section-header-row">
              <h2>Mi Perfil</h2>
              <button type="button" className="btn-secondary btn-sm" onClick={handleCerrarSesion}>
                <LogOut size={14} />
                <span>Cerrar sesión</span>
              </button>
            </div>

            <TarjetaMiPerfil
              perfil={perfil}
              sinDorsalUsuarioActual={sinDorsalUsuarioActual}
              handleAbrirEditarPerfil={handleAbrirEditarPerfil}
            />

            <div className="card" style={{ marginTop: 12 }}>
              <h3>Completa tu ficha del club</h3>
              <p className="subtexto-card">
                Mantén al día tu foto, dorsal, categoría, edad, teléfono y contraseña para que figuren correctamente en la plantilla del club.
              </p>
              <div className="info-item">
                <div>
                  <div className="info-titulo">Estado de tu ficha</div>
                  <div className="info-sub">
                    {perfilJugadorCompleto(perfil)
                      ? 'Ficha completa y sincronizada'
                      : 'Revisa que tengas dorsal, categoría, edad, teléfono y contraseña'}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button
          type="button"
          className={`nav-item ${tab === 'partidos' ? 'active' : ''}`}
          onClick={() => setTab('partidos')}
        >
          <Calendar size={20} />
          <span>Partidos</span>
        </button>

        <button
          type="button"
          className={`nav-item ${tab === 'avisos' ? 'active' : ''}`}
          onClick={() => setTab('avisos')}
        >
          <Bell size={20} />
          <span>Avisos</span>
        </button>

        <button
          type="button"
          className={`nav-item ${tab === 'plantilla' ? 'active' : ''}`}
          onClick={() => setTab('plantilla')}
        >
          <Trophy size={20} />
          <span>Plantilla</span>
        </button>

        <button
          type="button"
          className={`nav-item ${tab === 'perfil' ? 'active' : ''}`}
          onClick={() => setTab('perfil')}
        >
          <Shield size={20} />
          <span>Perfil</span>
        </button>
      </nav>

      {partidoSeleccionadoDetalle && (
        <PantallaDetallePartidoSeleccionado
          partido={partidoSeleccionadoDetalle}
          escudoCargado={escudoCargado}
          categoriaActiva={categoriaActiva}
          onCerrar={() => setPartidoSeleccionadoDetalle(null)}
        />
      )}

      {modalPinAbierto && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>Acceso Directiva</h3>
            <p>Introduce el PIN de directiva para activar los controles de gestión.</p>
            <form onSubmit={handleVerificarPinDirectiva} className="form-grid">
              <input
                type="password"
                placeholder="PIN de directiva"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                autoFocus
                required
              />
              {errorPin && <div className="error-txt">{errorPin}</div>}
              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Desbloquear
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setModalPinAbierto(false);
                    setErrorPin('');
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalEditarAbierto && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>Editar mi perfil</h3>
            <form onSubmit={handleGuardarPerfil} className="form-grid">
              <label className="campo-label">Nombre y apellidos</label>
              <input
                type="text"
                placeholder="Tu nombre"
                value={editNombre}
                onChange={(e) => setEditNombre(e.target.value)}
                required
              />

              {!sinDorsalUsuarioActual && (
                <>
                  <label className="campo-label">Dorsal</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Dorsal (ej. 10)"
                    value={editDorsal}
                    onChange={(e) => setEditDorsal(e.target.value)}
                    required
                  />

                  <label className="campo-label">Categoría</label>
                  <SelectorCategoriaYGenero
                    valorActual={editCategoria}
                    onChangeValor={setEditCategoria}
                  />

                  <label className="campo-label">Edad</label>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    placeholder="Edad (ej. 16)"
                    value={editEdad}
                    onChange={(e) => setEditEdad(e.target.value)}
                    required
                  />

                  <label className="campo-label">Teléfono</label>
                  <input
                    type="tel"
                    placeholder="Teléfono de contacto"
                    value={editTelefono}
                    onChange={(e) => setEditTelefono(e.target.value)}
                    required
                  />
                </>
              )}

              <label className="campo-label">Contraseña o PIN</label>
              <input
                type="password"
                placeholder="Nueva contraseña (mín. 4 caracteres)"
                value={editPin}
                onChange={(e) => setEditPin(e.target.value)}
                required
              />

              <label className="campo-label">Foto de perfil</label>
              <div className="foto-picker-row">
                <AvatarCircular
                  src={editFoto}
                  alt={editNombre || 'Foto de perfil'}
                  letra={editNombre?.[0] || 'U'}
                  tamano={48}
                />
                <label className="btn-secondary btn-foto-label">
                  <Camera size={15} />
                  <span>Elegir foto</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      procesarFotoCircular(e.target.files?.[0], (fotoData) => setEditFoto(fotoData))
                    }
                  />
                </label>
                {editFoto && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setEditFoto('')}
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  Guardar
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setModalEditarAbierto(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
