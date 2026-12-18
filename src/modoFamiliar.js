// Utilidades de presentación. No constituyen autorización.
// Los perfiles deben proceder de una consulta autorizada por el servidor.
export function perfilesFamiliares(perfilesAutorizados){
 if(!Array.isArray(perfilesAutorizados))throw new Error("Perfiles no válidos.");
 const vistos=new Set();
 return perfilesAutorizados.filter(p=>{
 if(!p||typeof p.id!=="string"||!p.id.trim()||vistos.has(p.id))return false;
 vistos.add(p.id);return true;
 }).map(p=>({id:p.id,nombre:String(p.nombre??""),categoria:String(p.categoria??"")}));
}
export function seleccionarPerfilFamiliar(perfilesAutorizados,id){
 const perfil=perfilesFamiliares(perfilesAutorizados).find(p=>p.id===id);
 if(!perfil)throw new Error("Perfil no disponible.");
 return perfil;
}
