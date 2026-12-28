import {COLECCION_FOTOS,fotoUnicaValenta,registrosFotosValenta,grupoFotos,loteFotos} from './fotos-valenta.js';
// Resolver exclusivamente la fotografía vinculada a una ficha verificada.
export async function fotoFichaVerificada(db,tx,id,uid,limpiarId){
 if(!id||!uid)return null;
        const inv=(await tx.get(db.collection('vinculos_convocatorias_perfiles').doc(id))).data();
        const jugadorId=limpiarId(inv?.jugadorId);
        if(!jugadorId||inv?.estado!=='activo')return null;
        const v=(await tx.get(db.collection('vinculos_convocatorias_privados').doc(jugadorId))).data();
        if(v?.estado!=='activo'||v.perfilId!==id||v.authUid!==uid)return null;
        const j=(await tx.get(db.collection('plantilla').doc(jugadorId))).data();
        const grupo=grupoFotos(j?.categoria);
        if(!grupo)return null;
        const registros=registrosFotosValenta((await tx.get(db.collection(COLECCION_FOTOS).doc(loteFotos(grupo)))).data()?.registros,process.env,grupo);
        if(!registros.length)return null;
        const plantilla=await tx.get(db.collection('plantilla').limit(1001));
        if(plantilla.size>1000)return null;
        return fotoUnicaValenta(registros,j,plantilla.docs.map(d=>d.data()),grupo);
}
