import {importProject} from './project-import.js';
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages=['brief','script','visual'],names={brief:'Briefing',script:'Guion',visual:'Dirección visual'};
const statuses={running:'Especialista trabajando…',awaiting_review:'Pendiente de tu revisión',completed:'Recorrido revisado',cancelled:'Recorrido cancelado',failed:'Etapa detenida',interrupted:'Recorrido interrumpido'};
export async function projectVersion(project){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(project)));return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('');}
export class AgenticStudio{
 constructor(hooks){this.h=hooks;this.states=new Map();
  document.addEventListener('click',event=>{const b=event.target.closest('[data-agentic-action]');if(b)this.action(b.dataset.agenticAction).catch(e=>{this.state(this.h.current()).message=e.message;this.h.refresh();});});
  document.addEventListener('change',event=>{const key=event.target.dataset.agenticField;if(!key)return;this.state(this.h.current())[key]=event.target.value;});
 }
 state(p){if(!this.states.has(p.id))this.states.set(p.id,{models:[],model:'',scenario:'coastal-studio',run:null,message:'',busy:false,loaded:false});return this.states.get(p.id);}
 async request(path,body){const r=await fetch('/api/agentic/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const d=await r.json();if(!r.ok)throw new Error(d.error || 'No se pudo consultar el recorrido.');return d;}
 panel(p){const s=this.state(p),run=s.run;
  if(!s.loaded){s.loaded=true;queueMicrotask(()=>this.recover(p).catch(error=>{s.message=error.message;this.h.refresh();}));}
  const pending=run?.status==='awaiting_review',complete=run?.status==='completed';
  const artifact=(stage)=>{const a=run?.artifacts?.[stage]?.value;if(!a)return '';
   if(stage==='brief')return `<h4 data-user-content>${esc(a.name)}</h4><p data-user-content>${esc(a.objective)}</p><p><strong>Público:</strong> <span data-user-content>${esc(a.audience)}</span></p><p data-user-content>${esc(a.message)}</p><details><summary>Supuestos y preguntas</summary><ul>${[...a.assumptions,...a.questions].map(t=>`<li data-user-content>${esc(t)}</li>`).join('')}</ul></details>`;
   if(stage==='script')return a.scenes.map((scene,i)=>`<div class="agentic-scene"><b data-user-content>${i+1}. ${esc(scene.title)}</b><span>${scene.duration} s</span><p data-user-content>${esc(scene.narration)}</p></div>`).join('');
   return `<p data-user-content>${esc(a.style)}</p><p data-user-content>${esc(a.palette)}</p><p data-user-content>${esc(a.continuity)}</p>${a.shots.map((shot,i)=>`<details><summary><span>Plano</span> ${i+1}</summary><p data-user-content>${esc(shot.prompt)}</p><p data-user-content>${esc(shot.avoid)}</p></details>`).join('')}`;
  };
  return `<section class="panel agentic-panel"><div class="section-title"><div><p class="eyebrow">PREPRODUCCIÓN AGÉNTICA</p><h2>Un equipo creativo. Tú decides.</h2></div><span class="tag-inline">LangGraph · Local</span></div><p class="field-note">Piloto textual con escenarios ficticios revisados. Tres especialistas comparten propuestas aprobadas; no se envía tu proyecto ni se generan imágenes, vídeo o audio.</p><div class="two-col"><label>Escenario de prueba<select data-agentic-field="scenario"><option value="coastal-studio" ${s.scenario==='coastal-studio'?'selected':''}>Estudio costero ficticio</option><option value="project-atlas" ${s.scenario==='project-atlas'?'selected':''}>Atlas: proyecto ficticio</option></select></label><label>Modelo local<select data-agentic-field="model"><option value="">Selecciona un modelo</option>${s.models.map(m=>`<option value="${esc(m)}" ${s.model===m?'selected':''}>${esc(m)}</option>`).join('')}</select></label></div><div class="assistant-actions"><button class="secondary" data-agentic-action="connect" ${s.busy?'disabled':''}>Conectar con Ollama</button><button class="primary" data-agentic-action="start" ${s.busy || !s.model || ['running','awaiting_review'].includes(run?.status)?'disabled':''}>Iniciar recorrido local</button><button class="text-button" data-agentic-action="recover">Recuperar último recorrido</button></div><p class="field-note">15 segundos · hasta tres llamadas locales · revisión entre etapas · sin consumo de APIs de pago. Los controles de este piloto no son un detector de deepfakes ni protegen todavía todos los flujos de medios.</p>${run?`<div class="agentic-status" role="status">${esc(this.h.t(statuses[run.status] || run.status))}</div><div class="agentic-stages">${stages.map((stage,i)=>`<article class="agentic-stage ${run.currentStage===stage?'is-current':''}"><p class="eyebrow">0${i+1} / ${esc(this.h.t(names[stage]))}</p><p class="field-note">${run.approvals[stage]?'Revisado y aprobado':run.artifacts[stage]?'Propuesta disponible':run.currentStage===stage && run.status==='running'?'Especialista trabajando…':'A la espera de la etapa anterior'}</p>${artifact(stage)}${run.artifacts[stage]?`<details><summary>Ver propuesta completa</summary><pre data-user-content>${esc(JSON.stringify(run.artifacts[stage].value,null,2))}</pre></details>`:''}</article>`).join('')}</div>${pending?`<label class="paid-consent"><input type="checkbox" data-agentic-review> He revisado la propuesta y sus supuestos; autorizo continuar esta versión.</label><button class="primary" data-agentic-action="approve" ${s.busy?'disabled':''}>Aprobar esta etapa</button>`:''}${complete?'<button class="primary" data-agentic-action="apply">Crear proyecto con la propuesta</button><p class="field-note">Se crea un proyecto nuevo sin medios generados. El proyecto original permanece disponible.</p>':''}${['running','awaiting_review'].includes(run.status)?'<button class="text-button" data-agentic-action="cancel">Detener recorrido</button>':''}${run.error?`<p role="status">${esc(run.error)}</p>`:''}<details><summary>Registro de ejecución</summary><p><span>Política:</span> ${esc(run.policyVersion)}</p><p><span>Llamadas iniciadas:</span> ${Object.keys(run.attempts).length} / 3</p><ol>${run.events.map(e=>`<li data-user-content>${esc(e.at)} · ${esc(e.type)} ${esc(e.stage || '')}</li>`).join('')}</ol></details>`:''}<p role="status">${esc(s.message)}</p></section>`;
 }
 async recover(p){const s=this.state(p),data=await this.request('runs?projectId='+encodeURIComponent(p.id));s.run=data.runs[0] || null;if(s.run?.status==='running')this.poll(p,s.run.id);this.h.refresh();}
 async poll(p,id){const s=this.state(p);if(s.polling===id || s.run?.id!==id)return;s.polling=id;
  try{const data=await this.request('runs/'+id);if(s.run?.id!==id)return;s.run=data.run;
   if(s.run.status==='running')setTimeout(()=>{if(s.polling===id)s.polling=null;this.poll(p,id);},1800);this.h.refresh();
  }catch(e){if(s.polling===id)s.polling=null;s.message=e.message;this.h.refresh();}
  finally{if(s.polling===id && (s.run?.id!==id || s.run?.status!=='running'))s.polling=null;}
 }

 async action(action){const p=this.h.current();if(!p)return;const s=this.state(p);if(s.busy)return;s.message='';
  if(action==='approve' && !document.querySelector('[data-agentic-review]')?.checked)throw new Error('Revisa la propuesta antes de aprobar esta etapa.');
  s.busy=true;this.h.stop();
  try{
   if(action==='connect'){const r=await fetch('/api/llm/models'),d=await r.json();if(!r.ok)throw new Error(d.error);s.models=d.models;s.model=s.models.includes(s.model)?s.model:(s.models[0] || '');}
   if(action==='recover')await this.recover(p);
   if(action==='start'){const d=await this.request('runs',{projectId:p.id,projectVersion:await projectVersion(p),scenario:s.scenario,locale:p.locale,format:p.format,model:s.model});s.run=d.run;this.poll(p,s.run.id);}
   if(action==='approve'){
    const version=await projectVersion(p);if(version!==s.run.projectVersion)throw new Error('El proyecto ha cambiado. Inicia un recorrido nuevo desde esta versión.');
    const stage=s.run.currentStage,d=await this.request(`runs/${s.run.id}/approve`,{approved:true,stage,version:s.run.artifacts[stage].version,projectVersion:version});s.run=d.run;this.poll(p,s.run.id);
   }
   if(action==='cancel'){const d=await this.request(`runs/${s.run.id}/cancel`,{});s.run=d.run;}
   if(action==='apply'){
    if(await projectVersion(p)!==s.run.projectVersion)throw new Error('El proyecto ha cambiado. Inicia un recorrido nuevo desde esta versión.');
    const data=await this.request(`runs/${s.run.id}/project`),copy=importProject(JSON.stringify(data));this.h.add(copy);return;
   }
  }finally{s.busy=false;this.h.refresh();}
 }
}
