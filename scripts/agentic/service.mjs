import {fileURLToPath} from 'node:url';
import {createAgenticEngine} from './engine.mjs';
import {ApiError} from '../briefing-api.mjs';
import {createProject,newScene} from '../../studio/model.js';
import {defaultAudio} from '../../studio/audio.js';
import {artSettings} from '../../studio/art.js';
import {STAGES,POLICY_VERSION} from './contracts.mjs';
let engine;
export async function initializeAgentic(){engine=await createAgenticEngine({directory:fileURLToPath(new URL('../../outputs/agentic/',import.meta.url))});}
export function agenticEngine(){if(!engine)throw new ApiError(503,'El motor agéntico no está disponible.');return engine;}
export function proposalProject(run){
 if(run.status!=='completed' || run.policyVersion!==POLICY_VERSION || STAGES.some(s=>!run.artifacts[s] || run.approvals[s]!==run.artifacts[s].version))throw new ApiError(409,'Faltan etapas revisadas para crear el proyecto.');
 const script=run.artifacts.script.value,visual=run.artifacts.visual.value,p=createProject();
 Object.assign(p,{name:script.name,objective:script.objective,audience:script.audience,locale:run.locale,format:run.format,audio:{...defaultAudio(),prompt:script.musicPrompt},scenes:script.scenes.map((s,i)=>{
  const scene={...newScene(),...s},shot=visual.shots[i];scene.style=visual.style;scene.camera=shot.camera;scene.light=shot.light;scene.art={...artSettings(scene),prompt:shot.prompt,avoid:shot.avoid};return scene;
 }),production:{sourceRunId:run.id,policyVersion:run.policyVersion,reviewedStages:STAGES}});
 return {schemaVersion:'studio-project/1',project:p};
}
