import {createHash} from 'node:crypto';
export async function avisosAgradecimientos(db,emisor){
 const snap=await db.collection('felicitaciones_cumpleanos').where('emisor','==',emisor).limit(100).get();
 const visibles=snap.docs.map(d=>d.data()).filter(d=>d.emisor===emisor&&d.estado==='visible'&&typeof d.destinatario==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.dia||''));
 const refs=visibles.map(d=>db.collection('agradecimientos_cumpleanos').doc(createHash('sha256').update(JSON.stringify([d.destinatario,d.dia])).digest('hex')));
 if(!refs.length)return [];
 const agradecimientos=await db.getAll(...refs);
 return agradecimientos.flatMap((d,i)=>d.exists?[{id:d.id,dia:visibles[i].dia,mensaje:'Un compañero agradece tu felicitación. 💙💛'}]:[]).sort((a,b)=>b.dia.localeCompare(a.dia));
}
