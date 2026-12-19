export const ART_OPTIONS = {
  look:['Fotografía realista','Realismo cinematográfico','Ilustración editorial','Render 3D estilizado'],
  lighting:['Luz natural lateral suave','Hora dorada a contraluz','Estudio con luz difusa','Luz dramática de bajo contraste','Neón nocturno'],
  focus:['Sujeto nítido, fondo desenfocado','Enfoque profundo en toda la escena','Foco selectivo en un detalle'],
  lens:['35 mm · Contexto y entorno','50 mm · Perspectiva natural','85 mm · Retrato y detalle'],
  framing:['Plano general','Plano medio','Primer plano','Plano detalle'],
  movement:['Acercamiento suave','Desplazamiento lateral','Sin movimiento']
};
export function artSettings(scene) {return {look:ART_OPTIONS.look[1],lighting:scene.light || ART_OPTIONS.lighting[0],focus:ART_OPTIONS.focus[0],lens:ART_OPTIONS.lens[1],framing:scene.camera || ART_OPTIONS.framing[1],movement:ART_OPTIONS.movement[0],prompt:'',avoid:'Texto incrustado, marcas de agua, anatomía incoherente, objetos deformados.',assetId:'',fileName:'',positionX:50,positionY:50,provider:'api',...scene.art,provider:scene.art?.provider==='gemini'?'gemini':'api'};}
export function validArt(a) {
  return a===undefined || Boolean(a && ['look','lighting','focus','lens','framing','movement','prompt','avoid','assetId','fileName'].every(k=>typeof a[k]==='string' && a[k].length <= (['prompt','avoid'].includes(k)?6000:500)) && ['positionX','positionY'].every(k=>Number.isFinite(a[k])&&a[k]>=0&&a[k]<=100) && ['local','api','gemini'].includes(a.provider));
}
export function imageInput(scene,project) {
  const a=artSettings(scene);
  return {subject:scene.subject || scene.title,action:scene.action,look:a.look,lighting:a.lighting,focus:a.focus,lens:a.lens,framing:a.framing,format:project.format,avoid:a.avoid};
}
export function validImageInput(i) {return i && ['subject','action','look','lighting','focus','lens','framing','avoid'].every(k=>typeof i[k]==='string'&&i[k].length<=6000) && i.subject.trim().length>0 && ['16:9','9:16'].includes(i.format) && JSON.stringify(i).length<=12000;}
export function imagePrompt(input) {
  return `Crea una imagen para una escena audiovisual.\nSujeto: ${input.subject}.\nAcción o situación: ${input.action || 'Composición estática con intención narrativa'}.\nTratamiento: ${input.look}.\nLuz: ${input.lighting}.\nEncuadre: ${input.framing}. Óptica de referencia: ${input.lens}.\nFoco: ${input.focus}.\nComposición ${input.format==='16:9'?'horizontal 16:9':'vertical 9:16'}; deja espacio negativo para títulos y margen inferior para subtítulos.\nMantén coherencia de materiales, sombras y perspectiva. Sin texto ni logotipos añadidos.\nEvitar: ${input.avoid}`;
}
export const IMAGE_DIRECTION_SCHEMA={type:'object',additionalProperties:false,required:['prompt','avoid','notes'],properties:{prompt:{type:'string',minLength:20,maxLength:6000},avoid:{type:'string',maxLength:2000},notes:{type:'string',maxLength:1500}}};
export function validateImageDirection(p) {
  if(!p || typeof p.prompt!=='string' || p.prompt.trim().length<20 || p.prompt.length>6000 || typeof p.avoid!=='string' || p.avoid.length>2000 || typeof p.notes!=='string' || p.notes.length>1500)throw new Error('El modelo no devolvió una dirección visual válida.');
  return {prompt:p.prompt,avoid:p.avoid,notes:p.notes};
}
