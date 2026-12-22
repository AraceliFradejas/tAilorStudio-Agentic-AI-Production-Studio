import {artSettings} from './art.js';
import {visualSettings} from './motion.js';
import {sourceImageJob} from './video.js';
import {sceneReferences} from './visual-references.js';
export const REVIEW_CHECKS=['identity','composition','motion','joins'];
const record=v=>v && typeof v==='object' && !Array.isArray(v);
const only=(v,keys)=>record(v) && Object.keys(v).every(k=>keys.includes(k));
export function validShotReview(r){
 return r===undefined || Boolean(only(r,['version','basis','decision','checks','notes','reviewedAt']) && r.version==='shot-review/1' && typeof r.basis==='string' && r.basis.length>0 && r.basis.length<=30000 && ['accepted','changes'].includes(r.decision) && only(r.checks,REVIEW_CHECKS) && REVIEW_CHECKS.every(k=>typeof r.checks[k]==='boolean') && typeof r.notes==='string' && r.notes.length<=1000 && (r.decision!=='changes' || r.notes.trim()) && (r.decision!=='accepted' || REVIEW_CHECKS.every(k=>r.checks[k])) && typeof r.reviewedAt==='string' && Number.isFinite(Date.parse(r.reviewedAt)));
}
function snapshot(p,s,i){
 if(!s)return null;const a=artSettings(s);
 return {title:s.title,narration:s.narration,duration:s.duration,direction:[s.subject,s.action,s.style,s.camera,s.light],visual:visualSettings(s,i),photography:[a.look,a.lighting,a.focus,a.lens,a.framing,a.movement],art:{assetId:a.assetId,fileName:a.fileName,videoJobId:a.videoJobId || '',positionX:a.positionX,positionY:a.positionY},references:sceneReferences(p,s).map(r=>({id:r.id,version:r.version,name:r.name,description:r.description}))};
}
export function shotReviewBasis(p,index){
 if(!Number.isInteger(index) || !p.scenes[index])throw new Error('No se encuentra el plano para revisar.');
 const basis=JSON.stringify({format:p.format,shot:snapshot(p,p.scenes[index],index),previous:snapshot(p,p.scenes[index-1],index-1),next:snapshot(p,p.scenes[index+1],index+1)});
 if(basis.length>30000)throw new Error('La dirección es demasiado extensa para guardar esta revisión.');return basis;
}
export function shotReviewState(p,index){
 const r=p.scenes[index]?.review;if(!r)return {status:'pending'};
 try{return {status:r.basis===shotReviewBasis(p,index)?r.decision:'stale',review:r};}catch{return {status:'stale',review:r};}
}
export function hasShotMedia(s){return Boolean(s?.art?.videoJobId || s?.art?.assetId || sourceImageJob(s || {}));}
export function saveShotReview(p,sceneId,input,expectedBasis){
 const index=p.scenes.findIndex(s=>s.id===sceneId);if(index<0)throw new Error('No se encuentra el plano para revisar.');
 const basis=shotReviewBasis(p,index);if(basis!==expectedBasis)throw new Error('El plano o sus vecinos han cambiado. Reabre la revisión.');
 if(!only(input,['decision','checks','notes']))throw new Error('Revisa la decisión, las comprobaciones y las notas.');
 const review={...input,version:'shot-review/1',basis,reviewedAt:new Date().toISOString()};
 if(!validShotReview(review))throw new Error('Revisa la decisión, las comprobaciones y las notas.');
 if(review.decision==='accepted' && !hasShotMedia(p.scenes[index]))throw new Error('Aplica una imagen o un clip antes de aceptar el plano.');
 const copy=structuredClone(p);copy.scenes[index].review=structuredClone(review);copy.updatedAt=review.reviewedAt;return copy;
}
export function reviewSummary(p){
 const states=p.scenes.map((_,i)=>shotReviewState(p,i));return {total:states.length,accepted:states.filter(s=>s.status==='accepted').length,changes:states.filter(s=>s.status==='changes').length,stale:states.filter(s=>s.status==='stale').length,pending:states.filter(s=>s.status==='pending').length};
}
