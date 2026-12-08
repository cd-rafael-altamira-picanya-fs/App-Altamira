import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { db, auth } from './firebase';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  reload,
  updatePassword
} from 'firebase/auth';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDocs,
  getDocsFromServer,
  query,
  where,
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
  ArrowRight,
  Camera,
  KeyRound,
  Navigation,
  LogOut,
  UserPlus,
  Phone,
  RefreshCw,
  ExternalLink,
  Pencil,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Info
} from 'lucide-react';


function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const { style, ...inputProps } = props;
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        {...inputProps}
        type={visible ? 'text' : 'password'}
        style={{ ...style, paddingRight: '46px', boxSizing: 'border-box' }}
      />
      <button
        type="button"
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        onClick={() => setVisible(value => !value)}
        style={{
          position: 'absolute', right: 7, top: '50%', transform: 'translateY(-50%)',
          border: 0, background: 'transparent', color: 'inherit', opacity: .8,
          padding: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer'
        }}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}

const NOMBRE_CLUB_APP = 'C.D. Rafael Altamira Picanya';
const NOMBRE_CREADOR_APP = '@dagakol';
const PIN_INICIAL_OBLIGATORIO = '1234';
const PIN_DIRECTIVA_INICIAL = '1980';
const MAX_PERFILES_ESPECIALES_DIRECTIVA = 5;
const TTL_SINCRONIZACION_MS = 6 * 60 * 60 * 1000;
const CLAVE_PARTIDOS_LOCAL = 'cdra_partidos_local_ffcv_v7';

const URL_PARTIDO_J1_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577306#alineaciones';
const URL_PARTIDO_J3_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577319#alineaciones';
const URL_PARTIDO_J4_FFCV =
  'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577326#alineaciones';

const COORDENADAS_PABELLONES_FFCV = {
  'polideportivo de picanya pista techada': '39.445978,-0.442227',
  'polideportivo municipal de picanya': '39.445978,-0.442227',
  'colegio publico juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio público juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'c.d. juan comenius': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'colegio salesianos san antonio abad pista 2':
    'Av. Primado Reig, 2, La Zaidía, 46009 Valencia',
  'colegio nino jesus': '39.489409,-0.402326',
  'colegio niño jesús': '39.489409,-0.402326',
  'colegio c.e. la anunciacion': 'C. Conserva, 2, Camins al Grau, 46022 Valencia',
  'colegio edelweiss school': 'Carrer del pino, 19',
  'polideportivo parque de benicalap': '39.497068,-0.394920',
  'colegio san pedro pascual pista a': '39.472973,-0.392494',
  'colegio agustinos pista 2': 'C/ d\'Albacete, 5, Extramurs, 46007 Valencia',
  'colegio inmaculado corazon de maria a': 'Carrer de González Martí, 4, Extramurs, 46008 València',
  'colegio inmaculado corazón de maría a': 'Carrer de González Martí, 4, Extramurs, 46008 València',
  'colegio sagrada familia': '39.488135,-0.402537',
  'pabellon el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellón el vedat': 'Pabellón El Vedat, Torrent, Valencia',
  'pabellon deportivo san jose de calasanz': '39.476037,-0.363838',
  'pabellón deportivo san jose de calasanz': '39.476037,-0.363838',
  'pabellon deportivo anabel medina torrent': '39.431637,-0.485786',
  'pabellón deportivo anabel medina torrent': '39.431637,-0.485786',
  "palau d'esport de alzira": 'Carrer Pere Morell, 46600 Alzira, Valencia',
  'pabellon mpal. fuente la higuera': 'Carrer Barranc, 12, Font de la Figuera',
  'pabellón mpal. fuente la higuera': 'Carrer Barranc, 12, Font de la Figuera',
  'pavello municipal': 'Carrer Barranc, 12, Font de la Figuera',
  'pista colegio publico juan comenius pabellon': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'comenius centre educatiu': 'C. San Pancracio, 33, La Zaidía, 46009 Valencia',
  'ceip el baladre pista 1': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'colegio publico baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'colegio público baladre': 'Carrer la Senyera, 52, 46210 Picanya, València',
  'polideportivo mpal. de picassent pista futbol sala': 'Av. Blasco Ibáñez, 4, 46220 Picassent, Valencia',
  "pabellon deportivo d'esports-carcaixent": '39.119187,-0.453044',
  "pabellón deportivo d'esports-carcaixent": '39.119187,-0.453044',
  'pabellon polideportivo carcaixent': '39.119187,-0.453044',
  'pabellón polideportivo carcaixent': '39.119187,-0.453044',
  'pabellon deportivo mpal. bovalar (pista azul)': 'Jaume I, 21-17, Alaquàs',
  'pabellón deportivo mpal. bovalar (pista azul)': 'Jaume I, 21-17, Alaquàs',
  'pabellon deportivo mpal. de sueca': 'Pabellón Deportivo Municipal de Sueca, Sueca, Valencia',
  'pabellón deportivo mpal. de sueca': 'Pabellón Deportivo Municipal de Sueca, Sueca, Valencia',
  'pabellon mpal. de massanassa': 'Carrer del Poliesportiu, 0, 46470 Massanassa, València',
  'pabellón mpal. de massanassa': 'Carrer del Poliesportiu, 0, 46470 Massanassa, València',
  'pabellon mpal. de corbera': 'Carrer de Mestral, 4, 46612 Corbera, València',
  'pabellón mpal. de corbera': 'Carrer de Mestral, 4, 46612 Corbera, València',
  'ceip jose soto mico': '39.449781,-0.389779',
  'ceip josé soto micó': '39.449781,-0.389779',
  'pavello covert 9 de octubre algemesi': 'Carrer de Joan Fuster, 5, 46680 Algemesí, València',
  'pavelló covert 9 de octubre algemesí': 'Carrer de Joan Fuster, 5, 46680 Algemesí, València',
  'pabellon deportivo mpal. la rutga': 'Cerca de Camí de la Rotglà, 14, 46692 Montesa, València',
  'pabellón deportivo mpal. la rutga': 'Cerca de Camí de la Rotglà, 14, 46692 Montesa, València',
  'pabellon mpal. vicent marti "galan" picanya': '39.445961,-0.442199',
  'pabellón mpal. vicent martí "galán" picanya': '39.445961,-0.442199',
  'pabellon mpal. vicent marti galan picanya': '39.445961,-0.442199',
  'pabellón mpal. vicent martí galán picanya': '39.445961,-0.442199',
  'colegio maristas cullera': 'Av. del Port, 21, 46400 Cullera, Valencia',
  'pabellon mpal. alfafar suma': 'Av. Orba, 46910 Alfafar, Valencia',
  'pabellón mpal. alfafar suma': 'Av. Orba, 46910 Alfafar, Valencia',
  'pabellon deportivo la solana': 'C. San Felipe, 1, 46850 L\'Olleria, Valencia',
  'pabellón deportivo la solana': 'C. San Felipe, 1, 46850 L\'Olleria, Valencia',
  'pabellon constitucion': 'Carrer Xiquet de Quart, 6, 46930 Quart de Poblet, València',
  'pabellón constitución': 'Carrer Xiquet de Quart, 6, 46930 Quart de Poblet, València'
};

function limpiarNombreInstalacion(raw) {
  let texto = String(raw || '').trim();
  if (!texto) return '';
  texto = texto.replace(/^por confirmar\s*\([^)]*\)\s*/i, '').trim();
  texto = texto.replace(/·\s*jornada\s*\d+.*$/i, '').trim();
  texto = texto.replace(/^\(?\s*ffcv\s*·\s*jornada\s*\d+\s*\)?$/i, '').trim();
  if (/^por confirmar$/i.test(texto)) return '';
  return texto;
}

function construirUrlGoogleMapsPartido(pabellonRaw, urlMapaRaw = '') {
  const urlDirecta = String(urlMapaRaw || '').trim();
  if (/^https?:\/\//i.test(urlDirecta)) {
    return urlDirecta;
  }

  const nombreInstalacion = limpiarNombreInstalacion(pabellonRaw);
  if (!nombreInstalacion) return '';

  const clave = nombreInstalacion
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  for (const [patron, destino] of Object.entries(COORDENADAS_PABELLONES_FFCV)) {
    const patronNorm = patron
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clave === patronNorm || clave.includes(patronNorm) || patronNorm.includes(clave)) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
    }
  }

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${nombreInstalacion}, Valencia`
  )}`;
}

const UBICACIONES_POR_CATEGORIA_Y_FECHA_FFCV = {
  'Alevín ♂|07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Salesianos San Antonio Abad Pista 2')
  },
  'Alevín ♂|12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius')
  },
  'Alevín ♂|08/01/2027': {
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús')
  },
  'Alevín ♂|16/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|23/01/2027': {
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion')
  },
  'Alevín ♂|30/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|06/02/2027': {
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School')
  },
  'Alevín ♂|13/02/2027': {
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap')
  },
  'Alevín ♂|26/02/2027': {
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A')
  },
  'Alevín ♂|06/03/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|12/03/2027': {
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2')
  },
  'Alevín ♂|10/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|17/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|24/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  'Alevín ♂|08/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Alevín ♂|14/05/2027': {
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia')
  },
  'Alevín ♂|22/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|18/09/2026': {
    pabellon: 'Pabellón Deportivo San Jose de Calasanz',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo San Jose de Calasanz')
  },
  'Juvenil ♂|26/09/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|04/10/2026': {
    pabellon: 'Pabellón Deportivo Anabel Medina Torrent',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Anabel Medina Torrent')
  },
  'Juvenil ♂|17/10/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|24/10/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|15/11/2026': {
    pabellon: "Palau D'Esport de Alzira",
    urlMapa: construirUrlGoogleMapsPartido("Palau D'Esport de Alzira")
  },
  'Juvenil ♂|07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|14/11/2026': {
    pabellon: 'Pabellón Mpal. Fuente la Higuera',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Fuente la Higuera')
  },
  'Juvenil ♂|21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  'Juvenil ♂|28/11/2026': {
    pabellon: 'Pista Colegio Publico Juan Comenius Pabellon',
    urlMapa: construirUrlGoogleMapsPartido('Pista Colegio Publico Juan Comenius Pabellon')
  },
  'Juvenil ♂|12/12/2026': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|19/12/2026': {
    pabellon: 'Polideportivo Mpal. de Picassent Pista Futbol Sala',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo Mpal. de Picassent Pista Futbol Sala')
  },
  'Juvenil ♂|09/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|17/01/2027': {
    pabellon: "Pabellón Deportivo D'esports-Carcaixent",
    urlMapa: construirUrlGoogleMapsPartido("Pabellón Deportivo D'esports-Carcaixent")
  },
  'Juvenil ♂|23/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|30/01/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|06/02/2027': {
    pabellon: 'Pabellón Deportivo Mpal. Bovalar (pista azul)',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. Bovalar (pista azul)')
  },
  'Juvenil ♂|13/02/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|20/02/2027': {
    pabellon: 'Pabellón Deportivo Mpal. de Sueca',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. de Sueca')
  },
  'Juvenil ♂|28/02/2027': {
    pabellon: 'Pabellón Mpal. de Massanassa',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. de Massanassa')
  },
  'Juvenil ♂|06/03/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|13/03/2027': {
    pabellon: 'Pabellón Mpal. de Corbera',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. de Corbera')
  },
  'Juvenil ♂|03/04/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|10/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  'Juvenil ♂|17/04/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|24/04/2027': {
    pabellon: 'CEIP José Soto Micó',
    urlMapa: construirUrlGoogleMapsPartido('CEIP José Soto Micó')
  },
  'Juvenil ♂|01/05/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|08/05/2027': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMapsPartido('Pavelló Covert 9 de Octubre Algemesi')
  },
  'Juvenil ♂|15/05/2027': {
    pabellon: 'CEIP El Baladre Pista 1',
    urlMapa: construirUrlGoogleMapsPartido('CEIP El Baladre Pista 1')
  },
  'Juvenil ♂|22/05/2027': {
    pabellon: 'Pabellón Deportivo Mpal. La Rutga',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo Mpal. La Rutga')
  },
  'Promoción Valenta ♀|03/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|01/11/2026': {
    pabellon: 'Colegio Maristas Cullera',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Maristas Cullera')
  },
  'Promoción Valenta ♀|17/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|25/10/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Alfafar SUMA')
  },
  'Promoción Valenta ♀|31/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|08/11/2026': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    urlMapa: construirUrlGoogleMapsPartido('Pavelló Covert 9 de Octubre Algemesi')
  },
  'Promoción Valenta ♀|22/11/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Alfafar SUMA')
  },
  'Promoción Valenta ♀|28/11/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|05/12/2026': {
    pabellon: 'Pabellón Constitución',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Constitución')
  },
  'Promoción Valenta ♀|12/12/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  },
  'Promoción Valenta ♀|20/12/2026': {
    pabellon: 'Pabellón Deportivo La Solana',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Deportivo La Solana')
  },
  'Promoción Valenta ♀|09/01/2027': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    urlMapa: construirUrlGoogleMapsPartido('Pabellón Mpal. Vicent Martí "Galán" Picanya')
  }
};

function obtenerUbicacionConocidaFfcv(categoria, fecha) {
  const catLimpia = String(categoria || '').trim();
  const fechaLimpia = String(fecha || '').trim();
  if (catLimpia && fechaLimpia) {
    const porCat = UBICACIONES_POR_CATEGORIA_Y_FECHA_FFCV[`${catLimpia}|${fechaLimpia}`];
    if (porCat) return porCat;
  }
  if (!catLimpia || normalizarCategoria(catLimpia) === normalizarCategoria('Benjamín ♂')) {
    return UBICACIONES_POR_FECHA_FFCV[fechaLimpia] || null;
  }
  return null;
}

const UBICACIONES_POR_FECHA_FFCV = {
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Salesianos San Antonio Abad Pista 2')
  },
  '12/12/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '19/12/2026': {
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius')
  },
  '08/01/2027': {
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús')
  },
  '16/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '23/01/2027': {
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion')
  },
  '30/01/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '06/02/2027': {
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School')
  },
  '13/02/2027': {
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap')
  },
  '26/02/2027': {
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A')
  },
  '06/03/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '12/03/2027': {
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2')
  },
  '10/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '17/04/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '24/04/2027': {
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A')
  },
  '08/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  },
  '14/05/2027': {
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia')
  },
  '22/05/2027': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada')
  }
};

