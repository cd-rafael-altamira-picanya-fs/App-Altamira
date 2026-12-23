import test from 'node:test';
import assert from 'node:assert/strict';
import {fotoDeportivaAutorizada} from '../src/fotos-competicion-seguras.js';
import {resolverFichaEquipoFfcv} from '../src/escudos-ffcv.js';

test('sólo fotos WebP autorizadas y propias; ninguna foto rival o URL externa',()=>{
 const foto='data:image/webp;base64,AAAA';
 assert.equal(fotoDeportivaAutorizada(true,foto),foto);
 for(const propio of [false,null,undefined,'true',1])assert.equal(fotoDeportivaAutorizada(propio,foto),'');
 for(const origen of ['https://ejemplo.test/foto.jpg','data:image/png;base64,AAAA','data:image/webp;base64,','data:image/webp;base64,XXXX<script>','',null])assert.equal(fotoDeportivaAutorizada(true,origen),'');
});
test('enlace FFCV sólo a código contrastado del equipo correcto',()=>{
 assert.equal(resolverFichaEquipoFfcv("C.D. Corbera Lambert Logística y Gestión Port. 'A'",'17103'),'https://competiciones.ffcv.es/equipos/equipo.php?codigo_equipo=17103');
 assert.equal(resolverFichaEquipoFfcv("Col. Niño Jesús 'A'",'21175'),'https://competiciones.ffcv.es/equipos/equipo.php?codigo_equipo=21175');
 assert.equal(resolverFichaEquipoFfcv("Col. Niño Jesús 'A'",'902602599'),'https://competiciones.ffcv.es/equipos/equipo.php?codigo_equipo=902602599');
 assert.equal(resolverFichaEquipoFfcv("Col. Niño Jesús 'A'"),undefined);
 assert.equal(resolverFichaEquipoFfcv("Col. Niño Jesús 'A'",'17103'),undefined);
 assert.equal(resolverFichaEquipoFfcv("Col. Niño Jesús 'A'",'javascript:alert(1)'),undefined);
 assert.equal(resolverFichaEquipoFfcv('Descansa'),undefined);
});
