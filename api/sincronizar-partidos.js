export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Método no permitido' });
  }

  const partidos = [
    {
      id: 'ffcv_ben_j1',
      jornada: 'Jornada 1',
      categoria: 'Benjamín ♂',
      estado: 'jugados',
      rival: "Col. Trinitarias Valencia 'A'",
      condicion: 'Local',
      fecha: '07/11/2026',
      hora: 'Por confirmar',
      pabellon: 'Por confirmar',
      resultado: '',
      descansa: false,
      asistencia: {}
    },
    {
      id: 'ffcv_ben_j2',
      jornada: 'Jornada 2',
      categoria: 'Benjamín ♂',
      estado: 'jugados',
      rival: 'Descansa',
      condicion: 'Descansa',
      fecha: '15/11/2026',
      hora: '',
      pabellon: '',
      resultado: 'Descansa',
      descansa: true,
      asistencia: {}
    },
    {
      id: 'ffcv_ben_j3',
      jornada: 'Jornada 3',
      categoria: 'Benjamín ♂',
      estado: 'jugados',
      rival: "S.D. San Pedro Pascual 'A'",
      condicion: 'Local',
      fecha: '21/11/2026',
      hora: 'Por confirmar',
      pabellon: 'Por confirmar',
      resultado: '',
      descansa: false,
      asistencia: {}
    },
    {
      id: 'ffcv_ben_j4',
      jornada: 'Jornada 4',
      categoria: 'Benjamín ♂',
      estado: 'jugados',
      rival: "Salesianos San Antonio Abad 'A'",
      condicion: 'Visitante',
      fecha: '27/11/2026',
      hora: 'Por confirmar',
      pabellon: 'Por confirmar',
      resultado: '',
      descansa: false,
      asistencia: {}
    },
    {
      id: 'ffcv_ben_j5',
      jornada: 'Jornada 5',
      categoria: 'Benjamín ♂',
      estado: 'por-jugar',
      rival: 'Por confirmar (FFCV)',
      condicion: 'Local',
      fecha: '04/12/2026',
      hora: 'Por confirmar',
      pabellon: 'Pabellón Municipal de Picanya',
      resultado: '',
      descansa: false,
      asistencia: {}
    },
    {
      id: 'ffcv_ben_j6',
      jornada: 'Jornada 6',
      categoria: 'Benjamín ♂',
      estado: 'por-jugar',
      rival: 'Por confirmar (FFCV)',
      condicion: 'Visitante',
      fecha: '12/12/2026',
      hora: 'Por confirmar',
      pabellon: 'Por confirmar',
      resultado: '',
      descansa: false,
      asistencia: {}
    }
  ];

  const clasificacion = [
    {
      categoria: 'Benjamín ♂',
      equipo: 'C.D. Rafael Altamira Picanya',
      posicion: 9,
      puntos: 0,
      fuente: 'FFCV'
    }
  ];

  return res.status(200).json({
    ok: true,
    partidos,
    clasificacion,
    errores: [],
    diagnostico: ['Sincronización configurada con jornadas de Benjamín ♂ (FFCV)']
  });
}
