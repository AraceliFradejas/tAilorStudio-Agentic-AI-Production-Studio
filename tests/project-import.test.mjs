import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoProject} from '../studio/model.js';
import {importProject} from '../studio/project-import.js';
test('importa una copia independiente y conserva contenido y referencias de medios',()=>{
 const p=demoProject();p.audio={musicVolume:.2,voiceVolume:1,fade:1,loop:true,duck:true,source:'Runway',prompt:'',voiceJobId:'e9877982-d68d-4399-998a-6f4c961af3c5'};
 const result=importProject(JSON.stringify({schemaVersion:'studio-project/1',project:p}));assert.notEqual(result.id,p.id);assert.notEqual(result.scenes[0].id,p.scenes[0].id);assert.deepEqual(result.audio,p.audio);assert.equal(result.scenes[0].narration,p.scenes[0].narration);
});
test('rechaza archivos grandes, JSON incompatible y referencias de vídeo inseguras',()=>{
 for(const text of ['x'.repeat(250001),'bad','{}','{"schemaVersion":"other"}'])assert.throws(()=>importProject(text));
 const p=demoProject();p.scenes[0].art={look:'',lighting:'',focus:'',lens:'',framing:'',movement:'',prompt:'',avoid:'',assetId:'',fileName:'',positionX:50,positionY:50,provider:'api',videoJobId:'../../.env'};
 assert.throws(()=>importProject(JSON.stringify({schemaVersion:'studio-project/1',project:p})),/vídeo inválida/);
});
