import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoProject, createProject, isProject, loadProjects, totalDuration, sceneAt } from '../studio/model.js';
test('la línea temporal cambia de escena en el límite y acaba en la última', () => {
 const p=demoProject(); assert.equal(totalDuration(p),15);
 assert.deepEqual(sceneAt(p,0),{index:0,progress:0});
 assert.deepEqual(sceneAt(p,5),{index:1,progress:0});
 assert.deepEqual(sceneAt(p,15),{index:2,progress:1});
});
test('recupera un proyecto guardado sin perder sus campos', () => {
 const p=createProject();p.name='Una historia';p.scenes[0].subject='Tarjeta';
 const loaded=loadProjects({getItem:()=>JSON.stringify([p])});assert.deepEqual(loaded,[p]);
 assert.equal(isProject(loaded[0]),true);
});
test('rechaza datos incompatibles y duraciones inválidas', () => {
 const p=demoProject();p.scenes[0].duration=-5;
 assert.equal(isProject(p),false);
 assert.throws(()=>loadProjects({getItem:()=>JSON.stringify([p])}));
 assert.throws(()=>loadProjects({getItem:()=>'{broken'}));
});
test('el ejemplo se crea solo cuando no hay datos guardados',()=>{
 assert.equal(loadProjects({getItem:()=>null}).length,1);
 assert.deepEqual(loadProjects({getItem:()=> '[]'}),[]);
});

test('ajustes de audio son opcionales para proyectos existentes y se conservan al guardar', async()=>{
 const {defaultAudio}=await import('../studio/audio.js');const p=demoProject();
 assert.equal(isProject(p),true);p.audio=defaultAudio();assert.equal(isProject(p),true);
 assert.deepEqual(loadProjects({getItem:()=>JSON.stringify([p])})[0].audio,p.audio);
 p.audio.musicVolume=2;assert.equal(isProject(p),false);
});
test('música aplica fundidos y baja volumen solo con voz activa',async()=>{
 const {musicGain,defaultAudio}=await import('../studio/audio.js');const a=defaultAudio();
 assert.equal(musicGain(a,0,15,false),0);
 assert.equal(musicGain(a,5,15,false),.2);
 assert.equal(musicGain(a,5,15,true),.2*.35);
 assert.equal(musicGain(a,15,15,false),0);
 a.fade=0;a.duck=false;assert.equal(musicGain(a,0,15,true),.2);
});
