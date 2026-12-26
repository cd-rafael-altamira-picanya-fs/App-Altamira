import {marcoReconocimiento} from './marcos-reconocimiento.js';
import {qrReferencia} from './qr-reconocimiento.js';
import {felicitacionReconocimiento,nombreArchivoReconocimiento} from './certificados-reconocimientos.js';

export async function generarImagenCertificado({titulo,icono='🏅',nombre,categoria,temporada,fecha,referencia,marco='clasico'}){
  const provisional=/^PROVISIONAL\s*·\s*/i.test(titulo);
  titulo=String(titulo||'').replace(/^PROVISIONAL\s*·\s*/i,'');
  const c=document.createElement('canvas');c.width=2480;c.height=3508;
  const x=c.getContext('2d');if(!x)throw new Error('Canvas no disponible');
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  const m=59;x.fillStyle='#102747';x.fillRect(m,m,c.width-2*m,c.height-2*m);
  x.strokeStyle='#d4af37';x.lineWidth=8;x.strokeRect(m+24,m+24,c.width-2*m-48,c.height-2*m-48);
  x.textAlign='center';x.textBaseline='middle';
  const esquinas=[[165,165],[2315,165],[165,3343],[2315,3343]];
  x.font='120px Arial, sans-serif';
  marcoReconocimiento(marco).simbolos.forEach((simbolo,i)=>x.fillText(simbolo,...esquinas[i]));
  function lineas(valor,y,tam,color='#fff',peso='normal',maxLineas=Infinity,familia='Arial, sans-serif'){
    x.font=peso+' '+tam+'px '+familia;x.fillStyle=color;
    const words=String(valor||'').split(/\s+/);let linea='';let usadas=0;
    for(const word of words){const siguiente=linea?linea+' '+word:word;if(linea&&x.measureText(siguiente).width>2000){x.fillText(linea,1240,y,2000);y+=tam*1.35;usadas++;if(usadas>=maxLineas)return y;linea=word;}else linea=siguiente;}
    if(linea){x.fillText(linea,1240,y,2000);y+=tam*1.35;}return y;
  }
  try{const img=new Image();img.src='/escudo.png';await img.decode();const escala=Math.min(360/img.width,360/img.height);x.save();x.beginPath();x.arc(1240,170+img.height*escala/2,Math.min(img.width,img.height)*escala/2,0,Math.PI*2);x.clip();x.drawImage(img,1240-img.width*escala/2,170,img.width*escala,img.height*escala);x.restore();}catch{}
  lineas('C.D. RAFAEL ALTAMIRA PICANYA',650,82,'#f4d36a','bold');
  lineas(temporada,800,65);
  lineas('CERTIFICADO DE RECONOCIMIENTO',1130,82,'#f4d36a','bold');
  lineas(icono,1450,300);
  let y=lineas(titulo,1710,110,'#f4d36a','bold',Infinity,'Georgia, serif')+65;
  y=lineas(nombre,y,135,'#fff','bold',Infinity,'Georgia, serif')+45;
  y=lineas(categoria,y,75)+40;
  y=lineas(felicitacionReconocimiento(titulo),y,75)+35;
  y=lineas('¡Enhorabuena!',y,80,'#f4d36a','bold')+30;
  if(y<2530)y=lineas('Cada paso cuenta. Tu ilusión hace grande a nuestro club.',y,55,'#fff','italic');
  if(provisional)lineas('Reconocimiento pendiente de confirmación · no oficial',3060,38,'#f4d36a');
  if(referencia&&y+130<2730){
    try{const url=await qrReferencia(referencia);if(url){const qr=new Image();qr.src=url;await qr.decode();x.drawImage(qr,1120,2740,240,240);lineas('QR de referencia · no acredita autenticidad',3020,35);}}catch{}
  }
  lineas(fecha,3160,50);
  lineas('UN ESCUDO · UNA FAMILIA',3260,70,'#f4d36a','bold');
  const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('PNG no disponible')),'image/png'));
  return new File([blob],nombreArchivoReconocimiento(titulo).replace(/\.png$/i,'')+'.png',{type:'image/png'});
}
