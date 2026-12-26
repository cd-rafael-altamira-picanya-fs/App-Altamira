// Certificados individuales: no modifica los diplomas de temporada.
export const FORMATO_CERTIFICADO = Object.freeze({ anchoMm:210, altoMm:297, margenMm:5, azul:'#102747', dorado:'#d4af37' });
export function felicitacionReconocimiento(titulo = '') {
  const t = String(titulo).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  if (/primer gol/.test(t)) return '¡El primero de muchos! Cada gol comienza con ilusión, esfuerzo y trabajo en equipo.';
  if (/gol|goleador/.test(t)) return 'Tu esfuerzo empieza a dejar huella. Sigue disfrutando del fútbol y creciendo junto a tu equipo.';
  if (/compan|respeto|limpio/.test(t)) return 'Los grandes jugadores hacen grandes a sus compañeros. Gracias por ser un ejemplo dentro y fuera de la pista.';
  if (/superacion|esfuerzo|constancia|compromiso/.test(t)) return 'Tu constancia y entrega son un ejemplo para todo el equipo. Tu mayor victoria es seguir superándote.';
  return 'Celebramos tu dedicación, ilusión y compromiso con el Altamira. ¡Enhorabuena por este merecido reconocimiento!';
}
export function nombreArchivoReconocimiento(titulo) {
  return 'Altamira-' + (String(titulo || 'reconocimiento').slice(0,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'') || 'reconocimiento');
}
