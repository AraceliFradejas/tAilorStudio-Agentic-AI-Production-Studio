import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject,isProject} from '../studio/model.js';
import {artSettings} from '../studio/art.js';
import {defaultAudio} from '../studio/audio.js';
import {planSceneRevision,createSceneRevision} from '../studio/scene-revision.js';
import {importProject} from '../studio/project-import.js';
const image='e9877982-d68d-4399-998a-6f4c961af3c5',video='a9877982-d68d-4399-998a-6f4c961af3c5';
function fixture(){const p=demoProject();p.scenes.forEach(s=>s.art={...artSettings(s),assetId:'local-image',fileName:`scene-${image}.png`,jobId:image,videoJobId:video,videoTaskId:video,prompt:'Old custom prompt'});p.audio={...defaultAudio(),voiceJobId:image,musicJobId:video};p.production={sourceRunId:'run',reviewedStages:['brief','script','visual']};return p;}
test('una corrección de luz separa solo los medios del plano y conserva fuentes, narración, música y duración',()=>{
 const p=fixture(),before=structuredClone(p),plan=planSceneRevision(p,p.scenes[1].id,{light:'Luz azul desde la ventana'});
 assert.deepEqual(plan.impact,{image:true,video:true,preservedScenes:2});
 const copy=createSceneRevision(p,plan);assert.deepEqual(p,before);assert.ok(isProject(copy));assert.notEqual(copy.id,p.id);
 for(const i of [0,2]){const {id,...a}=copy.scenes[i],{id:old,...b}=p.scenes[i];assert.notEqual(id,old);assert.deepEqual(a,b);}
 assert.deepEqual(copy.audio,p.audio);assert.equal(copy.scenes[1].duration,p.scenes[1].duration);assert.equal(copy.scenes[1].narration,p.scenes[1].narration);
 assert.equal(copy.scenes[1].art.assetId,'');assert.equal(copy.scenes[1].art.jobId,undefined);assert.equal(copy.scenes[1].art.videoJobId,undefined);assert.equal(copy.scenes[1].art.videoTaskId,undefined);
 assert.equal(copy.scenes[1].art.lighting,'Luz azul desde la ventana');assert.match(copy.scenes[1].art.prompt,/Luz azul desde la ventana/);assert.notEqual(copy.scenes[1].art.prompt,'Old custom prompt');
 assert.equal(copy.production,undefined);assert.equal(copy.sceneRevision.sourceProjectId,p.id);assert.equal(copy.sceneRevision.sceneId,copy.scenes[1].id);
 const restored=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:copy}));assert.deepEqual(restored.audio,copy.audio);assert.equal(restored.sceneRevision.sourceProjectId,p.id);assert.equal(restored.sceneRevision.sceneId,restored.scenes[1].id);
});
test('rechaza una revisión obsoleta, campos ajenos, valores inválidos y cambios vacíos',()=>{
 const p=fixture(),id=p.scenes[0].id,plan=planSceneRevision(p,id,{action:'Se vuelve lentamente'});
 p.scenes[2].narration+=' Cambio concurrente';assert.throws(()=>createSceneRevision(p,plan),/ha cambiado/);
 for(const changes of [{narration:'otra voz'},{duration:9},{light:32},{light:'x'.repeat(501)},{action:'x'.repeat(3001)},JSON.parse('{"__proto__":"bad"}')])assert.throws(()=>planSceneRevision(p,id,changes),/campos/);
 assert.throws(()=>planSceneRevision(p,id,{light:p.scenes[0].light}),/al menos/);
 assert.throws(()=>planSceneRevision(p,'missing',{light:'azul'}),/campos/);
});
test('la copia sin medios compone la dirección efectiva y no copia aprobaciones',()=>{
 const p=demoProject(),plan=planSceneRevision(p,p.scenes[0].id,{subject:'Una estrella',camera:'Plano detalle',style:'Fantasía tangible'}),copy=createSceneRevision(p,plan,{suffix:'Revision'});
 assert.equal(plan.impact.image,false);assert.equal(plan.impact.video,false);assert.equal(copy.scenes[0].art.framing,'Plano detalle');assert.equal(copy.scenes[0].art.look,'Fantasía tangible');assert.match(copy.scenes[0].art.prompt,/Una estrella/);assert.match(copy.name,/Revision$/);
 assert.equal(copy.production,undefined);assert.ok(isProject(copy));
});

test('la revisión detecta imágenes recuperables por nombre aunque no haya jobId separado',()=>{
 const p=demoProject();p.scenes[0].art={...artSettings(p.scenes[0]),fileName:`scene-${image}.png`};
 const plan=planSceneRevision(p,p.scenes[0].id,{light:'Luz de atardecer'});
 assert.equal(plan.impact.image,true);assert.equal(createSceneRevision(p,plan).scenes[0].art.fileName,'');
});
