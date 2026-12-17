// Fotografías compactas del álbum: sin Cloud Storage ni dependencias de pago.
export const MAX_FOTO_BYTES=100*1024;
export const MAX_FOTOS_ALBUM=200;
// JPEG baseline generado por canvas; rechaza metadatos APP/COM, salvo JFIF mínimo.
export function fotoAlbumValida(texto){
  if(typeof texto!=='string'||texto.length>4*Math.ceil(MAX_FOTO_BYTES/3)||! /^[A-Za-z0-9+/]+={0,2}$/.test(texto))return null;
  const b=Buffer.from(texto,'base64');
  if(b.toString('base64')!==texto||b.length<30||b.length>MAX_FOTO_BYTES||b.readUInt16BE(0)!==0xffd8)return null;
  let i=2,ancho=0,alto=0,scan=false;
  while(i<b.length){
    if(scan){
      if(b[i++]!==255)continue;
      while(i<b.length&&b[i]===255)i++;
      if(i>=b.length)return null;
      const m=b[i++];
      if(m===0||(m>=0xd0&&m<=0xd7))continue;
      return m===0xd9&&i===b.length&&ancho&&alto?{bytes:b.length,ancho,alto}:null;
    }
    if(b[i++]!==255||i>=b.length)return null;
    while(i<b.length&&b[i]===255)i++;
    const m=b[i++];if(i+2>b.length)return null;
    const n=b.readUInt16BE(i);if(n<2||i+n>b.length)return null;
    if(m===0xe0){if(n!==16||b.toString('ascii',i+2,i+7)!=='JFIF\0'||b[i+14]!==0||b[i+15]!==0)return null;}
    else if(m===0xc0){if(n<11||ancho||b[i+2]!==8)return null;alto=b.readUInt16BE(i+3);ancho=b.readUInt16BE(i+5);if(!alto||!ancho||alto>1000||ancho>1000)return null;}
    else if(m===0xda){if(!ancho||!alto)return null;scan=true;}
    else if(![0xdb,0xc4,0xdd].includes(m))return null;
    i+=n;
  }
  return null;
}
