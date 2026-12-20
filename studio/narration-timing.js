// A text-weighted editing proposal, not speech recognition or forced alignment.
export function timingSnapshot(project) {
  return JSON.stringify([project.id, project.scenes.map(s => [s.id, s.narration, s.duration])]);
}
export function proposeTiming(project, voiceDuration) {
  if (!Number.isFinite(voiceDuration) || voiceDuration <= 0 || voiceDuration > 120) throw new Error('La locución debe durar entre 0 y 120 segundos.');
  const scenes = project.scenes;
  if (!Array.isArray(scenes) || !scenes.length || scenes.length > 50 || new Set(scenes.map(s => s.id)).size !== scenes.length) throw new Error('Revisa las escenas del proyecto.');
  const weights = scenes.map(s => typeof s.narration === 'string' ? (s.narration.match(/[\p{L}\p{N}]+/gu) || []).length : 0);
  if (weights.some(n => !n)) throw new Error('Añade locución a todas las escenas antes de proponer tiempos.');
  if (scenes.some(s => !Number.isFinite(s.duration) || s.duration < 1 || s.duration > 60)) throw new Error('Revisa las duraciones de las escenas.');
  const total = Math.ceil(voiceDuration), sum = weights.reduce((a,b) => a+b, 0);
  if (total < scenes.length || total > scenes.length * 60) throw new Error('La duración no permite asignar entre 1 y 60 segundos a cada escena.');
  const durations = scenes.map(() => 1);
  for (let remaining = total - scenes.length; remaining > 0; remaining--) {
    let next = -1, deficit = -Infinity;
    for (let i=0; i<scenes.length; i++) {
      const score = total * weights[i] / sum - durations[i];
      if (durations[i] < 60 && score > deficit) { next=i; deficit=score; }
    }
    durations[next]++;
  }
  let start=0;
  return {snapshot:timingSnapshot(project), voiceDuration, total, rows:scenes.map((s,i) => {
    const row={id:s.id, before:s.duration, duration:durations[i], start, end:start+durations[i]}; start=row.end; return row;
  })};
}
export function timingChanges(project, proposal, voiceDuration) {
  if (!proposal || proposal.snapshot !== timingSnapshot(project) || proposal.voiceDuration !== voiceDuration) throw new Error('El guion, las escenas o el audio han cambiado. Prepara otra propuesta.');
  // Recompute instead of trusting edited proposal rows.
  return proposeTiming(project, voiceDuration).rows.map(row => row.duration);
}
