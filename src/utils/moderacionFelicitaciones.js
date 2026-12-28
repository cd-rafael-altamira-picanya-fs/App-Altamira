// Filtro preventivo local y de servidor. La revisión humana sigue siendo necesaria.
const insultos=['idiota','imbecil','gilipollas','gilipolla','subnormal','capullo','cabron','cabrona','puto','puta','putos','putas','maricon','maricona','pendejo','pendeja','estupido','estupida','retrasado','retrasada','mierda','joder','zorra','payaso','payasa','mongolo','mongola','filldeputa','hijodeputa','hijadeputa','imbecil','malparido','malparida'];
export function contieneInsultosFelicitacion(texto){
 if(typeof texto!=='string')return false;
 const normal=texto.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[\p{Cf}]/gu,'').toLowerCase().replace(/[013457@$]/g,c=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','@':'a','$':'s'})[c]);
 const palabras=normal.match(/[a-z]+/g)||[];
 if(palabras.some(p=>insultos.includes(p)))return true;
 for(let i=0;i<palabras.length;i++){let unido='';for(let j=i;j<Math.min(i+15,palabras.length);j++){unido+=palabras[j];if(insultos.includes(unido)&&(j===i||palabras.slice(i,j+1).some(p=>p.length===1)||/^(hij[oa]|fill)deputa$/.test(unido)))return true;}}
 return false;
}
