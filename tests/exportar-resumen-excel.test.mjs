import test from 'node:test';
import assert from 'node:assert/strict';
import {crearExcelResumen} from '../src/exportar-resumen-excel.js';
function leerZip(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),dec=new TextDecoder(),archivos=new Map();let p=0;
 while(v.getUint32(p,true)===0x04034b50){const n=v.getUint16(p+26,true),extra=v.getUint16(p+28,true),size=v.getUint32(p+18,true);const nombre=dec.decode(bytes.slice(p+30,p+30+n));const inicio=p+30+n+extra;const datos=bytes.slice(inicio,inicio+size);let crc=0xffffffff;for(const b of datos){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}assert.equal((crc^0xffffffff)>>>0,v.getUint32(p+14,true));archivos.set(nombre,dec.decode(datos));p=inicio+size;}
 assert.equal(v.getUint32(p,true),0x02014b50);assert.equal(v.getUint32(bytes.length-22,true),0x06054b50);assert.equal(v.getUint16(bytes.length-12,true),archivos.size);assert.equal(v.getUint32(bytes.length-6,true),p);return archivos;
}
test('genera paquete XLSX con cinco partes y CRC válidos',()=>{const a=leerZip(crearExcelResumen([['Temporada','Total'],['2026/27',5]]));assert.equal(a.size,5);assert.match(a.get('xl/workbook.xml'),/name="Resumen"/);assert.match(a.get('xl/worksheets/sheet1.xml'),/<c r="B2" t="n"><v>5<\/v>/);});
test('texto de fórmulas se almacena como cadena y se escapa XML',()=>{const a=leerZip(crearExcelResumen([['=HYPERLINK("x")','<a>&','A\u0001B']]));const s=a.get('xl/worksheets/sheet1.xml');assert.match(s,/t="inlineStr"/);assert.match(s,/=HYPERLINK/);assert.match(s,/&lt;a&gt;&amp;/);assert.match(s,/>AB</);assert.doesNotMatch(s,/<f[ >]/);});
test('acepta resumen vacío y rechaza matrices excesivas o inválidas',()=>{assert.equal(leerZip(crearExcelResumen([])).size,5);assert.throws(()=>crearExcelResumen(null));assert.throws(()=>crearExcelResumen([Array(31)]));});