const ACTAS_CAPTURAS_FFCV = {
  '07/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    resultado: '0 - 0',
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577306#alineaciones',
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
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
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'ARRIBAS SAEZ, JOSE', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'FRANCES BOLUMAR, PAULA', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'ELVIAS FAYOS, ALEJANDRA', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'VALIENTE SANZ, VICENT', posicion: 'Alas', dorsal: '19', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'GARCIA GAONA, MATEO', posicion: 'Pivot', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'FABREGAT MILLET, DANIEL', posicion: '', dorsal: '7', foto: '' },
        { nombre: 'FLORES VACA, ELIAS', posicion: '', dorsal: '8', foto: '' },
        { nombre: 'DIMITROV, PLAMEN PLAMENOV', posicion: '', dorsal: '9', foto: '' },
        { nombre: 'VASQUEZ LANCHE, LUCAS JAVIER', posicion: '', dorsal: '18', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MERCADER BAUDES, MANUEL', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '21/11/2026': {
    pabellon: 'Polideportivo de Picanya Pista Techada',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '11', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
        { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'FERNANDEZ CALZADO, ADAY', posicion: 'Pivot', dorsal: '2', foto: '' },
        { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' },
        { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'CHITA, ADRIAN', posicion: 'Alas', dorsal: '19', foto: '' },
        { nombre: 'MORENO LOPEZ, GAEL', posicion: 'Cierre', dorsal: '31', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'CLEMARES FERRERES, GAEL', posicion: 'Portero/a', dorsal: '1', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'BENITA DE PONTHIERE, MATHIEU', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'REINA MACIAN, JOSE', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'MENGÓ CORNEJO, PABLO', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'HERNÁNDEZ MALDONADO, ANDREU', posicion: 'Pivot', dorsal: '20', foto: '' }
      ],
      suplentes: [
        { nombre: 'ZIELIKOV, ROMAN', posicion: 'Portero/a', dorsal: '26', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'LÓPEZ SÁNCHEZ, DIEGO', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'MILLER BRIA, ALEXANDER', posicion: 'Alas', dorsal: '24', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    }
  },
  '27/11/2026': {
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    resultado: '0 - 0',
    urlPartido: 'https://ffcv.es/competiciones/partidos/partido.php?cod_partido=26577326#alineaciones',
    goleadores: { local: [], visitante: [] },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SAYAY FREIRE, LUCA', posicion: 'Portero/a', dorsal: '73', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'CASES CARSÍ, GONZALO', posicion: 'Pivot', dorsal: '9', foto: '' },
        { nombre: 'BAÑULS MONASOR, JOAN', posicion: 'Cierre', dorsal: '10', foto: '' },
        { nombre: 'BOU ORTIZ, MATEO', posicion: 'Alas', dorsal: '27', foto: '' },
        { nombre: 'DIEGO', posicion: 'Alas', dorsal: '51', foto: '' }
      ],
      suplentes: [
        { nombre: 'RAMOS PÉREZ, RODRIGO', posicion: 'Portero/a', dorsal: '34', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'GIMÉNEZ AUSINA, KAI', posicion: 'Portero/a', dorsal: '11', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'GARCÍA CORBOZ, LUCA', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'SANZ GOMEZ, RODRIGO', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'CUADRADO LÓPEZ, JOSÉ', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'CLAUSI SEBASTIAN, BOSCO', posicion: 'Pivot', dorsal: '23', foto: '' },
        { nombre: 'CHUECA SERRANO, GONZALO', posicion: 'Alas', dorsal: '24', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'ROCHINA TRONCOSO, PABLO', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'SANCHEZ GUILLEM, LUCAS', posicion: 'Portero/a', dorsal: '23', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'ACERO BENITEZ, MARC', posicion: 'Cierre', dorsal: '7', foto: '' },
        { nombre: 'ZABALA ABAD, CHRISTOPHER', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'LAZARO FERNANDEZ, MATEO', posicion: 'Pivot', dorsal: '10', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PEREZ PASCUAL, PAULA', posicion: 'Alas', dorsal: '12', foto: '' }
      ],
      suplentes: [
        { nombre: 'HERRERO ANGEL, JAVIER', posicion: 'Alas', dorsal: '4', foto: '' },
        { nombre: 'RODRIGUEZ BURDEUS, THIAGO', posicion: 'Pivot', dorsal: '6', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'No presenta', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'ANGEL LOZANO, JOSE ANGEL', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  }
};

const PARTIDOS_BASE_FFCV = [
  {
    id: 'ffcv_ben_j1',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445978%2C-0.442227',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J1_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['07/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['07/11/2026'].actaVisitante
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
    urlMapa: '',
    resultado: 'Descansa',
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j3',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Local',
    fecha: '21/11/2026',
    hora: '',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: 'https://www.google.com/maps/search/?api=1&query=39.445978%2C-0.442227',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['21/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['21/11/2026'].actaVisitante
  },
  {
    id: 'ffcv_ben_j4',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Visitante',
    fecha: '27/11/2026',
    hora: '',
    pabellon: 'Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa:
      'https://www.google.com/maps/search/?api=1&query=Colegio%20Salesianos%20San%20Antonio%20Abad%20Pista%202%2C%20Valencia',
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J4_FFCV,
    actaLocal: ACTAS_CAPTURAS_FFCV['27/11/2026'].actaLocal,
    actaVisitante: ACTAS_CAPTURAS_FFCV['27/11/2026'].actaVisitante
  },
  {
    id: 'ffcv_ben_j5',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '10:45',
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Publico Juan Comenius',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Publico Juan Comenius'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Niño Jesús',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Niño Jesús'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio C.E. La Anunciacion',
    urlMapa: construirUrlGoogleMapsPartido('Colegio C.E. La Anunciacion'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Edelweiss School',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Edelweiss School'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo deportivo Parque de Benicalap',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo deportivo Parque de Benicalap'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    urlMapa: '',
    resultado: 'Descansa',
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j14',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "S.D. San Pedro Pascual 'A'",
    condicion: 'Visitante',
    fecha: '26/02/2027',
    hora: '18:00',
    pabellon: 'Colegio San Pedro Pascual Pista A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio San Pedro Pascual Pista A'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Agustinos Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Agustinos Pista 2'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Inmaculado Corazón de María A',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Inmaculado Corazón de María A'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Colegio Sagrada Familia',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Sagrada Familia'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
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
    pabellon: 'Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  }
];

const URL_EQUIPO_28929097_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=28929097&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

// Inscripción oficial 2026/2027: 2.ª Juvenil Futsal, Grupo 3.
const URL_EQUIPO_1018_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=1018&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

const URL_EQUIPO_26848_FFCV =
  'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=26848&returnTo=https%3A%2F%2Fffcv.es%2Fcompeticiones%2Fapi%2Fclubes%2Fclub.php%3Fcod_club%3D2614';

const URLS_FFCV_POR_CATEGORIA = {
  'Benjamín ♂': 'https://ffcv.es/competiciones/equipos/equipo.php?cod_equipo=904778052',
  'Alevín ♂': URL_EQUIPO_28929097_FFCV,
  'Juvenil ♂': URL_EQUIPO_1018_FFCV,
  'Promoción Valenta ♀': URL_EQUIPO_26848_FFCV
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
  },
  {
    nombre: 'Página Web Oficial',
    detalle: 'Web oficial del C.D. Rafael Altamira Picanya',
    url: 'https://altamira-futbol-sala.webnode.es/',
    color: '#0f766e'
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
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
  }
  return Array.isArray(respaldo) ? respaldo : [];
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
  let categoria = String(cat || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[♂♀]/g, '')
    // Unifica categorías antiguas que guardaban el género escrito y las actuales con símbolo.
    .replace(/\b(masculino|masculina|femenino|femenina|masc|fem)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // En registros antiguos Valenta podía aparecer abreviado, sin "Promoción".
  if (categoria === 'valenta' || categoria === 'promocion valenta') {
    categoria = 'promocion valenta';
  }
  return categoria;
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

// Respaldo de actas de Alevín. Se completará con las actas que se vayan aportando.
// Alevín y Benjamín del Altamira comparten plantilla y actas; reutilizamos las actas completas por fecha.
const ACTAS_ALEVIN_APP_FFCV = ACTAS_CAPTURAS_FFCV;

const ACTAS_VALENTA_APP_FFCV = {
  '31/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '3 - 0',
    goleadores: {
      local: [
        { nombre: 'B. Mínguez', minutos: "1'" },
        { nombre: 'A. Espinosa', minutos: "32'" },
        { nombre: 'W. Gutiérrez', minutos: "35'" }
      ],
      visitante: []
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Pivot', dorsal: '30', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Pivot', dorsal: '11', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'RAMIREZ FIGUEREDO, CELIA RAQUEL', posicion: 'Portero/a', dorsal: '1', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'SOLARTE NUÑOZ, PAOLA ANDREA', posicion: 'Cierre', dorsal: '4', foto: '' },
        { nombre: 'MARADIAGA MANZANARES, DUNIA LIZETH', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'ORTIZ MUÑOZ, BLANCA DEICY', posicion: 'Alas', dorsal: '12', foto: '' },
        { nombre: 'GOMEZ MUÑOZ, YENY CAROLINA', posicion: 'Pivot', dorsal: '15', foto: '' }
      ],
      suplentes: [
        { nombre: 'MUÑOZ CERON, MARLY JULIANA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'BRAVO GOLONDRINO, LUZ ARLEDY', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'CAIZA MORENO, RUDI ALEXANDRA', posicion: 'Pivot', dorsal: '16', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'VIDAL SANCHEZ, JESUS JOAQUIN', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'DIEZ MORENO, ALVARO', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
    '08/11/2026': {
    pabellon: 'Pavelló Covert 9 de Octubre Algemesi',
    resultado: '0 - 2',
    goleadores: {
      local: [],
      visitante: [
        { nombre: 'M. Pons', minutos: "8'" },
        { nombre: 'A. Londoño', minutos: "36'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'COLOMER PEREZ, SANDRA', posicion: 'Portero/a', dorsal: '5', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'PUCHADES SARRION, PATRICIA', posicion: 'Cierre', dorsal: '3', foto: '' },
        { nombre: 'ADSUAR LÓPEZ, MARIA', posicion: 'Alas', dorsal: '8', foto: '' },
        { nombre: 'ZAERA AVELLANEDA, ISAMAR', posicion: 'Pivot', dorsal: '15', foto: '' },
        { nombre: 'ESPADA TORTAJADA, CLARA', posicion: 'Alas', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'OLIVER ABEL, SARA', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'COLLADO PIERA, ANDREA', posicion: 'Alas', dorsal: '23', foto: '' },
        { nombre: 'JOSÉ MOLINA, SARA', posicion: 'Cierre', dorsal: '25', foto: '' },
        { nombre: 'ORTEGA CALATAYUD, ESTHER', posicion: 'Pivot', dorsal: '28', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'BLANCO RODRIGUEZ, IVAN', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MARTÍNEZ MARTÍNEZ, CARMEN', posicion: 'Delegado de Campo', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Cierre', dorsal: '30', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '22/11/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    resultado: '11 - 2',
    goleadores: {
      local: [
        { nombre: 'A. Aledo', minutos: "3'" },
        { nombre: 'L. Portillo', minutos: "3', 22'" },
        { nombre: 'M. Ditren', minutos: "7', 37'" },
        { nombre: 'L. Fuster', minutos: "7', 10', 35'" },
        { nombre: 'C. de la Cruz', minutos: "21'" },
        { nombre: 'S. Sofia', minutos: "28'" },
        { nombre: 'E. Roche', minutos: "30'" }
      ],
      visitante: [
        { nombre: 'R. Poveda', minutos: "14', 39'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'AUSSENAC CASTELLANO, CRISTINA', posicion: 'Portero/a', dorsal: '1', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'Aledo', posicion: 'Pivot', dorsal: '3', foto: '' },
        { nombre: 'DE LA CRUZ ESTEBAN, CARLA', posicion: 'Cierre', dorsal: '14', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'DÍAZ VERDÉS, ALEJANDRA', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'PORTILLO CASTAÑO, LUCIA', posicion: 'Alas', dorsal: '22', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARAGONES MUÑOZ, DANIELA', posicion: 'Portero/a', dorsal: '18', badge: 'PS', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'CUTANDA SUÑEN, LAURA', posicion: 'Alas', dorsal: '2', foto: '' },
        { nombre: 'DITREN MELIAN, MARIA TERESA', posicion: 'Pivot', dorsal: '7', foto: '' },
        { nombre: 'ROCHE FERRANDIS, ELENA', posicion: 'Pivot', dorsal: '8', foto: '' },
        { nombre: 'SOFIA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'FUSTER ALVEZ, LUCIA', posicion: 'Alas', dorsal: '19', foto: '' },
        { nombre: 'MARQUÉS GINER, MARÍA', posicion: 'Alas', dorsal: '30', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LACAL MASIP, BERNARDO JUAN', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'ARIZA ALFONSO, HELEN ALEXANDRA', posicion: 'Pivot', dorsal: '14', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Alas', dorsal: '19', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
    '17/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '0 - 5',
    goleadores: {
      local: [],
      visitante: [
        { nombre: 'C. Gonçalves', minutos: "13', 19'" },
        { nombre: 'I. Dahmani', minutos: "22', 24'" },
        { nombre: 'M. Navarro', minutos: "29'" }
      ]
    }
  },
  '25/10/2026': {
    pabellon: 'Pabellón Mpal. Alfafar SUMA',
    resultado: '5 - 1',
    goleadores: {
      local: [
        { nombre: 'Y. Molina', minutos: "5'" },
        { nombre: 'G. Gonzalez', minutos: "6'" },
        { nombre: 'A. Martinez', minutos: "10', 16'" },
        { nombre: 'C. Lorenzo', minutos: "25'" }
      ],
      visitante: [
        { nombre: 'A. Londoño', minutos: "22'" }
      ]
    }
  },
  '01/11/2026': {
    pabellon: 'Colegio Maristas Cullera',
    resultado: '3 - 1',
    goleadores: {
      local: [
        { nombre: 'P. Zamorano', minutos: "12'" },
        { nombre: 'S. Vargas', minutos: "17'" },
        { nombre: 'A. Montagud', minutos: "25'" }
      ],
      visitante: [
        { nombre: 'R. Poveda', minutos: "26'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'BARRACO M...', posicion: 'Portero/a', dorsal: '21', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'VARGAS MENDOZ...', posicion: 'Pivot', dorsal: '10', foto: '' },
        { nombre: 'ZAMORANO JOR...', posicion: 'Alas', dorsal: '15', foto: '' },
        { nombre: 'GARCÉS MARÍ, A...', posicion: 'Cierre', dorsal: '18', foto: '' },
        { nombre: 'CORRAL LODEIR...', posicion: 'Alas', dorsal: '19', foto: '' }
      ],
      suplentes: [
        { nombre: 'MONTAGUD ALEIX...', posicion: 'Cierre', dorsal: '2', foto: '' },
        { nombre: 'AGUD CASTELLÓ, ...', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'SELFA BOU, CLAU...', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'BARTOLOMÉ FEM...', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PIQUER PIQUER, ...', posicion: 'Pivot', dorsal: '7', foto: '' },
        { nombre: 'DELGADO CA...', posicion: 'Cierre', dorsal: '8', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'PALOMARES MAR...', posicion: 'Alas', dorsal: '9', foto: '' },
        { nombre: 'PALACIOS SEVILL...', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'SEBASTIÀ MARIN...', posicion: 'Pivot', dorsal: '14', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'TODOS SANTOS SOSPED...', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA AS...', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VAL...', posicion: 'Alas', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'ARRIBAS PELAEZ,...', posicion: 'Pivot', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, ...', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ,...', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEB...', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  },
  '03/10/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí "Galán" Picanya',
    resultado: '3 - 2',
    goleadores: {
      local: [
        { nombre: 'A. Londoño', minutos: "5'" },
        { nombre: 'R. Poveda', minutos: "15'" },
        { nombre: 'M. Pons', minutos: "38'" }
      ],
      visitante: [
        { nombre: 'A. Aledo', minutos: "26', 39'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', foto: '' },
        { nombre: 'LONDOÑO GONZALEZ, ANGIE MILEIDY', posicion: 'Cierre', dorsal: '30', foto: '' },
        { nombre: 'SALVADOR CHAPARRO, CARLA', posicion: 'Alas', dorsal: '7', foto: '' },
        { nombre: 'PONS ARAGO, MARTA', posicion: 'Pivot', dorsal: '10', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARRIBAS PELAEZ, PAULA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' },
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' },
        { nombre: 'ARIZA ALFONSO, HELEN ALEXANDRA', posicion: 'Pivot', dorsal: '14', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'GARAY MORENO, LEIDY VALENTINA', posicion: 'Sin posición', dorsal: '', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Staff Técnico', dorsal: '', foto: '' },
        { nombre: 'POVEDA LOPEZ, ESTEBAN', posicion: 'Delegados', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'AUSSENAC CASTELLANO, CRISTINA', posicion: 'Portero/a', dorsal: '1', foto: '' },
        { nombre: 'BORDÓN ANDRADA, ANDREA', posicion: 'Cierre', dorsal: '4', foto: '' },
        { nombre: 'CUTANDA SUÑEN, LAURA', posicion: 'Alas', dorsal: '2', foto: '' },
        { nombre: 'Aledo', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'DITREN MELIAN, MARIA TERESA', posicion: 'Pivot', dorsal: '7', foto: '' }
      ],
      suplentes: [
        { nombre: 'ARAGONES MUÑOZ, DANIELA', posicion: 'Portero/a', dorsal: '18', foto: '' },
        { nombre: 'SANCHEZ ONRUBIA, CLARA', posicion: 'Portero/a', dorsal: '23', foto: '' },
        { nombre: 'DE LA CRUZ ESTEBAN, CARLA', posicion: 'Cierre', dorsal: '14', foto: '' },
        { nombre: 'FUSTER ALVEZ, LUCIA', posicion: 'Cierre', dorsal: '19', foto: '' },
        { nombre: 'BERNAL VIDAL, EVA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'SOFIA', posicion: 'Alas', dorsal: '11', foto: '' },
        { nombre: 'DÍAZ VERDÉS, ALEJANDRA', posicion: 'Alas', dorsal: '16', foto: '' },
        { nombre: 'PORTILLO CASTAÑO, LUCIA', posicion: 'Alas', dorsal: '22', foto: '' },
        { nombre: 'MARQUÉS GINER, MARÍA', posicion: 'Alas', dorsal: '30', foto: '' },
        { nombre: 'ROCHE FERRANDIS, ELENA', posicion: 'Pivot', dorsal: '8', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LACAL MASIP, BERNARDO JUAN', posicion: 'Staff Técnico', dorsal: '', foto: '' },
        { nombre: 'MARTÍNEZ MONTEAGUDO, JAVIER', posicion: 'Delegados', dorsal: '', foto: '' }
      ]
    }
  },
  '28/11/2026': {
    pabellon: 'Pabellón Mpal. Vicent Martí \\"Galán\\" Picanya',
    resultado: '1 - 2',
    goleadores: {
      local: [
        { nombre: 'W. Gutiérrez', minutos: "2'" }
      ],
      visitante: [
        { nombre: 'R. Agud', minutos: "16'" },
        { nombre: 'C. Selfa', minutos: "31'" }
      ]
    },
    actaLocal: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'GARCÍA ASENSI, BLANCA', posicion: 'Portero/a', dorsal: '15', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'POVEDA VALERO, ROSA', posicion: 'Cierre', dorsal: '6', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'MINGUEZ ORTIZ, BEGOÑA', posicion: 'Alas', dorsal: '17', foto: '' },
        { nombre: 'COSTA DO NASCIMENTO, VITORIA', posicion: 'Pivot', dorsal: '18', foto: '' },
        { nombre: 'ESPINOSA CRUZ, AINHOA', posicion: 'Alas', dorsal: '29', foto: '' }
      ],
      suplentes: [
        { nombre: 'GUTIERREZ RODRIGUEZ, WENDY NICOL', posicion: 'Pivot', dorsal: '5', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'LÁZARO LOPÉZ, JOSÉ', posicion: 'Entrenador', dorsal: '', foto: '' }
      ]
    },
    actaVisitante: {
      sistema: '1-1-2-1',
      titulares: [
        { nombre: 'JOVER FUERTES, ISABEL', posicion: 'Portero/a', dorsal: '99', badge: 'PT', badgeColor: '#06b6d4', foto: '' },
        { nombre: 'AGUD CASTELLÓ, RAQUEL', posicion: 'Alas', dorsal: '3', foto: '' },
        { nombre: 'SELFA BOU, CLAUDIA', posicion: 'Alas', dorsal: '5', foto: '' },
        { nombre: 'DELGADO CAMARENA, YASMINA', posicion: 'Cierre', dorsal: '8', badge: 'C', badgeColor: '#f97316', foto: '' },
        { nombre: 'VARGAS MENDOZA, SUSET ALEXANDRA', posicion: 'Pivot', dorsal: '10', foto: '' }
      ],
      suplentes: [
        { nombre: 'MONTAGUD ALEIXANDRE, AITANA', posicion: 'Cierre', dorsal: '2', foto: '' },
        { nombre: 'BARTOLOMÉ FEMENIA, AINHOA', posicion: 'Alas', dorsal: '6', foto: '' },
        { nombre: 'PALOMARES MARTINEZ, ANNA', posicion: 'Alas', dorsal: '9', foto: '' },
        { nombre: 'ORTELLS GARCIA, CARLA', posicion: 'Pivot', dorsal: '12', foto: '' }
      ],
      cuerpoTecnico: [
        { nombre: 'TODOS SANTOS SOSPEDRA, JAUME', posicion: 'Entrenador', dorsal: '', foto: '' },
        { nombre: 'MIGUEL PIRIS, PABLO', posicion: 'Delegado Visitante', dorsal: '', foto: '' }
      ]
    }
  }
};

const ACTAS_JUVENIL_APP_FFCV = {
  "18/09/2026": {
    "pabellon": "Pabellón Deportivo San José de Calasanz",
    "resultado": "2 - 4",
    "goleadores": {
      "local": [
        {
          "nombre": "Rodrigo Mocholí",
          "minutos": "11', 14'"
        },
        {
          "nombre": "Jaime Rotea",
          "minutos": "20'"
        },
        {
          "nombre": "J. Martínez",
          "minutos": "49'"
        }
      ],
      "visitante": [
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "3'"
        },
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "33'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "LLACER SANZ, ALVARO",
          "posicion": "Portero/a",
          "dorsal": "11",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "HERNÁNDEZ TARAZAGA, NICOLAS",
          "posicion": "",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "MARTINEZ PEÑA, JOAN",
          "posicion": "",
          "dorsal": "7",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "ROTEA PUIG TERRERO, JAIME",
          "posicion": "",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "LLUCH LUCIA, ADRIAN",
          "posicion": "",
          "dorsal": "18",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "AUCEJO RUIZ DE SOLA, NICOLÁS",
          "posicion": "",
          "dorsal": "1",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "MENDOZA BORDILS, JOSÉ ANTONIO",
          "posicion": "",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "SANCHIS SANCHEZ, FRANCISCO",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "MOCHOLI PONS, RODRIGO",
          "posicion": "",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "SEGURA PLA, CARLOS",
          "posicion": "",
          "dorsal": "32",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "GORDILLO LAVARIAS, IVAN",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "26/09/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "0 - 4",
    "goleadores": {
      "local": [],
      "visitante": [
        {
          "nombre": "Q. Domingo",
          "minutos": "15'"
        },
        {
          "nombre": "C. Blasco",
          "minutos": "26', 38'"
        },
        {
          "nombre": "T. Domingo",
          "minutos": "37'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Pivot",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, JAVIER",
          "posicion": "Alas",
          "dorsal": "27",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "COMES CASTILLO, RAFAEL",
          "posicion": "Portero/a",
          "dorsal": "33",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BLASCO GADEA, CARLES",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "DOMINGO PEREZ, TONI",
          "posicion": "Cierre",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "ESCUTIA CASTAÑOS, CÉSAR",
          "posicion": "Pivot",
          "dorsal": "61",
          "foto": ""
        },
        {
          "nombre": "DOMINGO PEREZ, QUIQUE",
          "posicion": "Alas",
          "dorsal": "98",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "FUENTES BUSTAMANTE, ADRIÁN",
          "posicion": "",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "PEREZ GOMEZ, ALVARO",
          "posicion": "",
          "dorsal": "5",
          "foto": ""
        },
        {
          "nombre": "PEREZ GOMEZ, PABLO",
          "posicion": "",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "SEVILLA MESA, DAVID",
          "posicion": "",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "ESTESO GIRON, FERNANDO",
          "posicion": "",
          "dorsal": "22",
          "foto": ""
        },
        {
          "nombre": "ROCHINA SERRANO, MARCOS",
          "posicion": "",
          "dorsal": "80",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "MARTÍNEZ GIL, JORGE",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "CAMPOS EMBAREK, ISMAEL",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "04/10/2026": {
    "pabellon": "Pabellón Deportivo Anabel Medina Torrent",
    "resultado": "1 - 2",
    "goleadores": {
      "local": [
        {
          "nombre": "C. Merino",
          "minutos": "45', 48'"
        }
      ],
      "visitante": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "12'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "BALLESTEROS GOMEZ-LOBO, LUCAS",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "MERINO CABALLERO, CARLOS",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "ANCHEL ROJO, JAVIER",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "GARRIGUES GUZMAN, JAVIER",
          "posicion": "Cierre",
          "dorsal": "37",
          "foto": ""
        },
        {
          "nombre": "ARLANDIS DIAZ, MIGUEL",
          "posicion": "Alas",
          "dorsal": "66",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "SORIANO RODRIGUEZ, JAVIER",
          "posicion": "Pivot",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "SANCHIS DEL AMO, LUIS",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "MARQUEZ CUBES, AITOR",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO CARRASCO, PEPE",
          "posicion": "Alas",
          "dorsal": "17",
          "foto": ""
        },
        {
          "nombre": "SOTO ADAN, FERRAN",
          "posicion": "Alas",
          "dorsal": "18",
          "foto": ""
        },
        {
          "nombre": "PERIS TELLEZ, AITOR",
          "posicion": "Cierre",
          "dorsal": "29",
          "foto": ""
        },
        {
          "nombre": "SANCHEZ MARTINEZ, VICTOR",
          "posicion": "Pivot",
          "dorsal": "61",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "ORTIZ ROBERTO, LUIS CARLOS",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "17/10/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "2 - 3",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "35'"
        },
        {
          "nombre": "V. Ferrer (pp)",
          "minutos": "13'",
          "ownGoal": true
        }
      ],
      "visitante": [
        {
          "nombre": "O. Benavent",
          "minutos": "11'"
        },
        {
          "nombre": "A. Mafe",
          "minutos": "23'"
        },
        {
          "nombre": "G. Granell",
          "minutos": "46'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "POVEDA LOPEZ, ESTEBAN",
          "posicion": "Delegado de Campo",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GISBERT LLOPIS, XAVI",
          "posicion": "Portero/a",
          "dorsal": "25",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "GRANELL BLAY, GERARD",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "LLORET RUBIO, RAUL",
          "posicion": "Pivot",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "DE LA TORRE ALMUDEVER, XAVIER",
          "posicion": "Alas",
          "dorsal": "15",
          "foto": ""
        },
        {
          "nombre": "MAFE FLORS, AMANEL",
          "posicion": "Cierre",
          "dorsal": "22",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BENAVENT I ESPINOS, ORIOL",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "FERRER HERNANDEZ, VICENT",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "HERNANDIS MATOSES, RUBEN",
          "posicion": "",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "CARBO ESCRIVA, MARIO",
          "posicion": "",
          "dorsal": "16",
          "foto": ""
        },
        {
          "nombre": "MARI DIAZ, KELVIN",
          "posicion": "",
          "dorsal": "21",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "ESTEVE LORENTE, ANDRES",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "FORTEA SERRANO, KEVIN",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "24/10/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "3 - 4",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "15'"
        },
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "30'"
        },
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "40'"
        }
      ],
      "visitante": [
        {
          "nombre": "H. Albujer",
          "minutos": "5', 38'"
        },
        {
          "nombre": "A. Barrios",
          "minutos": "19'"
        },
        {
          "nombre": "A. Sahuquillo",
          "minutos": "44'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Pivot",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GIMÉNEZ GARCIA, DAVID",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BRULL BUENO, LUCAS",
          "posicion": "Alas",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "SAHUQUILLO VÁZQUEZ, ANGEL",
          "posicion": "Cierre",
          "dorsal": "15",
          "foto": ""
        },
        {
          "nombre": "MORA PALACIOS, EDUARDO",
          "posicion": "Pivot",
          "dorsal": "17",
          "foto": ""
        },
        {
          "nombre": "ALBUJER CASTAÑO, HUGO",
          "posicion": "Alas",
          "dorsal": "40",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "BARRIOS GIMENO, ARNAU",
          "posicion": "Pivot",
          "dorsal": "6",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "VIVÓ VALERO, PABLO",
          "posicion": "Pivot",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "GARCÍA SEGURA, PABLO",
          "posicion": "Pivot",
          "dorsal": "25",
          "foto": ""
        },
        {
          "nombre": "TAMARIT VERDEGUER, ALBERT",
          "posicion": "Cierre",
          "dorsal": "30",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "MATEO LLOSA, JOSE FERNANDO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "15/11/2026": {
    "pabellon": "Palau D'Esport de Alzira",
    "resultado": "5 - 0",
    "goleadores": {
      "local": [
        {
          "nombre": "M. Maseres",
          "minutos": "10'"
        },
        {
          "nombre": "V. Martinez",
          "minutos": "18', 26', 34', 43'"
        }
      ],
      "visitante": []
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "MARTINEZ BALDOVI, JULEN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "PERIS SANCHIS, JORGE",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "MOYA SANJUAN, ARNAU",
          "posicion": "",
          "dorsal": "5",
          "foto": ""
        },
        {
          "nombre": "MARTINEZ ORDAZ, VICENT",
          "posicion": "",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "MASERES HERNÁNDEZ, MARCOS",
          "posicion": "",
          "dorsal": "7",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "ALIQUES ZAFRILLA, MARC",
          "posicion": "",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "GUILLEM ESTEVE, MARC",
          "posicion": "",
          "dorsal": "4",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "CASTELLÓ ESTRADA, FERRAN",
          "posicion": "",
          "dorsal": "9",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "PUIG ROCA, RAFAEL",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Alas",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "07/11/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "3 - 11",
    "goleadores": {
      "local": [
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "15'"
        },
        {
          "nombre": "Daniel Colmena Giménez",
          "minutos": "17'"
        },
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "48'"
        }
      ],
      "visitante": [
        {
          "nombre": "J. Bixquert",
          "minutos": "5', 8', 33'"
        },
        {
          "nombre": "X. Selles",
          "minutos": "19', 28'"
        },
        {
          "nombre": "Y. Erraji",
          "minutos": "37', 40', 48'"
        },
        {
          "nombre": "Y. Ihiya",
          "minutos": "42'"
        },
        {
          "nombre": "M. Palomares",
          "minutos": "43', 45'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Pivot",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GARCIA PERAL, IZAN",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "GARCIA GALAN, MANEL",
          "posicion": "Cierre",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "SELLES GOMEZ, XIMO",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "MORAGUES RADAL, OSCAR",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "ERRAJI, YLIAS",
          "posicion": "Pivot",
          "dorsal": "24",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "ROSELL SAN BLAS, RUBEN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "GONZALVO SANTAMARIA, BORJA",
          "posicion": "Cierre",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "IHIYA, YOUNES",
          "posicion": "Alas",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "BIXQUERT BALAGUER, JOSEP",
          "posicion": "Alas",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "FERRANDIS SANTAEULALIA, DAVID",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "PALOMARES MASIA, MAXIM",
          "posicion": "Pivot",
          "dorsal": "32",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "BIENDICHO GOMEZ, OSCAR",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "14/11/2026": {
    "pabellon": "Pabellón Mpal. Fuente la Higuera",
    "resultado": "4 - 1",
    "goleadores": {
      "local": [
        {
          "nombre": "J. Penades",
          "minutos": "4', 9'"
        },
        {
          "nombre": "D. Beneito",
          "minutos": "20'"
        },
        {
          "nombre": "J. Perez",
          "minutos": "35'"
        }
      ],
      "visitante": [
        {
          "nombre": "Emanuel Coronado Mamany",
          "minutos": "18'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "SANZ GARCIA, KEVIN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "BENEITO PENADES, DIEGO",
          "posicion": "",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "PENADES CALABUIG, JOSE",
          "posicion": "",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "PEREZ TOMAS, JULEN",
          "posicion": "",
          "dorsal": "11",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "FERRANDIZ MARTINEZ, BRUNO",
          "posicion": "",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "TORMO MONCION, RAMSES",
          "posicion": "",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "GARRIGOS LAOSA, VICTOR",
          "posicion": "",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "GUILLEM JORQUES, IKER",
          "posicion": "",
          "dorsal": "10",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "PEREZ TORRES, JORGE",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "URIBELARREA MORALES, DEMIAN",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Cierre",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Alas",
          "dorsal": "4",
          "foto": ""
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Cierre",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "Guillen",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "21/11/2026": {
    "pabellon": "Polideportivo de Picanya Pista Techada",
    "resultado": "4 - 5",
    "goleadores": {
      "local": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "9'"
        },
        {
          "nombre": "Daniel Anchel Canales",
          "minutos": "13'"
        },
        {
          "nombre": "Francisco José Lopez Moro",
          "minutos": "13'"
        },
        {
          "nombre": "Mario Navarro Perez",
          "minutos": "26'"
        }
      ],
      "visitante": [
        {
          "nombre": "H. Cuñat",
          "minutos": "24', 41'"
        },
        {
          "nombre": "H. Fernández",
          "minutos": "32'"
        },
        {
          "nombre": "D. Folgado",
          "minutos": "35'"
        },
        {
          "nombre": "D. Mari",
          "minutos": "48'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Pivot",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "GEORGES CUENCA, MARIO",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "CUÑAT MOHEDANO, HUGO",
          "posicion": "Cierre",
          "dorsal": "2",
          "foto": ""
        },
        {
          "nombre": "FOLGADO REVILLA, DANIEL",
          "posicion": "Pivot",
          "dorsal": "3",
          "foto": ""
        },
        {
          "nombre": "ANGULO CORTÉS, ALVARO",
          "posicion": "Alas",
          "dorsal": "14",
          "foto": ""
        },
        {
          "nombre": "CAÑETE GIMENEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "17",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "FERNÁNDEZ MUÑOZ, HÉCTOR",
          "posicion": "Alas",
          "dorsal": "5",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "VALERO PAREJO, SERGIO",
          "posicion": "Pivot",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "UTRILLAS GARCIA, ISMAEL",
          "posicion": "",
          "dorsal": "16",
          "foto": ""
        },
        {
          "nombre": "MARI DOMENECH, DANIEL",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "CRUZ DELGADO, AITOR",
          "posicion": "Alas",
          "dorsal": "23",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LARA CABALLERO, JOSE M",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  },
  "28/11/2026": {
    "pabellon": "Pista Colegio Publico Juan Comenius Pabellon",
    "resultado": "2 - 1",
    "goleadores": {
      "local": [
        {
          "nombre": "J. Alarcon (penalti)",
          "minutos": "18'"
        },
        {
          "nombre": "A. Gómez",
          "minutos": "35'"
        }
      ],
      "visitante": [
        {
          "nombre": "Ali Bairouki Zarouki",
          "minutos": "7'"
        }
      ]
    },
    "actaLocal": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "FERRIOL GONZALEZ, ALEJANDRO",
          "posicion": "Portero/a",
          "dorsal": "26",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "ALARCON ORTIZ, JOEL",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "JIMÉNEZ RAMOS, JULIÁN",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": ""
        },
        {
          "nombre": "GÓMEZ FUENTES, ANDRÉS",
          "posicion": "Alas",
          "dorsal": "21",
          "foto": ""
        },
        {
          "nombre": "VICENTE MARTIN, PABLO",
          "posicion": "Cierre",
          "dorsal": "28",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        }
      ],
      "suplentes": [
        {
          "nombre": "MAÑEZ GARCIA BORRAS, MARCOS",
          "posicion": "Pivot",
          "dorsal": "6",
          "foto": ""
        },
        {
          "nombre": "BOTTA HIDALGO, DIEGO",
          "posicion": "Cierre",
          "dorsal": "11",
          "foto": ""
        },
        {
          "nombre": "RODRIGUEZ GIMENO, HUGO",
          "posicion": "Cierre",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "ROMERA CABANES, ILDEFONSO",
          "posicion": "",
          "dorsal": "20",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "CUQUERELLA MORENO, EUGENIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        }
      ]
    },
    "actaVisitante": {
      "sistema": "1-1-2-1",
      "titulares": [
        {
          "nombre": "CORONADO MAMANY, EMANUEL",
          "posicion": "Portero/a",
          "dorsal": "1",
          "foto": "",
          "badge": "PT",
          "badgeColor": "#06b6d4"
        },
        {
          "nombre": "LOPEZ MORO, FRANCISCO JOSE",
          "posicion": "Alas",
          "dorsal": "7",
          "foto": ""
        },
        {
          "nombre": "VERA HERRAIZ, PAU",
          "posicion": "Pivot",
          "dorsal": "8",
          "foto": "",
          "badge": "C",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "BAIROUKI ZAROUKI, ALI",
          "posicion": "Alas",
          "dorsal": "10",
          "foto": ""
        },
        {
          "nombre": "NAVARRO PEREZ, MARIO",
          "posicion": "Cierre",
          "dorsal": "14",
          "foto": ""
        }
      ],
      "suplentes": [
        {
          "nombre": "LONGUEIRA LLOPIS, AITOR",
          "posicion": "Portero/a",
          "dorsal": "13",
          "foto": "",
          "badge": "PS",
          "badgeColor": "#f97316"
        },
        {
          "nombre": "COLMENA GIMÉNEZ, DANIEL",
          "posicion": "Alas",
          "dorsal": "9",
          "foto": ""
        },
        {
          "nombre": "ANCHEL CANALES, DANIEL",
          "posicion": "Pivot",
          "dorsal": "19",
          "foto": ""
        },
        {
          "nombre": "VERGARA BEJARANO, SEBASTIAN",
          "posicion": "Alas",
          "dorsal": "28",
          "foto": ""
        }
      ],
      "cuerpoTecnico": [
        {
          "nombre": "LÁZARO GÓMEZ, SERGIO",
          "posicion": "Entrenador",
          "dorsal": "",
          "foto": ""
        },
        {
          "nombre": "POVEDA LOPEZ, ESTEBAN",
          "posicion": "Delegado Visitante",
          "dorsal": "",
          "foto": ""
        }
      ]
    }
  }
};

function obtenerActaValentaRespaldo(partido) {
  const fecha = String(partido?.fecha || '').trim();
  const cat = String(partido?.categoria || '').toLowerCase();
  if (ACTAS_VALENTA_APP_FFCV[fecha] && (!cat || cat.includes('valenta'))) {
    return ACTAS_VALENTA_APP_FFCV[fecha];
  }
  return null;
}

function obtenerActaRespaldoPorCategoria(partido) {
  const cat = String(partido?.categoria || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fecha = String(partido?.fecha || '').trim();
  // Las actas de Benjamín se consultan también desde este respaldo fijo,
  // igual que Juvenil y Promoción Valenta. Así no dependen de que el
  // partido guardado anteriormente en el móvil ya tuviera el acta enlazada.
  if (cat.includes('benjam')) return ACTAS_CAPTURAS_FFCV[fecha] || null;
  if (cat.includes('alevin')) return ACTAS_ALEVIN_APP_FFCV[fecha] || null;
  if (cat.includes('juvenil')) return ACTAS_JUVENIL_APP_FFCV[fecha] || null;
  return obtenerActaValentaRespaldo(partido);
}

function crearPartidosJuvenilDesdeRespaldo() {
  return Object.entries(UBICACIONES_POR_CATEGORIA_Y_FECHA_FFCV)
    .filter(([clave]) => clave.startsWith('Juvenil ♂|'))
    .map(([clave, ubicacion]) => {
      const fecha = clave.split('|')[1];
      const acta = ACTAS_JUVENIL_APP_FFCV[fecha] || null;
      return {
        id: 'ffcv_juvenil_respaldo_' + fecha.split('/').reverse().join(''),
        categoria: 'Juvenil ♂',
        estado: acta ? 'jugados' : 'por-jugar',
        rival: 'Rival por identificar',
        condicion: 'Por confirmar',
        fecha,
        hora: '',
        pabellon: ubicacion?.pabellon || 'Por confirmar (FFCV)',
        urlMapa: ubicacion?.urlMapa || '',
        ...(acta ? {
          resultado: acta.resultado,
          goleadores: acta.goleadores,
          actaLocal: acta.actaLocal,
          actaVisitante: acta.actaVisitante
        } : {})
      };
    })
    .sort((a, b) => {
      const fechaA = a.fecha.split('/').reverse().join('-');
      const fechaB = b.fecha.split('/').reverse().join('-');
      return fechaA.localeCompare(fechaB);
    });
}

// Combina los datos del respaldo únicamente donde el registro actual carece
// de información. Los valores ya guardados siempre tienen prioridad.
function combinarDatosSinSobrescribir(actual, respaldo) {
  if (actual === undefined || actual === null || actual === '') return respaldo;

  if (Array.isArray(actual)) {
    if (!Array.isArray(respaldo) || respaldo.length === 0) return actual;
    if (actual.length === 0) return respaldo;
    const combinado = [...actual];
    for (const elementoRespaldo of respaldo) {
      const claveElemento = (elemento) => {
        if (elemento && typeof elemento === 'object' && elemento.nombre) {
          return String(elemento.nombre).trim().toLowerCase();
        }
        return JSON.stringify(elemento);
      };
      const clave = claveElemento(elementoRespaldo);
      const indice = combinado.findIndex((elemento) => claveElemento(elemento) === clave);
      if (indice < 0) combinado.push(elementoRespaldo);
      else if (
        combinado[indice] && elementoRespaldo &&
        typeof combinado[indice] === 'object' && typeof elementoRespaldo === 'object'
      ) {
        combinado[indice] = combinarDatosSinSobrescribir(combinado[indice], elementoRespaldo);
      }
    }
    return combinado;
  }

  if (
    actual && respaldo &&
    typeof actual === 'object' && typeof respaldo === 'object' &&
    !Array.isArray(actual) && !Array.isArray(respaldo)
  ) {
    const combinado = { ...respaldo, ...actual };
    for (const clave of Object.keys(respaldo)) {
      if (Object.prototype.hasOwnProperty.call(actual, clave)) {
        combinado[clave] = combinarDatosSinSobrescribir(actual[clave], respaldo[clave]);
      }
    }
    return combinado;
  }

  return actual;
}

function normalizarFechaClavePartido(fecha) {
  const valor = String(fecha || '').trim();
  const iso = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(valor);
  return iso ? iso[3] + '/' + iso[2] + '/' + iso[1] : valor;
}

// Recuperación aditiva e idempotente: no elimina partidos, no reemplaza
// campos existentes y no crea duplicados por categoría y fecha.
function fusionarPartidosJuvenilDesdeRespaldo(partidosActuales) {
  const originales = Array.isArray(partidosActuales) ? partidosActuales : [];
  const resultado = [...originales];
  const restaurados = crearPartidosJuvenilDesdeRespaldo();
  let añadidos = 0;
  let completados = 0;

  const clavePartidoJuvenil = (partido) => {
    const categoria = normalizarCategoria(partido?.categoria || '');
    const fecha = normalizarFechaClavePartido(partido?.fecha);
    return categoria === 'juvenil' && fecha ? 'juvenil|' + fecha : '';
  };

  for (const recuperado of restaurados) {
    const clave = clavePartidoJuvenil(recuperado);
    const indices = [];
    for (let indice = 0; indice < resultado.length; indice += 1) {
      if (clavePartidoJuvenil(resultado[indice]) === clave) indices.push(indice);
    }

    if (indices.length === 0) {
      resultado.push(recuperado);
      añadidos += 1;
      continue;
    }

    for (const indice of indices) {
      const combinado = combinarDatosSinSobrescribir(resultado[indice], recuperado);
      if (JSON.stringify(combinado) !== JSON.stringify(resultado[indice])) {
        resultado[indice] = combinado;
        completados += 1;
      }
    }
  }

  return { partidos: resultado, añadidos, completados };
}

function normalizarActaEquipo(rawActa) {
  if (!rawActa || typeof rawActa !== 'object') return null;
  const titulares = normalizarListaPersonasActa(rawActa.titulares);
  const suplentes = normalizarListaPersonasActa(rawActa.suplentes);
  const cuerpoTecnico = normalizarListaPersonasActa(rawActa.cuerpoTecnico);
  if (titulares.length === 0 && suplentes.length === 0 && cuerpoTecnico.length === 0) {
    return null;
  }
  return {
    sistema: String(rawActa.sistema || '1-1-2-1').trim(),
    titulares,
    suplentes,
    cuerpoTecnico
  };
}

function resolverUbicacionPartido(raw, previo, fecha, categoria = '') {
  const catFinal = categoria || raw?.categoria || previo?.categoria || '';
  const ubicPorFecha = obtenerUbicacionConocidaFfcv(catFinal, fecha);
  const pabellonPrevioLimpio = limpiarNombreInstalacion(previo?.pabellon);

  const candidatoPabellon =
    limpiarNombreInstalacion(raw?.pabellon) ||
    limpiarNombreInstalacion(raw?.instalacion) ||
    limpiarNombreInstalacion(raw?.ubicacion) ||
    limpiarNombreInstalacion(ubicPorFecha?.pabellon) ||
    pabellonPrevioLimpio;

  const candidatoUrlMapa =
    raw?.urlMapa ||
    raw?.ubicacionUrl ||
    raw?.urlUbicacion ||
    ubicPorFecha?.urlMapa ||
    previo?.urlMapa ||
    '';

  const urlMapa = construirUrlGoogleMapsPartido(candidatoPabellon, candidatoUrlMapa);
  const pabellonMostrar =
    candidatoPabellon ||
    String(raw?.pabellon || previo?.pabellon || 'Por confirmar (FFCV)').trim();

  return {
    pabellon: pabellonMostrar,
    urlMapa
  };
}

function fusionarPartidosFfcv(actuales, entrantes, categoriaActiva) {
  const listaActual = Array.isArray(actuales) && actuales.length > 0 ? actuales : PARTIDOS_BASE_FFCV;
  const listaEntrante = Array.isArray(entrantes) ? entrantes : [];

  const mapaActual = new Map();
  const mapaNaturalActual = new Map();
  const mapaJornadaActual = new Map();
  const claveNaturalPartido = (pt, categoriaRespaldo) => {
    const categoria = normalizarCategoria(pt?.categoria || categoriaRespaldo);
    const fecha = String(pt?.fecha || '').trim();
    return categoria && fecha ? `${categoria}|fecha:${fecha}` : '';
  };
  const claveJornadaPartido = (pt, categoriaRespaldo) => {
    const categoria = normalizarCategoria(pt?.categoria || categoriaRespaldo);
    const jornada = obtenerNumeroJornada(pt);
    return categoria && jornada ? `${categoria}|jornada:${jornada}` : '';
  };

  for (const pt of listaActual) {
    if (!pt || typeof pt !== 'object') continue;
    mapaActual.set(clavePartido(pt, categoriaActiva), pt);
    const natural = claveNaturalPartido(pt, categoriaActiva);
    if (natural && !mapaNaturalActual.has(natural)) mapaNaturalActual.set(natural, pt);
    const jornada = claveJornadaPartido(pt, categoriaActiva);
    if (jornada && !mapaJornadaActual.has(jornada)) mapaJornadaActual.set(jornada, pt);
  }

  let nuevosCount = 0;
  let pasadosAJugadosCount = 0;
  const vistos = new Set();
  const fusion = [];

  for (const raw of listaEntrante) {
    if (!raw || typeof raw !== 'object') continue;
    const cat = categoriaActiva || raw.categoria || 'Benjamín ♂';
    const fecha = String(raw.fecha || 'Por confirmar').trim();
    const id = String(raw.id || clavePartido({ ...raw, categoria: cat }, cat)).trim();
    const partidoEntrante = { ...raw, categoria: cat };
    const claveNatural = claveNaturalPartido(partidoEntrante, cat);
    const claveJornada = claveJornadaPartido(partidoEntrante, cat);
    // FFCV puede cambiar el ID o la fecha del partido. Primero usamos el ID,
    // después categoría + fecha y, como último recurso, categoría + jornada.
    // Así se mantienen las actas y datos manuales del encuentro existente.
    const previo =
      mapaActual.get(id) ||
      (claveNatural ? mapaNaturalActual.get(claveNatural) : null) ||
      (claveJornada ? mapaJornadaActual.get(claveJornada) : null);
    const idConservado = previo?.id || id;

    const rivalEntrante = String(raw.rival || '').trim();
    const rivalPrevio = String(previo?.rival || '').trim();
    const rival = rivalEntrante || rivalPrevio || 'Rival por confirmar';

    const condicion = String(raw.condicion || previo?.condicion || 'Local').trim();
    const hora = String(raw.hora || previo?.hora || '').trim();

    if (!previo) nuevosCount += 1;

    const { pabellon, urlMapa } = resolverUbicacionPartido(raw, previo, fecha, cat);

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

    // Si FFCV no devuelve el marcador, un encuentro cuya fecha ya pasó
    // deja de mostrarse como pendiente. El resultado permanece vacío: nunca
    // se inventa un marcador.
    const fechaPartidoMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(fecha);
    const fechaPartidoPasada = fechaPartidoMatch
      ? new Date(Number(fechaPartidoMatch[3]), Number(fechaPartidoMatch[2]) - 1, Number(fechaPartidoMatch[1]))
          < new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())
      : false;
    const estadoFinal =
      esDescanso || Boolean(resultadoPropio) || raw.estado === 'jugados' || fechaPartidoPasada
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

    const esValentaJornada11 = normalizarCategoria(cat).includes('valenta') && fecha === '05/12/2026';
    // Para Valenta J11 solo aceptamos alineaciones recibidas de la API FFCV.
    // Así no se recicla la plantilla provisional que se había escrito a mano
    // en este partido mientras se repara la extracción automática.
    const conservarActaPrevia = !esValentaJornada11 || previo?.fuenteActa === 'Acta oficial FFCV';
    const actaLocalEntrante =
      estadoFinal === 'jugados' && !esDescanso
        ? normalizarActaEquipo(raw.actaLocal) || (conservarActaPrevia ? normalizarActaEquipo(previo?.actaLocal) : null)
        : null;
    const actaVisitanteEntrante =
      estadoFinal === 'jugados' && !esDescanso
        ? normalizarActaEquipo(raw.actaVisitante) || (conservarActaPrevia ? normalizarActaEquipo(previo?.actaVisitante) : null)
        : null;

    vistos.add(id);
    if (previo) vistos.add(clavePartido(previo, categoriaActiva));
    fusion.push({
      ...(previo || {}),
      ...raw,
      id: idConservado,
      categoria: categoriaActiva || cat,
      rival,
      condicion,
      fecha,
      hora,
      pabellon,
      urlMapa,
      urlPartido: raw.urlPartido || previo?.urlPartido || '',
      // La sincronización no debe borrar los goleadores ya guardados si FFCV
      // no devuelve el acta en esta consulta. Se conserva el dato local o el
      // respaldo fijo de la categoría y fecha.
      goleadores:
        raw.goleadores ||
        previo?.goleadores ||
        obtenerActaRespaldoPorCategoria({ categoria: categoriaActiva || cat, fecha })?.goleadores ||
        null,
      estado: estadoFinal,
      resultado: estadoFinal === 'jugados' ? resultadoPropio : '',
      actaLocal: estadoFinal === 'jugados' ? actaLocalEntrante : null,
      actaVisitante: estadoFinal === 'jugados' ? actaVisitanteEntrante : null,
      asistencia: asistenciaFinal
    });
  }

  for (const previo of listaActual) {
    if (!previo || typeof previo !== 'object') continue;
    const id = clavePartido(previo, categoriaActiva);
    if (vistos.has(id)) continue;

    const fechaPrev = String(previo.fecha || '').trim();
    const { pabellon, urlMapa } = resolverUbicacionPartido(previo, previo, fechaPrev, previo.categoria || categoriaActiva);

    const esDescanso =
      previo.condicion === 'Descanso' || String(previo.rival || '').toLowerCase() === 'descansa';
    const resultadoPrevio = String(previo.resultado || '').trim();
    const resultadoEfectivo = esDescanso
      ? 'Descansa'
      : esMarcadorValidoPartido(resultadoPrevio)
      ? resultadoPrevio
      : '';
    const tieneResultadoReal = esDescanso || Boolean(resultadoEfectivo);
    const estadoFinal = tieneResultadoReal ? 'jugados' : 'por-jugar';

    if (previo.estado !== 'jugados' && estadoFinal === 'jugados') {
      pasadosAJugadosCount += 1;
    }

    fusion.push({
      ...previo,
      id,
      pabellon,
      urlMapa,
      urlPartido: previo.urlPartido || '',
      estado: estadoFinal,
      resultado: estadoFinal === 'jugados' ? resultadoEfectivo : '',
      actaLocal:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarActaEquipo(previo.actaLocal)
          : null,
      actaVisitante:
        estadoFinal === 'jugados' && !esDescanso
          ? normalizarActaEquipo(previo.actaVisitante)
          : null
    });
  }

  return {
    partidos: fusion.length > 0 ? fusion : PARTIDOS_BASE_FFCV,
    nuevosCount,
    pasadosAJugadosCount
  };
}

function formatearFechaCortaSeleccionada(fechaStr) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(fechaStr || '').trim());
  if (!match) return String(fechaStr || '').trim();
  const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const dia = String(Number(match[1])).padStart(2, '0');
  const mes = meses[Number(match[2]) - 1] || match[2];
  return `${dia} ${mes}`;
}

function obtenerNumeroJornada(pt, listaCategoria = null) {
  const texto = `${pt?.pabellon || ''} ${pt?.id || ''}`;
  const match = /jornada\s*(\d+)/i.exec(texto) || /_j(\d+)/i.exec(texto);
  if (match) return Number(match[1]);

  if (Array.isArray(listaCategoria) && listaCategoria.length > 0 && pt) {
    const idx = listaCategoria.findIndex((item) => item === pt || (pt.id && item?.id === pt.id));
    if (idx !== -1) return idx + 1;
  }
  return null;
}

function extraerJornadaSeleccionada(pt, listaCategoria = null) {
  const num = obtenerNumeroJornada(pt, listaCategoria);
  return num ? `Jornada ${num}` : '';
}

function extraerPabellonSeleccionado(pt) {
  return limpiarNombreInstalacion(pt?.pabellon);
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

  const iniciales =
    String(nombreEquipo || 'EQ')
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
            width: 42,
            height: 42,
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

const CLASIFICACIONES_FFCV_INICIALES = {
  benjamin: [
    { posicion: 1, equipo: "Col. Trinitarias Valencia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 2, equipo: "Col. Santo Villanueva (Agustinos) 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 3, equipo: "Salesianos San Antonio Abad 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 4, equipo: "S.D. San Pedro Pascual 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 5, equipo: "C.D. Sagrada Familia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 6, equipo: "EDELWEISS SCHOOL 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 7, equipo: "Col. Niño Jesús 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 8, equipo: "C.E. La Anunciación 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 9, equipo: 'C.D. Juan Comenius', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 10, equipo: 'C.B. Inmaculada Corazon de María \'A\'', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 11, equipo: 'C.D. Rafael Altamira Picanya', pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' }
  ],
  juvenil: [
    { posicion: 1, equipo: "C.D. Corbera Lambert Logística y Gestión Port. 'A'", pts: 30, pj: 10, pg: 10, pe: 0, pp: 0, gf: 74, gc: 14, racha: 'G G G G G' },
    { posicion: 2, equipo: 'C.B. Inmaculada Corazon de María', pts: 24, pj: 10, pg: 8, pe: 0, pp: 2, gf: 42, gc: 22, racha: 'G G G G G' },
    { posicion: 3, equipo: "F.S. Picassent 'B'", pts: 22, pj: 10, pg: 7, pe: 1, pp: 2, gf: 52, gc: 29, racha: 'G G G E P' },
    { posicion: 4, equipo: 'Font de la Figuera C.F.', pts: 22, pj: 10, pg: 7, pe: 1, pp: 2, gf: 28, gc: 17, racha: 'G G G P E' },
    { posicion: 5, equipo: "C.F.S. Aliança Quart de Poblet 'A'", pts: 21, pj: 10, pg: 7, pe: 0, pp: 3, gf: 39, gc: 26, racha: 'P G G G G' },
    { posicion: 6, equipo: "C.F.S. At. Massanassa 'A'", pts: 21, pj: 10, pg: 7, pe: 0, pp: 3, gf: 40, gc: 36, racha: 'G G P G P' },
    { posicion: 7, equipo: "Alzira F.S. Autal 'B'", pts: 20, pj: 10, pg: 6, pe: 2, pp: 2, gf: 42, gc: 19, racha: 'G P G P E' },
    { posicion: 8, equipo: 'Inter Montesa F.S.', pts: 17, pj: 10, pg: 5, pe: 2, pp: 3, gf: 34, gc: 42, racha: 'G G P E G' },
    { posicion: 9, equipo: 'Santa Ana Algemesí C.D.', pts: 14, pj: 10, pg: 4, pe: 2, pp: 4, gf: 39, gc: 37, racha: 'P E P E G' },
    { posicion: 10, equipo: 'F.S. Sueca', pts: 13, pj: 10, pg: 4, pe: 1, pp: 5, gf: 42, gc: 35, racha: 'P E P G P' },
    { posicion: 11, equipo: "Alaquàs C.F.S. 'B'", pts: 12, pj: 10, pg: 4, pe: 0, pp: 6, gf: 36, gc: 40, racha: 'P P P G G' },
    { posicion: 12, equipo: "C.D. Alameda 'B'", pts: 7, pj: 10, pg: 2, pe: 1, pp: 7, gf: 26, gc: 41, racha: 'P P G E P' },
    { posicion: 13, equipo: "C.F.S. Futsacar 'A'", pts: 4, pj: 10, pg: 1, pe: 1, pp: 8, gf: 19, gc: 42, racha: 'E P G P P' },
    { posicion: 14, equipo: "C.D. Senabre 'B'", pts: 4, pj: 10, pg: 1, pe: 1, pp: 8, gf: 29, gc: 63, racha: 'E P P P G' },
    { posicion: 15, equipo: "C.D. Futsal Hispànic Fuensanta 'B'", pts: 3, pj: 10, pg: 1, pe: 0, pp: 9, gf: 11, gc: 63, racha: 'P P P P P' },
    { posicion: 16, equipo: "C.D. Rafael Altamira Picanya ' A'", pts: 0, pj: 10, pg: 0, pe: 0, pp: 10, gf: 17, gc: 44, racha: 'P P P P P' }
  ]

  ,alevin: [
    { posicion: 1, equipo: "C.D. Sagrada Familia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 2, equipo: "Col. Niño Jesús 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 3, equipo: "Col. Santo Villanueva (Agustinos) 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 4, equipo: "Col. Trinitarias Valencia 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 5, equipo: "S.D. San Pedro Pascual 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 6, equipo: "Salesianos San Antonio Abad 'A'", pts: 4, pj: 4, pg: 0, pe: 4, pp: 0, gf: 0, gc: 0, racha: 'E E E E' },
    { posicion: 7, equipo: "C.D. Juan Comenius 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 8, equipo: "C.D. Rafael Altamira Picanya 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 9, equipo: "C.E. La Anunciación 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 10, equipo: "EDELWEISS SCHOOL 'A'", pts: 3, pj: 3, pg: 0, pe: 3, pp: 0, gf: 0, gc: 0, racha: 'E E E' },
    { posicion: 11, equipo: "C.B. Inmaculada Corazon de María 'A'", pts: 2, pj: 2, pg: 0, pe: 2, pp: 0, gf: 0, gc: 0, racha: 'E E' }
  ],
  'promocion valenta': [
    { posicion: 1, equipo: 'C.D. Inter Marjal', pts: 24, pj: 8, pg: 8, pe: 0, pp: 0, gf: 51, gc: 3, racha: 'G G G G G' },
    { posicion: 2, equipo: 'Maristas Cullera', pts: 21, pj: 8, pg: 7, pe: 0, pp: 1, gf: 36, gc: 8, racha: 'G P G G G' },
    { posicion: 3, equipo: 'C.D. Maguen Alfafar F.S.', pts: 15, pj: 8, pg: 5, pe: 0, pp: 3, gf: 48, gc: 15, racha: 'G P G G G' },
    { posicion: 4, equipo: "C.F.S. Aliança Quart de Poblet 'A'", pts: 15, pj: 8, pg: 5, pe: 0, pp: 3, gf: 20, gc: 25, racha: 'G P P G G' },
    { posicion: 5, equipo: "C.D. Rafael Altamira Picanya 'A'", pts: 9, pj: 8, pg: 3, pe: 0, pp: 5, gf: 13, gc: 28, racha: 'P G G P P' },
    { posicion: 6, equipo: 'Santa Ana Algemesí C.D.', pts: 3, pj: 9, pg: 1, pe: 0, pp: 8, gf: 16, gc: 45, racha: 'G P P P P' },
    { posicion: 7, equipo: "C.F.S. L'Olleria La Vall d'Albaida 'A'", pts: 0, pj: 9, pg: 0, pe: 0, pp: 9, gf: 1, gc: 61, racha: 'P P P P P' }
  ]
};

function TablaClasificacionFFCV({ filas = [] }) {
  if (!Array.isArray(filas) || filas.length === 0) {
    return <div className="card clasificacion-card" style={{ padding: 14, color: '#ffffff', borderLeft: '4px solid #eab308' }}>Todavía no hay una clasificación cargada para esta categoría.</div>;
  }
  const th = { padding: '9px 8px', fontSize: 11, color: '#dbeafe', fontWeight: 800, whiteSpace: 'nowrap', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,.24)' };
  const td = { padding: '10px 8px', fontSize: 12, color: '#ffffff', textAlign: 'center', whiteSpace: 'nowrap', borderBottom: '1px solid rgba(255,255,255,.16)' };
  return (
    <div className="card clasificacion-card" style={{ padding: 12, overflow: 'hidden', background: '#1e3a8a', borderColor: '#1e3a8a', borderLeft: '4px solid #eab308', color: '#ffffff' }}>
      <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <table style={{ width: '100%', minWidth: 690, borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Pos', 'Equipo', 'Pts', 'PJ', 'PG', 'PE', 'PP', 'GF', 'GC', 'DG', 'Racha'].map((h) => <th key={h} style={th}>{h}</th>)}
          </tr></thead>
          <tbody>{filas.map((f) => {
            const esAltamira = String(f.equipo || '').toLowerCase().includes('rafael altamira');
            const tdFila = esAltamira ? { ...td, fontWeight: 800 } : td;
            return (
              <tr key={`${f.posicion}-${f.equipo}`} style={esAltamira ? { background: 'rgba(255,255,255,.16)' } : undefined}>
                <td style={{ ...tdFila, fontWeight: 800 }}>{f.posicion}</td>
                <td style={{ ...tdFila, textAlign: 'left', whiteSpace: 'normal', minWidth: 190 }}>{f.equipo}</td>
                {[f.pts, f.pj, f.pg, f.pe, f.pp, f.gf, f.gc, Number(f.gf || 0) - Number(f.gc || 0)].map((v, i) => <td key={i} style={tdFila}>{v}</td>)}
                <td style={{ ...tdFila, letterSpacing: 1 }}>{f.racha || '—'}</td>
              </tr>
            );
          })}</tbody>
        </table>
      </div>
      <div style={{ color: '#dbeafe', fontSize: 11, marginTop: 9 }}>Clasificación transcrita de la FFCV. Desliza horizontalmente para ver todas las columnas.</div>
    </div>
  );
}

function PantallaDetallePartidoSeleccionado({
  partido,
  partidosCategoria = [],
  escudoCargado,
  categoriaActiva,
  clasificacionCategoria,
  onCerrar
}) {
  const [seccionActiva, setSeccionActiva] = useState('info');
  const [equipoAlineacionTab, setEquipoAlineacionTab] = useState('local');

  const esPartidoJugado = partido?.estado === 'jugados';
  const condicion = String(partido?.condicion || 'Local');
  const rival = String(partido?.rival || '');
  const esDescanso = condicion === 'Descanso' || rival.toLowerCase() === 'descansa';

  const respaldoValenta =
    esPartidoJugado && !esDescanso ? obtenerActaRespaldoPorCategoria(partido) : null;
  const actaLocal =
    esPartidoJugado && !esDescanso
      ? normalizarActaEquipo(partido?.actaLocal) || normalizarActaEquipo(respaldoValenta?.actaLocal)
      : null;
  const actaVisitante =
    esPartidoJugado && !esDescanso
      ? normalizarActaEquipo(partido?.actaVisitante) || normalizarActaEquipo(respaldoValenta?.actaVisitante)
      : null;
  const goleadoresPartido =
    esPartidoJugado && !esDescanso
      ? respaldoValenta?.goleadores || partido?.goleadores || null
      : null;
  const tieneActaDisponible = Boolean(actaLocal || actaVisitante);

  useEffect(() => {
    if (!partido) return;
    const respVal = obtenerActaRespaldoPorCategoria(partido);
    const actaL = normalizarActaEquipo(partido.actaLocal) || normalizarActaEquipo(respVal?.actaLocal);
    const actaV = normalizarActaEquipo(partido.actaVisitante) || normalizarActaEquipo(respVal?.actaVisitante);
    if (partido.estado === 'jugados' && (actaL || actaV)) {
      setSeccionActiva('alineaciones');
    } else {
      setSeccionActiva('info');
    }
    setEquipoAlineacionTab('local');
  }, [partido]);

  if (!partido) return null;

  const fechaCorta = formatearFechaCortaSeleccionada(partido.fecha);
  const jornadaTexto = extraerJornadaSeleccionada(partido, partidosCategoria);
  const pabellonTexto = extraerPabellonSeleccionado(partido);
  const urlGoogleMaps = construirUrlGoogleMapsPartido(
    pabellonTexto || partido.pabellon,
    partido.urlMapa || obtenerUbicacionConocidaFfcv(partido.categoria || categoriaActiva, partido.fecha)?.urlMapa || ''
  );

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

  const resultadoRespaldo = respaldoValenta?.resultado;
  const resultadoPropio =
    esPartidoJugado && esMarcadorValidoPartido(partido.resultado)
      ? String(partido.resultado).trim()
      : esPartidoJugado && esMarcadorValidoPartido(resultadoRespaldo)
      ? String(resultadoRespaldo).trim()
      : '';

  const partesMarcador = /^\d+\s*-\s*\d+$/.test(resultadoPropio)
    ? resultadoPropio.split(/\s*-\s*/)
    : null;

  const competicionTitulo = `Campionat ${String(
    partido.categoria || categoriaActiva || 'Benjamín ♂'
  )
    .replace(/[♂♀]/g, '')
    .trim()} Futsal Escolar - Grup - 4`;

  const datosLocal = actaLocal;
  const datosVisitante = actaVisitante;

  const alineacionActual =
    equipoAlineacionTab === 'visitante' && datosVisitante ? datosVisitante : datosLocal;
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
                fontWeight: 700,
                color: '#e2e8f0',
                marginBottom: 10
              }}
            >
              {urlGoogleMaps ? (
                <a
                  href={urlGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: '#93c5fd',
                    textDecoration: 'underline',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}
                >
                  <span>{pabellonTexto}</span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span>{pabellonTexto}</span>
              )}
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

          {goleadoresPartido && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: equipoVisitante ? '1fr 1fr' : '1fr',
                gap: 10,
                backgroundColor: 'rgba(15, 23, 42, 0.52)',
                border: '1px solid rgba(147, 197, 253, 0.25)',
                borderRadius: 12,
                padding: '9px 12px',
                marginBottom: 12,
                fontSize: 12
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, color: '#93c5fd', marginBottom: 3 }}>
                  ⚽ Goleadores local
                </div>
                {(goleadoresPartido.local || []).map((g, idx) => (
                  <div key={`gl_${idx}`} style={{ color: '#f8fafc', fontWeight: 600 }}>
                    {g.nombre} <span style={{ color: '#fde047' }}>{g.minutos}</span>
                  </div>
                ))}
              </div>
              {equipoVisitante && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: '#93c5fd', marginBottom: 3 }}>
                    ⚽ Goleadores visitante
                  </div>
                  {(goleadoresPartido.visitante || []).map((g, idx) => (
                    <div key={`gv_${idx}`} style={{ color: '#f8fafc', fontWeight: 600 }}>
                      {g.nombre} <span style={{ color: '#fde047' }}>{g.minutos}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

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
          {seccionActiva === 'alineaciones' && esPartidoJugado && !esDescanso && (
            <>
              {!tieneActaDisponible ? (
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
                      gap: 10,
                      marginBottom: 14
                    }}
                  >
                    {datosLocal && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('local')}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'local'
                              ? '3px solid #f97316'
                              : '3px solid transparent',
                          borderRadius: 12,
                          padding: '11px 10px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <EscudoEquipoDetalle nombreEquipo={equipoLocal} escudoCargado={escudoCargado} tamano={20} />
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: equipoAlineacionTab === 'local' ? '#ea580c' : '#334155',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoLocal}
                          </span>
                        </div>
                        {datosLocal.sistema && (
                          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                            ({datosLocal.sistema})
                          </span>
                        )}
                      </button>
                    )}

                    {equipoVisitante && datosVisitante && (
                      <button
                        type="button"
                        onClick={() => setEquipoAlineacionTab('visitante')}
                        style={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderBottom:
                            equipoAlineacionTab === 'visitante'
                              ? '3px solid #f97316'
                              : '3px solid transparent',
                          borderRadius: 12,
                          padding: '11px 10px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <EscudoEquipoDetalle nombreEquipo={equipoVisitante} escudoCargado={escudoCargado} tamano={20} />
                          <span
                            style={{
                              fontSize: 12.5,
                              fontWeight: 800,
                              color: equipoAlineacionTab === 'visitante' ? '#ea580c' : '#334155',
                              lineHeight: 1.2
                            }}
                          >
                            {equipoVisitante}
                          </span>
                        </div>
                        {datosVisitante.sistema && (
                          <span style={{ fontSize: 11.5, color: '#64748b', fontWeight: 600 }}>
                            ({datosVisitante.sistema})
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  {alineacionActual && (
                    <div
                      style={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 16,
                        padding: '16px 14px',
                        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <EscudoEquipoDetalle nombreEquipo={nombreEquipoActual} escudoCargado={escudoCargado} tamano={36} />
                        <h4
                          style={{
                            margin: 0,
                            fontSize: 17,
                            fontWeight: 900,
                            color: nombreEquipoActual === NOMBRE_CLUB_APP ? '#0f172a' : '#dc2626',
                            lineHeight: 1.2
                          }}
                        >
                          {nombreEquipoActual}
                        </h4>
                      </div>

                      {alineacionActual.titulares.length > 0 && (
                        <>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
                            Titulares
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.titulares.map((jug, i) => (
                              <FilaJugadorAlineacion key={`tit_${i}`} jugador={jug} mostrarDorsal={true} />
                            ))}
                          </div>
                        </>
                      )}

                      {alineacionActual.suplentes.length > 0 && (
                        <>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              fontSize: 15,
                              fontWeight: 800,
                              color: '#0f172a',
                              marginBottom: 10
                            }}
                          >
                            <span style={{ color: '#0284c7', fontWeight: 900 }}>=</span>
                            <span>Suplentes</span>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                            {alineacionActual.suplentes.map((jug, i) => (
                              <FilaJugadorAlineacion key={`sup_${i}`} jugador={jug} mostrarDorsal={true} />
                            ))}
                          </div>
                        </>
                      )}

                      {alineacionActual.cuerpoTecnico.length > 0 && (
                        <>
                          <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
                            Cuerpo técnico
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {alineacionActual.cuerpoTecnico.map((miembro, i) => (
                              <FilaJugadorAlineacion key={`ct_${i}`} jugador={miembro} mostrarDorsal={false} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {seccionActiva === 'info' && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                padding: 16,
                color: '#0f172a',
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 10 }}>
                Información del partido
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Competición:</strong> {competicionTitulo}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                <strong>Fecha y jornada:</strong> {[fechaCorta, jornadaTexto].filter(Boolean).join(' · ') || 'Por confirmar'}
              </div>
              {partido.hora && (
                <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 6 }}>
                  <strong>Hora:</strong> {partido.hora}
                </div>
              )}
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: 8 }}>
                <strong>Instalación:</strong>{' '}
                {pabellonTexto ? (
                  urlGoogleMaps ? (
                    <a
                      href={urlGoogleMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#1d4ed8', fontWeight: 700, textDecoration: 'underline' }}
                    >
                      {pabellonTexto}
                    </a>
                  ) : (
                    pabellonTexto
                  )
                ) : (
                  'Por confirmar'
                )}
              </div>
              <div style={{ fontSize: 13.5, color: '#334155', marginBottom: urlGoogleMaps ? 12 : 0 }}>
                <strong>Estado:</strong> {esPartidoJugado ? 'Jugado' : 'Por jugar'} · {condicion}
              </div>

              {urlGoogleMaps && (
                <a
                  href={urlGoogleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary maps-link-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Navigation size={14} /> Cómo llegar en Google Maps
                </a>
              )}
            </div>
          )}

          {seccionActiva === 'clasificacion' && esPartidoJugado && (
            <TablaClasificacionFFCV filas={clasificacionCategoria || []} />
          )}

          {seccionActiva === 'plantillas' && esPartidoJugado && (
            <div
              style={{
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)'
              }}
            >
              {alineacionActual &&
              [...alineacionActual.titulares, ...alineacionActual.suplentes].length > 0 ? (
                <>
                  <div style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
                    Convocados · {nombreEquipoActual}
                  </div>
                  {[...alineacionActual.titulares, ...alineacionActual.suplentes].map((jug, i) => (
                    <FilaJugadorAlineacion key={`conv_${i}`} jugador={jug} mostrarDorsal={true} />
                  ))}
                </>
              ) : (
                <div style={{ color: '#475569', fontSize: 13.5, textAlign: 'center' }}>
                  Sin plantilla cargada en el acta de este partido.
                </div>
              )}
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

// Identificadores y nombres de la antigua plantilla ficticia. Se filtran también
// de los datos locales y de Firebase para que no vuelvan a aparecer.
const IDS_PLANTILLA_DEMO = new Set(['p1', 'p2', 'p3', 'p4']);
const NOMBRES_PLANTILLA_DEMO = new Set([
  'marc navarro',
  'alejandro ruiz',
  'javier gómez',
  'carlos martínez'
]);
const esJugadorDeDemostracion = (jugador) =>
  IDS_PLANTILLA_DEMO.has(String(jugador?.id || '')) ||
  NOMBRES_PLANTILLA_DEMO.has(String(jugador?.nombre || '').trim().toLocaleLowerCase('es'));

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
    mapa: 'https://www.google.com/maps/search/?api=1&query=39.445978,-0.442227'
  },
  {
    nombre: 'Pista secundaria',
    zona: 'Carrer la Senyera, 35, 46210 Picanya, Valencia',
    mapa: 'https://www.google.com/maps/search/?api=1&query=Carrer+la+Senyera%2C+35%2C+46210+Picanya%2C+Valencia'
  }
];

const ENTRENOS = [
  {
    sede: 'Colegio Baladre',
    grupos: [
      {
        dias: 'Martes y jueves',
        sesiones: [
          { horario: '17:30 - 18:30', categoria: 'Pre-benjamín' },
          { horario: '17:30 - 18:45', categoria: 'Benjamín' },
          { horario: '17:30 - 19:00', categoria: 'Alevín' }
        ]
      }
    ]
  },
  {
    sede: 'Polideportivo · Pista semicubierta',
    grupos: [
      {
        dias: 'Lunes',
        sesiones: [
          { horario: '18:00 - 19:30', categoria: 'Cadete' },
          { horario: '19:30 - 21:00', categoria: 'Juvenil' }
        ]
      },
      {
        dias: 'Miércoles',
        sesiones: [
          { horario: '18:00 - 19:30', categoria: 'Cadete' },
          { horario: '19:30 - 21:00', categoria: 'Juvenil' }
        ]
      },
      {
        dias: 'Martes y jueves',
        sesiones: [
          { horario: '20:00 - 21:30', categoria: 'Senior Femenino' }
        ]
      }
    ]
  }
];

function perfilJugadorCompleto(p) {
  if (!p) return false;
  if (esRolSinDorsal(p.rol)) {
    return Boolean(p.nombre && p.nombre.trim().length >= 2 && p.pinUsuario && String(p.pinUsuario).trim().length >= 4);
  }
  // El alta inicial solo exige identidad, correo, teléfono y contraseña.
  // Dorsal, categoría, edad y foto se completan después desde Mi perfil.
  const nombreOk = Boolean(p.nombre && p.nombre.trim().length >= 2);
  const correoOk = Boolean(p.correo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.correo).trim()));
  const telefonoOk = Boolean(limpiarTelefono(p.telefono).length >= 6);
  return nombreOk && correoOk && telefonoOk;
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
  // Recuperar la pestaña seleccionada para que un refresco de página
  // (incluido deslizar hacia abajo en el móvil) no devuelva al usuario a Inicio.
  const [tab, setTabState] = useState(() => {
    const pestañasValidas = ['inicio', 'partidos', 'resultados-liga', 'plantilla', 'avisos', 'perfil', 'liga'];
    try {
      const guardada = localStorage.getItem('cdra_tab_activa');
      return pestañasValidas.includes(guardada) ? guardada : 'inicio';
    } catch {
      return 'inicio';
    }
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

  // Selector independiente para la nueva sección de resultados de toda la liga.
  const [categoriaResultadosActiva, setCategoriaResultadosActiva] = useState(CATEGORIAS_VISIBLES_CLUB[0]);
  const [vistaResultadosLiga, setVistaResultadosLiga] = useState('jornadas');
  const [soloAltamiraResultados, setSoloAltamiraResultados] = useState(false);
  const [jornadaResultadosActiva, setJornadaResultadosActiva] = useState(10);
  const [resultadosFfcv, setResultadosFfcv] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cdra_resultados_liga_ffcv') || '{}'); } catch { return {}; }
  });
  const [sincronizandoResultadosFfcv, setSincronizandoResultadosFfcv] = useState(false);


  const [partidoSeleccionadoDetalle, setPartidoSeleccionadoDetalle] = useState(null);
  const [partidosLista, setPartidosLista] = useState(() =>
    leerListaLocal(CLAVE_PARTIDOS_LOCAL, PARTIDOS_BASE_FFCV)
  );

  const [actualizandoPartidosFfcv, setActualizandoPartidosFfcv] = useState(false);

  // Restaura los partidos Juvenil desde la copia fija de respaldo al abrir
  // esta versión. La fusión solo añade fechas ausentes o completa campos
  // vacíos; nunca borra ni sustituye datos ya guardados por el usuario.
  useEffect(() => {
    const recuperacion = fusionarPartidosJuvenilDesdeRespaldo(partidosLista);
    if (recuperacion.añadidos > 0 || recuperacion.completados > 0) {
      setPartidosLista(recuperacion.partidos);
      guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, recuperacion.partidos);
    }
  }, []);

  const [ligaSubtab, setLigaSubtab] = useState('tabla');
  const [clasificacionesPorCategoria, setClasificacionesPorCategoria] = useState(() => {
    try {
      const guardadas = JSON.parse(localStorage.getItem('cdra_clasificaciones_ffcv') || '{}');
      const datos = guardadas && typeof guardadas === 'object' && !Array.isArray(guardadas) ? guardadas : {};
      const benjamin = Array.isArray(datos.benjamin) ? datos.benjamin : null;
      const alevin = Array.isArray(datos.alevin) ? datos.alevin : null;
      // Benjamín y Alevín pertenecen al mismo grupo FFCV: si el almacenamiento
      // antiguo contiene dos tablas distintas, no elegimos una arbitrariamente.
      const mismaTabla = benjamin && alevin
        ? JSON.stringify(benjamin) === JSON.stringify(alevin)
        : false;
      const clasificacionCompartida = mismaTabla
        ? benjamin
        : benjamin && !alevin
        ? benjamin
        : alevin && !benjamin
        ? alevin
        : [];
      return {
        ...CLASIFICACIONES_FFCV_INICIALES,
        ...datos,
        benjamin: clasificacionCompartida,
        alevin: clasificacionCompartida
      };
    } catch {
      return {
        ...CLASIFICACIONES_FFCV_INICIALES,
        benjamin: [],
        alevin: []
      };
    }
  });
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
  const [alertaSistema, setAlertaSistema] = useState(null);
  const mostrarAlerta = (mensaje) => {
    const texto = String(mensaje ?? 'Ha ocurrido algo inesperado.');
    const esError = /error|no se pudo|no se ha podido|no encontramos|no se encontr|no existe|incorrect|obligatorio|no coincide|falló|fallo|caducad|bloqueado|denegad|no podrás|no puede haber/i.test(texto);
    const esExito = /correctamente|se ha enviado|hemos enviado|aviso publicado|cuenta creada|perfil guardado|perfil de .* creado|actualizado correctamente|restablecido a/i.test(texto);
    setAlertaSistema({
      mensaje: texto,
      tipo: esError ? 'error' : esExito ? 'success' : 'info'
    });
  };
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

  // Una sesión antigua guardada en el dispositivo nunca sustituye la cookie segura.
  useEffect(() => {
    if (!sesionIniciada || !perfil?.esReservaDirectiva) return;
    let cancelado = false;
    fetch('/api/gestion-perfil-auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'status' }) })
      .then(async response => {
        if (response.ok || cancelado) return;
        guardarLocalSeguro('cdra_sesion_activa', '0');
        localStorage.removeItem('cdra_admin_activa');
        setIsAdmin(false);
        setSesionIniciada(false);
        setSelectorPerfilesGestion(null);
        await signOut(auth).catch(() => {});
      })
      .catch(() => {});
    return () => { cancelado = true; };
  }, [sesionIniciada, perfil?.esReservaDirectiva]);

  // Gestos horizontales para cambiar de pestaña sin interferir con la barra
  // de navegación ni con tablas, carruseles o controles desplazables.
  useEffect(() => {
    if (!sesionIniciada) return undefined;

    const pestañasDeslizables = ['inicio', 'partidos', 'plantilla', 'avisos', 'perfil', 'liga', 'resultados-liga'];
    let inicioX = 0;
    let inicioY = 0;
    let objetivoInicio = null;

    const alIniciarToque = (evento) => {
      if (!evento.touches || evento.touches.length !== 1) {
        objetivoInicio = null;
        return;
      }
      const objetivo = evento.target;
      if (objetivo.closest('.bottom-nav, input, textarea, select, button, a, [data-no-swipe], .table-wrap, .carousel, .horizontal-scroll')) {
        objetivoInicio = null;
        return;
      }
      const desplazable = objetivo.closest('[class*="scroll"], [style*="overflow-x"]');
      if (desplazable && desplazable.scrollWidth > desplazable.clientWidth + 4) {
        objetivoInicio = null;
        return;
      }
      inicioX = evento.touches[0].clientX;
      inicioY = evento.touches[0].clientY;
      objetivoInicio = objetivo;
    };

    const alTerminarToque = (evento) => {
      if (!objetivoInicio || !evento.changedTouches || evento.changedTouches.length !== 1) return;
      const diferenciaX = evento.changedTouches[0].clientX - inicioX;
      const diferenciaY = evento.changedTouches[0].clientY - inicioY;
      objetivoInicio = null;
      if (Math.abs(diferenciaX) < 65 || Math.abs(diferenciaY) > 85) return;

      const indiceActual = pestañasDeslizables.indexOf(tab);
      if (indiceActual < 0) return;
      const siguienteIndice = diferenciaX < 0 ? indiceActual + 1 : indiceActual - 1;
      if (siguienteIndice < 0 || siguienteIndice >= pestañasDeslizables.length) return;

      setShowForm(false);
      setEditandoAvisoId(null);
      setTab(pestañasDeslizables[siguienteIndice]);
    };

    const cancelarToque = () => { objetivoInicio = null; };
    document.addEventListener('touchstart', alIniciarToque, { passive: true });
    document.addEventListener('touchend', alTerminarToque, { passive: true });
    document.addEventListener('touchcancel', cancelarToque, { passive: true });
    return () => {
      document.removeEventListener('touchstart', alIniciarToque);
      document.removeEventListener('touchend', alTerminarToque);
      document.removeEventListener('touchcancel', cancelarToque);
    };
  }, [sesionIniciada, tab]);

  const [identificadorLoginInput, setIdentificadorLoginInput] = useState('');
  const [pinLoginInput, setPinLoginInput] = useState('');
  const [modoRegistroJugador, setModoRegistroJugador] = useState(false);
  const [correoPendienteVerificacion, setCorreoPendienteVerificacion] = useState('');
  const [selectorPerfilesGestion, setSelectorPerfilesGestion] = useState(null);
  const [perfilGestionPendiente, setPerfilGestionPendiente] = useState(null);
  const [claveGestionInput, setClaveGestionInput] = useState('');
  const [errorGestionAuth, setErrorGestionAuth] = useState('');
  const [credencialesInicialesGestion, setCredencialesInicialesGestion] = useState(null);
  const [claveActualGestion, setClaveActualGestion] = useState('');
  const [claveNuevaGestion, setClaveNuevaGestion] = useState('');
  const [claveConfirmGestion, setClaveConfirmGestion] = useState('');
  const [forzarCambioClaveGestion, setForzarCambioClaveGestion] = useState(false);
  const [mostrarCambioClaveGestion, setMostrarCambioClaveGestion] = useState(false);
  const [mostrarAccesoPublico, setMostrarAccesoPublico] = useState(false);
  const [forzarOnboarding, setForzarOnboarding] = useState(false);

  const [formNombre, setFormNombre] = useState(perfil.nombre || '');
  const [formCorreo, setFormCorreo] = useState(perfil.correo || '');
  const [formCorreoConfirm, setFormCorreoConfirm] = useState('');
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
  const puedeVerCorreosPrivados =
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

  const [categoriaPlantillaActiva, setCategoriaPlantillaActiva] = useState(() => {
    const categoriaPerfil = String(perfil?.categoria || '').trim();
    return CATEGORIAS_CLUB.find((cat) => cat === categoriaPerfil) || CATEGORIAS_CLUB[0];
  });
  const [mostrarMenuCategoriasPlantilla, setMostrarMenuCategoriasPlantilla] = useState(false);
  const [plantilla, setPlantilla] = useState(() =>
    leerListaLocal('cdra_plantilla_local', []).filter((jugador) => !esJugadorDeDemostracion(jugador))
  );
  const jugadoresCategoriaActiva = plantilla.filter((jugador) => {
    const categoriaJugador = String(jugador.categoria || '').trim();
    if (!categoriaJugador) return false;
    const generoJugador = categoriaJugador.endsWith('♀') ? '♀' : categoriaJugador.endsWith('♂') ? '♂' : '';
    const generoSeleccionado = categoriaPlantillaActiva.endsWith('♀') ? '♀' : '♂';
    return normalizarCategoria(categoriaJugador) === normalizarCategoria(categoriaPlantillaActiva) &&
      (!generoJugador || generoJugador === generoSeleccionado);
  });
  const jugadoresSinCategoria = plantilla.filter((jugador) => !String(jugador.categoria || '').trim());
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

  const miIdPerfil = crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '');
  const miClavePerfil = obtenerClaveUnicaPerfil({ ...perfil, id: miIdPerfil });

  const { totalPorJugarCategoria, totalJugadosCategoria } = useMemo(() => {
    const listaSegura = Array.isArray(partidosLista) && partidosLista.length > 0 ? partidosLista : PARTIDOS_BASE_FFCV;
    const catNorm = normalizarCategoria(categoriaActiva || '');
    let porJugar = 0;
    let jugados = 0;

    for (const pt of listaSegura) {
      if (!pt || typeof pt !== 'object') continue;
      if (normalizarCategoria(pt.categoria || '') !== catNorm) continue;
      if (pt.estado === 'jugados') jugados += 1;
      else if (pt.estado === 'por-jugar') porJugar += 1;
    }

    return {
      totalPorJugarCategoria: porJugar,
      totalJugadosCategoria: jugados
    };
  }, [partidosLista, categoriaActiva]);

  const marcarAsistenciaPartido = (partidoId, estadoAsis) => {
    const claveUsr = miClavePerfil || 'usuario_actual';
    const nombreUsr = perfil?.nombre || 'Jugador';
    const baseLista = Array.isArray(partidosLista) && partidosLista.length > 0 ? partidosLista : PARTIDOS_BASE_FFCV;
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
    guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, actualizada);
  };

  const sincronizarPartidosDesdeFfcv = useCallback(async () => {
    if (actualizandoPartidosFfcv) return;
    setActualizandoPartidosFfcv(true);

    const categoriasSincronizacion = [
      'Benjamín ♂',
      'Alevín ♂',
      'Juvenil ♂',
      'Promoción Valenta ♀'
    ];
    let partidosAcumulados =
      Array.isArray(partidosLista) && partidosLista.length > 0
        ? partidosLista
        : PARTIDOS_BASE_FFCV;
    let clasificacionesAcumuladas = { ...(clasificacionesPorCategoria || {}) };
    let nuevosTotales = 0;
    let jugadosTotales = 0;
    const resumen = [];
    const errores = [];
    let clasificacionComunActualizada = false;

    try {
      // Consultas secuenciales para no saturar FFCV y conservar los datos
      // de cada categoría aunque otra consulta falle.
      for (const categoria of categoriasSincronizacion) {
        try {
          const url = URLS_FFCV_POR_CATEGORIA[categoria];
          const resp = await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, categoria })
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || data?.ok === false) {
            throw new Error(
              data?.error ||
              (Array.isArray(data?.errores) && data.errores[0]) ||
              `HTTP ${resp.status}`
            );
          }

          const entrantes = Array.isArray(data?.partidos) ? data.partidos : [];
          // Una respuesta vacía no elimina los partidos que ya están guardados.
          if (entrantes.length > 0) {
            const fusion = fusionarPartidosFfcv(partidosAcumulados, entrantes, categoria);
            partidosAcumulados = fusion.partidos;
            nuevosTotales += fusion.nuevosCount;
            jugadosTotales += fusion.pasadosAJugadosCount;
          }

          const categoriaNormalizadaSync = normalizarCategoria(categoria);
          const esBenjaminOAlevin = categoriaNormalizadaSync.includes('benjamin') || categoriaNormalizadaSync.includes('alevin');
          const claveClasificacion = categoriaNormalizadaSync.includes('valenta')
            ? 'promocion valenta'
            : esBenjaminOAlevin
            ? 'benjamin'
            : 'juvenil';

          if (
            data?.clasificacionActualizada &&
            Array.isArray(data.clasificacion) &&
            data.clasificacion.length > 0 &&
            (!esBenjaminOAlevin || !clasificacionComunActualizada)
          ) {
            clasificacionesAcumuladas = {
              ...clasificacionesAcumuladas,
              [claveClasificacion]: data.clasificacion,
              ...(esBenjaminOAlevin ? { alevin: data.clasificacion } : {})
            };
            if (esBenjaminOAlevin) clasificacionComunActualizada = true;
          }

          resumen.push(
            `✓ ${categoria}: ${entrantes.length} partidos recibidos` +
            (data?.clasificacionActualizada
              ? `, clasificación actualizada (${data.clasificacion.length} equipos)`
              : ', clasificación anterior conservada')
          );
        } catch (errorCategoria) {
          const mensaje = errorCategoria?.message || 'Error de consulta';
          errores.push(`${categoria}: ${mensaje}`);
          resumen.push(`✕ ${categoria}: no se pudo actualizar; se conservan los datos existentes`);
        }
      }

      setPartidosLista(partidosAcumulados);
      guardarLocalSeguro(CLAVE_PARTIDOS_LOCAL, partidosAcumulados);

      if (JSON.stringify(clasificacionesAcumuladas) !== JSON.stringify(clasificacionesPorCategoria || {})) {
        setClasificacionesPorCategoria(clasificacionesAcumuladas);
        guardarLocalSeguro('cdra_clasificaciones_ffcv', clasificacionesAcumuladas);
      }

      const categoriaActivaNormalizada = normalizarCategoria(categoriaActiva || '');
      const partidosCategoriaActiva = partidosAcumulados.filter(
        (partido) =>
          partido &&
          normalizarCategoria(partido.categoria || '') === categoriaActivaNormalizada
      );
      const porJugar = partidosCategoriaActiva.filter((partido) => partido.estado === 'por-jugar').length;
      const jugados = partidosCategoriaActiva.filter((partido) => partido.estado === 'jugados').length;
      if (partidosCategoriaActiva.length > 0) {
}

      const encabezado = errores.length === 0
        ? 'Sincronización completa de las cuatro categorías.'
        : `Sincronización terminada con ${errores.length} categoría(s) pendiente(s).`;
      mostrarAlerta(
        `${encabezado}\n\n${resumen.join('\n')}\n\n` +
        `Balance: ${nuevosTotales} partido(s) nuevo(s) y ${jugadosTotales} actualizado(s) a Jugados.` +
        (errores.length ? `\n\nDetalle de errores:\n${errores.join('\n')}` : '')
      );
    } finally {
      setActualizandoPartidosFfcv(false);
    }
  }, [actualizandoPartidosFfcv, categoriaActiva, partidosLista, clasificacionesPorCategoria]);


  const sincronizarJornadaResultadosFfcv = async () => {
    setSincronizandoResultadosFfcv(true);
    try {
      const resp = await fetch(ENDPOINT_SINCRONIZAR_PARTIDOS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modo: 'resultados-liga',
          temporadaObjetivo: '2026/2027',
          jornada: jornadaResultadosActiva,
          categoria: categoriaResultadosActiva
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || `HTTP ${resp.status}`);
      const cat = normalizarCategoria(categoriaResultadosActiva || '');
      const claveCategoria = cat.includes('benjamin') ? 'benjamin'
        : cat.includes('alevin') ? 'alevin'
        : cat.includes('juvenil') ? 'juvenil'
        : cat.includes('valenta') ? 'valenta' : 'categoria';
      const clave = `${claveCategoria}-${jornadaResultadosActiva}`;
      const nuevos = {
        ...resultadosFfcv,
        [clave]: {
          partidos: data.partidos || [],
          consultado: new Date().toISOString(),
          url: data.url,
          htmlLength: data.htmlLength,
          codigos: data.codigos || null
        }
      };
      setResultadosFfcv(nuevos);
      guardarLocalSeguro('cdra_resultados_liga_ffcv', nuevos);
      const detalleCodigos = data.codigos
        ? `\nCódigos oficiales detectados: temporada ${data.codigos.temporada}, competición ${data.codigos.competicion}, grupo ${data.codigos.grupo}.`
        : '';
      mostrarAlerta(data.partidos?.length
        ? `FFCV consultada: ${data.partidos.length} partidos detectados en Jornada ${jornadaResultadosActiva}.${detalleCodigos}`
        : `FFCV respondió, pero no se pudieron interpretar partidos en Jornada ${jornadaResultadosActiva}. HTML recibido: ${data.htmlLength || 0} caracteres; filas de tabla: ${data.filasHtml ?? 'sin dato'}; filas válidas: ${data.filasValidas ?? 'sin dato'}. No se han inventado resultados.${detalleCodigos}`);
    } catch (error) {
      mostrarAlerta(`No se pudo sincronizar la jornada con FFCV: ${error?.message || 'error'}`);
    } finally {
      setSincronizandoResultadosFfcv(false);
    }
  };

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
      mostrarAlerta('Este navegador no soporta notificaciones nativas del sistema, pero verás las alertas destacadas dentro de la app.');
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
        mostrarAlerta('Has bloqueado las notificaciones del navegador. Puedes activarlas en los ajustes del sitio en tu móvil.');
      }
    } catch {
      mostrarAlerta('No se pudo solicitar el permiso de notificaciones en este dispositivo.');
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
      const snapPerfiles = await getDocs(query(collection(db, 'perfiles'), limit(100)));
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
        getDocs(query(collection(db, 'plantilla'), orderBy('createdAt', 'asc'), limit(100))),
        getDocs(query(collection(db, 'avisos'), orderBy('createdAt', 'desc'), limit(8)))
      ];
      if (incluirPerfiles || forzar) {
        peticiones.push(getDocs(query(collection(db, 'perfiles'), limit(100))));
      }

      const resultados = await Promise.all(peticiones);
      const [snapPlantilla, snapAvisos, snapPerfiles] = resultados;

      setFirebaseOk(true);
      const ahoraSync = String(Date.now());
      guardarLocalSeguro('cdra_last_sync_at', ahoraSync);

      const docsPlantillaOriginales = snapPlantilla.docs.map((d) => ({ id: d.id, ...d.data() }));
      const docsDemo = docsPlantillaOriginales.filter(esJugadorDeDemostracion);
      const docsPlantilla = docsPlantillaOriginales.filter((jugador) => !esJugadorDeDemostracion(jugador));
      // Elimina también los antiguos ejemplos de Firebase para que una sincronización
      // posterior no los restaure en el móvil.
      if (docsDemo.length) {
        await Promise.all(docsDemo.map((jugador) => deleteDoc(doc(db, 'plantilla', String(jugador.id)))));
      }
      setPlantilla(docsPlantilla);
      guardarLocalSeguro('cdra_plantilla_local', docsPlantilla);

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
    const correoJugador = String(perfilDatos.correo || '').trim().toLowerCase();
    const idCalculado = `reg_${crearIdPerfil(perfilDatos.nombre, perfilDatos.dorsal, correoJugador, perfilDatos.rol || '')}`;
    const existente = plantilla.find((j) => j.id === idCalculado || (correoJugador && String(j.correo || '').trim().toLowerCase() === correoJugador));
    const idJugador = existente?.id || idCalculado;
    const telefonoLimpio = limpiarTelefono(perfilDatos.telefono);
    const edadLimpia = normalizarEdad(perfilDatos.edad);
    const jugadorDoc = {
      dorsal: String(perfilDatos.dorsal).trim(),
      nombre: perfilDatos.nombre.trim(),
      correo: correoJugador,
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

  const handleIniciarSesion = async (e) => {
    e.preventDefault();
    const idRaw = identificadorLoginInput.trim();
    const idIntroducido = idRaw.toLowerCase();
    const pinIntroducido = pinLoginInput.trim();

    if (!pinIntroducido) {
      mostrarAlerta('Introduce tu contraseña o PIN.');
      return;
    }

 
    // Las cuentas nuevas se autentican siempre mediante Firebase Authentication.
    if (idIntroducido.includes('@')) {
      try {
        const credencial = await signInWithEmailAndPassword(auth, idIntroducido, pinIntroducido);
        await reload(credencial.user);
        if (!credencial.user.emailVerified) {
          setCorreoPendienteVerificacion(idIntroducido);
          await signOut(auth);
          mostrarAlerta('Tu correo todavía no está verificado. Abre el enlace que te hemos enviado y después vuelve a iniciar sesión.');
          return;
        }

        // Cuenta común de gestión: una autenticación segura y selección del perfil operativo.
        if (idIntroducido === 'texterdgc@gmail.com') {
          // Leer los perfiles directamente de Firestore, sin depender de la copia local
          // ni del límite de 100 documentos. La comparación ignora tildes y espacios dobles.
          const snapGestion = await getDocs(collection(db, 'perfiles'));
          const perfilesGestion = snapGestion.docs.map((d) => ({ id: d.id, ...d.data() }));
          const normalizarNombreGestion = (valor) => String(valor || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .toLocaleLowerCase('es');
          const nombresGestion = [
            { nombre: 'José Lázaro López', rol: 'Directiva' },
            { nombre: 'Dani Lázaro', rol: 'Entrenador' },
            { nombre: 'Sergio Lázaro', rol: 'Entrenador' }
          ];

          // Recuperación segura: sincroniza solo la ficha de Directiva que ya existe localmente.
          const directivaLocal = [...perfilesClub, perfil].find((item) =>
            normalizarNombreGestion(item?.nombre) === normalizarNombreGestion('José Lázaro López') &&
            normalizarNombreGestion(item?.rol) === 'directiva'
          );
          const directivaEnFirestore = perfilesGestion.find((item) =>
            normalizarNombreGestion(item.nombre) === normalizarNombreGestion('José Lázaro López')
          );
          if (!directivaEnFirestore) {
            // Si la ficha antigua solo existía como perfil activo local y se perdió al cerrar sesión,
            // reconstruimos únicamente la ficha mínima conocida de Directiva. No se toca el resto.
            const directivaOrigen = directivaLocal || {
              nombre: 'José Lázaro López',
              correo: '',
              rol: 'Directiva',
              categoria: 'Directiva',
              telefono: '',
              foto: '',
              esReservaDirectiva: true,
              tipoSlot: 'Directiva'
            };
            const idDirectiva = crearIdPerfil(
              directivaOrigen.nombre,
              '',
              directivaOrigen.correo || '',
              'Directiva'
            );
            const fichaDirectiva = {
              id: idDirectiva,
              nombre: String(directivaOrigen.nombre).trim(),
              correo: String(directivaOrigen.correo || '').trim().toLowerCase(),
              rol: 'Directiva',
              categoria: 'Directiva',
              dorsal: '',
              telefono: limpiarTelefono(directivaOrigen.telefono || ''),
              edad: '',
              foto: directivaOrigen.foto || '',
              esReservaDirectiva: Boolean(directivaOrigen.esReservaDirectiva),
              tipoSlot: directivaOrigen.tipoSlot || 'Directiva',
              actualizadoEn: serverTimestamp()
            };
            try {
              await setDoc(doc(db, 'perfiles', idDirectiva), fichaDirectiva, { merge: true });
              perfilesGestion.push(fichaDirectiva);
            } catch (error) {
              await signOut(auth);
              mostrarAlerta('No se pudo sincronizar la ficha de Directiva en Firestore. No se ha modificado ninguna otra ficha. Comprueba los permisos de la base de datos e inténtalo de nuevo.');
              return;
            }
          }

          const disponibles = nombresGestion.map((objetivo) => {
            const encontrado = perfilesGestion.find((item) =>
              normalizarNombreGestion(item.nombre) === normalizarNombreGestion(objetivo.nombre)
            );
            return encontrado ? { ...encontrado, rol: objetivo.rol } : null;
          }).filter(Boolean);

          if (disponibles.length !== 3) {
            await signOut(auth);
            const resumenPerfiles = perfilesGestion
              .filter((item) => item.nombre || item.rol || item.categoria || item.tipoSlot)
              .map((item) => `• ${String(item.nombre || '(sin nombre)').trim()} | rol: ${String(item.rol || '—')} | categoría: ${String(item.categoria || '—')} | tipo: ${String(item.tipoSlot || '—')}`)
              .slice(0, 25);
            await signOut(auth);
            mostrarAlerta(
              'La cuenta está autenticada, pero no se han localizado las tres fichas.\\n' +
              'Documentos leídos en Firestore: ' + perfilesGestion.length + '\\n\\n' +
              (resumenPerfiles.length ? resumenPerfiles.join('\\n') : 'No hay perfiles con nombre o rol.') +
              '\\n\\nNo se ha modificado ninguna ficha.'
            );
            return;
          }

          setSelectorPerfilesGestion({
            disponibles,
            uid: credencial.user.uid,
            correo: idIntroducido
          });
          return;
        }

        let perfilAuth = deduplicarPerfilesLista([
          ...perfilesClub,
          ...(perfil?.nombre ? [perfil] : [])
        ]).find((item) => String(item.correo || '').trim().toLowerCase() === idIntroducido);

        if (!perfilAuth) {
          const snap = await getDocs(query(collection(db, 'perfiles'), limit(100)));
          perfilAuth = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
            .find((item) => String(item.correo || '').trim().toLowerCase() === idIntroducido);
        }
        if (!perfilAuth) {
          await signOut(auth);
          mostrarAlerta('El acceso está verificado, pero no encontramos la ficha del club asociada a ese correo. Contacta con la directiva.');
          return;
        }

        const perfilRecuperado = { ...perfilAuth, authUid: credencial.user.uid, pinUsuario: '' };
        setPerfil(perfilRecuperado);
        guardarLocalSeguro('cdra_perfil', perfilRecuperado);
        guardarLocalSeguro('cdra_sesion_activa', '1');
        localStorage.removeItem('cdra_admin_activa');
        setIsAdmin(false);
        setSesionIniciada(true);
        setForzarOnboarding(!perfilJugadorCompleto(perfilRecuperado));
        setCorreoPendienteVerificacion('');
        setPinLoginInput('');
        irAAvisosAlEntrar();
        return;
      } catch (error) {
        if (error?.code !== 'auth/user-not-found') {
          const mensajes = {
            'auth/invalid-credential': 'El correo o la contraseña no son correctos.',
            'auth/too-many-requests': 'Se han realizado demasiados intentos. Espera un poco y vuelve a probar.',
            'auth/network-request-failed': 'No hay conexión. Comprueba internet e inténtalo de nuevo.'
          };
          mostrarAlerta(mensajes[error?.code] || 'No se pudo iniciar sesión con Firebase. Comprueba tus datos e inténtalo de nuevo.');
          return;
        }
        // Si no existe en Firebase, se permite continuar con el acceso antiguo por PIN.
      }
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
        mostrarAlerta('La contraseña o PIN no coincide con ese nombre o seudónimo.');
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
      mostrarAlerta('Introduce tu nombre o seudónimo.');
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

    mostrarAlerta('No se encontró ese usuario. Puedes registrarte como jugador o usar el PIN inicial 1234.');
  };

  const handleRecuperarContrasena = async () => {
    const correo = identificadorLoginInput.trim().toLowerCase();
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      mostrarAlerta('Escribe primero tu correo electrónico en el campo de acceso para enviarte el enlace de recuperación.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, correo);
      mostrarAlerta('Si existe una cuenta con ese correo, recibirás un mensaje para restablecer la contraseña. Revisa también la carpeta de spam.');
    } catch (error) {
      const mensajes = {
        'auth/invalid-email': 'El correo electrónico no es válido.',
        'auth/user-not-found': 'No encontramos una cuenta con ese correo.',
        'auth/too-many-requests': 'Se han realizado demasiadas solicitudes. Espera un poco y vuelve a intentarlo.',
        'auth/network-request-failed': 'No hay conexión. Comprueba internet e inténtalo de nuevo.'
      };
      mostrarAlerta(mensajes[error?.code] || 'No se pudo enviar el enlace de recuperación. Inténtalo de nuevo.');
    }
  };

  const handleReenviarVerificacion = async () => {
    const correo = (correoPendienteVerificacion || identificadorLoginInput).trim().toLowerCase();
    const clave = pinLoginInput.trim();
    if (!correo || !correo.includes('@')) {
      mostrarAlerta('Escribe el correo de la cuenta que está pendiente de verificación.');
      return;
    }
    if (!clave) {
      mostrarAlerta('Introduce tu contraseña para reenviar el correo de verificación.');
      return;
    }
    try {
      const credencial = await signInWithEmailAndPassword(auth, correo, clave);
      await reload(credencial.user);
      if (credencial.user.emailVerified) {
        await signOut(auth);
        setCorreoPendienteVerificacion('');
        mostrarAlerta('Este correo ya está verificado. Ahora puedes iniciar sesión.');
        return;
      }
      await sendEmailVerification(credencial.user);
      await signOut(auth);
      setCorreoPendienteVerificacion(correo);
      mostrarAlerta('Hemos enviado otro correo de verificación.');
    } catch (error) {
      mostrarAlerta(error?.code === 'auth/invalid-credential'
        ? 'El correo o la contraseña no son correctos.'
        : 'No se pudo reenviar el correo. Comprueba los datos y la conexión.');
    }
  };

  const handleGuardarConfiguracionObligatoria = async (e) => {
    e.preventDefault();

    // Alta inicial simplificada: los datos deportivos se completan más tarde en Mi perfil.
    if (modoRegistroJugador) {
      const nombreAlta = formNombre.trim();
      const correoAlta = formCorreo.trim().toLowerCase();
      const correoConfirmAlta = formCorreoConfirm.trim().toLowerCase();
      const telefonoAlta = limpiarTelefono(formTelefono);
      const claveAlta = String(formPinNuevo || '');
      const claveValida = /^(?=.*[a-z])(?=.*[A-Z])[A-Za-z0-9@#€_&+()\\\/*"':;.!?=%\\~-]{8,}$/.test(claveAlta);

      if (nombreAlta.length < 2) {
        mostrarAlerta('Introduce tu nombre y apellidos.');
        return;
      }
      if (!correoAlta || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoAlta)) {
        mostrarAlerta('Introduce un correo electrónico válido.');
        return;
      }
      if (!correoConfirmAlta || correoAlta !== correoConfirmAlta) {
        mostrarAlerta('La confirmación del correo electrónico no coincide.');
        return;
      }
      if (telefonoAlta.length < 6) {
        mostrarAlerta('Introduce un teléfono de contacto válido (mínimo 6 dígitos).');
        return;
      }
      if (!claveValida) {
        mostrarAlerta(`La contraseña debe tener al menos 8 caracteres, incluir una mayúscula y una minúscula, y utilizar solo los símbolos permitidos: @#€_&-+()/*\"':;.!?=%\\~`);
        return;
      }
      if (claveAlta !== formPinConfirm) {
        mostrarAlerta('La confirmación de la contraseña no coincide.');
        return;
      }
      // La comprobación de duplicados debe hacerse contra Firestore en el servidor.
      // La lista local puede contener perfiles antiguos que ya se eliminaron.
      try {
        const perfilesConCorreo = await getDocsFromServer(query(
          collection(db, 'perfiles'),
          where('correo', '==', correoAlta),
          limit(1)
        ));
        if (!perfilesConCorreo.empty) {
          mostrarAlerta('Ya existe una cuenta registrada con ese correo electrónico.');
          return;
        }

        // Si el correo solo estaba en la copia local antigua, limpiamos esa entrada.
        const perfilesLocalesActualizados = perfilesClub.filter((item) =>
          String(item.correo || '').trim().toLowerCase() !== correoAlta
        );
        if (perfilesLocalesActualizados.length !== perfilesClub.length) {
          guardarPerfilesLocal(perfilesLocalesActualizados);
        }
      } catch (error) {
        mostrarAlerta('No se pudo comprobar si el correo está registrado. Comprueba tu conexión e inténtalo de nuevo.');
        return;
      }

      let credencialNueva;
      try {
        credencialNueva = await createUserWithEmailAndPassword(auth, correoAlta, claveAlta);
        await sendEmailVerification(credencialNueva.user);
      } catch (error) {
        if (credencialNueva?.user) {
          await signOut(auth).catch(() => {});
          setCorreoPendienteVerificacion(correoAlta);
          setIdentificadorLoginInput(correoAlta);
          setModoRegistroJugador(false);
        }
        const mensajes = {
          'auth/email-already-in-use': 'Ese correo ya tiene una cuenta. Inicia sesión o recupera el acceso.',
          'auth/invalid-email': 'El correo electrónico no es válido.',
          'auth/weak-password': 'Firebase considera que la contraseña es demasiado débil.',
          'auth/operation-not-allowed': 'El acceso por correo y contraseña no está activado en Firebase.',
          'auth/unauthorized-continue-uri': 'La cuenta se ha creado, pero Firebase no ha autorizado el dominio de pruebas. Añádelo en Authentication > Configuración > Dominios autorizados y después usa «Reenviar correo de verificación».',
          'auth/network-request-failed': 'No hay conexión. Si la cuenta llegó a crearse, inicia sesión y solicita el reenvío del correo.'
        };
        mostrarAlerta(mensajes[error?.code] || 'No se pudo completar el registro. ' + (error?.message || ''));
        return;
      }

      const perfilNuevo = {
        nombre: nombreAlta,
        correo: correoAlta,
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: telefonoAlta,
        edad: '',
        foto: '',
        pinUsuario: '',
        authUid: credencialNueva.user.uid,
        esReservaDirectiva: false
      };
      const idPerfilNuevo = crearIdPerfil(nombreAlta, '', correoAlta, 'Jugador');
      const perfilPublico = {
        id: idPerfilNuevo,
        nombre: nombreAlta,
        correo: correoAlta,
        rol: 'Jugador',
        categoria: '',
        dorsal: '',
        telefono: telefonoAlta,
        edad: '',
        foto: '',
        authUid: credencialNueva.user.uid,
        esReservaDirectiva: false,
        actualizadoEn: serverTimestamp()
      };

      try {
        await setDoc(doc(db, 'perfiles', idPerfilNuevo), perfilPublico, { merge: true });
        const listaNueva = deduplicarPerfilesLista([perfilPublico, ...perfilesClub]);
        guardarPerfilesLocal(listaNueva);
      } catch (error) {
        await signOut(auth);
        mostrarAlerta('La cuenta se ha creado, pero no se pudo guardar la ficha del club. No vuelvas a registrarte: contacta con la directiva para completar el alta.');
        return;
      }

      await signOut(auth);
      setCorreoPendienteVerificacion(correoAlta);
      setModoRegistroJugador(false);
      setSesionIniciada(false);
      setForzarOnboarding(false);
      setIdentificadorLoginInput(correoAlta);
      setPinLoginInput('');
      mostrarAlerta('Cuenta creada. Te hemos enviado un correo de verificación. No podrás entrar en la aplicación hasta confirmar tu dirección de correo.');
      return;
    }

    const nombreLimpio = formNombre.trim();
    const correoLimpio = formCorreo.trim().toLowerCase();
    const esEspecial = esRolSinDorsal(formRol);
    const dorsalRaw = String(formDorsal || '').trim();
    const dorsalLimpio = (esEspecial || dorsalRaw === '0') ? '' : dorsalRaw;
    const categoriaLimpia = esEspecial ? (formRol || 'Entrenador') : String(formCategoria).trim();
    const telefonoLimpio = limpiarTelefono(formTelefono);
    const edadLimpia = esEspecial ? '' : normalizarEdad(formEdad);
    const pinLimpio = String(formPinNuevo || '').trim();
    const pinFinal = pinLimpio || String(perfil?.pinUsuario || '');
    const patronNuevaContrasena = /^(?=.*[a-z])(?=.*[A-Z])[A-Za-z0-9@#€_&+()\\\/*"':;.!?=%\\~-]{8,}$/;

    if (nombreLimpio.length < 2) {
      mostrarAlerta('El campo Nombre / Seudónimo * es obligatorio.');
      return;
    }
    if (!correoLimpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      mostrarAlerta('Introduce un correo electrónico válido. Es obligatorio.');
      return;
    }
    if (!esEspecial && !dorsalLimpio) {
      mostrarAlerta('El campo Dorsal * es obligatorio (y distinto de 0).');
      return;
    }
    if (!esEspecial && !categoriaLimpia) {
      mostrarAlerta('El campo Categoría * es obligatorio.');
      return;
    }
    if (!esEspecial && telefonoLimpio.length < 6) {
      mostrarAlerta('El campo Teléfono * es obligatorio para la ficha del club (mínimo 6 dígitos).');
      return;
    }
    if (!esEspecial && !edadLimpia) {
      mostrarAlerta('El campo Edad * es obligatorio (entre 1 y 99 años).');
      return;
    }
    const idActualPerfil = perfil?.nombre
      ? crearIdPerfil(perfil.nombre, perfil.dorsal, perfil.correo || '', perfil.rol || '')
      : '';
    if (
      !esEspecial &&
      existeDorsalEnCategoria(dorsalLimpio, categoriaLimpia, idActualPerfil, perfil?.nombre || '')
    ) {
      mostrarAlerta(`ERROR: Ya existe un jugador con el dorsal #${dorsalLimpio} en ${categoriaLimpia}. No puede haber dos dorsales iguales en la misma categoría.`);
      return;
    }
    if (!perfil?.authUid && (!pinFinal || pinFinal === PIN_INICIAL_OBLIGATORIO)) {
      mostrarAlerta('Tu perfil necesita tener una contraseña configurada.');
      return;
    }
    if (pinLimpio && !patronNuevaContrasena.test(pinLimpio)) {
      mostrarAlerta('La nueva contraseña debe tener al menos 8 caracteres, incluir mayúsculas y minúsculas, y utilizar solo los símbolos permitidos: @#€_&-+()/*"\':;.!?=%\\~');
      return;
    }
    if (pinLimpio && pinLimpio !== formPinConfirm.trim()) {
      mostrarAlerta('La confirmación de la nueva contraseña no coincide.');
      return;
    }

    if (perfil?.authUid && correoLimpio !== String(perfil.correo || '').trim().toLowerCase()) {
      mostrarAlerta('Para cambiar el correo de acceso necesitamos realizar una verificación adicional. De momento, conserva el correo con el que te registraste.');
      return;
    }
    if (perfil?.authUid && pinLimpio) {
      try {
        if (!auth.currentUser || auth.currentUser.uid !== perfil.authUid) {
          mostrarAlerta('Tu sesión de Firebase ha caducado. Cierra sesión y vuelve a entrar antes de cambiar la contraseña.');
          return;
        }
        await updatePassword(auth.currentUser, pinLimpio);
      } catch (error) {
        mostrarAlerta(error?.code === 'auth/requires-recent-login'
          ? 'Por seguridad, cierra sesión y vuelve a entrar; después podrás cambiar la contraseña.'
          : 'No se pudo actualizar la contraseña en Firebase. ' + (error?.message || ''));
        return;
      }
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
      pinUsuario: perfil?.authUid ? '' : pinFinal,
      ...(perfil?.authUid ? { authUid: perfil.authUid } : {}),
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
    mostrarAlerta('¡Perfil guardado correctamente!');
  };

  const handleCrearPerfilEspecialDirectiva = async (e) => {
    e.preventDefault();
    const perfilesEspecialesActuales = deduplicarPerfilesLista(
      perfilesClub.filter((p) => p.esReservaDirectiva || esRolSinDorsal(p.rol))
    );
    if (perfilesEspecialesActuales.length >= MAX_PERFILES_ESPECIALES_DIRECTIVA) {
      mostrarAlerta('Ya has creado el máximo de 5 perfiles especiales. Borra uno si quieres crear otro.');
      return;
    }

    const nombreLimpio = nuevoPerfilEspecial.nombre.trim();
    const pinLimpio = nuevoPerfilEspecial.pinUsuario.trim();
    const rolElegido = nuevoPerfilEspecial.rolEspecial || 'Entrenador';

    if (nombreLimpio.length < 2) {
      mostrarAlerta('Escribe el nombre o seudónimo del perfil.');
      return;
    }
    if (pinLimpio.length < 4) {
      mostrarAlerta('Escribe una contraseña o PIN de al menos 4 caracteres.');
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
    mostrarAlerta(`Perfil de ${rolElegido} creado correctamente sin dorsal.`);
  };

  const prepararFormularioRegistroNuevo = () => {
    setFormNombre('');
    setFormCorreo('');
    setFormCorreoConfirm('');
    setFormRol('Jugador');
    setFormCategoria('');
    setFormDorsal('');
    setFormTelefono('');
    setFormEdad('');
    setFormFoto('');
    setFormPinNuevo('');
    setFormPinConfirm('');
  };

  const handleCerrarSesion = () => {
    fetch('/api/gestion-perfil-auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) }).catch(() => {});
    signOut(auth).catch(() => {});
    localStorage.removeItem('cdra_sesion_activa');
    localStorage.removeItem('cdra_admin_activa');
    localStorage.removeItem('cdra_perfil');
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
    // Los campos de contraseña quedan vacíos: solo se cambia si el usuario lo solicita.
    setFormPinNuevo('');
    setFormPinConfirm('');
    setForzarOnboarding(true);
  };

  const handleCambiarPinDirectiva = (e) => {
    e.preventDefault();
    if (pinDirActualInput !== pinDirectiva && pinDirActualInput !== PIN_DIRECTIVA_INICIAL) {
      mostrarAlerta('El PIN actual de directiva no es correcto');
      return;
    }
    if (pinDirNuevoInput.trim().length < 4) {
      mostrarAlerta('El nuevo PIN de directiva debe tener al menos 4 caracteres');
      return;
    }
    if (pinDirNuevoInput !== pinDirConfirmInput) {
      mostrarAlerta('La confirmación del nuevo PIN de directiva no coincide');
      return;
    }
    const nuevoPin = pinDirNuevoInput.trim();
    guardarLocalSeguro('cdra_pin_directiva', nuevoPin);
    setPinDirectiva(nuevoPin);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    mostrarAlerta('PIN de directiva actualizado correctamente');
  };

  const handleRestablecerPinDirectiva = () => {
    guardarLocalSeguro('cdra_pin_directiva', PIN_DIRECTIVA_INICIAL);
    setPinDirectiva(PIN_DIRECTIVA_INICIAL);
    setPinDirActualInput('');
    setPinDirNuevoInput('');
    setPinDirConfirmInput('');
    mostrarAlerta(`PIN de directiva restablecido a ${PIN_DIRECTIVA_INICIAL}`);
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
      mostrarAlerta('PIN de directiva incorrecto');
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
      mostrarAlerta('Solo Directiva o un entrenador pueden publicar avisos.');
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

        // El correo se envía desde una función segura de Vercel, nunca desde el navegador.
        if (auth.currentUser) {
          const idToken = await auth.currentUser.getIdToken();
          const respuestaCorreo = await fetch('/api/send-aviso', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`
            },
            body: JSON.stringify({
              avisoId: ref.id,
              titulo: String(item.titulo || '').trim(),
              mensaje: String(item.mensaje || '').trim(),
              urgente: Boolean(item.urgente)
            })
          });
          const resultadoCorreo = await respuestaCorreo.json().catch(() => ({}));
          if (!respuestaCorreo.ok) {
            mostrarAlerta(resultadoCorreo.error || 'El aviso se publicó en Noticias, pero no se pudieron enviar los correos.');
          } else {
            mostrarAlerta(`Aviso publicado. Correos enviados a ${resultadoCorreo.destinatarios || 0} jugadores y entrenadores.`);
          }
        } else {
          mostrarAlerta('El aviso se publicó en Noticias, pero esta sesión no tiene una cuenta verificada para autorizar el envío de correos.');
        }
      } catch (error) {
        mostrarAlerta('El aviso se publicó en Noticias, pero falló el envío de correos. ' + (error?.message || ''));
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
      mostrarAlerta('Solo Directiva o un entrenador pueden editar avisos.');
      return;
    }
    const tituloLimpio = String(formEdicionAviso.titulo || '').trim();
    const mensajeLimpio = String(formEdicionAviso.mensaje || '').trim();
    if (!tituloLimpio || !mensajeLimpio) {
      mostrarAlerta('El título y el mensaje del aviso son obligatorios.');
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

  // Pichichi calculado desde los goleadores de las actas de los partidos
  // jugados de la categoría seleccionada. Solo suma los goles del C.D. Rafael Altamira.
  const goleadoresOrdenados = useMemo(() => {
    const acumulado = new Map();
    const normalizarNombreGol = (valor) => String(valor || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const categoriaSeleccionada = normalizarCategoria(categoriaActiva);
    const listaPartidos = Array.isArray(partidosLista) ? partidosLista : [];
    for (const partido of listaPartidos) {
      if (!partido || partido.estado !== 'jugados' || normalizarCategoria(partido.categoria) !== categoriaSeleccionada) continue;
      if (String(partido.rival || '').toLowerCase().includes('descansa')) continue;

      const actaRespaldo = obtenerActaRespaldoPorCategoria(partido);
      const goleadoresPartido = partido.goleadores && typeof partido.goleadores === 'object'
        ? partido.goleadores
        : {};
      const goleadoresRespaldo = actaRespaldo?.goleadores && typeof actaRespaldo.goleadores === 'object'
        ? actaRespaldo.goleadores
        : {};

      // Prioriza los goleadores guardados en el propio partido. Algunas actas
      // de respaldo contienen listas vacías y no deben ocultar datos ya guardados.
      // El respaldo completa únicamente el lado que no tenga datos locales.
      const goleadores = {
        local: Array.isArray(goleadoresPartido.local) && goleadoresPartido.local.length > 0
          ? goleadoresPartido.local
          : (Array.isArray(goleadoresRespaldo.local) ? goleadoresRespaldo.local : []),
        visitante: Array.isArray(goleadoresPartido.visitante) && goleadoresPartido.visitante.length > 0
          ? goleadoresPartido.visitante
          : (Array.isArray(goleadoresRespaldo.visitante) ? goleadoresRespaldo.visitante : [])
      };

      // En los partidos de esta app, "Local" significa que juega en casa el Altamira.
      const ladoClub = String(partido.condicion || '').toLowerCase() === 'visitante' ? 'visitante' : 'local';
      const listaGoles = goleadores[ladoClub];
      for (const gol of listaGoles) {
        if (gol?.ownGoal) continue;
        const nombre = String(gol?.nombre || '').trim();
        if (!nombre) continue;
        const clave = normalizarNombreGol(nombre);
        if (!clave) continue;
        const minutosTexto = String(gol?.minutos || '').trim();
        const minutos = minutosTexto ? minutosTexto.split(',').filter((m) => m.trim()).length : 1;
        const previo = acumulado.get(clave) || { nombre, goles: 0, categoria: categoriaActiva, partidos: new Set() };
        previo.goles += minutos;
        if (partido.id) previo.partidos.add(partido.id);
        acumulado.set(clave, previo);
      }
    }

    return [...acumulado.values()]
      .map((item, idx) => {
        const nombreNorm = normalizarNombreGol(item.nombre);
        const ficha = plantilla.find((j) => {
          if (normalizarCategoria(j.categoria) !== normalizarCategoria(categoriaActiva)) return false;
          const fichaNorm = normalizarNombreGol(j.nombre);
          return fichaNorm === nombreNorm || fichaNorm.endsWith(nombreNorm) || nombreNorm.endsWith(fichaNorm);
        });
        return {
          id: `pichichi_${normalizarNombreGol(item.nombre).replace(/ /g, '_')}_${idx}`,
          nombre: item.nombre,
          categoria: categoriaActiva,
          goles: item.goles,
          dorsal: ficha?.dorsal || '',
          foto: ficha?.foto || '',
          posicion: ficha?.posicion || '',
          partidos: item.partidos.size
        };
      })
      .sort((a, b) => b.goles - a.goles || a.nombre.localeCompare(b.nombre, 'es'));
  }, [partidosLista, categoriaActiva, plantilla]);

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
            <>
                {String(cat).toLowerCase().includes('valenta') ? (
                  <>
                    <span className="valenta-symbol" aria-hidden="true">♀</span>
                    <span>Valenta</span>
                  </>
                ) : (
                  <TextoConSignoGenero texto={cat} />
                )}
              </>
          </button>
        );
      })}
    </div>
  );

  const renderSelectorCategoriasResultados = () => (
    <div className="category-bar">
      {CATEGORIAS_VISIBLES_CLUB.map((cat) => {
        const activa = normalizarCategoria(categoriaResultadosActiva) === normalizarCategoria(cat);
        return (
          <button
            key={cat}
            type="button"
            className={`subtab category-pill ${activa ? 'active' : ''}`}
            onClick={() => setCategoriaResultadosActiva(cat)}
          >
            <>
                {String(cat).toLowerCase().includes('valenta') ? (
                  <>
                    <span className="valenta-symbol" aria-hidden="true">♀</span>
                    <span>Valenta</span>
                  </>
                ) : (
                  <TextoConSignoGenero texto={cat} />
                )}
              </>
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
    const esDirectivaPrincipal =
      String(item.rol || '').trim().toLowerCase() === 'directiva' ||
      String(item.nombre || '').trim().toLowerCase() === 'directiva';
    const nombreVisible = esDirectivaPrincipal ? 'JOSE LÁZARO LOPÉZ' : item.nombre;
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
              {nombreVisible} {esUsuarioActual ? '(Tú)' : ''}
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
            {puedeVerCorreosPrivados && item.correo && (
              <div className="player-phone">
                <a href={`mailto:${item.correo}`} className="player-phone-link">
                  {item.correo}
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

  if (!sesionIniciada && !mostrarAccesoPublico) {
    return (
      <div className="public-home">
        <header className="header">
          {escudoCargado ? (
            <img src="/escudo.png" alt={`Escudo ${NOMBRE_CLUB_APP}`} className="escudo-img" onError={() => setEscudoCargado(false)} />
          ) : (
            <div className="badge-escudo">RA</div>
          )}
          <div className="header-content header-branding">
            <h1>{NOMBRE_CLUB_APP}</h1>
            <p className="header-subtitle">PICANYA · FÚTBOL SALA</p>
          </div>
        </header>
        <main className="container">
          <section className="home-hero">
            <div className="home-hero-inner">
              <div className="home-eyebrow">FÚTBOL SALA · PICANYA</div>
              <h2>C.D. Rafael Altamira <span>Picanya</span></h2>
              <p className="home-description">
                Toda la actualidad del club en un solo sitio: próximo partido, resultados, plantilla y noticias. Y el acceso privado para jugadores y cuerpo técnico.
              </p>
              <div className="home-actions">
                <button type="button" className="home-primary-btn" onClick={() => { setTab('partidos'); setMostrarAccesoPublico(true); }}>
                  Ver partidos <ArrowRight size={22} />
                </button>
                <button type="button" className="home-secondary-btn" onClick={() => { setModoRegistroJugador(false); setMostrarAccesoPublico(true); }}>
                  <Lock size={20} /> Acceso del Club
                </button>
                <button type="button" className="home-register-btn" onClick={() => { prepararFormularioRegistroNuevo(); setModoRegistroJugador(true); setMostrarAccesoPublico(true); }}>
                  <UserPlus size={20} /> Registrarse
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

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

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={`nav-btn ${tab === 'inicio' ? 'active' : ''}`} onClick={() => { setTab('inicio'); setShowForm(false); setEditandoAvisoId(null); }}>Inicio</button>
        <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}><Calendar />Partidos</button>
        <button className={`nav-btn ${tab === 'resultados-liga' ? 'active' : ''}`} onClick={() => { setTab('resultados-liga'); setShowForm(false); setEditandoAvisoId(null); }}><Award />Resultados</button>
        <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}><Trophy />Liga</button>
        <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}><Shield />Plantilla</button>
        <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}><Bell />Noticias</button>
        <button className={`nav-btn ${tab === 'perfil' ? 'active' : ''}`} onClick={() => { setTab('perfil'); setShowForm(false); setEditandoAvisoId(null); }}><User />El club</button>

      </nav>

        <main
        className="container"
      >
          {!modoRegistroJugador ? (
            <form className="card auth-card" onSubmit={handleIniciarSesion}>
              <div className="section-title">
                <Lock size={19} /> Iniciar Sesión
              </div>
              <p className="auth-help">
                Tu espacio dentro del club empieza aquí. Accede con tus datos personales o crea tu perfil utilizando el PIN inicial 1234.
              </p>
              <input
                type="text"
                placeholder="Correo electrónico o nombre antiguo *"
                className="auth-input auth-input-lg"
                value={identificadorLoginInput}
                onChange={(e) => setIdentificadorLoginInput(e.target.value)}
              />
              <PasswordInput
                placeholder="Contraseña * / PIN de cuentas antiguas"
                className="auth-input auth-input-lg"
                value={pinLoginInput}
                onChange={(e) => setPinLoginInput(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">Entrar</button>
              <button type="button" className="btn-rsvp auth-secondary-btn" onClick={handleRecuperarContrasena}>
                ¿Has olvidado tu contraseña?
              </button>
              {correoPendienteVerificacion && (
                <button type="button" className="btn-rsvp auth-secondary-btn" onClick={handleReenviarVerificacion}>
                  Reenviar correo de verificación
                </button>
              )}
              <button type="button" className="btn-rsvp auth-secondary-btn" onClick={() => setMostrarAccesoPublico(false)}>Volver a la portada</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => {
                  prepararFormularioRegistroNuevo();
                  setModoRegistroJugador(true);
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

              <div className="field-group">
                <label className="field-label">Nombre y apellidos *</label>
                <input
                  className="field-input"
                  placeholder="Nombre y apellidos *"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Correo electrónico *</label>
                <input
                  type="email"
                  name="correo-registro"
                  className={`field-input ${formCorreoConfirm.trim() ? (formCorreo.trim().toLowerCase() === formCorreoConfirm.trim().toLowerCase() ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Correo electrónico *"
                  value={formCorreo}
                  onChange={(e) => setFormCorreo(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar correo electrónico *</label>
                <input
                  type="email"
                  name="confirmacion-correo-manual"
                  inputMode="email"
                  autoComplete="email"
                  className={`field-input ${formCorreoConfirm.trim() ? (formCorreo.trim().toLowerCase() === formCorreoConfirm.trim().toLowerCase() ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Escribe de nuevo tu correo electrónico *"
                  value={formCorreoConfirm}
                  onChange={(e) => setFormCorreoConfirm(e.target.value)}
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Teléfono de contacto (ficha del club) *</label>
                <input
                  type="tel"
                  className="field-input"
                  placeholder="Teléfono de contacto *"
                  value={formTelefono}
                  onChange={(e) => setFormTelefono(e.target.value)}
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Contraseña personal * (mínimo 8 caracteres, una mayúscula y una minúscula). Símbolos permitidos: @#€_&-+()/*"':;.!?=%\~</label>
                <PasswordInput
                  className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Contraseña personal *"
                  value={formPinNuevo}
                  onChange={(e) => setFormPinNuevo(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="field-group">
                <label className="field-label">Confirmar contraseña *</label>
                <PasswordInput
                  className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                  placeholder="Confirmar contraseña *"
                  value={formPinConfirm}
                  onChange={(e) => setFormPinConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" className="btn-primary">Completar Registro y Entrar</button>
              <button
                type="button"
                className="btn-rsvp auth-secondary-btn"
                onClick={() => setModoRegistroJugador(false)}
              >
                Inicio de sesión
              </button>
            </form>
          )}

          {selectorPerfilesGestion && (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="selector-perfil-titulo"
              className="selector-perfil-overlay"
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 10000,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
                background: 'rgba(5, 12, 25, .78)',
                backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="card selector-perfil-dialog"
                style={{
                  width: '100%',
                  maxWidth: 420,
                  padding: 22,
                  border: '1px solid rgba(202,170,53,.65)',
                  boxShadow: '0 20px 60px rgba(0,0,0,.4)'
                }}
              >
                <div style={{ textAlign: 'center', marginBottom: 18 }}>
                  <div style={{ color: '#CAAA35', fontSize: 12, fontWeight: 800, letterSpacing: 1.4 }}>
                    C.D. RAFAEL ALTAMIRA PICANYA
                  </div>
                  <h2 id="selector-perfil-titulo" style={{ margin: '8px 0 6px', fontSize: 22 }}>
                    ¿Con qué perfil quieres entrar?
                  </h2>
                  <p style={{ margin: 0, opacity: .75, fontSize: 13 }}>
                    Selecciona tu perfil para continuar
                  </p>
                </div>

                <div style={{ display: 'grid', gap: 10 }}>
                  {selectorPerfilesGestion.disponibles.map((item, indice) => (
                    <button
                      key={item.id || item.nombre}
                      type="button"
                      className="btn-rsvp selector-perfil-option"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 14,
                        width: '100%',
                        minHeight: 66,
                        padding: '12px 14px',
                        textAlign: 'left',
                        border: '1px solid rgba(202,170,53,.45)',
                        borderRadius: 12,
                        background: 'rgba(30, 58, 95, .72)',
                        color: '#fff'
                      }}
                      onClick={() => {
                        setPerfilGestionPendiente(item);
                        setClaveGestionInput('');
                        setErrorGestionAuth('');
                      }}
                    >
                      <span style={{
                        display: 'grid',
                        placeItems: 'center',
                        flex: '0 0 36px',
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: '#CAAA35',
                        color: '#172033',
                        fontWeight: 900,
                        fontSize: 17
                      }}>{indice + 1}</span>
                      <span style={{ display: 'grid', gap: 4 }}>
                        <strong style={{ fontSize: 15 }}>{item.nombre}</strong>
                        <span style={{ fontSize: 12, opacity: .82 }}>{item.rol}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-rsvp"
                  style={{ width: '100%', marginTop: 16 }}
                  onClick={async () => {
                    setSelectorPerfilesGestion(null);
                    await signOut(auth);
                  }}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {perfilGestionPendiente && (
            <div role="dialog" aria-modal="true" aria-labelledby="gestion-auth-title" style={{position:'fixed',inset:0,zIndex:10010,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.86)'}}>
              <div className="card" style={{width:'100%',maxWidth:420,padding:22,border:'1px solid rgba(202,170,53,.7)'}}>
                <h2 id="gestion-auth-title" style={{marginTop:0}}>Acceso individual · {perfilGestionPendiente.nombre}</h2>
                <p style={{fontSize:13,opacity:.8}}>Introduce tu contraseña personal para acceder a este perfil.</p>
                <PasswordInput value={claveGestionInput} onChange={e=>setClaveGestionInput(e.target.value)} autoComplete="current-password" placeholder="Contraseña individual" style={{width:'100%',padding:12,marginBottom:10}} />
                {errorGestionAuth && <p role="alert" style={{color:'#d9534f',fontSize:13}}>{errorGestionAuth}</p>}
                <button type="button" className="btn-primary" style={{width:'100%'}} onClick={async()=>{
                  try {
                    setErrorGestionAuth('');
                    const ids = {'jose lazaro lopez':'directiva','dani lazaro':'dani','sergio lazaro':'sergio'};
                    const norm = String(perfilGestionPendiente.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
                    const profileId = ids[norm];
                    const firebaseToken = await auth.currentUser?.getIdToken();
                    const response = await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'login',profileId,password:claveGestionInput})});
                    const data = await response.json();
                    if(!response.ok) throw new Error(data.error||'No se pudo validar la contraseña.');
                    const perfilGestion = {...perfilGestionPendiente,authUid:selectorPerfilesGestion?.uid||auth.currentUser?.uid,correo:'texterdgc@gmail.com',pinUsuario:'',esReservaDirectiva:true,gestionProfileId:profileId};
                    setPerfil(perfilGestion); guardarLocalSeguro('cdra_perfil',perfilGestion); guardarLocalSeguro('cdra_sesion_activa',data.mustChangePassword?'0':'1');
                    if(profileId==='directiva') guardarLocalSeguro('cdra_admin_activa','1'); else localStorage.removeItem('cdra_admin_activa');
                    setIsAdmin(profileId==='directiva'); setSesionIniciada(!data.mustChangePassword); setForzarOnboarding(false);
                    setCorreoPendienteVerificacion(''); setPinLoginInput(''); setSelectorPerfilesGestion(null); setPerfilGestionPendiente(null); setClaveGestionInput('');
                    setForzarCambioClaveGestion(Boolean(data.mustChangePassword));
                    if(!data.mustChangePassword) irAAvisosAlEntrar();
                  } catch(err) { setErrorGestionAuth(err.message||'Error de acceso.'); }
                }}>Entrar</button>
                {String(perfilGestionPendiente.nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('jose') && (
                  <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:10}} onClick={async()=>{
                    try {
                      setErrorGestionAuth('');
                      const token=await auth.currentUser?.getIdToken();
                      const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token||''}`},body:JSON.stringify({action:'bootstrap',profileId:'directiva'})});
                      const data=await response.json();
                      if(!response.ok) throw new Error(data.error||'No se pudo generar la configuración inicial.');
                      setCredencialesInicialesGestion(data.credentials);
                    } catch(err) { setErrorGestionAuth(err.message||'No se pudo configurar.'); }
                  }}>Generar las tres contraseñas iniciales</button>
                )}
                <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:10}} onClick={()=>{setPerfilGestionPendiente(null);setClaveGestionInput('');setErrorGestionAuth('');}}>Volver al selector</button>
              </div>
            </div>
          )}

          {credencialesInicialesGestion && (
            <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10020,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
              <div className="card" style={{width:'100%',maxWidth:460,padding:22}}>
                <h2 style={{marginTop:0}}>Contraseñas iniciales</h2>
                <p>Guarda esta información ahora. Por seguridad, las contraseñas solo se muestran una vez. Comunica cada una únicamente a su titular.</p>
                {Object.entries({directiva:'José · Directiva',dani:'Dani · Entrenador',sergio:'Sergio · Entrenador'}).map(([id,label])=><div key={id} style={{padding:'10px 0',borderBottom:'1px solid rgba(128,128,128,.25)'}}><strong>{label}</strong><div style={{fontFamily:'monospace',wordBreak:'break-all'}}>{credencialesInicialesGestion[id]}</div></div>)}
                <button type="button" className="btn-primary" style={{width:'100%',marginTop:16}} onClick={()=>{setCredencialesInicialesGestion(null);setErrorGestionAuth('');}}>Ya las he guardado</button>
              </div>
            </div>
          )}

          {(forzarCambioClaveGestion || mostrarCambioClaveGestion) && (
            <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10030,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
              <form className="card" style={{width:'100%',maxWidth:420,padding:22}} onSubmit={async(e)=>{
                e.preventDefault();
                if(claveNuevaGestion.length<8){setErrorGestionAuth('La nueva contraseña debe tener al menos 8 caracteres.');return;}
                if(claveNuevaGestion!==claveConfirmGestion){setErrorGestionAuth('Las contraseñas nuevas no coinciden.');return;}
                try {
                  const firebaseToken=await auth.currentUser?.getIdToken();
                  const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'change',currentPassword:claveActualGestion,newPassword:claveNuevaGestion})});
                  const data=await response.json();
                  if(!response.ok) throw new Error(data.error||'No se pudo cambiar la contraseña.');
                  setForzarCambioClaveGestion(false);setMostrarCambioClaveGestion(false);if(forzarCambioClaveGestion){guardarLocalSeguro('cdra_sesion_activa','1');setSesionIniciada(true);irAAvisosAlEntrar();}setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');
                } catch(err){setErrorGestionAuth(err.message||'No se pudo cambiar la contraseña.');}
              }}>
                <h2 style={{marginTop:0}}>{forzarCambioClaveGestion?'Crea tu contraseña personal':'Cambiar contraseña individual'}</h2>
                <p>{forzarCambioClaveGestion?'Por seguridad, debes cambiar la contraseña temporal antes de continuar.':'Introduce tu contraseña actual y elige una nueva.'} Mínimo 8 caracteres.</p>
                <PasswordInput required autoComplete="current-password" placeholder="Contraseña temporal actual" value={claveActualGestion} onChange={e=>setClaveActualGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Nueva contraseña" value={claveNuevaGestion} onChange={e=>setClaveNuevaGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Repite la nueva contraseña" value={claveConfirmGestion} onChange={e=>setClaveConfirmGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
                {errorGestionAuth && <p role="alert" style={{color:'#d9534f'}}>{errorGestionAuth}</p>}
                <button type="submit" className="btn-primary" style={{width:'100%'}}>Guardar contraseña y continuar</button>
              </form>
            </div>
          )}

        {alertaSistema && (() => {
          const esError = alertaSistema.tipo === 'error';
          const esExito = alertaSistema.tipo === 'success';
          const IconoAlerta = esError ? AlertCircle : esExito ? CheckCircle2 : Info;
          const tituloAlerta = esError ? 'Ha ocurrido un problema' : esExito ? 'Operación completada' : 'Información';
          return (
            <div
              role={esError ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              aria-labelledby="alerta-sistema-login-titulo"
              style={{
                position: 'fixed', inset: 0, zIndex: 11000, display: 'flex',
                alignItems: 'center', justifyContent: 'center', padding: 18,
                background: 'rgba(5,12,25,.84)', backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="card"
                style={{
                  width: '100%', maxWidth: 430, padding: 22, boxSizing: 'border-box',
                  background: 'linear-gradient(145deg,#123252,#0b1c31)',
                  color: '#fff', border: '1px solid rgba(202,170,53,.72)',
                  borderLeft: '5px solid #CAAA35',
                  borderRadius: 18, boxShadow: '0 22px 65px rgba(0,0,0,.48)'
                }}
              >
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                  <div style={{
                    width:42,height:42,flex:'0 0 42px',borderRadius:14,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    color:'#CAAA35',background:'rgba(202,170,53,.14)',
                    border:'1px solid rgba(202,170,53,.35)'
                  }}>
                    <IconoAlerta size={23} />
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:11,letterSpacing:1.15,textTransform:'uppercase',color:'#CAAA35',fontWeight:800}}>
                      C.D. RAFAEL ALTAMIRA PICANYA
                    </div>
                    <h2 id="alerta-sistema-login-titulo" style={{margin:'4px 0 0',fontSize:20,lineHeight:1.2,color:'#fff'}}>
                      {tituloAlerta}
                    </h2>
                  </div>
                </div>
                <p style={{
                  margin:'0 0 20px',fontSize:14,lineHeight:1.6,color:'rgba(255,255,255,.9)',
                  whiteSpace:'pre-wrap',overflowWrap:'anywhere'
                }}>
                  {alertaSistema.mensaje}
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  autoFocus
                  onClick={() => setAlertaSistema(null)}
                  style={{
                    width:'100%',minHeight:44,justifyContent:'center',
                    border:'1px solid rgba(202,170,53,.75)',
                    background:'#CAAA35',color:'#10243b',fontWeight:800,
                    borderRadius:12
                  }}
                >
                  Aceptar
                </button>
              </div>
            </div>
          );
        })()}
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

        <main className="container" style={{ touchAction: "pan-y" }}>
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

            <div className="field-group">
              <label className="field-label">Correo electrónico *</label>
              <input
                type="email"
                className="field-input"
                placeholder="Tu correo electrónico *"
                value={formCorreo}
                onChange={(e) => setFormCorreo(e.target.value)}
                autoComplete="email"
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

            <div className="field-group password-change-panel">
              <div className="password-change-heading">CAMBIAR CONTRASEÑA</div>
              <p className="password-change-instruction">
                No toques estos campos si no quieres cambiar tu contraseña. Déjalos vacíos y se conservará la actual.
              </p>
              <label className="field-label" htmlFor="nueva-contrasena-perfil">Nueva contraseña (opcional)</label>
              <PasswordInput
                id="nueva-contrasena-perfil"
                className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                placeholder="Escribe aquí solo si quieres cambiarla"
                value={formPinNuevo}
                onChange={(e) => setFormPinNuevo(e.target.value)}
                autoComplete="new-password"
              />
              <div className="password-change-rules">
                Mínimo 8 caracteres, con al menos una mayúscula y una minúscula. Símbolos permitidos: @#€_&-+()/*"':;.!?=%\\~
              </div>
              <label className="field-label" htmlFor="confirmar-nueva-contrasena-perfil">Confirmar nueva contraseña</label>
              <PasswordInput
                id="confirmar-nueva-contrasena-perfil"
                className={`field-input ${formPinConfirm ? (formPinNuevo === formPinConfirm ? 'validation-match' : 'validation-mismatch') : ''}`}
                placeholder="Repite la nueva contraseña"
                value={formPinConfirm}
                onChange={(e) => setFormPinConfirm(e.target.value)}
                autoComplete="new-password"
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
  const inicialesPerfilCabecera = String(perfil?.nombre || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((parte) => parte.charAt(0).toUpperCase()).join('') || 'P';

  return (
    <div
      style={{ touchAction: 'pan-y' }}
    >
      <PantallaDetallePartidoSeleccionado
        partido={partidoSeleccionadoDetalle}
        partidosCategoria={
          Array.isArray(partidosLista)
            ? partidosLista.filter(
                (p) =>
                  p &&
                  normalizarCategoria(p.categoria || '') === normalizarCategoria(categoriaActiva || '')
              )
            : []
        }
        escudoCargado={escudoCargado}
        categoriaActiva={categoriaActiva}
        clasificacionCategoria={clasificacionesPorCategoria[normalizarCategoria(partidoSeleccionadoDetalle?.categoria || categoriaActiva)] || []}
        onCerrar={() => setPartidoSeleccionadoDetalle(null)}
      />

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
          <div className="header-branding"><h1>{NOMBRE_CLUB_APP}</h1><p className="header-subtitle">PICANYA · FÚTBOL SALA</p></div>

          <div className="header-actions">
            <button
              type="button"
              className="admin-btn"
              title="Sincronizar datos desde Firebase"
              onClick={() => cargarDatosUnaVez(true, true)}
              disabled={refrescandoDatos}
            >
              <RefreshCw size={14} /> {refrescandoDatos ? '...' : 'Sync'}
            </button>
            <button
              type="button"
              className="header-logout-btn"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              onClick={handleCerrarSesion}
            >
              <LogOut size={17} strokeWidth={2.8} />
            </button>
            <button
              type="button"
              className="admin-btn header-profile-initials"
              title="Abrir mi perfil"
              aria-label={`Abrir mi perfil: ${perfil?.nombre || 'usuario'}`}
              onClick={() => {
                setTab('perfil');
                setShowForm(false);
                setEditandoAvisoId(null);
              }}
            >
              {inicialesPerfilCabecera}
            </button>
          </div>

          <p className="header-usuario">{etiquetaUsuarioCabecera}</p>
        </div>
      </header>

      <nav className="bottom-nav" aria-label="Navegación principal">
        <button className={`nav-btn ${tab === 'inicio' ? 'active' : ''}`} onClick={() => { setTab('inicio'); setShowForm(false); setEditandoAvisoId(null); }}>Inicio</button>
        <button className={`nav-btn ${tab === 'partidos' ? 'active' : ''}`} onClick={() => { setTab('partidos'); setShowForm(false); setEditandoAvisoId(null); }}><Calendar />Partidos</button>
        <button className={`nav-btn ${tab === 'resultados-liga' ? 'active' : ''}`} onClick={() => { setTab('resultados-liga'); setShowForm(false); setEditandoAvisoId(null); }}><Award />Resultados</button>
        <button className={`nav-btn ${tab === 'liga' ? 'active' : ''}`} onClick={() => { setTab('liga'); setShowForm(false); setEditandoAvisoId(null); }}><Trophy />Liga</button>
        <button className={`nav-btn ${tab === 'plantilla' ? 'active' : ''}`} onClick={() => { setTab('plantilla'); setShowForm(false); setEditandoAvisoId(null); }}><Shield />Plantilla</button>
        <button className={`nav-btn ${tab === 'avisos' ? 'active' : ''}`} onClick={() => { setTab('avisos'); setShowForm(false); setEditandoAvisoId(null); }}><Bell />Noticias</button>
        <button className={`nav-btn ${tab === 'perfil' ? 'active' : ''}`} onClick={() => { setTab('perfil'); setShowForm(false); setEditandoAvisoId(null); }}><User />El club</button>

      </nav>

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

        {tab === 'inicio' && (
          <section className="home-hero">
            <div className="home-hero-inner">
              <div className="home-eyebrow">FÚTBOL SALA · PICANYA</div>
              <h2>C.D. Rafael Altamira <span>Picanya</span></h2>
              <p className="home-description">Toda la actualidad del club en un solo sitio: próximo partido, resultados, plantilla y noticias. Y el acceso privado para jugadores y cuerpo técnico.</p>
              <div className="home-actions">
                <button type="button" className="home-primary-btn" onClick={() => setTab('partidos')}>Ver partidos <ArrowRight size={22} /></button>
                <button type="button" className="home-secondary-btn" onClick={() => setTab('perfil')}><Lock size={20} /> Acceso del Club</button>
              </div>
            </div>
          </section>
        )}

        {tab === 'partidos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Calendar size={19} /> Partidos y Asistencia</h2>
              <button
                type="button"
                className="btn-rsvp"
                title="Sincronizar las cuatro categorías desde la FFCV"
                onClick={sincronizarPartidosDesdeFfcv}
                disabled={actualizandoPartidosFfcv}
              >
                <RefreshCw size={14} /> {actualizandoPartidosFfcv ? 'Sincronizando las 4...' : 'Sincronizar las 4 categorías'}
              </button>
            </div>

            {renderSelectorCategorias()}

            <div className="subtabs section-switcher">
              <div className="info-card-sub" style={{ marginTop: 8 }}>
                Próximos partidos y convocatorias de esta categoría.
              </div>
            </div>

            {(() => {
              const listaSegura =
                Array.isArray(partidosLista) && partidosLista.length > 0
                  ? partidosLista
                  : PARTIDOS_BASE_FFCV;
              const filtrados = listaSegura.filter(
                (pt) =>
                  pt &&
                  typeof pt === 'object' &&
                  normalizarCategoria(pt.categoria || '') === normalizarCategoria(categoriaActiva || '') &&
                  String(pt.estado || '') === 'por-jugar'
              );
              const claveUsr = miClavePerfil || 'usuario_actual';

              if (filtrados.length === 0) {
                return (
                  <div className="card empty-state-card">
                    No hay próximos partidos en{' '}<TextoConSignoGenero texto={categoriaActiva} />.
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
                const jornadaTarjeta = extraerJornadaSeleccionada(pt, filtrados);
                const rivalSeguro = String(pt?.rival || 'Rival por confirmar');
                const fechaSegura = String(pt?.fecha || 'Por confirmar');
                const horaSegura = String(pt?.hora || 'Por confirmar');
                const pabellonLimpio = extraerPabellonSeleccionado(pt);
                const pabellonSegura =
                  pabellonLimpio || String(pt?.pabellon || 'Por confirmar').trim();
                const esDescansoTarjeta =
                  condicionSegura === 'Descanso' || rivalSeguro === 'Descansa';
                const respaldoResultadoTarjeta = '';
                const resultadoPropioTarjeta = '';
                const equipoLocalTarjeta =
                  condicionSegura === 'Local' ? NOMBRE_CLUB_APP : rivalSeguro;
                const equipoVisitanteTarjeta =
                  condicionSegura === 'Local' ? rivalSeguro : NOMBRE_CLUB_APP;
                const fechaTarjetaFormateada = (() => {
                  const partes = fechaSegura.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
                  if (!partes) return fechaSegura;
                  const fecha = new Date(Number(partes[3]), Number(partes[2]) - 1, Number(partes[1]));
                  const dias = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
                  const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
                  return `${dias[fecha.getDay()]}, ${Number(partes[1])} DE ${meses[fecha.getMonth()]}`;
                })();

                return (
                  <div
                    key={pt?.id || `pt_${idx}`}
                    className="card partido-card"
                    onClick={() => setPartidoSeleccionadoDetalle(pt)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="aviso-card-top partido-cabecera-bandera">
                      <span className="tag">
                        {jornadaTarjeta ? `${jornadaTarjeta} · ` : ''}
                        {condicionSegura} · <TextoConSignoGenero texto={pt?.categoria || categoriaActiva} />
                      </span>
                    </div>
                    {esDescansoTarjeta ? (
                      <div className="partido-descanso-nombre">{NOMBRE_CLUB_APP} · DESCANSA</div>
                    ) : (
                      <div className="partido-equipos">
                        <div className="partido-equipo partido-equipo-local">{equipoLocalTarjeta}</div>
                        <div className="partido-centro">
                          {resultadoPropioTarjeta ? (
                            <span className="partido-marcador">{resultadoPropioTarjeta}</span>
                          ) : (
                            <span className="partido-vs">VS</span>
                          )}
                        </div>
                        <div className="partido-equipo partido-equipo-visitante">{equipoVisitanteTarjeta}</div>
                      </div>
                    )}
                    <div className="partido-fecha">
                      <span>📅 {fechaTarjetaFormateada}</span>
                      {horaSegura && horaSegura !== 'Por confirmar' && <span>🕒 {horaSegura}</span>}
                    </div>
                    <p className="aviso-body partido-pabellon">📍 {pabellonSegura}</p>
                    {(
                      <div
                        className="edit-aviso-actions"
                        style={{ marginTop: 10 }}
                        onClick={(e) => e.stopPropagation()}
                      >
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

            {renderSelectorCategorias()}

            <div className="subtabs section-switcher">
              <button className={`subtab ${ligaSubtab === 'tabla' ? 'active' : ''}`} onClick={() => setLigaSubtab('tabla')}>
                Tabla de Liga
              </button>
              <button className={`subtab ${ligaSubtab === 'goles' ? 'active' : ''}`} onClick={() => setLigaSubtab('goles')}>
                Pichichi / Goles
              </button>
            </div>

            {ligaSubtab === 'tabla' && (
              <TablaClasificacionFFCV filas={clasificacionesPorCategoria[normalizarCategoria(categoriaActiva)] || []} />
            )}

            {ligaSubtab === 'goles' && (
              <div>
                {goleadoresOrdenados.length === 0 ? (
                  <div className="card empty-state-card liga-goleador-card">Todavía no hay goles registrados en las actas de {categoriaActiva}.</div>
                ) : goleadoresOrdenados.map((j, idx) => (
                  <div key={j.id} className="card player-row liga-goleador-card">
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
                      <span className="player-sub" style={{ textAlign: 'right' }}>{j.partidos} {j.partidos === 1 ? 'partido' : 'partidos'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'resultados-liga' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Award size={19} /> Resultados de Liga</h2>
            </div>

            {renderSelectorCategoriasResultados()}

            {(() => {
              const categoriaNorm = normalizarCategoria(categoriaResultadosActiva || '');
              const partidosJugadosAltamira = (Array.isArray(partidosLista) ? partidosLista : [])
                .filter((pt) =>
                  pt &&
                  pt.estado === 'jugados' &&
                  normalizarCategoria(pt.categoria || '') === categoriaNorm
                )
                .sort((a, b) => {
                  const fechaA = String(a.fecha || '').split('/').reverse().join('-');
                  const fechaB = String(b.fecha || '').split('/').reverse().join('-');
                  return fechaB.localeCompare(fechaA);
                });
              if (partidosJugadosAltamira.length === 0) return null;
              return (
                <section style={{ marginBottom: 16 }}>
                  <h3 className="section-title" style={{ marginBottom: 10 }}>
                    <Award size={17} /> Actas y alineaciones de los partidos del Altamira
                  </h3>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {partidosJugadosAltamira.map((pt, idx) => {
                      const local = String(pt.condicion || 'Local') === 'Local';
                      const rival = String(pt.rival || 'Rival');
                      return (
                        <button
                          key={pt.id || `resultado-altamira-${idx}`}
                          type="button"
                          className="card partido-card"
                          onClick={() => {
                            setCategoriaActiva(pt.categoria || categoriaResultadosActiva);
                            setPartidoSeleccionadoDetalle(pt);
                          }}
                          style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
                        >
                          <div className="aviso-card-top partido-cabecera-bandera">
                            <span className="tag">
                              {extraerJornadaSeleccionada(pt, partidosJugadosAltamira) || 'Partido'} · {pt.fecha || 'Fecha sin confirmar'}
                            </span>
                          </div>
                          <div className="partido-equipos">
                            <div className="partido-equipo partido-equipo-local">
                              {local ? NOMBRE_CLUB_APP : rival}
                            </div>
                            <div className="partido-centro">
                              <strong>{String(pt.resultado || 'Resultado no disponible')}</strong>
                            </div>
                            <div className="partido-equipo partido-equipo-visitante">
                              {local ? rival : NOMBRE_CLUB_APP}
                            </div>
                          </div>
                          <div className="info-card-sub" style={{ marginTop: 8 }}>
                            Toca para ver el acta y las alineaciones
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })()}

            <div className="card resultados-liga-panel">
              <div className="info-card-title">
                {categoriaResultadosActiva}
              </div>
              <div className="info-card-sub">
                Resultados de todos los equipos de esta competición, organizados por jornadas.
              </div>
              <div className="resultados-filtro-equipos" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, marginBottom: 8 }}>
                <button type="button" className={`btn-secondary ${!soloAltamiraResultados ? 'active' : ''}`} aria-pressed={!soloAltamiraResultados} onClick={() => setSoloAltamiraResultados(false)}>
                  Todos los equipos
                </button>
                <button type="button" className={`btn-secondary ${soloAltamiraResultados ? 'active' : ''}`} aria-pressed={soloAltamiraResultados} onClick={() => setSoloAltamiraResultados(true)}>
                  Solo Altamira
                </button>
              </div>
              {(
                <button type="button" className="btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={sincronizarJornadaResultadosFfcv} disabled={sincronizandoResultadosFfcv}>
                  {sincronizandoResultadosFfcv ? 'Consultando FFCV…' : `Sincronizar Jornada ${jornadaResultadosActiva} con FFCV`}
                </button>
              )}
              <div className="field-group" style={{ marginTop: 14 }}>
                <label className="field-label">Seleccionar jornada</label>
                <select
                  className="field-input"
                  value={jornadaResultadosActiva}
                  onChange={(e) => setJornadaResultadosActiva(Number(e.target.value))}
                >
                  {Array.from({ length: ['benjamin', 'alevin'].some(x => normalizarCategoria(categoriaResultadosActiva).includes(x)) ? 22 : 30 }, (_, i) => i + 1).map((j) => (
                    <option key={j} value={j}>Jornada {j}</option>
                  ))}
                </select>
              </div>
              {false && normalizarCategoria(categoriaResultadosActiva).includes('juvenil') ? (
                Array.from({ length: 30 }, (_, i) => i + 1).includes(jornadaResultadosActiva) ? (
                  <div>
                    <div className="info-card-sub" style={{ margin: '8px 0 12px' }}>
                      Jornada {jornadaResultadosActiva} · {({
                        1: '18 y 19/09/2026', 2: '25, 26 y 27/09/2026',
                        3: '3, 4, 6, 13, 14 y 21/10/2026', 4: '16, 17/10 y 8, 12/11/2026',
                        5: '23 y 24/10/2026', 6: '30 y 31/10 y 15/11/2026',
                        7: '4, 6, 7 y 8/11/2026', 8: '13, 14 y 19/11/2026',
                        9: '21 y 22/11/2026', 10: '27, 28 y 29/11/2026', 11: '12 y 13/12/2026', 12: 'Domingo 20 de diciembre de 2026', 13: 'Domingo 10 de enero de 2027', 14: 'Domingo 17 de enero de 2027', 15: 'Domingo 24 de enero de 2027', 16: 'Domingo 31 de enero de 2027', 17: 'Domingo 7 de febrero de 2027', 18: 'Domingo 14 de febrero de 2027', 19: 'Domingo 21 de febrero de 2027', 20: 'Domingo 28 de febrero de 2027', 21: 'Domingo 7 de marzo de 2027', 22: 'Domingo 14 de marzo de 2027', 23: 'Domingo 4 de abril de 2027', 24: 'Domingo 11 de abril de 2027', 25: 'Domingo 18 de abril de 2027', 26: 'Domingo 25 de abril de 2027', 27: 'Domingo 2 de mayo de 2027', 28: 'Domingo 9 de mayo de 2027', 29: 'Domingo 16 de mayo de 2027', 30: 'Domingo 23 de mayo de 2027'
                      })[jornadaResultadosActiva]} · {jornadaResultadosActiva >= 11 ? 'Partidos programados' : 'Resultados oficiales compartidos'}
                    </div>
                    {({
                      1: [
                        ['Santa Ana Algemesí C.D.', 0, 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 6],
                        ['C.D. Alameda «B»', 4, 'C.D. Rafael Altamira Picanya «A»', 2],
                        ['Alaquàs C.F.S. «B»', 3, 'C.D. Futsal Hispànic Fuensanta «B»', 1],
                        ['F.S. Sueca', 2, 'C.F.S. Aliança Quart de Poblet «A»', 3],
                        ['F.S. Picassent «B»', 4, 'Font de la Figuera C.F.', 0],
                        ['Inter Montesa F.S.', 4, 'C.F.S. At. Massanassa «A»', 3],
                        ['C.F.S. Futsacar «A»', 0, 'Alzira F.S. Autal «B»', 2],
                        ['C.D. Senabre «B»', 1, 'C.B. Inmaculada Corazón de María', 3]
                      ],
                      2: [
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', 5, 'C.F.S. Futsacar «A»', 0],
                        ['C.F.S. Aliança Quart de Poblet «A»', 5, 'C.D. Senabre «B»', 3],
                        ['C.D. Rafael Altamira Picanya «A»', 0, 'Alaquàs C.F.S. «B»', 4],
                        ['Font de la Figuera C.F.', 3, 'Santa Ana Algemesí C.D.', 1],
                        ['C.B. Inmaculada Corazón de María', 4, 'F.S. Picassent «B»', 2],
                        ['C.F.S. At. Massanassa «A»', 4, 'C.D. Alameda «B»', 2],
                        ['C.D. Futsal Hispànic Fuensanta «B»', 2, 'F.S. Sueca', 7],
                        ['Alzira F.S. Autal «B»', 2, 'Inter Montesa F.S.', 2]
                      ],
                      3: [
                        ['Santa Ana Algemesí C.D.', 4, 'C.B. Inmaculada Corazón de María', 0],
                        ['F.S. Picassent «B»', 7, 'C.F.S. Aliança Quart de Poblet «A»', 3],
                        ['F.S. Sueca', 10, 'C.D. Senabre «B»', 4],
                        ['C.D. Futsal Hispànic Fuensanta «B»', 2, 'C.D. Rafael Altamira Picanya «A»', 1],
                        ['C.F.S. Futsacar «A»', 1, 'Font de la Figuera C.F.', 2],
                        ['Alaquàs C.F.S. «B»', 4, 'C.F.S. At. Massanassa «A»', 6],
                        ['Inter Montesa F.S.', 2, 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 9],
                        ['C.D. Alameda «B»', 2, 'Alzira F.S. Autal «B»', 3]
                      ],
                      4: [
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', 10, 'C.D. Alameda «B»', 3],
                        ['C.D. Senabre «B»', 3, 'F.S. Picassent «B»', 9],
                        ['C.B. Inmaculada Corazón de María', 3, 'C.F.S. Futsacar «A»', 1],
                        ['C.D. Rafael Altamira Picanya «A»', 2, 'F.S. Sueca', 3],
                        ['C.F.S. Aliança Quart de Poblet «A»', 2, 'Santa Ana Algemesí C.D.', 3],
                        ['C.F.S. At. Massanassa «A»', 9, 'C.D. Futsal Hispànic Fuensanta «B»', 0],
                        ['Font de la Figuera C.F.', 5, 'Inter Montesa F.S.', 0],
                        ['Alzira F.S. Autal «B»', 10, 'Alaquàs C.F.S. «B»', 2]
                      ],
                      5: [
                        ['Inter Montesa F.S.', 4, 'C.B. Inmaculada Corazón de María', 2],
                        ['C.F.S. Futsacar «A»', 3, 'C.F.S. Aliança Quart de Poblet «A»', 4],
                        ['F.S. Sueca', 2, 'F.S. Picassent «B»', 3],
                        ['Santa Ana Algemesí C.D.', 10, 'C.D. Senabre «B»', 2],
                        ['Alaquàs C.F.S. «B»', 1, 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 2],
                        ['C.D. Rafael Altamira Picanya «A»', 3, 'C.F.S. At. Massanassa «A»', 4],
                        ['C.D. Alameda «B»', 3, 'Font de la Figuera C.F.', 4],
                        ['C.D. Futsal Hispànic Fuensanta «B»', 1, 'Alzira F.S. Autal «B»', 12]
                      ],
                      6: [
                        ['C.D. Senabre «B»', 5, 'C.F.S. Futsacar «A»', 5],
                        ['C.F.S. At. Massanassa «A»', 7, 'F.S. Sueca', 5],
                        ['C.B. Inmaculada Corazón de María', 5, 'C.D. Alameda «B»', 1],
                        ['F.S. Picassent «B»', 8, 'Santa Ana Algemesí C.D.', 4],
                        ['Font de la Figuera C.F.', 4, 'Alaquàs C.F.S. «B»', 2],
                        ['C.F.S. Aliança Quart de Poblet «A»', 3, 'Inter Montesa F.S.', 4],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', 9, 'C.D. Futsal Hispànic Fuensanta «B»', 0],
                        ['Alzira F.S. Autal «B»', 5, 'C.D. Rafael Altamira Picanya «A»', 0]
                      ],
                      7: [
                        ['C.D. Futsal Hispànic Fuensanta «B»', 1, 'Font de la Figuera C.F.', 4],
                        ['Inter Montesa F.S.', 6, 'C.D. Senabre «B»', 4],
                        ['C.F.S. Futsacar «A»', 1, 'F.S. Picassent «B»', 7],
                        ['F.S. Sueca', 2, 'Santa Ana Algemesí C.D.', 2],
                        ['Alaquàs C.F.S. «B»', 4, 'C.B. Inmaculada Corazón de María', 6],
                        ['C.D. Rafael Altamira Picanya «A»', 3, 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 11],
                        ['C.F.S. At. Massanassa «A»', 4, 'Alzira F.S. Autal «B»', 3],
                        ['C.D. Alameda «B»', 0, 'C.F.S. Aliança Quart de Poblet «A»', 2]
                      ],
                      8: [
                        ['F.S. Picassent «B»', 7, 'Inter Montesa F.S.', 3],
                        ['Santa Ana Algemesí C.D.', 4, 'C.F.S. Futsacar «A»', 5],
                        ['C.B. Inmaculada Corazón de María', 7, 'C.D. Futsal Hispànic Fuensanta «B»', 0],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', 8, 'C.F.S. At. Massanassa «A»', 0],
                        ['C.D. Senabre «B»', 2, 'C.D. Alameda «B»', 4],
                        ['C.F.S. Aliança Quart de Poblet «A»', 8, 'Alaquàs C.F.S. «B»', 2],
                        ['Font de la Figuera C.F.', 4, 'C.D. Rafael Altamira Picanya «A»', 1],
                        ['Alzira F.S. Autal «B»', 2, 'F.S. Sueca', 1]
                      ],
                      9: [
                        ['C.D. Alameda «B»', 3, 'F.S. Picassent «B»', 3],
                        ['Alaquàs C.F.S. «B»', 8, 'C.D. Senabre «B»', 1],
                        ['F.S. Sueca', 6, 'C.F.S. Futsacar «A»', 1],
                        ['C.D. Rafael Altamira Picanya «A»', 4, 'C.B. Inmaculada Corazón de María', 5],
                        ['C.D. Futsal Hispànic Fuensanta «B»', 1, 'C.F.S. Aliança Quart de Poblet «A»', 7],
                        ['C.F.S. At. Massanassa «A»', 2, 'Font de la Figuera C.F.', 0],
                        ['Inter Montesa F.S.', 5, 'Santa Ana Algemesí C.D.', 5],
                        ['Alzira F.S. Autal «B»', 1, 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 5]
                      ],
                      10: [
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', 9, 'F.S. Sueca', 4],
                        ['C.F.S. Aliança Quart de Poblet «A»', 2, 'C.D. Rafael Altamira Picanya «A»', 1],
                        ['Font de la Figuera C.F.', 2, 'Alzira F.S. Autal «B»', 2],
                        ['C.F.S. Futsacar «A»', 2, 'Inter Montesa F.S.', 4],
                        ['C.B. Inmaculada Corazón de María', 7, 'C.F.S. At. Massanassa «A»', 1],
                        ['C.D. Senabre «B»', 4, 'C.D. Futsal Hispànic Fuensanta «B»', 3],
                        ['F.S. Picassent «B»', 2, 'Alaquàs C.F.S. «B»', 6],
                        ['Santa Ana Algemesí C.D.', 6, 'C.D. Alameda «B»', 4]
                      ],
                      11: [
                        ['__FECHA__', 'Sábado 12 de diciembre'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '09:00', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '12:00', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '12:00', 'C.D. Senabre «B»', 'Pendiente'],
                        ['F.S. Sueca', '12:00', 'Inter Montesa F.S.', 'Pendiente'],
                        ['C.D. Alameda «B»', '16:30', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '17:00', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '20:00', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['__FECHA__', 'Domingo 13 de diciembre'],
                        ['Alzira F.S. Autal «B»', '12:00', 'C.B. Inmaculada Corazón de María', 'Pendiente']
                      ],
                      12: [
                        ['__FECHA__', 'Domingo 20 de diciembre de 2026'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'F.S. Sueca', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'Alaquàs C.F.S. «B»', 'Pendiente']
                      ],
                      13: [
                        ['__FECHA__', 'Domingo 10 de enero de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.D. Senabre «B»', 'Pendiente']
                      ],
                      14: [
                        ['__FECHA__', 'Domingo 17 de enero de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente']
                      ],
                      15: [
                        ['__FECHA__', 'Domingo 24 de enero de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'F.S. Sueca', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'Santa Ana Algemesí C.D.', 'Pendiente']
                      ],
                      16: [
                        ['__FECHA__', 'Domingo 31 de enero de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'F.S. Sueca', 'Pendiente'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.F.S. Futsacar «A»', 'Pendiente']
                      ],
                      17: [
                        ['__FECHA__', 'Domingo 7 de febrero de 2027'],
                        ['C.D. Senabre «B»', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente']
                      ],
                      18: [
                        ['__FECHA__', 'Domingo 14 de febrero de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'F.S. Sueca', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.D. Alameda «B»', 'Pendiente']
                      ],
                      19: [
                        ['__FECHA__', 'Domingo 21 de febrero de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente']
                      ],
                      20: [
                        ['__FECHA__', 'Domingo 28 de febrero de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'F.S. Sueca', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente']
                      ],
                      21: [
                        ['__FECHA__', 'Domingo 7 de marzo de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.D. Senabre «B»', 'Pendiente']
                      ],
                      22: [
                        ['__FECHA__', 'Domingo 14 de marzo de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'F.S. Sueca', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente']
                      ],
                      23: [
                        ['__FECHA__', 'Domingo 4 de abril de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['F.S. Sueca', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'Santa Ana Algemesí C.D.', 'Pendiente']
                      ],
                      24: [
                        ['__FECHA__', 'Domingo 11 de abril de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'F.S. Sueca', 'Pendiente']
                      ],
                      25: [
                        ['__FECHA__', 'Domingo 18 de abril de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['F.S. Sueca', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'Font de la Figuera C.F.', 'Pendiente']
                      ],
                      26: [
                        ['__FECHA__', 'Domingo 25 de abril de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'F.S. Sueca', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.D. Alameda «B»', 'Pendiente']
                      ],
                      27: [
                        ['__FECHA__', 'Domingo 2 de mayo de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['F.S. Sueca', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'F.S. Picassent «B»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente']
                      ],
                      28: [
                        ['__FECHA__', 'Domingo 9 de mayo de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.F.S. At. Massanassa «A»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'F.S. Sueca', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente']
                      ],
                      29: [
                        ['__FECHA__', 'Domingo 16 de mayo de 2027'],
                        ['C.D. Futsal Hispànic Fuensanta «B»', '', 'Inter Montesa F.S.', 'Pendiente'],
                        ['C.B. Inmaculada Corazón de María', '', 'F.S. Sueca', 'Pendiente'],
                        ['C.D. Corbera Lambert Logística y Gestión Port. «A»', '', 'C.D. Senabre «B»', 'Pendiente'],
                        ['C.D. Rafael Altamira Picanya «A»', '', 'C.F.S. Futsacar «A»', 'Pendiente'],
                        ['Font de la Figuera C.F.', '', 'C.F.S. Aliança Quart de Poblet «A»', 'Pendiente'],
                        ['Alaquàs C.F.S. «B»', '', 'C.D. Alameda «B»', 'Pendiente'],
                        ['C.F.S. At. Massanassa «A»', '', 'Santa Ana Algemesí C.D.', 'Pendiente'],
                        ['Alzira F.S. Autal «B»', '', 'F.S. Picassent «B»', 'Pendiente']
                      ],
                      30: [
                        ['__FECHA__', 'Domingo 23 de mayo de 2027'],
                        ['C.F.S. Aliança Quart de Poblet «A»', '', 'C.B. Inmaculada Corazón de María', 'Pendiente'],
                        ['C.D. Senabre «B»', '', 'Font de la Figuera C.F.', 'Pendiente'],
                        ['F.S. Picassent «B»', '', 'C.D. Corbera Lambert Logística y Gestión Port. «A»', 'Pendiente'],
                        ['F.S. Sueca', '', 'Alaquàs C.F.S. «B»', 'Pendiente'],
                        ['Santa Ana Algemesí C.D.', '', 'Alzira F.S. Autal «B»', 'Pendiente'],
                        ['C.D. Alameda «B»', '', 'C.D. Futsal Hispànic Fuensanta «B»', 'Pendiente'],
                        ['Inter Montesa F.S.', '', 'C.D. Rafael Altamira Picanya «A»', 'Pendiente'],
                        ['C.F.S. Futsacar «A»', '', 'C.F.S. At. Massanassa «A"', 'Pendiente']
                      ]
                    }[jornadaResultadosActiva] || [])
                    .filter((p) => {
                      if (!soloAltamiraResultados || p[0] === '__FECHA__') return true;
                      return String(p[0] || '').toLowerCase().includes('rafael altamira') ||
                        String(p[2] || '').toLowerCase().includes('rafael altamira');
                    })
                    .map((p, i, partidos) => (
                      p[0] === '__FECHA__' ? (
                        <div className="info-card-sub" key={`fecha-${i}`} style={{ margin: '14px 0 8px', fontWeight: 700 }}>{p[1]}</div>
                      ) : (
                        <div className="resultados-liga-partido" key={i}>
                          <div className="resultados-liga-equipo local">{p[0]}</div>
                          <div className={`resultados-liga-marcador ${jornadaResultadosActiva >= 11 ? 'resultados-liga-marcador-pendiente' : ''}`}>
                            {jornadaResultadosActiva >= 11 ? (
                              <>
                                <span className="resultados-liga-hora">{p[1]}</span>
                                <span className="resultados-liga-etiqueta-pendiente">{p[3]}</span>
                              </>
                            ) : `${p[1]} - ${p[3]}`}
                          </div>
                          <div className="resultados-liga-equipo visitante">{p[2]}</div>
                        </div>
                      )
                    ))}
                  </div>
                ) : (
                <div className="empty-state-card" style={{ padding: 18, textAlign: 'center' }}>
                  <div className="info-card-title">{categoriaResultadosActiva}</div>
                  <div className="info-card-sub">Falta conectar el identificador oficial de esta competición para mostrar sus resultados.</div>
                </div>
              )) : (
                (() => {
                  const categoriaNormResultados = normalizarCategoria(categoriaResultadosActiva);
                  const claveCat = categoriaNormResultados.includes('benjamin') ? 'benjamin'
                    : categoriaNormResultados.includes('alevin') ? 'alevin'
                    : categoriaNormResultados.includes('juvenil') ? 'juvenil'
                    : categoriaNormResultados.includes('valenta') ? 'valenta' : '';
                  const datos = claveCat ? resultadosFfcv[`${claveCat}-${jornadaResultadosActiva}`] : null;
                  return datos?.partidos?.length ? (
                    <div>
                      <div className="info-card-sub" style={{ margin: '8px 0 12px' }}>Jornada {jornadaResultadosActiva} · Datos consultados directamente a FFCV</div>
                      {datos.partidos
                        .filter((p) => {
                          if (!soloAltamiraResultados) return true;
                          // Priorizar los códigos oficiales de equipo devueltos por FFCV.
                          // Así el filtro no depende de cómo se escriba el nombre del club.
                          const codigoAltamira = ({
                            benjamin: '904778052',
                            alevin: '28929097',
                            juvenil: '905540140',
                            valenta: '26848'
                          })[claveCat];
                          const codigosPartido = [
                            String(p.codEquipoLocal || ''),
                            String(p.codEquipoVisitante || '')
                          ];
                          if (codigoAltamira && codigosPartido.some(Boolean)) {
                            return codigosPartido.includes(codigoAltamira);
                          }
                          // Compatibilidad con resultados guardados antes de incluir los códigos.
                          return String(p.local || '').toLowerCase().includes('rafael altamira') ||
                            String(p.visitante || '').toLowerCase().includes('rafael altamira');
                        })
                        .map((p, i) => (
                        <div className="resultados-liga-partido" key={`${claveCat}-${jornadaResultadosActiva}-${i}`}>
                          <div className="resultados-liga-equipo local">{p.local}</div>
                          <div className={`resultados-liga-marcador ${p.estado === 'pendiente' ? 'resultados-liga-marcador-pendiente' : ''}`}>
                            {p.estado === 'jugado' ? p.resultado : <><span className="resultados-liga-hora">{p.hora || '—'}</span><span className="resultados-liga-etiqueta-pendiente">Pendiente</span></>}
                          </div>
                          <div className="resultados-liga-equipo visitante">{p.visitante}</div>
                        </div>
                      ))}
                      <div className="info-card-sub" style={{ marginTop: 10 }}>Última consulta: {new Date(datos.consultado).toLocaleString('es-ES')}</div>
                    </div>
                  ) : (
                    <div className="empty-state-card" style={{ padding: 18, textAlign: 'center' }}>
                      <div className="info-card-title">{categoriaResultadosActiva}</div>
                      <div className="info-card-sub">Pulsa «Sincronizar» para consultar esta jornada directamente en FFCV. Todavía no hay datos recuperados.</div>
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        )}

        {tab === 'plantilla' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Shield size={19} /> Equipos y Plantilla</h2>
            </div>

            <div className="plantilla-category-picker">
              <button
                type="button"
                className="plantilla-category-trigger"
                onClick={() => setMostrarMenuCategoriasPlantilla((abierto) => !abierto)}
                aria-expanded={mostrarMenuCategoriasPlantilla}
                aria-controls="plantilla-category-menu"
              >
                <span>Seleccionar categoría</span>
                <span className={`plantilla-category-chevron ${mostrarMenuCategoriasPlantilla ? 'open' : ''}`}>▾</span>
              </button>
              {mostrarMenuCategoriasPlantilla && (
                <div id="plantilla-category-menu" className="plantilla-category-menu">
                  {[...CATEGORIAS_CLUB]
                    .sort((a, b) => {
                      const baseA = a.replace(/[♂♀]/g, '').trim();
                      const baseB = b.replace(/[♂♀]/g, '').trim();
                      const ordenBase = baseA.localeCompare(baseB, 'es', { sensitivity: 'base' });
                      if (ordenBase !== 0) return ordenBase;
                      const generoA = a.endsWith('♂') ? 0 : 1;
                      const generoB = b.endsWith('♂') ? 0 : 1;
                      return generoA - generoB;
                    })
                    .map((categoria) => {
                    const cuenta = plantilla.filter((jugador) => {
                      const catJugador = String(jugador.categoria || '').trim();
                      if (!catJugador) return false;
                      const generoJugador = catJugador.endsWith('♀') ? '♀' : catJugador.endsWith('♂') ? '♂' : '';
                      const generoCategoria = categoria.endsWith('♀') ? '♀' : '♂';
                      return normalizarCategoria(catJugador) === normalizarCategoria(categoria) &&
                        (!generoJugador || generoJugador === generoCategoria);
                    }).length;
                    return (
                      <button
                        key={categoria}
                        type="button"
                        className={`plantilla-category-option ${categoriaPlantillaActiva === categoria ? 'active' : ''}`}
                        onClick={() => {
                          setCategoriaPlantillaActiva(categoria);
                          setMostrarMenuCategoriasPlantilla(false);
                        }}
                      >
                        <span><TextoConSignoGenero texto={categoria} /></span>
                        <span className="plantilla-category-count">{cuenta}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="plantilla-selected-heading">{categoriaPlantillaActiva}</div>
            {jugadoresCategoriaActiva.length === 0 ? (
              <div className="card empty-state-card plantilla-empty-state">
                <strong>{categoriaPlantillaActiva}</strong>
                <span>Todavía no hay jugadores registrados en esta categoría.</span>
              </div>
            ) : jugadoresCategoriaActiva.map((j) => {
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

            {jugadoresSinCategoria.length > 0 && (
              <section className="plantilla-unassigned-section">
                <h3>Jugadores pendientes de categoría</h3>
                <p>Estos jugadores aparecerán aquí hasta que completen los datos de su perfil y se les asigne un equipo.</p>
                {jugadoresSinCategoria.map((j) => {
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
                            Perfil pendiente
                            {edadJugador ? ` · ${edadJugador} años` : ''}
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
              </section>
            )}

            <div className="plantilla-profile-footer">
              <p>Para entrar en una categoría, debes terminar el proceso de registro y completar los datos que faltan en tu perfil.</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  setMostrarMenuCategoriasPlantilla(false);
                  handleAbrirEditarPerfil();
                }}
              >
                <User size={15} /> Completar mi perfil
              </button>
            </div>
          </div>
        )}

        {tab === 'avisos' && (
          <div>
            <div className="section-header">
              <h2 className="section-title"><Bell size={19} /> Club y Avisos</h2>
              <div className="section-header-actions">
                {perfil?.gestionProfileId === 'directiva' && sesionIniciada && (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => { window.location.href = '/api/gmail-oauth-start'; }}
                    title="Conectar la cuenta de Gmail de Directiva"
                  >
                    <ExternalLink size={14} /> Conectar Gmail
                  </button>
                )}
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

            <div className="subtabs section-switcher">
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

                <div className="info-card-title training-main-title">Días y horas de entrenamientos</div>
                {ENTRENOS.map((sede) => (
                  <div key={sede.sede} className="card training-location-card">
                    <div className="training-location-title">{sede.sede}</div>
                    {sede.grupos.map((grupo) => (
                      <div key={grupo.dias} className="training-day-group">
                        <div className="training-day-title">{grupo.dias}</div>
                        {grupo.sesiones.map((sesion) => (
                          <div key={sesion.categoria} className="training-session">
                            <span className="training-session-time">{sesion.horario}</span>
                            <span className="training-session-category">{sesion.categoria}</span>
                          </div>
                        ))}
                      </div>
                    ))}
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

                {perfil?.gestionProfileId && (
                  <div className="card form-box">
                    <div className="info-card-title">Seguridad de la cuenta</div>
                    <p className="info-card-sub">Tu contraseña individual protege este perfil de gestión.</p>
                    <button type="button" className="btn-rsvp" onClick={()=>{setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');setMostrarCambioClaveGestion(true);}}>Cambiar mi contraseña individual</button>
                  </div>
                )}

                {isAdmin && (
                  <div className="card form-box">
                    <div className="info-card-title">
                      Perfiles especiales sin dorsal ({perfilesEspecialesCreados.length}/{MAX_PERFILES_ESPECIALES_DIRECTIVA})
                    </div>
                    <div className="info-card-sub">
                      Crea hasta 5 perfiles de Directiva, entrenadores o segundos entrenadores sin número de dorsal.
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
                      <PasswordInput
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
                    <PasswordInput
                      className="field-input"
                      placeholder="PIN actual de directiva *"
                      value={pinDirActualInput}
                      onChange={(e) => setPinDirActualInput(e.target.value)}
                      required
                    />
                    <PasswordInput
                      className="field-input"
                      placeholder="Nuevo PIN de directiva (mín. 4) *"
                      value={pinDirNuevoInput}
                      onChange={(e) => setPinDirNuevoInput(e.target.value)}
                      required
                    />
                    <PasswordInput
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

        {mostrarCambioClaveGestion && (
          <div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10030,display:'flex',alignItems:'center',justifyContent:'center',padding:18,background:'rgba(5,12,25,.9)'}}>
            <form className="card" style={{width:'100%',maxWidth:420,padding:22}} onSubmit={async(e)=>{
              e.preventDefault();
              if(claveNuevaGestion.length<8){setErrorGestionAuth('La nueva contraseña debe tener al menos 8 caracteres.');return;}
              if(claveNuevaGestion!==claveConfirmGestion){setErrorGestionAuth('Las contraseñas nuevas no coinciden.');return;}
              try {
                const firebaseToken=await auth.currentUser?.getIdToken();
                const response=await fetch('/api/gestion-perfil-auth',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(firebaseToken||'')},body:JSON.stringify({action:'change',currentPassword:claveActualGestion,newPassword:claveNuevaGestion})});
                const data=await response.json();
                if(!response.ok) throw new Error(data.error||'No se pudo cambiar la contraseña.');
                setMostrarCambioClaveGestion(false);setClaveActualGestion('');setClaveNuevaGestion('');setClaveConfirmGestion('');setErrorGestionAuth('');
              } catch(err){setErrorGestionAuth(err.message||'No se pudo cambiar la contraseña.');}
            }}>
              <h2 style={{marginTop:0}}>Cambiar contraseña individual</h2>
              <p>Introduce tu contraseña actual y elige una nueva de al menos 8 caracteres.</p>
              <PasswordInput required autoComplete="current-password" placeholder="Contraseña actual" value={claveActualGestion} onChange={e=>setClaveActualGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Nueva contraseña" value={claveNuevaGestion} onChange={e=>setClaveNuevaGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              <PasswordInput required minLength={8} autoComplete="new-password" placeholder="Repite la nueva contraseña" value={claveConfirmGestion} onChange={e=>setClaveConfirmGestion(e.target.value)} style={{width:'100%',padding:11,marginBottom:9}}/>
              {errorGestionAuth && <p role="alert" style={{color:'#d9534f'}}>{errorGestionAuth}</p>}
              <button type="submit" className="btn-primary" style={{width:'100%'}}>Guardar nueva contraseña</button>
              <button type="button" className="btn-rsvp" style={{width:'100%',marginTop:8}} onClick={()=>setMostrarCambioClaveGestion(false)}>Cancelar</button>
            </form>
          </div>
        )}

        {alertaSistema && (() => {
          const esError = alertaSistema.tipo === 'error';
          const esExito = alertaSistema.tipo === 'success';
          const IconoAlerta = esError ? AlertCircle : esExito ? CheckCircle2 : Info;
          const tituloAlerta = esError ? 'Ha ocurrido un problema' : esExito ? 'Operación completada' : 'Información';
          return (
            <div
              role={esError ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              aria-labelledby="alerta-sistema-titulo"
              style={{
                position: 'fixed', inset: 0, zIndex: 11000, display: 'flex',
                alignItems: 'center', justifyContent: 'center', padding: 18,
                background: 'rgba(5,12,25,.84)', backdropFilter: 'blur(5px)'
              }}
            >
              <div
                className="card"
                style={{
                  width: '100%', maxWidth: 430, padding: 22, boxSizing: 'border-box',
                  background: 'linear-gradient(145deg,#123252,#0b1c31)',
                  color: '#fff', border: '1px solid rgba(202,170,53,.72)',
                  borderLeft: '5px solid #CAAA35',
                  borderRadius: 18, boxShadow: '0 22px 65px rgba(0,0,0,.48)'
                }}
              >
                <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
                  <div style={{
                    width:42,height:42,flex:'0 0 42px',borderRadius:14,
                    display:'flex',alignItems:'center',justifyContent:'center',
                    color:'#CAAA35',background:'rgba(202,170,53,.14)',
                    border:'1px solid rgba(202,170,53,.35)'
                  }}>
                    <IconoAlerta size={23} />
                  </div>
                  <div style={{minWidth:0}}>
                    <div style={{fontSize:11,letterSpacing:1.15,textTransform:'uppercase',color:'#CAAA35',fontWeight:800}}>
                      C.D. RAFAEL ALTAMIRA PICANYA
                    </div>
                    <h2 id="alerta-sistema-titulo" style={{margin:'4px 0 0',fontSize:20,lineHeight:1.2,color:'#fff'}}>
                      {tituloAlerta}
                    </h2>
                  </div>
                </div>
                <p style={{
                  margin:'0 0 20px',fontSize:14,lineHeight:1.6,color:'rgba(255,255,255,.9)',
                  whiteSpace:'pre-wrap',overflowWrap:'anywhere'
                }}>
                  {alertaSistema.mensaje}
                </p>
                <button
                  type="button"
                  className="btn-primary"
                  autoFocus
                  onClick={() => setAlertaSistema(null)}
                  style={{
                    width:'100%',minHeight:44,justifyContent:'center',
                    border:'1px solid rgba(202,170,53,.75)',
                    background:'#CAAA35',color:'#10243b',fontWeight:800,
                    borderRadius:12
                  }}
                >
                  Aceptar
                </button>
              </div>
            </div>
          );
        })()}
      </main>


    </div>
  );
}
