const encoder=new TextEncoder();
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const cabecera='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
function columna(i){let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function zip(archivos){
  const partes=[],centrales=[];let offset=0,tamCentral=0;
  for(const [ruta,texto] of archivos){
    const nombre=encoder.encode(ruta),datos=encoder.encode(texto),crc=crc32(datos);
    const local=new Uint8Array(30+nombre.length),lv=new DataView(local.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint16(12,33,true);lv.setUint32(14,crc,true);lv.setUint32(18,datos.length,true);lv.setUint32(22,datos.length,true);lv.setUint16(26,nombre.length,true);local.set(nombre,30);
    const central=new Uint8Array(46+nombre.length),cv=new DataView(central.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,datos.length,true);cv.setUint32(24,datos.length,true);cv.setUint16(28,nombre.length,true);cv.setUint32(42,offset,true);central.set(nombre,46);
    partes.push(local,datos);centrales.push(central);offset+=local.length+datos.length;tamCentral+=central.length;
  }
  const fin=new Uint8Array(22),fv=new DataView(fin.buffer);fv.setUint32(0,0x06054b50,true);fv.setUint16(8,archivos.length,true);fv.setUint16(10,archivos.length,true);fv.setUint32(12,tamCentral,true);fv.setUint32(16,offset,true);
  const bytes=new Uint8Array(offset+tamCentral+fin.length);let pos=0;for(const p of [...partes,...centrales,fin]){bytes.set(p,pos);pos+=p.length;}return bytes;
}
export function crearExcelResumen(filas){
  if(!Array.isArray(filas)||filas.length>2000||filas.some(f=>!Array.isArray(f)||f.length>30))throw new Error('Resumen no válido.');
  const rows=filas.map((f,i)=>'<row r="'+(i+1)+'">'+f.map((v,j)=>{const ref=columna(j)+(i+1);return typeof v==='number'&&Number.isFinite(v)?'<c r="'+ref+'" t="n"><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';}).join('')+'</row>').join('');
  return zip([
    ['[Content_Types].xml',cabecera+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels',cabecera+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml',cabecera+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Resumen" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels',cabecera+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml',cabecera+'<worksheet xmlns="'+ns+'"><cols><col min="1" max="2" width="32" customWidth="1"/><col min="3" max="5" width="22" customWidth="1"/></cols><sheetData>'+rows+'</sheetData></worksheet>']
  ]);
}
export function descargarExcelResumen(filas,doc=document){
  const url=URL.createObjectURL(new Blob([crearExcelResumen(filas)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const enlace=doc.createElement('a');enlace.href=url;enlace.download='altamira-resumen-gestion.xlsx';doc.body.appendChild(enlace);enlace.click();enlace.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
