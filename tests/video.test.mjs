import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateVideoRequest,buildVideoWorkflow,getVideoJob,inspectVideoProvider} from '../scripts/video-provider.mjs';
import {sourceImageJob,videoTime} from '../studio/video.js';
const id='746c2fec-7c73-46ac-affa-2319abb6bb98';
test('la fuente se obtiene de la imagen aplicada y no del último candidato generado',()=>{
 assert.equal(sourceImageJob({art:{fileName:`scene-${id}.png`,jobId:'otro-candidato'}}),id);
 assert.equal(sourceImageJob({art:{fileName:'foto-importada.png',jobId:id}}),null);
});
test('el flujo utiliza la imagen y un modelo temporal con movimiento configurable',()=>{
 const sutil=buildVideoWorkflow('source.png','svd.safetensors','sutil',42);
 const moderado=buildVideoWorkflow('source.png','svd.safetensors','moderado',42);
 assert.equal(sutil['2'].inputs.image,'source.png');assert.equal(sutil['1'].class_type,'ImageOnlyCheckpointLoader');assert.equal(sutil['3'].inputs.video_frames,14);assert.ok(sutil['3'].inputs.motion_bucket_id<moderado['3'].inputs.motion_bucket_id);assert.equal(sutil['5'].inputs.seed,42);
});
test('no se aceptan rutas o movimientos arbitrarios',async()=>{
 assert.throws(()=>validateVideoRequest({sourceImageJobId:'../../.env',motion:'sutil',format:'16:9'}));
 assert.throws(()=>validateVideoRequest({sourceImageJobId:id,motion:'arbitrario',format:'16:9'}));
 assert.equal(validateVideoRequest({sourceImageJobId:id,motion:'sutil',format:'16:9'}).sourceImageJobId,id);
 await assert.rejects(getVideoJob('../../.env'));
});
test('detección de vídeo no confunde el modelo SDXL de imágenes con SVD',async()=>{
 const status=await inspectVideoProvider(async()=>({ok:true,json:async()=>({ImageOnlyCheckpointLoader:{input:{required:{ckpt_name:[['sd_xl_base_1.0.safetensors','svd.safetensors']]}}}})}),{ENABLE_LOCAL_GENERATION:'true'});
 assert.deepEqual(status.models,['svd.safetensors']);assert.equal(status.ready,true);
});
test('el tiempo del vídeo permanece dentro del clip al buscar en la composición',()=>{
 assert.equal(videoTime(-1,2.333),0);assert.equal(videoTime(.5,2),1);assert.ok(videoTime(1,2.333)<2.333);
});

test('la reproducción permite solicitudes parciales de MP4 para buscar tiempos',async()=>{
 const {mediaRange}=await import('../scripts/media-range.mjs');
 assert.deepEqual(mediaRange('bytes=10-19',100),{status:206,start:10,end:19});
 assert.deepEqual(mediaRange('bytes=-20',100),{status:206,start:80,end:99});
 assert.deepEqual(mediaRange('bytes=90-',100),{status:206,start:90,end:99});
 assert.equal(mediaRange('bytes=200-',100).status,416);assert.equal(mediaRange('bytes=10-5',100).status,416);
});
