export function musicGain(settings, time, duration, voiceActive) {
  const fade = Math.max(0, Math.min(settings.fade, duration / 2));
  const envelope = fade ? Math.max(0, Math.min(1, time / fade, (duration - time) / fade)) : 1;
  return settings.musicVolume * envelope * (settings.duck && voiceActive ? 0.35 : 1);
}
export function defaultAudio() { return { musicVolume: 0.2, voiceVolume: 1, fade: 1, loop: true, duck: true, source: 'Suno', prompt: 'Instrumental ambiental, cálido y elegante. Pulso suave, piano y texturas discretas. Sin voces, sin cambios bruscos. Pensado para acompañar una narración de presentación de un estudio creativo.' }; }
export function validAudio(s) {
  return s && ['musicVolume','voiceVolume'].every(k => Number.isFinite(s[k]) && s[k]>=0 && s[k]<=1) && Number.isFinite(s.fade) && s.fade>=0 && s.fade<=5 && typeof s.loop==='boolean' && typeof s.duck==='boolean' && typeof s.source==='string' && typeof s.prompt==='string' && ['voiceJobId','musicJobId','voiceCandidateJobId','musicCandidateJobId'].every(k=>s[k]===undefined || (typeof s[k]==='string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(s[k])));
}
export class AudioMixer {
  constructor(onError) { this.tracks = new Map(); this.onError = onError; }
  key(id, kind) { return `${id}:${kind}`; }
  get(id, kind) { return this.tracks.get(this.key(id, kind)); }
  async attach(id, kind, file) {
    if (file.size > 50 * 1024 * 1024) throw new Error('El archivo supera el límite de 50 MB.');
    if (!/\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i.test(file.name)) throw new Error('Selecciona un archivo MP3, WAV, OGG, M4A, AAC, FLAC o WebM.');
    const url = URL.createObjectURL(file), audio = new Audio(); audio.preload = 'auto';
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => { cleanup(); reject(new Error('No se pudo leer el audio a tiempo.')); }, 15000);
        const cleanup = () => { clearTimeout(timer); audio.onloadedmetadata=null; audio.onerror=null; };
        audio.onloadedmetadata=()=>{ cleanup(); Number.isFinite(audio.duration) && audio.duration>0 ? resolve() : reject(new Error('El audio no tiene una duración válida.')); };
        audio.onerror=()=>{cleanup();reject(new Error('El navegador no puede reproducir este archivo. Prueba con MP3 o WAV.'));};
        audio.src=url;
      });
    } catch (error) { audio.pause();audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);throw error; }
    this.remove(id,kind);
    audio.onerror=()=>this.onError('No se pudo reproducir una de las pistas de audio.');
    const track={audio,url,name:file.name,duration:audio.duration};this.tracks.set(this.key(id,kind),track);return track;
  }
  remove(id,kind) { const t=this.get(id,kind);if(t){t.audio.pause();t.audio.removeAttribute('src');t.audio.load();URL.revokeObjectURL(t.url);this.tracks.delete(this.key(id,kind));} }
  pause() { for(const {audio} of this.tracks.values()) audio.pause(); }
  sync(id, time, total, settings, playing, seek=false) {
    const voice=this.get(id,'voice');const voiceActive=Boolean(voice && time<voice.duration);
    for(const kind of ['voice','music']) {
      const t=this.get(id,kind);if(!t)continue;
      const looping=kind==='music' && settings.loop;
      const target=looping ? time % t.duration : Math.min(time,t.duration);
      t.audio.loop=looping;
      t.audio.volume=kind==='voice'?settings.voiceVolume:musicGain(settings,time,total,voiceActive && settings.voiceVolume>0);
      if(seek || Math.abs(t.audio.currentTime-target)>.3) {try{t.audio.currentTime=target;}catch{}}
      if(playing && time<total && (looping || time<t.duration)) {
        if(t.audio.paused && !t.starting) {t.starting=true;t.audio.play().catch(()=>this.onError('El navegador no pudo iniciar el audio. Pulsa reproducir de nuevo.')).finally(()=>{t.starting=false;});}
      } else t.audio.pause();
    }
  }
}
