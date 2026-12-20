import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateWebm,validateProbe,mp4Arguments,convertWebm} from '../scripts/export-mp4.mjs';
const probe=()=>({format:{format_name:'matroska,webm'},streams:[{codec_type:'video',codec_name:'vp9',width:1280,height:720},{codec_type:'audio',codec_name:'opus'}],packets:[{pts_time:'0',duration_time:'.04'},{pts_time:'9.96',duration_time:'.04'}]});

test('la conversión rechaza tipos falsos y datos demasiado cortos',()=>{
 assert.throws(()=>validateWebm(Buffer.alloc(31)),error=>error.status===413);
 assert.throws(()=>validateWebm(Buffer.alloc(40)),error=>error.status===415);
 const bytes=Buffer.alloc(40);Buffer.from([0x1a,0x45,0xdf,0xa3]).copy(bytes);assert.doesNotThrow(()=>validateWebm(bytes));
});
test('verifica la duración real por paquetes aunque WebM no tenga duración en cabecera',()=>{
 assert.deepEqual(validateProbe(probe()),{width:1280,height:720,duration:10,audio:true});
 const long=probe();long.packets[1].pts_time='121';assert.throws(()=>validateProbe(long),error=>error.status===422);
 const invalid=probe();invalid.packets[0].pts_time='N/A';assert.throws(()=>validateProbe(invalid),error=>error.status===422);
});
test('rechaza pistas extra, códecs inesperados y vídeo mayor que 720p',()=>{
 const large=probe();large.streams[0].width=1920;assert.throws(()=>validateProbe(large));
 const extra=probe();extra.streams.push({codec_type:'attachment'});assert.throws(()=>validateProbe(extra));
 const codec=probe();codec.streams[1].codec_name='pcm_s16le';assert.throws(()=>validateProbe(codec));
 const vertical=probe();Object.assign(vertical.streams[0],{width:720,height:1280});assert.equal(validateProbe(vertical).height,1280);
});
test('el comando limita protocolos y recursos y prepara un MP4 sin metadatos de origen',()=>{
 const args=mp4Arguments('/tmp/input.webm','/tmp/output.mp4');
 assert.equal(args[args.indexOf('-protocol_whitelist')+1],'file,pipe');assert.equal(args[args.indexOf('-t')+1],'120');
 assert.equal(args[args.indexOf('-map_metadata')+1],'-1');assert.ok(args.includes('+faststart'));assert.ok(args.includes('libx264'));assert.ok(args.includes('aac'));
 assert.equal(args.at(-1),'/tmp/output.mp4');
});
const ffmpegAvailable=spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status===0 && spawnSync('ffprobe',['-version'],{stdio:'ignore'}).status===0;
test('convierte un WebM real con audio y entrega MP4 H.264/AAC con duración e índice',{skip:!ffmpegAvailable,timeout:30000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),'tailorstudio-mp4-test-'));
 try{
  const input=join(dir,'source.webm'),output=join(dir,'result.mp4');
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=128x72:rate=24:duration=1','-f','lavfi','-i','sine=frequency=440:duration=1','-c:v','libvpx-vp9','-c:a','libopus','-shortest',input],{timeout:10000});
  const bytes=await readFile(input),controller=new AbortController();controller.abort();
  await assert.rejects(convertWebm(bytes,{signal:controller.signal}),error=>error.status===499);
  const result=await convertWebm(bytes);await writeFile(output,result);
  const data=JSON.parse(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height:format=duration','-of','json',output],{encoding:'utf8'}));
  assert.ok(data.streams.some(s=>s.codec_name==='h264'));assert.ok(data.streams.some(s=>s.codec_name==='aac'));assert.ok(Number(data.format.duration)>.9 && Number(data.format.duration)<1.3);
  assert.ok(result.indexOf(Buffer.from('moov'))<result.indexOf(Buffer.from('mdat')));
 }finally{await rm(dir,{recursive:true,force:true});}
});
