import {generationAttribution} from './generation-attribution.js';
export const VOICES=['Claudia','Maya','Serene','Noah','Rachel','Elias'];
export const VOICE_MODEL='eleven_v4_turbo',MUSIC_MODEL='eleven_music_v2_5';
export function narrationText(project){return project.scenes.map(s=>s.narration.trim()).filter(Boolean).join('\n\n');}
export function validateAudioInput(body){
 if(!body || body.confirmCost!==true || !['voice','music'].includes(body.kind) || typeof body.projectId!=='string' || !/^[\w-]{1,100}$/.test(body.projectId) || typeof body.text!=='string' || !body.text.trim())throw new Error('Revisa el texto y confirma el coste del audio.');
 const text=body.text.trim(),attribution=generationAttribution(body.attribution,{projectId:body.projectId,audio:true});
 if(body.kind==='voice'){
  if(text.length>2500 || !VOICES.includes(body.voice) || !['es','en'].includes(body.language) || ![.9,1,1.1].includes(body.speed))throw new Error('Revisa voz, idioma, velocidad y texto (máximo 2500 caracteres).');
  return {...attribution,kind:'voice',projectId:body.projectId,text,voice:body.voice,language:body.language,speed:body.speed,model:VOICE_MODEL};
 }
 if(text.length>4100 || !Number.isInteger(body.duration) || body.duration<3 || body.duration>120)throw new Error('Revisa la dirección musical y la duración (3–120 segundos).');
 return {...attribution,kind:'music',projectId:body.projectId,text,duration:body.duration,model:MUSIC_MODEL};
}
export function audioCents(input){return input.kind==='voice'?Math.max(1,Math.ceil(input.text.length*3/1000)):Math.max(1,Math.ceil(input.duration*196/600));}
export function audioPayload(input){return input.kind==='voice'?{model:VOICE_MODEL,promptText:input.text,voice:{type:'runway-preset',presetId:input.voice},languageCode:input.language,speed:input.speed}:{model:MUSIC_MODEL,promptText:input.text,duration:input.duration,instrumental:true};}
