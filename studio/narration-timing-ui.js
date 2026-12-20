import {proposeTiming,timingSnapshot,timingChanges} from './narration-timing.js';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export class NarrationTiming {
  constructor(hooks) {
    this.h=hooks;this.states=new Map();
    document.addEventListener('click',event=>{const button=event.target.closest('[data-timing-action]');if(button)this.action(button.dataset.timingAction);});
  }
  state(project) {if(!this.states.has(project.id))this.states.set(project.id,{});return this.states.get(project.id);}
  panel(project) {
    const state=this.state(project),voice=this.h.mixer.get(project.id,'voice'),proposal=state.proposal;
    const valid=proposal && state.track===voice && proposal.snapshot===timingSnapshot(project);
    return `<section class="panel narration-timing"><p class="eyebrow">RITMO DE LA NARRACIÓN</p><h3>Del audio al ritmo de las escenas.</h3><p class="field-note">Mide la pista aplicada y propone tiempos según las palabras de cada escena. Es una aproximación editorial: no detecta palabras ni silencios y no sincroniza labios.</p>${voice?`<p><span>Duración de la locución:</span> <strong>${voice.duration.toFixed(2)} s</strong> · <span>Duración del montaje:</span> <strong>${project.scenes.reduce((n,s)=>n+s.duration,0)} s</strong></p><label class="paid-consent"><input type="checkbox" data-timing-confirm> Confirmo que este audio corresponde a la locución de todas las escenas, en el mismo orden.</label><button class="secondary" data-timing-action="propose">Proponer tiempos sin generar audio</button>`:'<p class="field-note">Aplica o importa una locución para medirla. No se realizan llamadas de pago.</p>'}${proposal?`<p class="field-note">Revisa las transiciones escuchando la pista. Los tiempos se redondean a segundos; el último plano puede incluir una breve cola sin voz. Los clips conservan sus archivos y se adaptan al nuevo tiempo.</p><div class="timing-table-wrap"><table class="timing-table"><thead><tr><th>Escena</th><th>Actual</th><th>Propuesta</th><th>Intervalo</th></tr></thead><tbody>${proposal.rows.map((r,i)=>`<tr><td data-user-content>${esc(project.scenes.find(s=>s.id===r.id)?.title || i+1)}</td><td>${r.before} s</td><td>${r.duration} s</td><td>${r.start}–${r.end} s</td></tr>`).join('')}</tbody></table></div>${!valid?'<p role="status">La propuesta ha quedado desactualizada. Vuelve a prepararla.</p>':''}<button class="primary" data-timing-action="apply" ${valid?'':'disabled'}>Aplicar tiempos revisados</button>`:''}${state.undo?'<button class="text-button" data-timing-action="undo">Deshacer ajuste de tiempos</button>':''}<p role="status">${esc(state.message || '')}</p></section>`;
  }
  action(action) {
    const project=this.h.current();if(!project)return;
    const state=this.state(project),voice=this.h.mixer.get(project.id,'voice');
    try {
      if(action==='propose') {
        if(!document.querySelector('[data-timing-confirm]')?.checked)throw new Error('Confirma que el audio corresponde al guion de las escenas.');
        if(!voice)throw new Error('Aplica o importa una locución antes de proponer tiempos.');
        state.proposal=proposeTiming(project,voice.duration);state.track=voice;state.message='Propuesta preparada. Revisa antes de aplicar.';
      } else if(action==='apply') {
        if(!voice || state.track!==voice)throw new Error('El guion, las escenas o el audio han cambiado. Prepara otra propuesta.');
        const durations=timingChanges(project,state.proposal,voice.duration),before=project.scenes.map(s=>s.duration);
        this.h.stop();project.scenes.forEach((s,i)=>s.duration=durations[i]);
        state.undo={before,snapshot:timingSnapshot(project)};state.proposal=null;this.h.changed();state.message='Tiempos aplicados. Reproduce el montaje y comprueba las transiciones.';
      } else if(action==='undo' && state.undo) {
        if(state.undo.snapshot!==timingSnapshot(project))throw new Error('Hay cambios posteriores en las escenas. No se ha deshecho el ajuste.');
        this.h.stop();project.scenes.forEach((s,i)=>s.duration=state.undo.before[i]);state.undo=null;state.proposal=null;this.h.changed();state.message='Se han restaurado las duraciones anteriores.';
      }
    } catch(error) {state.message=error.message;}
    this.h.refresh();
  }
}
