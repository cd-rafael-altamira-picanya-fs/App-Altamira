// Catálogo inicial sin datos personales ni escrituras en Firebase.
export const ejercicios = Object.freeze([
 {id:"pases-triangulo",nombre:"Pases en triángulo",objetivo:"Pase y apoyo",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Formar tríos y rotar tras cada pase."},
 {id:"rondo",nombre:"Rondo 4 contra 1",objetivo:"Posesión",dificultad:"Media",duracion:12,categorias:["Alevín","Juvenil","Valenta"],instrucciones:"Mantener la posesión y rotar al defensor."},
 {id:"conduccion",nombre:"Circuito de conducción",objetivo:"Técnica",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Conducir entre conos alternando ambos pies."},
 {id:"transicion",nombre:"Transición 3 contra 2",objetivo:"Ataque y defensa",dificultad:"Avanzada",duracion:15,categorias:["Juvenil","Valenta"],instrucciones:"Resolver la superioridad y regresar a defender."},
 {id:"control-orientado",nombre:"Control orientado",objetivo:"Técnica",dificultad:"Inicial",duracion:8,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Recibir el balón y orientar el primer toque hacia una puerta de conos."},
 {id:"tiro-precision",nombre:"Tiro de precisión",objetivo:"Finalización",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Finalizar tras un pase a zonas marcadas de la portería, alternando distancia y pie."},
 {id:"duelo-uno",nombre:"Uno contra uno con salida",objetivo:"Ataque y defensa",dificultad:"Media",duracion:12,categorias:["Alevín","Juvenil","Valenta"],instrucciones:"Atacar una puerta de conos y cambiar los roles tras cada intento."},
 {id:"dos-contra-uno",nombre:"Superioridad 2 contra 1",objetivo:"Pase y apoyo",dificultad:"Media",duracion:12,categorias:["Alevín","Juvenil","Valenta"],instrucciones:"Elegir entre pase y conducción para finalizar; rotar posiciones."},
 {id:"portero-reaccion",nombre:"Recepción y saque del portero",objetivo:"Portería",dificultad:"Inicial",duracion:10,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Recibir balones a velocidad adaptada y distribuir a un compañero libre."},
 {id:"presion-colectiva",nombre:"Presión y coberturas",objetivo:"Defensa",dificultad:"Avanzada",duracion:15,categorias:["Juvenil","Valenta"],instrucciones:"Coordinar primera presión y cobertura en un espacio reducido, con pausas y rotaciones."},
 {id:"juego-reducido",nombre:"Partido reducido con apoyos",objetivo:"Posesión",dificultad:"Media",duracion:15,categorias:["Benjamín","Alevín","Juvenil","Valenta"],instrucciones:"Jugar en equipos pequeños, ofrecer apoyos y adaptar espacio y reglas a la edad."},
 {id:"saque-banda",nombre:"Saque de banda y desmarque",objetivo:"Ataque y defensa",dificultad:"Media",duracion:10,categorias:["Alevín","Juvenil","Valenta"],instrucciones:"Ensayar distintas líneas de pase y desmarques antes de finalizar."}
].map(e=>Object.freeze({...e,categorias:Object.freeze(e.categorias)})));
export function categoriaEjercicio(valor) {
 const texto=String(valor||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
 return [["benjamin","Benjamín"],["alevin","Alevín"],["juvenil","Juvenil"],["valenta","Valenta"]].find(([id])=>new RegExp("(^|[^a-z])"+id+"([^a-z]|$)").test(texto))?.[1]||"";
}
export function buscarEjercicios({categoria="",objetivo="",dificultad="",texto="",duracionMaxima=Infinity}={}) {
 const normalizar=v=>String(v).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 return ejercicios.filter(e=>(!categoria||e.categorias.some(c=>normalizar(c)===normalizar(categoriaEjercicio(categoria)||categoria)))&&(!objetivo||normalizar(e.objetivo)===normalizar(objetivo))&&(!dificultad||normalizar(e.dificultad)===normalizar(dificultad))&&normalizar(e.nombre+" "+e.objetivo+" "+e.instrucciones).includes(normalizar(texto))&&e.duracion<=duracionMaxima);
}

export function incorporarEjercicio(plan, id) {
 const ejercicio=ejercicios.find(e=>e.id===id);
 if(!ejercicio) return {error:"Ejercicio no disponible."};
 const categoria=categoriaEjercicio(plan?.categoria);
 if(!categoria||!ejercicio.categorias.includes(categoria)) return {error:"Selecciona una categoría compatible en la sesión."};
 const descripcion=String(plan?.descripcion||"");
 const linea="• "+ejercicio.nombre+" ("+ejercicio.duracion+" min) — "+ejercicio.objetivo+". "+ejercicio.instrucciones;
 if(descripcion.split("\n").includes(linea)) return {error:"Este ejercicio ya está incorporado a la descripción."};
 const nueva=descripcion+(descripcion.trim()?"\n":"")+linea;
 if(nueva.length>1500) return {error:"La descripción excedería 1500 caracteres. Reduce el texto antes de añadir otro ejercicio."};
 return {plan:{...plan,descripcion:nueva}};
}
