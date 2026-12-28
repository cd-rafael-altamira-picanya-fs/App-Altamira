import {nacimientoValido,fechaMadrid} from '../src/fecha-altamira.js';
export async function listarCalendarioCumpleanos(db,ahora=new Date()){
 const hoy=fechaMadrid(ahora);
 const adulto=f=>nacimientoValido(f,ahora)&&Number(hoy.slice(0,4))-Number(f.slice(0,4))-(hoy.slice(5)<f.slice(5)?1:0)>=18;
 const snap=await db.collection('perfiles').where('consentimientoCalendarioCumpleanos','==',true).limit(200).get();
 const refs=snap.docs.filter(d=>d.data().rol==='Jugador'&&d.data().authUid&&d.data().consentimientoCumpleanos===true);
 const fechas=refs.length?await db.getAll(...refs.map(d=>db.collection('fechas_nacimiento_privadas').doc(d.id))):[];
 const lista=refs.flatMap((d,i)=>{const p=d.data(),f=fechas[i].data();return f?.authUid===p.authUid&&adulto(f.fechaNacimiento)?[{nombre:String(p.nombre||'Jugador'),categoria:String(p.categoria||''),mesDia:f.fechaNacimiento.slice(5)}]:[];});
 const gestion=[['directiva','José Lázaro López','Directiva'],['dani','Dani Lázaro','Entrenador'],['sergio','Sergio Lázaro','Entrenador']];
 const privadas=await db.getAll(...gestion.map(([id])=>db.collection('gestion_seguridad').doc('nacimiento_'+id)));
 gestion.forEach(([,nombre,categoria],i)=>{const f=privadas[i].data();if(f?.consentimientoCalendarioCumpleanos===true&&f.consentimientoCumpleanos===true&&adulto(f.fechaNacimiento))lista.push({nombre,categoria,mesDia:f.fechaNacimiento.slice(5)});});
 return lista.sort((a,b)=>a.mesDia.localeCompare(b.mesDia)||a.nombre.localeCompare(b.nombre,'es'));
}
