// Presentación exclusivamente: sólo usa la imagen WebP entregada por el
// servicio privado ya existente, para un jugador identificado del Altamira.
// No acepta URLs de fotos federativas ni datos de imagen de los rivales.
export function fotoDeportivaAutorizada(esPropio,fotoAutorizada) {
  return esPropio===true && typeof fotoAutorizada==='string' && /^data:image\/webp;base64,[A-Za-z0-9+/]+={0,2}$/.test(fotoAutorizada)
    ? fotoAutorizada : '';
}
