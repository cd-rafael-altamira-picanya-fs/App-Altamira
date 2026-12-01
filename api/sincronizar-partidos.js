const PARTIDOS_BASE_FFCV = [
  {
    id: 'ffcv_ben_j1',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Col. Trinitarias Valencia 'A'",
    condicion: 'Local',
    fecha: '07/11/2026',
    hora: '',
    pabellon: 'Jornada 1 · Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0',
    actaLocal: null,
    actaVisitante: null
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
    pabellon: 'Jornada 3 · Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j4',
    categoria: 'Benjamín ♂',
    estado: 'jugados',
    rival: "Salesianos San Antonio Abad 'A'",
    condicion: 'Visitante',
    fecha: '27/11/2026',
    hora: '',
    pabellon: 'Jornada 4 · Colegio Salesianos San Antonio Abad Pista 2',
    urlMapa: construirUrlGoogleMapsPartido('Colegio Salesianos San Antonio Abad Pista 2'),
    resultado: '0 - 0',
    urlPartido: URL_PARTIDO_J3_FFCV,
    actaLocal: null,
    actaVisitante: null
  },
  {
    id: 'ffcv_ben_j5',
    categoria: 'Benjamín ♂',
    estado: 'por-jugar',
    rival: "Col. Santo Villanueva (Agustinos) 'A'",
    condicion: 'Local',
    fecha: '12/12/2026',
    hora: '09:30',
    pabellon: 'Jornada 5 · Polideportivo de Picanya Pista Techada',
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
    rival: "C.D. Juan Comenius 'A'",
    condicion: 'Visitante',
    fecha: '19/12/2026',
    hora: '11:00',
    pabellon: 'Jornada 6 · Colegio Publico Juan Comenius',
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
    hora: '19:00',
    pabellon: 'Jornada 7 · Colegio Niño Jesús',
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
    hora: '09:30',
    pabellon: 'Jornada 8 · Polideportivo de Picanya Pista Techada',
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
    hora: '10:00',
    pabellon: 'Jornada 9 · Colegio C.E. La Anunciacion',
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
    hora: '09:30',
    pabellon: 'Jornada 10 · Polideportivo de Picanya Pista Techada',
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
    hora: '11:00',
    pabellon: 'Jornada 11 · Colegio Edelweiss School',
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
    hora: '10:00',
    pabellon: 'Jornada 12 · Polideportivo deportivo Parque de Benicalap',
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
    hora: '09:30',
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
    hora: '19:00',
    pabellon: 'Jornada 14 · Colegio San Pedro Pascual Pista A',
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
    hora: '09:30',
    pabellon: 'Jornada 15 · Polideportivo de Picanya Pista Techada',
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
    hora: '19:00',
    pabellon: 'Jornada 16 · Colegio Agustinos Pista 2',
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
    rival: "C.D. Juan Comenius 'A'",
    condicion: 'Local',
    fecha: '10/04/2027',
    hora: '09:30',
    pabellon: 'Jornada 17 · Polideportivo de Picanya Pista Techada',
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
    hora: '09:30',
    pabellon: 'Jornada 18 · Polideportivo de Picanya Pista Techada',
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
    hora: '10:15',
    pabellon: 'Jornada 19 · Colegio Inmaculado Corazón de María A',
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
    hora: '09:30',
    pabellon: 'Jornada 20 · Polideportivo de Picanya Pista Techada',
    urlMapa: construirUrlGoogleMapsPartido('Polideportivo de Picanya Pista Techada'),
    resultado: '',
    actaLocal: null,
    actaVisitante: null,
    asistencia: {}
  }
];
```

---

### 2. Endpoint `/api/sincronizar-partidos` para leer la web de FFCV al pulsar **Actualizar**

Tu `App.jsx` ya tiene preparada la llamada a `POST /api/sincronizar-partidos` y la función `fusionarPartidosFfcv` (que conserva asistencias, aplica las ubicaciones conocidas y mueve a **Jugados** los partidos que ya tengan resultado o estén finalizados). Para que el botón **Actualizar** consulte directamente la web de `ffcv.es` sin bloqueos CORS del navegador, crea el archivo `api/sincronizar-partidos.js` (si usas Vercel) o registra esta ruta POST en tu servidor Node/Express:

```javascript
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  try {
    const { url, categoria = 'Benjamín ♂' } = req.body || {};
    if (!url || !/^https?:\/\/(www\.)?ffcv\.es\//i.test(url)) {
      return res.status(400).json({ ok: false, error: 'URL de FFCV no válida' });
    }

    const htmlResp = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml'
      }
    });

    if (!htmlResp.ok) {
      throw new Error(`FFCV respondió con estado ${htmlResp.status}`);
    }

    const html = await htmlResp.text();
    const textoPlano = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const meses = {
      enero: '01',
      febrero: '02',
      marzo: '03',
      abril: '04',
      mayo: '05',
      junio: '06',
      julio: '07',
      agosto: '08',
      septiembre: '09',
      octubre: '10',
      noviembre: '11',
      diciembre: '12'
    };

    const slugCat = String(categoria)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    const partidos = [];
    const regexJornada =
      /(\d{1,2}\s+de\s+[a-záéíóú]+\s+de\s+\d{4})\s*·\s*Jornada\s*(\d+)/gi;

    let match;
    while ((match = regexJornada.exec(textoPlano)) !== null) {
      const fechaTexto = match[1].toLowerCase();
      const jornadaNum = match[2];
      const fMatch = /(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/.exec(fechaTexto);
      const fechaFormateada = fMatch
        ? `${String(fMatch[1]).padStart(2, '0')}/${meses[fMatch[2]] || '01'}/${fMatch[3]}`
        : fechaTexto;

      const fragmento = textoPlano.slice(match.index, match.index + 260);
      const horaMatch = /(\d{2}:\d{2})\s*h\./.exec(fragmento);
      const esDescansa = /descansa/i.test(fragmento);
      const esFinalizado = /finalizado/i.test(fragmento);

      partidos.push({
        id: `ffcv_${slugCat}_j${jornadaNum}`,
        categoria,
        estado: esDescansa || esFinalizado ? 'jugados' : 'por-jugar',
        rival: esDescansa ? 'Descansa' : 'Consultar detalle FFCV',
        condicion: esDescansa ? 'Descanso' : 'Local',
        fecha: fechaFormateada,
        hora: horaMatch ? horaMatch[1] : '',
        pabellon: `Jornada ${jornadaNum}`,
        resultado: esDescansa ? 'Descansa' : esFinalizado ? '0 - 0' : ''
      });
    }

    return res.status(200).json({ ok: true, partidos });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      error: error?.message || 'Error al sincronizar con FFCV'
    });
  }
}
