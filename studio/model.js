import {validShotReview} from './shot-review.js';
import {validProjectReferences} from './visual-references.js';
import { validArt } from './art.js';
import { validVisual } from './motion.js';
import { validAudio } from './audio.js';
export const STORAGE_KEY = 'tailorstudio.projects.v1';
export const directions = ['subject', 'action', 'style', 'camera', 'light'];
export function createProject() {
  return {
    id: crypto.randomUUID(), name: 'Mi próxima historia', objective: '', audience: '', locale: 'es-ES', format: '16:9', updatedAt: new Date().toISOString(),
    scenes: [newScene('Una idea que merece ser contada', 'Todo empieza con una idea.')]
  };
}
export function newScene(title = 'Nueva escena', narration = '') {
  return { id: crypto.randomUUID(), title, narration, duration: 5, subject: '', action: '', style: 'Editorial, limpio y sobrio', camera: 'Frontal, encuadre fijo', light: 'Fondo oscuro, contraste alto' };
}
export function demoProject() {
  const p = createProject();
  Object.assign(p, { name: 'Presentamos tAilorStudio', objective: 'Presentar la visión de un estudio de producción audiovisual bajo dirección humana.', audience: 'Visitantes del portafolio de Araceli' });
  p.scenes = [
    newScene('Todo empieza con una idea', 'Todo empieza con una idea.'),
    newScene('Guion. Voz. Movimiento.', 'En tAilorStudio unimos guion, voz y movimiento.'),
    newScene('Tú diriges.', 'Tú diriges. La inteligencia artificial ayuda a crear.')
  ];
  p.scenes.forEach((s, i) => Object.assign(s, { subject: ['Una tarjeta de guion', 'Tres tarjetas de producción', 'El nombre tAilorStudio'][i], action: ['Un punto dorado revela la idea', 'Las tarjetas aparecen y se conectan', 'El nombre del estudio ocupa el centro'][i] }));
  return p;
}
export function isProject(p) {
  return p && validProjectReferences(p) && (p.audio === undefined || validAudio(p.audio)) && typeof p.id === 'string' && ['name', 'objective', 'audience', 'locale', 'updatedAt'].every(k => typeof p[k] === 'string') && ['16:9', '9:16'].includes(p.format) && Array.isArray(p.scenes) && p.scenes.length > 0 && p.scenes.length <= 50 && new Set(p.scenes.map(s => s.id)).size === p.scenes.length && p.scenes.every(s => s && validShotReview(s.review) && validArt(s.art) && validVisual(s.visual) && typeof s.id === 'string' && ['title', 'narration', ...directions].every(k => typeof s[k] === 'string') && Number.isFinite(s.duration) && s.duration >= 1 && s.duration <= 60);
}
export function loadProjects(storage) {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return [demoProject()];
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(isProject) || new Set(data.map(p => p.id)).size !== data.length) throw new Error('Datos guardados no válidos');
  return data;
}
export function totalDuration(project) { return project.scenes.reduce((sum, s) => sum + s.duration, 0); }
export function sceneAt(project, time) {
  let start = 0;
  for (let i = 0; i < project.scenes.length; i++) {
    const end = start + project.scenes[i].duration;
    if (time < end) return { index: i, progress: Math.max(0, (time - start) / project.scenes[i].duration) };
    start = end;
  }
  return { index: project.scenes.length - 1, progress: 1 };
}
