'use strict';

// One voice channel per book. Only the first play needs the book-opening tap.
// The melody and the little Foley sounds have separate buses and mute controls.
function playAlongSound(theme,signal){
 const voice=new Audio();
 const context=window.AudioContext||window.webkitAudioContext;
 const levels=new Uint8Array(512);
 let ctx,music,fx,analyser,noise,beat=0,track='',pending,resumeVoice=false;
 let soundOn=document.getElementById('sound-button')?.dataset.muted!=='true';
 let musicOn=document.getElementById('music-button')?.dataset.muted!=='true'&&soundOn;
 try{
  if(context){
   ctx=new context();
   music=ctx.createGain();music.connect(ctx.destination);
   fx=ctx.createGain();fx.connect(ctx.destination);
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.38),ctx.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   if(location.protocol!=='file:'){
    analyser=ctx.createAnalyser();analyser.fftSize=levels.length;
    ctx.createMediaElementSource(voice).connect(analyser).connect(ctx.destination);
   }
  }
 }catch{analyser=null}
 function wake(){
  if(ctx?.state==='suspended'&&!document.hidden&&(soundOn||musicOn))ctx.resume().catch(()=>{});
 }
 function mix(){
  if(!ctx)return;
  music.gain.setTargetAtTime(musicOn?(voice.paused?.95:.34):0,ctx.currentTime,.08);
  fx.gain.setTargetAtTime(soundOn?1:0,ctx.currentTime,.012);
 }
 function stop(){
  voice.onended=voice.onerror=null;
  voice.pause();resumeVoice=false;
  pending?.();pending=null;mix();
 }
 function play(key){
  stop();track=key;
  if(!key||!soundOn||signal.aborted)return Promise.resolve();
  const src=theme==='bubbles'?'audio/bubble-dragon/'+key+'.mp3'
   :theme==='forest'?'audio/quiet-forest/'+key+'.mp3'
   :['blue','yellow','green','red'].includes(key)
   ?'audio/prek_color%20match/find%20'+key+'.mp3':'audio/play-along/'+key+'.mp3';
  return new Promise(resolve=>{
   pending=resolve;
   voice.onended=voice.onerror=stop;
   voice.src=src;
   if(document.hidden){resumeVoice=true;return}
   wake();
   voice.play().then(mix).catch(()=>{if(pending===resolve&&!document.hidden)stop()});
  });
 }
 function replay(){
  if(!track||!soundOn)return;
  wake();
  if(pending){voice.currentTime=0;return}
  play(track);
 }
 function mouth(speaker='glup'){
  if(theme==='bubbles' && (speaker==='dragon')!==track.startsWith('d-'))return null;
  if(!soundOn||voice.paused)return null;
  if(!analyser)return .4+.27*Math.sin(voice.currentTime*22);
  analyser.getByteTimeDomainData(levels);
  let total=0;
  for(const v of levels)total+=(v-128)**2;
  return Math.min(1,Math.sqrt(total/levels.length)/14);
 }
 function note(freq,duration,volume,wait=0,end=freq,type='sine',bus=fx){
  if(!ctx||!bus||signal.aborted||document.hidden)return;
  const at=ctx.currentTime+wait,g=ctx.createGain();
  let source;
  if(type==='noise'){
   source=ctx.createBufferSource();source.buffer=noise;
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=.66;
   filter.frequency.value=freq;
   source.connect(filter).connect(g);
  }else{
   source=ctx.createOscillator();source.type=type;
   source.frequency.setValueAtTime(freq,at);
   source.frequency.exponentialRampToValueAtTime(end,at+duration*.68);
   source.connect(g);
  }
  g.gain.setValueAtTime(.0001,at);
  g.gain.exponentialRampToValueAtTime(volume,at+.015);
  g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  g.connect(bus);
  source.start(at);source.stop(at+duration+.01);
 }
 // The garden uses a gentle rocking figure. The bug has a bouncy pizzicato tune.
 const melody=theme==='seed'
  ?[392,494,587,0,659,587,494,0,330,392,523,0,494,440,392,0,349,440,523,0,587,523,440,0,330,392,494,587,392,0,0,0]
  :[523,0,659,784,0,659,587,0,494,0,587,698,0,587,523,0,440,523,659,0,587,0,523,0,392,494,587,0,523,0,0,0];
 function tick(){
  if(!musicOn||document.hidden||!music||ctx.state!=='running')return;
  const n=melody[beat++%melody.length];
  if(!n)return;
  const seed=theme==='seed';
  note(n,seed?1.42:.61,.026,0,n,seed?'sine':'triangle',music);
  if(beat%4===1)note(n/2,1.7,.023,0,n/2,'sine',music);
 }
 const score=theme==='forest'?createForestScore(ctx,note,music,fx,signal)
   :theme==='bubbles'?BubbleDragonStory.createScore(ctx,note,music,signal):null;
 const loop=score?null:setInterval(tick,theme==='seed'?590:365);
 function effect(id,index=0){
  if(!soundOn)return;
  const n=[523,659,784,1046,1175][index%5];
  switch(id){
   case 'crack':for(let i=0;i<3;i++)note(2700,.1,.18,i*.11,0,'noise');note(380,.39,.087,.32,1070);break;
   case 'munch':
    for(let i=0;i<2;i++){
     note(1800+i*1080,.14,.155,i*.17,0,'noise');
     note(430,.145,.076,i*.17,150,'triangle');
    }break;
   case 'rustle':note(1500,.33,.093,0,0,'noise');note(330,.18,.063,.1,165);break;
   case 'drip':note(440+index*22,.21,.063,0,990+index*23);break;
   case 'breeze':note(650,.37,.085,0,0,'noise');note(1175,.45,.042,.09,490);break;
   case 'bee':note(180,.31,.026,0,245,'triangle');note(226,.29,.026,.16,160,'triangle');break;
   case 'flutter':for(let i=0;i<3;i++)note(1150,.17,.069,i*.135,0,'noise');break;
   case 'grow':note(310,.26,.081,0,n,'triangle');note(n*1.33,.47,.044,.16);break;
   case 'hint':note(390,.22,.06,0,545);break;
   case 'magic':[523,659,784,1046,1318].forEach((f,i)=>note(f,1,.064,i*.136));break;
   default:note(n,.53,.085);note(n*1.5,.63,.049,.084);
  }
 }
 function visibility(){
  if(document.hidden){
   resumeVoice=!!pending;voice.pause();ctx?.suspend().catch(()=>{});
  }else{
   wake();
   if(resumeVoice&&soundOn){resumeVoice=false;voice.play().then(mix).catch(stop)}
  }
 }
 document.addEventListener('visibilitychange',visibility,{signal});
 window.addEventListener('pagehide',visibility,{signal});
 window.addEventListener('pageshow',visibility,{signal});
 signal.addEventListener('abort',()=>{
  clearInterval(loop);stop();voice.removeAttribute('src');voice.load();
  ctx?.close().catch(()=>{});
 },{once:true});
 wake();mix();
 return {play,replay,stop,wake,effect,mouth,score,
  get sound(){return soundOn},get music(){return musicOn},
  toggleSound(){soundOn=!soundOn;if(!soundOn)stop();else replay();mix()},
  toggleMusic(){musicOn=!musicOn;wake();mix();if(musicOn&&!score)tick()}
 };
}
