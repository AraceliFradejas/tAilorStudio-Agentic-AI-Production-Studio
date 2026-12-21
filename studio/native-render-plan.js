import {exportPlan} from './export-plan.js';
import {artSettings} from './art.js';
import {defaultAudio} from './audio.js';
export function nativeRenderPlan(project){
 const draft=exportPlan(project);if(project.scenes.length>12 || draft.scenes.some(s=>s.visual.template!=='image'))throw new Error('El MP4 HD admite hasta doce escenas con imagen o clip. Usa el borrador WebM para otras composiciones.');
 const width=project.format==='9:16'?1080:1920,height=project.format==='9:16'?1920:1080,fps=24;let elapsed=0,previous=0;
 const scenes=draft.scenes.map(entry=>{elapsed+=entry.scene.duration;const end=Math.round(elapsed*fps),frames=end-previous;previous=end;return {...entry,art:artSettings(entry.scene),frames,duration:frames/fps};});
 return {width,height,fps,frames:previous,duration:previous/fps,scenes,audio:project.audio || defaultAudio()};
}
