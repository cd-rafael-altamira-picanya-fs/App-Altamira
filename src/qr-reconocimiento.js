import QRCode from 'qrcode';
export async function qrReferencia(referencia){
 if(!/^[a-zA-Z0-9_-]{1,180}$/.test(String(referencia||'')))return null;
 return QRCode.toDataURL('ALTAMIRA:RECONOCIMIENTO:'+referencia,{width:240,margin:4,errorCorrectionLevel:'M'});
}
