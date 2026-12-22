import {saveReference,bindReference,referenceBasis} from '../studio/visual-references.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProject,newScene} from '../studio/model.js';
import {nextProjectTask,projectPendingTasks,projectReferenceNotices} from '../studio/production-readiness.js';
const project=()=>({...createProject(),name:'Mi historia',objective:'Explicar mi proyecto',audience:'Creadores'});
test('la continuación prioriza un briefing incompleto frente a medios faltantes sin modificar el proyecto',()=>{const p=project();p.audience=' ';p.scenes[0].visual={template:'image'};const before=JSON.stringify(p);assert.equal(nextProjectTask(p).view,'brief');assert.equal(JSON.stringify(p),before);});
test('dirige al plano cinematográfico pendiente y no exige imágenes para composiciones gráficas',()=>{const p=project();p.scenes.push({...newScene('Plano final'),visual:{template:'image'}});const task=nextProjectTask(p);assert.equal(task.scene,1);assert.equal(task.tab,'photo');p.scenes[1].art={fileName:'scene-12345678-1234-1234-1234-123456789abc.png'};assert.equal(nextProjectTask(p).view,'preview');p.scenes[1].art={videoJobId:'12345678-1234-1234-1234-123456789abc'};assert.equal(nextProjectTask(p).view,'preview');});
test('localiza la escena sin título y detecta el límite de exportación antes de sugerir vista previa',()=>{const p=project();p.scenes.push(newScene(''));assert.equal(nextProjectTask(p).scene,1);assert.equal(nextProjectTask(p).tab,'script');p.scenes=Array.from({length:3},()=>({...newScene('Un plano'),duration:45}));assert.equal(nextProjectTask(p).label,'Ajustar la duración');});
test('una pieza gráfica silenciosa puede pasar a revisión sin exigir pistas de audio ni consumir servicios',()=>{const p=project();p.scenes[0].narration='';const task=nextProjectTask(p);assert.equal(task.view,'preview');assert.equal(p.audio,undefined);});

test('reúne todos los medios pendientes y deja intactos los proyectos sin revisión humana',()=>{
 const p=project();p.scenes=[{...newScene('Inicio'),visual:{template:'image'}},{...newScene('Final'),visual:{template:'image'}}];
 const before=structuredClone(p);const tasks=projectPendingTasks(p);
 assert.deepEqual(tasks.map(t=>[t.code,t.scene]),[['image',0],['image',1]]);assert.deepEqual(p,before);
 p.scenes.forEach(s=>s.art={assetId:'local-image'});assert.deepEqual(projectPendingTasks(p),[]);
});
test('las fichas sin incorporar orientan al prompt antes de generar, sin invalidar un medio ya aplicado',()=>{
 let p=project();p.scenes[0].visual={template:'image'};
 p=saveReference(p,{kind:'character',name:'Exploradora',description:'Abrigo rojo.'});
 p=bindReference(p,p.scenes[0].id,p.referenceLibrary.entries[0].id,1);
 assert.equal(projectPendingTasks(p)[0].code,'prompt');assert.equal(nextProjectTask(p).tab,'photo');
 p.scenes[0].art={referenceBasis:referenceBasis(p,p.scenes[0])};assert.equal(projectPendingTasks(p)[0].code,'image');
 p.scenes[0].art={assetId:'existing-image'};assert.deepEqual(projectPendingTasks(p),[]);
});
test('una ficha publicada después ofrece una consulta opcional y conserva la versión elegida',()=>{
 let p=project();p=saveReference(p,{kind:'location',name:'Taller',description:'Madera y latón.'});
 const id=p.referenceLibrary.entries[0].id;p=bindReference(p,p.scenes[0].id,id,1);
 p=saveReference(p,{id,baseVersion:1,name:'Taller',description:'Madera y cobre.'});const before=structuredClone(p);
 assert.deepEqual(projectPendingTasks(p),[]);assert.equal(nextProjectTask(p).view,'preview');
 const notices=projectReferenceNotices(p);assert.equal(notices.length,1);assert.equal(notices[0].action,'visual-references');assert.equal(notices[0].scene,0);assert.deepEqual(p,before);
});
