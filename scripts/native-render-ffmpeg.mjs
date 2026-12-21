const n=value=>Number(value.toFixed(8));
export function nativeArguments(plan,sources,audio,output){
 const transition=plan.transition || 0;
 if(!Number.isFinite(transition) || transition<0 || transition>1 || plan.scenes.some(s=>transition>=s.duration))throw new Error('Transición incompatible con la duración de las escenas.');
 const args=['-hide_banner','-loglevel','error','-nostdin','-y','-max_alloc','67108864'],filters=[];let index=0;
 for(let i=0;i<sources.length;i++){
  const source=sources[i],entry=plan.scenes[i],input=index++;
  if(source.type==='image')args.push('-loop','1','-framerate',String(plan.fps));
  args.push('-threads','1','-protocol_whitelist','file,pipe','-format_whitelist','image2,png_pipe,jpeg_pipe,webp_pipe,mov,mp3,wav,ogg,flac,matroska,webm,aac','-i',source.path);
  const a=entry.art,crop=`scale=${plan.width}:${plan.height}:force_original_aspect_ratio=increase,crop=${plan.width}:${plan.height}:(iw-ow)*${a.positionX/100}:(ih-oh)*${a.positionY/100},setsar=1`,last=Math.max(1,entry.frames-1);
  let visual;
  if(source.type==='image'){
   const zoom=a.movement==='Acercamiento suave'?`1+0.08*on/${last}`:a.movement==='Desplazamiento lateral'?'1.1':'1';
   const x=a.movement==='Desplazamiento lateral'?`(iw-iw/zoom)*on/${last}`:`(iw-iw/zoom)*${a.positionX/100}`;
   visual=`${crop},zoompan=z='${zoom}':x='${x}':y='(ih-ih/zoom)*${a.positionY/100}':d=1:s=${plan.width}x${plan.height}:fps=${plan.fps}`;
  }else visual=`setpts=${n(entry.duration/source.duration)}*(PTS-STARTPTS),${crop},tpad=stop_mode=clone:stop_duration=1,fps=${plan.fps}`;
  filters.push(`[${input}:v]${visual},trim=end_frame=${entry.frames},setpts=PTS-STARTPTS,format=yuv420p[base${i}]`);
  if(source.overlay){const overlay=index++;args.push('-loop','1','-framerate',String(plan.fps),'-threads','1','-protocol_whitelist','file,pipe','-format_whitelist','image2,png_pipe,jpeg_pipe,webp_pipe,mov,mp3,wav,ogg,flac,matroska,webm,aac','-i',source.overlay);filters.push(`[${overlay}:v]format=rgba,trim=end_frame=${entry.frames},setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.3:alpha=1,fade=t=out:st=${n(entry.duration-.25)}:d=0.25:alpha=1[overlay${i}]`);filters.push(`[base${i}][overlay${i}]overlay=shortest=1:format=auto,format=yuv420p[v${i}]`);}else filters.push(`[base${i}]null[v${i}]`);
 }
 if(transition && sources.length>1){
  for(let i=0;i<sources.length;i++)filters.push(`[v${i}]settb=AVTB${i<sources.length-1?`,tpad=stop_mode=clone:stop_duration=${n(transition)}`:''}[p${i}]`);
  let elapsed=0,previous='p0';
  for(let i=1;i<sources.length;i++){elapsed+=plan.scenes[i-1].duration;const label=i===sources.length-1?'video':`fade${i}`;filters.push(`[${previous}][p${i}]xfade=transition=fade:duration=${n(transition)}:offset=${n(elapsed)}[${label}]`);previous=label;}
 }else filters.push(plan.scenes.map((_,i)=>`[v${i}]`).join('')+`concat=n=${plan.scenes.length}:v=1:a=0[video]`);
 const settings=plan.audio,labels=[];
 for(const kind of ['voice','music'])if(audio[kind] && settings[kind==='voice'?'voiceVolume':'musicVolume']>0){
  const source=audio[kind],input=index++;if(kind==='music' && settings.loop)args.push('-stream_loop','-1');args.push('-threads','1','-protocol_whitelist','file,pipe','-format_whitelist','image2,png_pipe,jpeg_pipe,webp_pipe,mov,mp3,wav,ogg,flac,matroska,webm,aac','-i',source.path);
  const voiceEnd=audio.voice && settings.voiceVolume>0?Math.min(plan.duration,audio.voice.duration):0;
  const gain=kind==='voice'?String(settings.voiceVolume):settings.duck && voiceEnd?`${settings.musicVolume}*if(lt(t,${n(voiceEnd)}),0.35,1)`:String(settings.musicVolume);
  const fade=Math.min(settings.fade,plan.duration/2),fades=kind==='music' && fade?`,afade=t=in:st=0:d=${n(fade)},afade=t=out:st=${n(plan.duration-fade)}:d=${n(fade)}`:'';
  filters.push(`[${input}:a]aresample=48000,apad,atrim=duration=${plan.duration},asetpts=PTS-STARTPTS,volume='${gain}':eval=frame${fades}[${kind}]`);labels.push(`[${kind}]`);
 }
 if(labels.length)filters.push(labels.join('')+(labels.length>1?`amix=inputs=${labels.length}:duration=longest:normalize=0:dropout_transition=0,`:'anull,')+`alimiter=limit=0.95:level=0,atrim=duration=${plan.duration}[audio]`);
 args.push('-filter_complex_threads','1','-filter_complex',filters.join(';'),'-map','[video]');
 if(labels.length)args.push('-map','[audio]','-c:a','aac','-b:a','192k','-ar','48000');else args.push('-an');
 args.push('-c:v','libx264','-threads','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-r',String(plan.fps),'-frames:v',String(plan.frames),'-t',String(plan.duration),'-movflags','+faststart','-map_metadata','-1','-fs',String(150*1024*1024),'-progress','pipe:1','-nostats',output);
 return {args,hasAudio:labels.length>0};
}
