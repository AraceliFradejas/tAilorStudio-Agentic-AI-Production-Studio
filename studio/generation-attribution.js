const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
// Local provenance only: never a permission check or a provider payload.
export function generationAttribution(value,{projectId,sceneRequired=false,audio=false}={}){
 if(value===undefined)return {};
 if(!value || typeof value!=='object' || Array.isArray(value) || Object.keys(value).some(k=>!['version','projectId','sceneId'].includes(k)) || value.version!=='manual-attribution/1' || !uuid.test(value.projectId || '') || (projectId!==undefined && value.projectId!==projectId) || (sceneRequired && !uuid.test(value.sceneId || '')) || (value.sceneId!==undefined && (!uuid.test(value.sceneId) || audio)))throw new Error('Revisa la atribución del trabajo al proyecto y al plano.');
 return {attribution:{version:'manual-attribution/1',projectId:value.projectId,...(value.sceneId?{sceneId:value.sceneId}:{})}};
}
