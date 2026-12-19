import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sampleMotion,validVisual,visualSettings,sceneStart,sceneMarkup} from '../studio/motion.js';
import {demoProject,isProject} from '../studio/model.js';
test('la animación es determinista al buscar tiempos y respeta movimiento reducido',()=>{
 assert.deepEqual(sampleMotion(.5,5),sampleMotion(.5,5));
 assert.ok(sampleMotion(.1,5).entrance<sampleMotion(.3,5).entrance);
 assert.equal(sampleMotion(1,5).exit,0);
 const reduced=sampleMotion(.1,5,true);assert.equal(reduced.entrance,1);assert.deepEqual(reduced.items,[1,1,1]);assert.equal(reduced.turn,0);
});
test('los proyectos antiguos reciben diseños por escena sin perder compatibilidad',()=>{
 const p=demoProject();assert.equal(isProject(p),true);assert.equal(visualSettings(p.scenes[1],1).template,'flow');assert.equal(sceneStart(p,2),10);
 p.scenes[0].visual={template:'spotlight',palette:'iris',items:['A','B','C']};assert.equal(isProject(p),true);
 p.scenes[0].visual.palette='unknown';assert.equal(isProject(p),false);assert.equal(validVisual(undefined),true);
});
test('las composiciones escapan contenido editable',()=>{
 const p=demoProject();p.scenes[0].title='<img src=x onerror=alert(1)>';
 for(const template of ['image','reveal','flow','spotlight','signature']){
  p.scenes[0].visual={template,palette:'sage',items:['<script>','B','C']};
  const html=sceneMarkup(p,0);assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x'));
 }
});
