import test from 'node:test';
import assert from 'node:assert/strict';
import {tipoTarjetaActa,conservarTarjetasActa,construirCronologiaActa,minutoEventoActaFfcv} from '../src/actas-ffcv.js';
import {extraerTarjetasActaFfcv} from '../api/sincronizar-partidos.js';
const t=(nombre,tarjeta,minuto,mas={})=>({nombre,tarjeta,minuto,...mas});
test('Tipos de tarjeta sin confundir expulsión por doble amarilla con roja directa',()=>{
 assert.equal(tipoTarjetaActa('2ª amarilla'),'doble_amarilla');
 assert.equal(tipoTarjetaActa('Segunda amonestación'),'doble_amarilla');
 assert.equal(tipoTarjetaActa('Expulsión por doble amonestación'),'doble_amarilla');
 assert.equal(tipoTarjetaActa('Roja directa'),'roja');
 assert.equal(tipoTarjetaActa('Amarilla'),'amarilla');
 assert.equal(tipoTarjetaActa('101','tarjetas'),'');
});
test('Minutos canónicos y orden de añadido',()=>{
 assert.deepEqual(minutoEventoActaFfcv('08 min'),{minuto:"8'",orden:8,adicional:0});
 assert.deepEqual(minutoEventoActaFfcv('20+2′'),{minuto:"20+2'",orden:20,adicional:2});
 assert.equal(minutoEventoActaFfcv('').orden,Infinity);
});
test('Sanciones por lado explícito, nombre y código de equipo',()=>{
 const r=extraerTarjetasActaFfcv({equipo_local:'Equipo Uno',equipo_visitante:'Equipo Dos',cod_equipo_local:123,cod_equipo_visitante:456,cronologia:[{nombre_jugador:'A',tipo_evento:'Amarilla',equipo:'Equipo Uno',minuto:5},{nombre_tecnico:'B',tipo_evento:'Roja directa',cod_equipo:456,minuto:10,rol:'Entrenador'},{nombre_jugador:'C',tipo_evento:'Amarilla',lado:'local',cod_equipo:456,minuto:8},{nombre_jugador:'D',tipo_evento:'Gol',lado:'visitante',minuto:1}]});
 assert.deepEqual(r,{local:[t('A','amarilla','5')],visitante:[t('B','roja','10',{rol:'Entrenador'})]});
});
test('Tarjetas en JSON guardado como texto',()=>{
 const r=extraerTarjetasActaFfcv({tarjetas_local:JSON.stringify([{nombre_jugador:'A',tipo_tarjeta:'amarilla',minuto_tarjeta:0}])});
 assert.equal(r.local[0].minuto,'0');
});
test('Mismo evento repetido con otro formato de minuto, enriquecer dorsal',()=>{
 const r=conservarTarjetasActa({local:[t('A','amarilla',"8'")]},{local:[t('A','amarilla','08 min',{dorsal:'5'})]});
 assert.equal(r.local.length,1);assert.equal(r.local[0].dorsal,'5');
});
test('Mantener dos eventos diferentes en mismo minuto y una copia antigua',()=>{
 const r=conservarTarjetasActa({local:[t('A','amarilla','8',{idEvento:'1'}),t('A','amarilla','8',{idEvento:'2'})]},{local:[t('A','amarilla',"8'")]});
 assert.equal(r.local.length,2);
});
test('Conservar multiplicidad máxima de eventos sin identificador',()=>{
 const a=t('A','amarilla','8');
 assert.equal(conservarTarjetasActa({local:[a,a]},{local:[a,a]}).local.length,2);
});
test('Identificador explícito une copias aunque un minuto esté ausente',()=>{
 const r=conservarTarjetasActa({local:[t('A','roja','',{idEvento:'77'})]},{local:[t('A','roja','24',{idEvento:'77'})]});
 assert.equal(r.local.length,1);assert.equal(r.local[0].minuto,'24');
});
test('Cronología conjunta con minutos individuales, autogoles y técnicos',()=>{
 const r=construirCronologiaActa({local:[{nombre:'A',minutos:"8', 8'",tipo_gol:'102'}]}, {visitante:[t('B','roja','2',{rol:'Entrenador'}),t('C','doble_amarilla','20+1'),t('D','amarilla','')]});
 assert.deepEqual(r.map(e=>e.orden),[2,8,8,20,Infinity]);assert.equal(r[0].rol,'Entrenador');assert.equal(r[1].ownGoal,true);
});
test('No inventar cero tarjetas ante datos ausentes',()=>assert.equal(extraerTarjetasActaFfcv({goles_local:2,goles_visitante:2}),null));
test('Compatibilidad con equipo local literal y etiqueta explícita junto a código desconocido',()=>{
 const r=extraerTarjetasActaFfcv({eventos:[{nombre_jugador:'A',equipo:'local',tipo_tarjeta:'999',descripcion_tarjeta:'Roja directa',minuto:5}]});
 assert.equal(r.local[0].tarjeta,'roja');
});
