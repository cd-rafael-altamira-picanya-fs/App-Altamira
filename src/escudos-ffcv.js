// Escudos publicados en las clasificaciones oficiales FFCV 2026/27,
// consultadas el 22/12/2026 (Benjamín y Alevín grupo 4, Juvenil grupo 3,
// Promoción Valenta y Copa Valenta grupo 2). Se conserva el escudo local del club.
// Catálogo de presentación: no consulta ni modifica Firebase.
const BASE = 'https://appwebffcv.novanet.es/pnfg/';
const EQUIPOS = [
  ["21156","Col. Trinitarias Valencia 'A'","pimg/Clubes/00100_0074718453_escudo_trinitarias_jps.jpg"],
  ["23259151","Salesianos San Antonio Abad 'A'","pimg/Clubes/00100_0074498537_VALENCIASAAcoleVN2.jpg"],
  ["21287","C.E. La Anunciación 'A'","pimg/Clubes/00100_0074480382_LaAnunciacion_sin_fondo_miniatura.png"],
  ["28929495","C.D. Juan Comenius","var/docs/1415/DOCS/20149/11/55421d3ae41a08bffdec7601992ec087_ifOcKMkZ.jpg"],
  ["28938210","C.B. Inmaculada Corazon de María 'A'","pimg/Clubes/00100_0074481324_IMG_4154_5.jpeg"],
  ["904411018","C.D. Sagrada Familia 'A'","var/docs/2223/DOCS/202211/2/a6225b953fa1f5f084057770f621e1ee.jpg"],
  ["904778052","C.D. Rafael Altamira Picanya","/escudo.png"],
  ["904797016","EDELWEISS SCHOOL 'A'","pimg/Clubes/00100_0074930085_th.jpg"],
  ["21178","Col. Santo Villanueva (Agustinos) 'A'","var/docs/1516/DOCS/201511/24/57393f143ff2f5451cccf021da722d02_hy5bce57.jpg"],
  ["28927071","S.D. San Pedro Pascual 'A'","pimg/Clubes/00100_0074551591_WhatsApp_Image_2024_10_01_at_13.11.32.jpeg"],
  ["902602599","Col. Niño Jesús 'A'","pimg/Clubes/00100_0074558753_images.jpg"],
  ["17103","C.D. Corbera Lambert Logística y Gestión Port. 'A'","var/docs/1920/DOCS/201910/2/23d7d31342021463770dd37388336476.jpg"],
  ["26996","C.F.S. At. Massanassa 'A'","var/docs/2122/DOCS/20219/21/9a01a8d951529ae72c1fb43351d8dd99.jpg"],
  ["14064","Alzira F.S. Autal 'B'","pimg/Clubes/00100_0074533867_Logo_AFS_Azul.png"],
  ["21854268","F.S. Picassent 'B'","pimg/Clubes/00100_0074507947_FS_Picassent.png"],
  ["30797903","Font de la Figuera C.F.","var/docs/anterior/1314/DOCS/20142/11/a9f3633c382f5ad07dadb82e979f13af_5P8trIxa.jpg"],
  ["15489","C.B. Inmaculada Corazon de María","pimg/Clubes/00100_0074481324_IMG_4154_5.jpeg"],
  ["905999325","Inter Montesa F.S.","var/docs/1516/DOCS/20159/2/ab2ff0566af3c4c056bdcd9f52a7053c_cE22GFOG.jpg"],
  ["27294","C.F.S. Aliança Quart de Poblet 'A'","pimg/Clubes/00100_0074600624_ALIAN__A_QUART.jpg"],
  ["22134474","Santa Ana Algemesí C.D.","pimg/Clubes/00100_0074812067_ChatGPT_Image_2_jul_2026__12_34_59.png"],
  ["905570112","Alaquàs C.F.S. 'B'","pimg/Clubes/00100_0074690826_EscudoAlaqu__s_PNG.png"],
  ["19870","F.S. Sueca","pimg/Clubes/00100_0074817649_shield.png"],
  ["30434585","C.D. Alameda 'B'","var/docs/2223/DOCS/202210/24/5f7a7f976e7da56641330e8f4f2ec12c.jpg"],
  ["23785","C.F.S. Futsacar 'A'","pimg/Clubes/00100_0074496432_futsacar_fons.transparent.png"],
  ["905968842","C.D. Senabre 'B'","pimg/Clubes/00100_0074770247_20__3_.png"],
  ["905540140","C.D. Rafael Altamira Picanya ' A'","/escudo.png"],
  ["30139711","C.D. Futsal Hispànic Fuensanta 'B'","pimg/Clubes/00100_0074600411_logo_Hispanic_fuensanta.jpg"],
  ["21175","Col. Niño Jesús 'A'","pimg/Clubes/00100_0074558753_images.jpg"],
  ["21180","Col. Santo Villanueva (Agustinos) 'A'","var/docs/1516/DOCS/201511/24/57393f143ff2f5451cccf021da722d02_hy5bce57.jpg"],
  ["21159","Col. Trinitarias Valencia 'A'","pimg/Clubes/00100_0074718453_escudo_trinitarias_jps.jpg"],
  ["23259152","Salesianos San Antonio Abad 'A'","pimg/Clubes/00100_0074498537_VALENCIASAAcoleVN2.jpg"],
  ["28929610","C.D. Juan Comenius 'A'","var/docs/1415/DOCS/20149/11/55421d3ae41a08bffdec7601992ec087_ifOcKMkZ.jpg"],
  ["28929097","C.D. Rafael Altamira Picanya 'A'","/escudo.png"],
  ["21285","C.E. La Anunciación 'A'","pimg/Clubes/00100_0074480382_LaAnunciacion_sin_fondo_miniatura.png"],
  ["28927094","S.D. San Pedro Pascual 'A'","pimg/Clubes/00100_0074551591_WhatsApp_Image_2024_10_01_at_13.11.32.jpeg"],
  ["904574681","C.B. Inmaculada Corazon de María 'A'","pimg/Clubes/00100_0074481324_IMG_4154_5.jpeg"],
  ["21200","C.D. Sagrada Familia 'A'","var/docs/2223/DOCS/202211/2/a6225b953fa1f5f084057770f621e1ee.jpg"],
  ["29328011","EDELWEISS SCHOOL 'A'","pimg/Clubes/00100_0074930085_th.jpg"],
  ["905470553","C.D. Inter Marjal","pimg/Clubes/00100_0074804542_CLUB_DEPORTIVO_INTER_MARJAL_2_copia_2.png"],
  ["22073254","Maristas Cullera","pimg/Clubes/00100_0074480523_ESCUDO_MARISTAS_SUCRO.JPG"],
  ["26092","C.D. Maguen Alfafar F.S.","pimg/Clubes/00100_0074495644_ESCUDO_CAMISETA.png"],
  ["25875","C.F.S. Aliança Quart de Poblet 'A'","pimg/Clubes/00100_0074600624_ALIAN__A_QUART.jpg"],
  ["26848","C.D. Rafael Altamira Picanya 'A'","/escudo.png"],
  ["906199809","Santa Ana Algemesí C.D.","pimg/Clubes/00100_0074812067_ChatGPT_Image_2_jul_2026__12_34_59.png"],
  ["905467296","C.F.S. L'Olleria La Vall d'Albaida 'A'","pimg/Clubes/00100_0074635770_LOGO_OLLERIA_FS.jpg"],
  ["906541736","C.D. Esclavas Sagrado Corazón","pimg/Clubes/00100_0074479935_cd_esclavas.jpg"],
  ["27427","C.D.P. Col. Santa Ana 'B'","pimg/Clubes/00100_0074638393_cdsa.png"],
  ["25978","C.F.S. Navarti 'A'","pimg/Clubes/00100_0074501403_CFS_Navarti.png"],
  ["29617607","FEME Castellón C.F.S. 'B'","pimg/Clubes/00100_0074834086_bisontes.png"]
];
const url = ruta=>ruta==='/escudo.png'?ruta:BASE+ruta+'?nova=1';
const normalizar = nombre=>String(nombre||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const baseClub = nombre=>normalizar(String(nombre||'').trim().replace(/['"‘’´]\s*[a-z]\s*['"‘’´]\s*$/i,''));
const porCodigo = new Map(EQUIPOS.map(([codigo,,ruta])=>[codigo,url(ruta)]));
const porNombre = new Map(),porClub = new Map(),porAlias = new Map();
// Equivalencias de escritura, no búsqueda por parecido. En caso de colisión,
// no se selecciona una imagen al azar.
const aliasClub = nombre => baseClub(nombre).replace(/\b(?:club deportivo|club futbol sala|club de futbol sala|colegio|c d p|c b|c e|c d|c f s|s d|f s|c f|col)\b/g,' ').replace(/\s+[a-z]$/,'').replace(/\s+/g,' ').trim();
function agregar(mapa,clave,valor){
  if(!clave)return;
  if(!mapa.has(clave))mapa.set(clave,valor);
  else if(mapa.get(clave)!==valor)mapa.set(clave,null);
}
for(const [,nombre,ruta] of EQUIPOS){
  agregar(porNombre,normalizar(nombre),url(ruta));
  agregar(porClub,baseClub(nombre),url(ruta));
  agregar(porAlias,aliasClub(nombre),url(ruta));
}
// Nombres históricos comprobados en el catálogo, no coincidencias parciales.
export function resolverEscudoEquipo(nombre,codigoEquipo){
  const n=normalizar(nombre);
  if(/^(descansa|descanso|rival por confirmar|por confirmar)$/.test(n))return undefined;
  const codigo=String(codigoEquipo??'').trim();
  const nominal=porNombre.get(n)||porClub.get(baseClub(nombre))||porAlias.get(aliasClub(nombre))||(/\brafael altamira\b/.test(n)?'/escudo.png':undefined);
  const identificado=porCodigo.get(codigo);
  // Una discrepancia entre dos identidades conocidas no debe enseñar un escudo equivocado.
  if(identificado&&nominal&&identificado!==nominal)return undefined;
  return identificado||nominal||undefined;
}
export const TOTAL_EQUIPOS_ESCUDOS=EQUIPOS.length;

// El enlace sólo se construye a partir de un equipo del catálogo oficial.
// Si existen varios códigos para el mismo club (p. ej. Benjamín y Alevín),
// no se elige una plantilla al azar.
export function resolverFichaEquipoFfcv(nombre,codigoEquipo){
  const n=normalizar(nombre),base=baseClub(nombre);
  if(!n||!base)return undefined;
  const codigo=String(codigoEquipo??'').trim();
  const compatibles=EQUIPOS.filter(([,equipo])=>normalizar(equipo)===n||baseClub(equipo)===base);
  const coincidencias=codigo?compatibles.filter(([id])=>id===codigo):compatibles;
  if(coincidencias.length!==1)return undefined;
  return 'https://competiciones.ffcv.es/equipos/equipo.php?codigo_equipo='+encodeURIComponent(coincidencias[0][0]);
}

// Mantener el recurso original; reintentar sin el parámetro de la galería si falla.
export function candidatosEscudoEquipo(nombre,codigoEquipo,escudoOficial){
  const identificado=resolverEscudoEquipo(nombre,codigoEquipo);
  const candidatos=[identificado,escudoOficial].filter(v=>typeof v==='string'&&v.trim());
  const salida=[];
  for(const valor of candidatos){
    // No aceptar esquemas de ejecución ni direcciones con credenciales.
    if(valor==='/escudo.png'){salida.push(valor);continue;}
    try{
      const u=new URL(valor);
      if(u.protocol!=='https:'||u.username||u.password)continue;
      salida.push(u.href);
      if(u.hostname==='appwebffcv.novanet.es'&&u.searchParams.get('nova')==='1'){
        u.searchParams.delete('nova');salida.push(u.href);
      }
    }catch{ /* referencia no válida */ }
  }
  return [...new Set(salida)];
}
