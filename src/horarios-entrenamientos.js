// Cada día se expresa como en Date.getDay(). La tabla y la agenda leen los mismos turnos.
export const ENTRENOS = [
  {
    sede: 'Colegio Baladre',
    grupos: [
      { dias: [2, 4], sesiones: [
        { clave: 'prebenjamin', categoria: 'Prebenjamín', horario: '17:30 - 18:30' },
        { clave: 'benjamin', categoria: 'Benjamín', horario: '17:30 - 18:45' },
        { clave: 'alevin', categoria: 'Alevín', horario: '18:00 - 19:30' }
      ] }
    ]
  },
  {
    sede: 'Polideportivo de Picanya',
    grupos: [
      { dias: [1, 3], sesiones: [
        { clave: 'juvenil', categoria: 'Juvenil', horario: '18:00 - 20:00' }
      ] },
      { dias: [2, 4], sesiones: [
        { clave: 'valenta', categoria: 'Femenino', equipo: 'Promoción Valenta', horario: '20:00 - 21:30' }
      ] }
    ]
  }
];

const diasSemana = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export function diasEntrenamiento(dias) {
  const texto = dias.map(dia => diasSemana[dia]).join(' y ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function fechaLocalEntreno(fecha) {
  return [fecha.getFullYear(), String(fecha.getMonth()+1).padStart(2,'0'), String(fecha.getDate()).padStart(2,'0')].join('-');
}

// Fechas locales inclusivas. La clave no depende de la hora ni de la instalación,
// para conservar las ediciones puntuales aunque cambie el horario semanal.
export function entrenamientosDelClub(desde, hastaISO, ajustes = {}) {
  const agenda = [];
  const fecha = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const inicio = fechaLocalEntreno(fecha);
  const [anio, mes, ultimoDia] = hastaISO.split('-').map(Number);
  const fin = new Date(anio, mes-1, ultimoDia);
  for (; fecha <= fin; fecha.setDate(fecha.getDate()+1)) {
    const dia = fechaLocalEntreno(fecha);
    for (const {sede, grupos} of ENTRENOS) {
      for (const {dias, sesiones} of grupos) {
        if (!dias.includes(fecha.getDay())) continue;
        for (const sesion of sesiones) {
          const id = 'entreno-' + dia + '-' + sesion.clave;
          const ajuste = ajustes[id];
          const fechaSesion = ajuste?.fecha || dia;
          if (fechaSesion < inicio) continue;
          const horario = ajuste?.horario || sesion.horario;
          agenda.push({
            id, tipo: 'entrenamiento', titulo: 'Entrenamiento · ' + sesion.categoria,
            categoria: sesion.equipo || sesion.categoria, fecha: fechaSesion,
            horario, hora: horario.slice(0,5), lugar: sede
          });
        }
      }
    }
  }
  return agenda;
}

// Los recordatorios generados por el horario antiguo llevaban la hora y la
// pista en el ID. Ignorarlos sin borrar registros ni afectar eventos manuales.
export function esEntrenoAnterior(tipo, id) {
  return tipo === 'entrenamiento' &&
    /^entreno-\d{4}-\d{2}-\d{2}-(?:pre-benjamin|benjamin|alevin|cadete|juvenil|senior|promocion valenta)-\d{2}:\d{2}-polideportivo(?: · pista semicubierta)?$/.test(id);
}
