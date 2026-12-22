import {renderProductionCost} from './production-cost.js';
import {renderManualCost} from './manual-cost-ui.js';
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export async function openProductionCost({project,t,localize}){
 const dialog=document.createElement('dialog');dialog.className='history-dialog';dialog.setAttribute('aria-labelledby','cost-title');const controller=new AbortController();let closed=false,sequence=0,report=null;
 dialog.innerHTML='<div class="library-heading"><div><p class="eyebrow">CONTROL DE RESERVAS</p><h2 id="cost-title">Reservas del proyecto</h2></div><button class="secondary" data-cost-close>Cerrar</button></div><p class="field-note">Consulta los registros locales del proyecto. No comprueba saldo ni facturas del proveedor y no envía generaciones.</p><div class="library-tabs"><button class="secondary" data-cost-mode="manual" aria-pressed="true">Trabajos manuales</button><button class="secondary" data-cost-mode="runs" aria-pressed="false">Recorridos supervisados</button></div><label hidden data-cost-picker>Recorrido<select data-cost-run disabled></select></label><p data-cost-message role="status">Consultando registros…</p><div data-cost-content></div><button class="secondary" data-cost-download disabled>Descargar resumen de reservas</button>';
 document.body.append(dialog);localize(dialog);dialog.showModal();const picker=dialog.querySelector('[data-cost-run]'),message=dialog.querySelector('[data-cost-message]'),content=dialog.querySelector('[data-cost-content]'),download=dialog.querySelector('[data-cost-download]');
 dialog.querySelector('[data-cost-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{closed=true;controller.abort();dialog.remove();},{once:true});
 const request=async path=>{const response=await fetch(path,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(8000)])});const data=await response.json();if(!response.ok)throw new Error(data.error || 'No se pudo verificar el resumen de reservas.');return data;};
 async function load(mode){const seq=++sequence;report=null;download.disabled=true;content.innerHTML='';message.textContent=t('Consultando registros…');dialog.querySelector('[data-cost-picker]').hidden=mode!=='runs';dialog.querySelectorAll('[data-cost-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.costMode===mode)));
  try{
   if(!uuid.test(project.id))throw new Error('No se pudo verificar el resumen de reservas.');
   if(mode==='manual'){
    const data=await request('/api/manual-cost/'+project.id);if(closed || seq!==sequence)return;
    content.innerHTML=renderManualCost(data,project);localize(content);report=data;download.disabled=false;message.textContent=t('Resumen de reservas registrado en este servidor local.');return;
   }
   const runs=await request('/api/agentic/runs?projectId='+encodeURIComponent(project.id));if(closed || seq!==sequence)return;
   const ids=new Map((runs.runs || []).filter(r=>uuid.test(r.id)).map(r=>[r.id,r.createdAt || r.id]));const source=project.production?.sourceRunId,selected=picker.value;if(uuid.test(source || ''))ids.set(source,ids.get(source) || source);
   if(!ids.size){picker.innerHTML='';picker.disabled=true;message.textContent=t('No hay recorridos supervisados vinculados a este proyecto. Los costes de generaciones manuales y Navidad no se agregan aquí.');return;}
   picker.innerHTML=[...ids].map(([id,label])=>`<option value="${id}">${esc(label)}</option>`).join('');picker.disabled=false;if(ids.has(selected))picker.value=selected;else if(ids.has(source))picker.value=source;
   const data=await request(`/api/agentic/runs/${picker.value}/cost`);if(closed || seq!==sequence)return;
   if(data.version!=='reservation-summary/1' || data.runId!==picker.value || !Array.isArray(data.operations))throw new Error('No se pudo verificar el resumen de reservas.');
   content.innerHTML=renderProductionCost(data.operations.map(o=>({...o,runId:data.runId})),data.runId,{download:false});content.querySelector('details')?.setAttribute('open','');localize(content);report=data;download.disabled=false;message.textContent=t('Resumen de reservas registrado en este servidor local.');
  }catch(error){if(!closed && seq===sequence)message.textContent=t(error.message);}
 }
 dialog.querySelectorAll('[data-cost-mode]').forEach(b=>b.onclick=()=>load(b.dataset.costMode));picker.onchange=()=>load('runs');
 download.onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tailorstudio-reservations.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 await load('manual');return dialog;
}
