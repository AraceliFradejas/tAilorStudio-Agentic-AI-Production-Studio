import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject} from '../studio/model.js';
import {sceneSubtitles,subtitlesSrt} from '../studio/subtitles.js';
test('los subtítulos conservan huecos sin locución, fracciones y el proyecto original',()=>{const p=demoProject();p.scenes[0].duration=1.125;p.scenes[1].narration=' ';const before=JSON.stringify(p),rows=sceneSubtitles(p);assert.equal(rows.length,2);assert.equal(rows[0].end,1125);assert.equal(rows[1].start,6125);assert.equal(JSON.stringify(p),before);assert.match(subtitlesSrt(rows,12),/00:00:06,125 --> 00:00:11,125/);});
test('el SRT permite tiempos revisados y trata el texto como contenido, sin bloques inyectados',()=>{const rows=[{start:0,end:1250,text:'¡Hola!\n\n<b>mundo</b>'},{start:2000,end:3500,text:'Bye & adiós'}];const srt=subtitlesSrt(rows,4);assert.match(srt,/00:00:01,250/);assert.match(srt,/&lt;b&gt;mundo&lt;\/b&gt;/);assert.match(srt,/Bye &amp; adiós/);assert.equal(srt.split('-->').length,3);});
test('rechaza tiempos vacíos, invertidos, solapados, fuera de montaje y texto vacío',()=>{for(const rows of [[],[{start:NaN,end:1000,text:'x'}],[{start:1000,end:1000,text:'x'}],[{start:0,end:2000,text:'x'},{start:1500,end:3000,text:'y'}],[{start:0,end:5000,text:'x'}],[{start:0,end:1000,text:' '}]] )assert.throws(()=>subtitlesSrt(rows,4));});
