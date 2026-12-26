import React from 'react';
import {qrReferencia} from '../qr-reconocimiento.js';
export default function QRReconocimiento({referencia}){
 const [qr,setQr]=React.useState(null);
 React.useEffect(()=>{let activo=true;setQr(null);qrReferencia(referencia).then(v=>{if(activo)setQr(v);}).catch(()=>{});return()=>{activo=false;};},[referencia]);
 if(!qr)return null;
 return <section style={{textAlign:'center',padding:8}}><img src={qr} width={120} height={120} alt="QR de referencia del reconocimiento"/><p style={{fontSize:12}}>Código de referencia. No certifica autenticidad por sí solo.</p></section>;
}
