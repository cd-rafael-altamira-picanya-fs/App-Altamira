import {nombreArchivoReconocimiento} from './certificados-reconocimientos.js';
export async function generarTarjetaReconocimiento({titulo,icono='🏅',nombre,categoria,temporada}){
  const c=document.createElement('canvas');c.width=c.height=1080;
  const x=c.getContext('2d');if(!x)throw new Error('Canvas no disponible');
  x.fillStyle='#102747';x.fillRect(0,0,1080,1080);
  x.strokeStyle='#d4af37';x.lineWidth=5;x.strokeRect(25,25,1030,1030);
  x.textAlign='center';x.textBaseline='middle';
  function texto(t,y,tam,color='#fff'){x.fillStyle=color;x.font='bold '+tam+'px Arial, sans-serif';x.fillText(String(t||''),540,y,960);}
  try{const img=new Image();img.src='/escudo.png';await img.decode();const k=Math.min(125/img.width,125/img.height);x.save();x.beginPath();x.arc(540,55+img.height*k/2,Math.min(img.width,img.height)*k/2,0,Math.PI*2);x.clip();x.drawImage(img,540-img.width*k/2,55,img.width*k,img.height*k);x.restore();}catch{}
  texto('ALTAMIRA · RECONOCIMIENTOS',225,40,'#f4d36a');
  texto(icono,410,210);
  texto(titulo,590,65,'#f4d36a');
  texto(nombre,710,65);
  texto([categoria,temporada].filter(Boolean).join(' · '),800,38);
  texto('¡ENHORABUENA!',910,60,'#f4d36a');
  texto('UN ESCUDO · UNA FAMILIA',1000,30);
  const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('PNG no disponible')),'image/png'));
  return new File([blob],nombreArchivoReconocimiento(titulo)+'-social.png',{type:'image/png'});
}
