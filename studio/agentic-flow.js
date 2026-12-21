const esc=v=>String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const definitions=[
 {id:'brief',number:'01',name:'Estratega de briefing',task:'Propósito, público y mensaje',icon:'<path d="M7 5h10v14H7zM10 9h4M10 12h4M10 15h2"/>'},
 {id:'script',number:'02',name:'Guionista',task:'Escenas, narración y ritmo',icon:'<path d="m5 17 1-4L16 3l4 4L10 17l-5 1ZM13 6l4 4M5 21h14"/>'},
 {id:'visual',number:'03',name:'Director visual',task:'Luz, cámara y continuidad',icon:'<rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.5" r="3"/><path d="m8 6 1-3h6l1 3"/>'}
];
export function stageState(run,id){
 if(!run)return 'pending';
 if(run.artifacts?.[id] && run.approvals?.[id]===run.artifacts[id].version)return 'approved';
 if(run.currentStage===id){
  if(run.status==='running')return 'working';
  if(run.status==='awaiting_review')return 'review';
  if(['failed','interrupted','cancelled'].includes(run.status))return 'stopped';
 }
 return 'pending';
}
const labels={pending:'Pendiente',working:'Trabajando',review:'Tu revisión',approved:'Aprobado',stopped:'Detenido',unknown:'Sin actualizar'};
export function renderAgenticFlow(run,operations=[],t=v=>v,{stale=false}={}){
 const stateOf=id=>stale && stageState(run,id)==='working'?'unknown':stageState(run,id);
 const translate=v=>esc(t(v)),approved=definitions.filter(d=>stageState(run,d.id)==='approved').length;
 const active=definitions.find(d=>stateOf(d.id)==='working'),review=definitions.find(d=>stageState(run,d.id)==='review');
 const stopped=run && ['failed','interrupted','cancelled'].includes(run.status);
 const headline=stale?'Estado sin actualizar':active?'El equipo está creando':review?'Tu dirección marca el siguiente paso':stopped?'Recorrido en pausa':run?.status==='completed'?'Preproducción lista':'Prepara tu próxima historia';
 const detail=stale?'No se pudo consultar el servidor. Recupera el recorrido para actualizar su estado.':active?'El especialista está preparando una propuesta.':review?'Revisa o corrige la propuesta para que continúe el siguiente agente.':stopped?'No se repetirá ninguna llamada automáticamente.':run?.status==='completed'?'Puedes pasar a producción supervisada. Cada operación necesita tu autorización.':'Al iniciar, verás qué agente trabaja y qué etapas quedan pendientes.';
 return `<section class="agent-flow" aria-label="${translate('Estado del equipo creativo')}"><div class="agent-flow-top"><div class="agent-orchestrator ${active?'is-working':''}"><span class="agent-orchestrator-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 2 10 10-10 10L2 12ZM12 7v10M7 12h10"/></svg></span><div><span class="agent-flow-kicker">${translate('ORQUESTADOR')}</span><strong>${translate('Coordina el recorrido')}</strong></div></div><div class="agent-flow-count"><b>${approved}<span> / 3</span></b><span>${translate('etapas aprobadas')}</span></div></div><div class="agent-flow-heading"><h3>${translate(headline)}</h3><p>${translate(detail)}</p></div><ol class="agent-flow-track">${definitions.map(d=>{
  const state=stateOf(d.id),current=['working','review','stopped'].includes(state);
  return `<li class="agent-flow-node is-${state}" ${current?'aria-current="step"':''}><div class="agent-node-top"><span class="agent-node-icon" aria-hidden="true">${state==='approved'?'<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>':`<svg viewBox="0 0 24 24">${d.icon}</svg>`}</span><span class="agent-node-number">${d.number}</span></div><h4>${translate(d.name)}</h4><p>${translate(d.task)}</p><span class="agent-node-state"><i aria-hidden="true"></i>${translate(labels[state])}</span></li>`;
 }).join('')}</ol><div class="agent-flow-handoff"><span aria-hidden="true">◇</span><p>${translate('Cada agente recibe solo las propuestas que has aprobado. Tú decides cuándo avanzar.')}</p></div>${run?.status==='completed'?`<div class="agent-flow-production"><span class="agent-flow-kicker">${translate('DESPUÉS · PRODUCCIÓN SUPERVISADA')}</span><div>${['image','voice','music','video'].map((kind,i)=>{
 const ops=operations.filter(o=>o.kind===kind),accepted=ops.filter(o=>o.status==='accepted').length,working=!stale && ops.some(o=>['submitting','submitted'].includes(o.status)),waiting=ops.filter(o=>o.status==='awaiting_review').length;
 const label=stale?'Estado sin actualizar':working?'Generación enviada':waiting?'Resultado para revisar':ops.some(o=>['uncertain','failed','interrupted'].includes(o.status))?'Revisar incidencia':accepted?'Medios aceptados':ops.length?'Pendiente de autorización':'Sin iniciar';
 return `<span class="agent-media-chip ${working?'is-working':''}"><i aria-hidden="true"></i><b>${translate(['Imagen','Voz','Música','Vídeo'][i])}</b><span>${translate(label)}${accepted?` · ${accepted}`:''}</span></span>`;
 }).join('')}</div><p>${translate('Los envíos activos se consultan automáticamente. También puedes actualizar los resultados manualmente.')}</p></div>`:''}</section>`;
}
