// Perfiles expresamente autorizados para la gestión compartida del club.
// No sustituye a la autenticación ni concede permisos a otros entrenadores.
export function esGestionCompartida(profileId){
  return typeof profileId==='string' && ['directiva','dani','sergio'].includes(profileId);
}
