import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProject,newScene} from '../studio/model.js';
import {nextProjectTask} from '../studio/production-readiness.js';
const project=()=>({...createProject(),name:'Mi historia',objective:'Explicar mi proyecto',audience:'Creadores'});
test('la continuación prioriza un briefing incompleto frente a medios faltantes sin modificar el proyecto',()=>{const p=project();p.audience=' ';p.scenes[0].visual={template:'image'};const before=JSON.stringify(p);assert.equal(nextProjectTask(p).view,'brief');assert.equal(JSON.stringify(p),before);});
test('dirige al plano cinematográfico pendiente y no exige imágenes para composiciones gráficas',()=>{const p=project();p.scenes.push({...newScene('Plano final'),visual:{template:'image'}});const task=nextProjectTask(p);assert.equal(task.scene,1);assert.equal(task.tab,'photo');p.scenes[1].art={fileName:'scene-12345678-1234-1234-1234-123456789abc.png'};assert.equal(nextProjectTask(p).view,'preview');p.scenes[1].art={videoJobId:'12345678-1234-1234-1234-123456789abc'};assert.equal(nextProjectTask(p).view,'preview');});
test('localiza la escena sin título y detecta el límite de exportación antes de sugerir vista previa',()=>{const p=project();p.scenes.push(newScene(''));assert.equal(nextProjectTask(p).scene,1);assert.equal(nextProjectTask(p).tab,'script');p.scenes=Array.from({length:3},()=>({...newScene('Un plano'),duration:45}));assert.equal(nextProjectTask(p).label,'Ajustar la duración');});
test('una pieza gráfica silenciosa puede pasar a revisión sin exigir pistas de audio ni consumir servicios',()=>{const p=project();p.scenes[0].narration='';const task=nextProjectTask(p);assert.equal(task.view,'preview');assert.equal(p.audio,undefined);});
