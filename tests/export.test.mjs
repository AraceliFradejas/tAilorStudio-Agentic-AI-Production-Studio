import {test} from 'node:test';
import assert from 'node:assert/strict';
import {artSettings} from '../studio/art.js';
import {demoProject} from '../studio/model.js';
import {exportPlan,coverRect,exportFrame} from '../studio/export-plan.js';

test('la exportación conserva el proyecto y usa formato y duración completos',()=>{
 const p=demoProject(),before=JSON.stringify(p),plan=exportPlan(p);
 assert.equal(plan.duration,15);assert.equal(plan.width,1280);assert.equal(plan.height,720);assert.equal(JSON.stringify(p),before);
 p.format='9:16';assert.deepEqual([exportPlan(p).width,exportPlan(p).height],[720,1280]);
});
test('el borrador impide escenas sin imagen y no convierte referencias inválidas en rutas',()=>{
 const p=demoProject();p.scenes[0].visual={template:'image',palette:'sage',items:['a','b','c']};
 assert.throws(()=>exportPlan(p),/Añade una imagen/);
 p.scenes[0].art={...artSettings(p.scenes[0]),videoJobId:'../../.env'};assert.throws(()=>exportPlan(p),/referencia de vídeo inválida/);
});
test('el límite de exportación se aplica antes de cargar recursos o grabar',()=>{
 const p=demoProject();p.scenes.forEach(s=>s.duration=60);assert.throws(()=>exportPlan(p),/120 segundos/);
 p.scenes[0].duration=0;assert.throws(()=>exportPlan(p),/no es válido/);
});
test('los fotogramas cambian de escena en los límites y terminan en la última',()=>{
 const p=demoProject();assert.equal(exportFrame(p,4.99).index,0);assert.equal(exportFrame(p,5).index,1);
 assert.deepEqual(exportFrame(p,99),{index:2,progress:1,time:15});assert.equal(exportFrame(p,-1).time,0);
});
test('el encuadre cubre el lienzo sin deformar y respeta el punto de interés',()=>{
 const center=coverRect(1536,1024,1280,720,50,50),top=coverRect(1536,1024,1280,720,50,0),zoom=coverRect(1536,1024,1280,720,50,50,1.08);
 assert.equal(center.width,1280);assert.ok(center.height>=720);assert.equal(center.width/center.height,1.5);
 assert.ok(center.y<0);assert.equal(Math.abs(top.y),0);assert.ok(zoom.width>center.width);
});
