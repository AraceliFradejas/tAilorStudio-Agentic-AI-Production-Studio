const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={name:'Nombre',objective:'Objetivo',audience:'Público',tone:'Tono',message:'Mensaje central',assumptions:'Supuestos',questions:'Preguntas',musicPrompt:'Dirección musical',title:'Título',narration:'Locución',duration:'Duración (s)',subject:'Sujeto',action:'Acción',style:'Estilo',camera:'Cámara',light:'Luz',palette:'Paleta',continuity:'Continuidad',prompt:'Descripción del plano',avoid:'Qué evitar'};
export function changeDraft(value,path,input,{lines=false}={}){
 const parts=path.split('.');if(parts.length>5 || parts.some(p=>['__proto__','prototype','constructor','sceneIndex'].includes(p)))throw new Error('Campo de corrección no permitido.');
 const result=structuredClone(value);let target=result;
 for(const part of parts.slice(0,-1)){if(!target || !Object.hasOwn(target,part))throw new Error('Campo de corrección no permitido.');target=target[part];}
 const key=parts.at(-1);if(!target || !Object.hasOwn(target,key))throw new Error('Campo de corrección no permitido.');
 if(lines){if(!Array.isArray(target[key]) || target[key].some(v=>typeof v!=='string'))throw new Error('Campo de corrección no permitido.');target[key]=input.split('\n').map(s=>s.trim()).filter(Boolean);}
 else if(typeof target[key]==='number')target[key]=Number(input);
 else if(typeof target[key]==='string')target[key]=input;
 else throw new Error('Campo de corrección no permitido.');
 return result;
}
export function renderDraftFields(value,prefix=''){
 return Object.entries(value).map(([key,item])=>{
  const path=prefix?`${prefix}.${key}`:key;
  if(key==='sceneIndex')return '';
  if(Array.isArray(item)){
   if(['assumptions','questions'].includes(key))return `<label>${labels[key]}<textarea rows="3" data-agentic-edit="${esc(path)}" data-edit-lines>${esc(item.join('\n'))}</textarea></label>`;
   return item.map((child,i)=>`<fieldset><legend><span>${key==='shots'?'Plano':'Escena'}</span> ${i+1}</legend>${renderDraftFields(child,`${path}.${i}`)}</fieldset>`).join('');
  }
  if(typeof item==='number')return `<label>${labels[key] || esc(key)}<input type="number" min="1" max="60" step="1" value="${esc(item)}" data-agentic-edit="${esc(path)}"></label>`;
  return `<label>${labels[key] || esc(key)}<textarea rows="${['prompt','narration','continuity'].includes(key)?3:2}" data-agentic-edit="${esc(path)}">${esc(item)}</textarea></label>`;
 }).join('');
}
