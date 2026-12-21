import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createChristmasMontage} from '../scripts/christmas-montage.mjs';

test('el montaje exige recursos completos y no deja bloqueada una preparación rechazada',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'tailor-film-'));t.after(()=>rm(directory,{recursive:true,force:true}));
 const montage=createChristmasMontage({directory,outputRoot:directory,project:{},jobs:()=>[]});
 assert.equal(await montage.status(),null);
 await assert.rejects(montage.render(),/Falta completar pilot/);
 await assert.rejects(montage.render(),/Falta completar pilot/);
 assert.equal(await montage.status(),null);
});
test('un montaje completado conserva el resultado y no vuelve a componer al pulsar otra vez',async t=>{
 const directory=await mkdtemp(join(tmpdir(),'tailor-film-'));t.after(()=>rm(directory,{recursive:true,force:true}));
 const original={id:crypto.randomUUID(),state:'completed',duration:60};await writeFile(join(directory,'montage.json'),JSON.stringify(original));
 const montage=createChristmasMontage({directory,outputRoot:directory,project:{},jobs:()=>{throw Error('No debe leer ni generar recursos');}});
 assert.deepEqual(await montage.render(),original);
 await montage.idle();
});
test('el proyecto del montaje conserva los medios y se puede importar como copia compatible',async()=>{
 const {readFile}=await import('node:fs/promises');const {christmasMontageProject}=await import('../scripts/christmas-montage.mjs');const {importProject}=await import('../studio/project-import.js');const {nativeRenderPlan}=await import('../studio/native-render-plan.js');
 const {project}=JSON.parse(await readFile(new URL('../docs/creative/teaser-navidad-2026.project.json',import.meta.url)));const original=JSON.stringify(project),clips=Array.from({length:8},()=>({id:crypto.randomUUID()})),images=Array.from({length:8},()=>({id:crypto.randomUUID()}));
 const p=christmasMontageProject(project,clips,images,crypto.randomUUID(),crypto.randomUUID());
 const plan=nativeRenderPlan(p);assert.equal(plan.frames,1440);assert.equal(plan.duration,60);assert.equal(p.scenes[7].narration.endsWith('sea el tuyo.'),true);assert.equal(plan.scenes[7].videoId,clips[7].id);assert.equal(plan.scenes[0].imageJob,images[0].id);assert.equal(JSON.stringify(project),original);
 const copy=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:p}));assert.notEqual(copy.id,p.id);assert.equal(copy.audio.voiceJobId,p.audio.voiceJobId);assert.equal(copy.scenes[7].art.videoJobId,p.scenes[7].art.videoJobId);
});
