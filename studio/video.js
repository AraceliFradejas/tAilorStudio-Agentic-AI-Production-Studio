export function sourceImageJob(scene) {
  const match=scene.art?.fileName?.match(/^scene-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.png$/);
  return match?.[1] || null;
}
export function videoTime(progress,duration) {return Math.max(0,Math.min(Math.max(0,duration-.04),Math.max(0,Math.min(1,progress))*duration));}
