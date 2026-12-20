import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateAudioInput,audioCents,audioPayload,narrationText} from '../studio/audio-generation.js';
import {defaultAudio,validAudio} from '../studio/audio.js';
import {runAudio,audioFormat,submitAudio} from '../scripts/audio-provider.mjs';
import {withRunwayReservation,runwaySpend} from '../scripts/runway-ledger.mjs';
const input={kind:'voice',projectId:'test-project',text:'Hola. Una historia por contar.',voice:'Claudia',language:'es',speed:1,confirmCost:true};
const id='22222222-2222-4222-8222-222222222222';

test('la voz requiere aprobación y limita texto, voz, idioma y velocidad',()=>{
 for(const body of [{...input,confirmCost:false},{...input,text:'x'.repeat(2501)},{...input,voice:'../secret'},{...input,language:'zz'},{...input,speed:9}])assert.throws(()=>validateAudioInput(body));
 assert.equal(validateAudioInput(input).text,input.text);
 assert.equal(narrationText({scenes:[{narration:' Hola '},{narration:''},{narration:'Adiós.'}]}),'Hola\n\nAdiós.');
});
test('el contrato musical exige duración y fuerza instrumental sin aceptar opciones externas',()=>{
 const body={kind:'music',projectId:'test-project',text:'Warm piano and soft textures.',duration:30,confirmCost:true,instrumental:false,url:'https://example.com'};
 const normalized=validateAudioInput(body),payload=audioPayload(normalized);
 assert.deepEqual(payload,{model:'eleven_music_v2_5',promptText:body.text,duration:30,instrumental:true});assert.equal(audioCents(normalized),10);
 for(const duration of [0,2,121,NaN])assert.throws(()=>validateAudioInput({...body,duration}));
});
test('la reserva de voz usa caracteres y redondea créditos sin depender del cliente',()=>{
 assert.equal(audioCents(input),1);assert.equal(audioCents({...input,text:'a'.repeat(1000)}),3);assert.equal(audioCents({...input,text:'a'.repeat(2500)}),8);
 assert.deepEqual(audioPayload(validateAudioInput(input)),{model:'eleven_v4_turbo',promptText:input.text,voice:{type:'runway-preset',presetId:'Claudia'},languageCode:'es',speed:1});
});
test('la tarea se guarda antes de consultar y no se vuelve a enviar al obtener el audio',async()=>{
 let calls=0,saved=false;const job={...validateAudioInput(input)};
 const bytes=await runAudio(job,async job=>{saved=job.externalId===id;},{key:'test',sleep:async()=>{},fetcher:async(url,options)=>{
  calls++;if(calls===1){assert.equal(url,'https://api.dev.runwayml.com/v1/text_to_speech');assert.equal(options.method,'POST');return {ok:true,json:async()=>({id})};}
  if(calls===2){assert.ok(saved);return {ok:true,json:async()=>({status:'SUCCEEDED',output:['https://example.com/audio.mp3']})};}
  return {ok:true,body:[Buffer.from('ID3test-audio')]};
 }});
 assert.equal(calls,3);assert.equal(job.extension,'mp3');assert.equal(bytes.subarray(0,3).toString(),'ID3');
});
test('un envío ambiguo no produce otro cargo y una salida insegura no se descarga',async()=>{
 let calls=0;await assert.rejects(runAudio(input,async()=>{},{fetcher:async()=>{calls++;throw Error('timeout');}}));assert.equal(calls,1);
 calls=0;await assert.rejects(runAudio(input,async()=>{},{sleep:async()=>{},fetcher:async()=>{calls++;return calls===1?{ok:true,json:async()=>({id})}:{ok:true,json:async()=>({status:'SUCCEEDED',output:['file:///etc/passwd']})};}}),/Salida de audio/);assert.equal(calls,2);
});
test('un presupuesto de audio a cero bloquea antes de llamar a la API',async()=>{
 const keys=['RUNWAY_API_KEY','AUDIO_TOTAL_LIMIT_USD','AUDIO_PROJECT_LIMIT_USD'],before=keys.map(k=>process.env[k]),previousFetch=globalThis.fetch;let calls=0;
 try{process.env.RUNWAY_API_KEY='test';process.env.AUDIO_TOTAL_LIMIT_USD='0';process.env.AUDIO_PROJECT_LIMIT_USD='0';globalThis.fetch=async()=>{calls++;throw Error('unexpected');};await assert.rejects(submitAudio(input),error=>error.status===409);assert.equal(calls,0);}
 finally{keys.forEach((k,i)=>{if(before[i]===undefined)delete process.env[k];else process.env[k]=before[i];});globalThis.fetch=previousFetch;}
});
test('las reservas de vídeo y audio se suman sin duplicar variantes y fallan ante un registro ilegible',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'tailorstudio-audio-ledger-')),root=pathToFileURL(dir+'/');
 try{
  const jobs=[{provider:'runway-comparison',projectId:'a',reservedCents:85},{provider:'runway',projectId:'a',estimatedCents:60},{provider:'runway-audio',projectId:'a',reservedCents:5},{provider:'runway-audio',projectId:'b',reservedCents:3}];
  for(let i=0;i<jobs.length;i++)await writeFile(join(dir,`${i}`.repeat(8)+'-0000-4000-8000-000000000000.json'),JSON.stringify(jobs[i]));
  assert.equal(await runwaySpend(undefined,{roots:[root]}),93);assert.equal(await runwaySpend('a',{roots:[root]}),90);assert.equal(await runwaySpend(undefined,{roots:[root],audioOnly:true}),8);
  await writeFile(join(dir,'aaaaaaaa-0000-4000-8000-000000000000.json'),'{');await assert.rejects(runwaySpend(undefined,{roots:[root]}),error=>error.status===503);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('dos reservas simultáneas no leen el mismo saldo libre',async()=>{
 let spent=0;const reserve=()=>withRunwayReservation(async()=>{if(spent+8>10)throw Error('budget');await new Promise(r=>setImmediate(r));spent+=8;});
 const results=await Promise.allSettled([reserve(),reserve()]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(spent,8);
});
test('los proyectos antiguos siguen siendo válidos y las referencias de audio son UUID',()=>{
 assert.ok(validAudio(defaultAudio()));assert.ok(validAudio({...defaultAudio(),voiceJobId:id}));assert.equal(validAudio({...defaultAudio(),musicJobId:'../../file'}),false);
 assert.throws(()=>audioFormat(Buffer.from('not an audio')));
});
