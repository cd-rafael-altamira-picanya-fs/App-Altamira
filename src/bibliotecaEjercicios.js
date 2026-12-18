// Catálogo inicial sin datos personales ni escrituras en Firebase.
export const ejercicios = Object.freeze([
 {id:"pases-triangulo",nombre:"Pases en triángulo",objetivo:"Pase y apoyo",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Formar tríos y rotar tras cada pase."},
 {id:"rondo",nombre:"Rondo 4 contra 1",objetivo:"Posesión",dificultad:"Media",duracion:12,categorias:["Alevín","Juvenil","Valenta"],instrucciones:"Mantener la posesión y rotar al defensor."},
 {id:"conduccion",nombre:"Circuito de conducción",objetivo:"Técnica",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Conducir entre conos alternando ambos pies."},
 {id:"transicion",nombre:"Transición 3 contra 2",objetivo:"Ataque y defensa",dificultad:"Avanzada",duracion:15,categorias:["Juvenil","Valenta"],instrucciones:"Resolver la superioridad y regresar a defender."}
].map(e=>Object.freeze({...e,categorias:Object.freeze(e.categorias)})));
export function buscarEjercicios({categoria="",objetivo="",dificultad="",texto="",duracionMaxima=Infinity}={}) {
 const normalizar=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 return ejercicios.filter(e=>(!categoria||e.categorias.some(c=>normalizar(c)===normalizar(categoria)))&&(!objetivo||normalizar(e.objetivo)===normalizar(objetivo))&&(!dificultad||normalizar(e.dificultad)===normalizar(dificultad))&&normalizar(e.nombre+" "+e.objetivo+" "+e.instrucciones).includes(normalizar(texto))&&e.duracion<=duracionMaxima);
}
