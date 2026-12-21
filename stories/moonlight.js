'use strict';
/* Word timings [start,end] in seconds, generated from each narration recording. */
const moonlightWordTimes=[[[0.0,0.22],[0.22,0.52],[0.52,1.04],[1.68,1.82],[1.82,2.12],[2.12,2.22],[2.22,2.52],[2.52,2.88],[2.88,3.2],[3.2,3.58],[3.58,3.68],[3.68,3.96]],[[0.0,0.26],[0.8,1.28],[1.28,1.42],[1.42,1.54],[1.54,1.78],[1.78,2.12],[3.42,3.46],[3.46,3.58],[3.58,3.72],[3.72,4.2],[4.2,4.62],[4.62,4.94],[4.94,5.22]],[[0.0,0.32],[0.32,0.66],[0.66,0.9],[0.9,1.08],[2.3,2.3],[2.64,2.82],[2.82,3.1],[3.1,3.46],[3.46,3.62],[3.62,3.98],[3.98,4.38]],[[0.0,0.18],[0.18,0.44],[0.44,1.16],[1.16,1.4],[1.4,1.78],[1.78,2.38],[2.38,2.68],[2.68,2.98],[2.98,3.18],[3.18,3.56],[3.56,3.94]],[[0.0,0.18],[0.18,0.38],[0.38,1.08],[1.08,1.26],[1.26,1.38],[1.38,1.66],[1.66,2.02],[2.02,2.16],[2.16,2.4],[2.4,2.8]],[[0.0,0.2],[0.46,0.54],[0.74,0.96],[0.96,1.16],[1.16,1.5],[1.5,2.02],[2.02,2.2],[2.2,2.44],[2.44,2.88],[2.88,3.36],[3.36,3.72]],[[0.0,0.14],[0.14,0.3],[0.3,0.6],[0.6,1.08],[1.68,1.82],[1.82,1.94],[1.94,2.12],[2.12,2.42],[2.42,2.8],[2.8,3.0],[3.0,3.24],[3.24,3.68],[3.68,4.02],[4.02,4.34]],[[0.0,0.28],[0.64,0.94],[0.94,1.28],[1.28,1.64],[1.64,2.34],[2.84,2.96],[2.96,3.18],[3.18,3.6],[3.6,4.14],[4.14,4.54],[4.54,4.8]],[[0.0,0.24],[0.24,0.48],[0.48,0.78],[2.08,2.1],[2.1,2.32],[2.32,2.58],[2.58,2.88],[2.88,3.18],[3.64,4.12],[4.12,4.46],[4.46,4.8],[4.8,5.62],[5.62,5.84],[5.84,6.12],[6.12,6.72],[6.72,7.02],[7.02,7.24]]];
// Glup's Moonlight Wish lines, sampled in the same 40 ms windows as the welcome.
const storySpeech={
 light:'00016fcbbaa87a5988bdcc9911000000000acb9dffdf738ffa77986',
 forest:'000110bfff91dffa2111110000009fffa11febad7fec5db5777b753346a80',
 hill:'0009cc6cfc1dff98fffff18ffeff6ffa11affffffe710019fdc36fff411ccecbd9501200',
 home:'0008ffffffffffdd7efc48d91bfb2104feeecba9774100004ffb20fffdda7fffcffaffcffdefdbbb9aa5320',
};
window.MoonlightStory={
 id:'glup-moonlight-wish',title:'Glup and the Moonlight Wish',music:encodeURI('audio/read aloud moonlight wish/moonlight-music-soft.mp3'),format:'read-along',theme:'moonlight',
 scenes:[
  {id:'light',title:'A Little Light',text:'One quiet night, Glup saw a tiny light shining in the grass.',description:'Glup discovers a tiny glowing star on the grass beneath a quiet night sky.',who:'glup',voiceFile:'glup1',line:'Hello, little light! Are you okay?'},
  {id:'lost',title:'A Lost Star',text:'Oh! It was a little star. And it was very far from home.',description:'Glup looks gently at a sad little star that has fallen from the sky.',who:'star',voiceFile:'star2',line:'Hi. I think I’m lost.'},
  {id:'forest',title:'Into the Forest',text:'Glup promised to help. Together, they walked through the moonlit forest.',description:'Glup carries the little star along a winding path between soft moonlit trees.',who:'glup',voiceFile:'glup3',line:'Stay close. We’ll find your way home.'},
  {id:'firefly',lineBreak:5,title:'The Firefly',text:'A tiny firefly joined them and showed them the brightest path.',description:'A friendly glowing firefly lights the forest path for Glup and the star.',who:'star',voiceFile:'star4',line:'Look, Glup! A firefly! Maybe it can help us find the way!'},
  {id:'lake',title:'Across the Lake',text:'The moon sparkled on the water like a silver road.',description:'Glup and the little star stand at a calm lake with a silver reflection of the moon.',who:'moon',voiceFile:'moon5',line:'Follow my light, little friends. I’ll help you find the way.'},
  {id:'hill',title:'Up the Hill',text:'Up, up, up they climbed until the stars seemed very close.',description:'Glup carries the little star up a gentle grassy hill toward the night sky.',who:'glup',voiceFile:'gluo6',line:'We’re getting closer, little star. I can feel it!'},
  {id:'moon',title:'The Moon Helps',text:'The moon smiled down, and the little star began to shine brighter than ever.',description:'A smiling moon shines on Glup and the little star, which glows with warm golden light.',who:'star',voiceFile:'star7',line:'I feel brighter now! Thank you, Moon!'},
  {id:'home',title:'Back Home',text:'Then, with one bright sparkle, the little star floated back home.',description:'Glup watches the little star float up from the hill into the sky.',who:'glup',voiceFile:'glup8',line:'You made it, little star! You found your way home!'},
  {id:'goodnight',title:'Goodnight, Little Star',text:'Glup waved goodbye. And every night after that, one little star seemed to shine just for him.',description:'Glup rests on the hill looking up at his little star shining beside the moon.'}
 ].map((scene,i)=>({...scene,speech:storySpeech[scene.id],audioNarration:encodeURI(`audio/read aloud moonlight wish/${i+1}.mp3`),wordTimes:moonlightWordTimes[i],talkAudio:scene.voiceFile?encodeURI(`audio/read aloud moonlight wish/${scene.voiceFile}.mp3${scene.who==='moon'?'?v=2':''}`):null}))
};

/* The atlas background remains visible until the canvas is ready. */
window.MoonlightArt=(()=>{
 const star=(sad=false)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><path fill="#ffdf83" stroke="#fff0b3" stroke-width="3" stroke-linejoin="round" d="M60 10Q64 10 68 21L78 40 102 44Q114 45 105 55L88 72 91 97Q93 109 81 103L60 92 38 103Q27 109 29 97L33 72 15 55Q6 45 18 44L42 40 53 18Q57 10 60 10Z"/><g class="wish-eyes"><ellipse cx="45" cy="61" rx="4" ry="5" fill="#405165"/><ellipse cx="75" cy="61" rx="4" ry="5" fill="#405165"/></g><path class="wish-mouth" d="${sad?'M51 79Q60 69 69 79':'M51 74Q60 85 69 74'}" fill="none" stroke="#405165" stroke-width="3" stroke-linecap="round"/><ellipse cx="37" cy="71" rx="6" ry="3" fill="#f4a795" opacity=".6"/><ellipse cx="83" cy="71" rx="6" ry="3" fill="#f4a795" opacity=".6"/></svg>`;
 const moon=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="49" fill="#fff1ca"/><circle cx="36" cy="35" r="9" fill="#e7dcb8" opacity=".45"/><circle cx="83" cy="40" r="6" fill="#e7dcb8" opacity=".4"/><path d="M37 61q6-7 12 0m22 0q6-7 12 0" stroke="#7e8588" stroke-width="3" stroke-linecap="round"/><path class="wish-mouth" d="M49 76q11 11 22 0" stroke="#7e8588" fill="none" stroke-width="3" stroke-linecap="round"/></svg>`;
 const trees=`<svg class="moon-trees" viewBox="0 0 1000 480" preserveAspectRatio="none" aria-hidden="true"><g fill="#284b61"><path d="M58 420V154h12v266M189 400V90h14v310M889 411V111h13v300M966 440V181h13v259"/><ellipse cx="65" cy="175" rx="84" ry="140"/><ellipse cx="195" cy="123" rx="70" ry="115"/><ellipse cx="892" cy="145" rx="77" ry="139"/><ellipse cx="980" cy="220" rx="70" ry="120"/></g><g fill="#375f70"><ellipse cx="30" cy="230" rx="52" ry="97"/><ellipse cx="154" cy="151" rx="35" ry="67"/><ellipse cx="931" cy="204" rx="38" ry="100"/></g></svg>`;
 // The supplied illustration sits inside the stage. Its surrounding controls
 // are outside the visible art area. The star retains the existing voice action.
 function fireflyTrail(scene,actor){
  const lights=[[932,205],[888,219],[834,243],[811,281],[838,318],[912,338],
    [1210,294],[1315,326],[1270,355],[1090,383],[1021,421],[1070,443],[964,469],[890,490],[828,503]];
  return `<div class="moon-scene wish-trail" role="group" aria-label="${scene.description}">
   <div class="trail-window"><div class="trail-art">
    <span class="trail-canopy" aria-hidden="true"></span>
    <svg viewBox="0 0 1550 596" class="trail-sparks" aria-hidden="true">
     ${lights.map(([x,y],i)=>`<path style="--twinkle:${-.37*i}s" transform="translate(${x} ${y})" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z"/>`).join('')}
    </svg>
    <span class="trail-glow" aria-hidden="true"></span>
    ${actor('star','trail-star','')}
   </div></div>
  </div>`;
 }
 function scene(scene,actor){
  if(scene.id==='firefly')return fireflyTrail(scene,actor);
  return `<div class="moon-scene wish-scene moon-${scene.id}" role="group" aria-label="${scene.description}">
   <div class="moon-sky-stars" aria-hidden="true">${[[8,14],[19,31],[30,12],[45,24],[58,10],[67,33],[84,19],[93,39],[38,42]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--delay:${i*.6}s">${i%3?'·':'✧'}</i>`).join('')}</div>
   ${actor('moon','moon-disc',moon)}
   <div class="moon-cloud" aria-hidden="true"></div><div class="moon-distant-hill" aria-hidden="true"></div>${['forest','firefly'].includes(scene.id)?trees:''}<div class="moon-water-surface" aria-hidden="true"><span></span><span></span><span></span></div><div class="moon-ground" aria-hidden="true"></div><div class="moon-path" aria-hidden="true"></div>
   ${actor('glup','story-glup moon-glup','')}
   ${actor('star','moon-little-star',star(scene.id==='lost'))}
   ${scene.id==='firefly'?'<span class="moon-firefly" aria-hidden="true"><i></i></span>':''}<div class="moon-foreground" aria-hidden="true"></div>
  </div>`;
 }
 return {star,scene};
})();

window.ReadAlongPlayer=(()=>{
 let glupMotion=null,muted=false;
 let root=null,book=null,page=0,onHome=null,events=null,narration=null,talkVoice=null,music=null,started=false,wordFrame=0;
 function stopNarration(){root?.querySelector('.talk-speaking')?.classList.remove('talk-speaking');cancelAnimationFrame(wordFrame);if(narration){narration.pause();narration=null;}if(talkVoice){talkVoice.pause();talkVoice=null;}highlight(-1);}
 function speakerName(who){
  return who==='glup'?'Glup':who==='star'?'the little star':'the '+who;
 }
 function illustration(scene){
  function actor(who,classes,art){
   if(scene.who!==who)return `<span class="${classes}" aria-hidden="true">${art}</span>`;
   return `<button class="${classes} talk-button" data-read-action="talk" aria-label="Hear ${speakerName(who)} speak">${art}</button>`;
  }
  return (book.art||window.MoonlightArt).scene(scene,actor);
 }
 function speechBubble(scene){
  return `
   <div class="talk-bubble from-${scene.who}" data-dialogue hidden>
    <span id="talk-line" lang="en">${scene.line}</span>
    <button type="button" class="talk-listen" data-read-action="talk" aria-label="Hear ${speakerName(scene.who)} again" aria-describedby="talk-line">
     <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 10H8L14 5V23L8 18H3Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M18 10Q22 14 18 18M21 6Q29 14 21 22" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>
    </button>
   </div>`;
 }
 function dialogue(show){
  const bubble=root.querySelector('[data-dialogue]');
  if(bubble)bubble.hidden=!show;
 }
 function playTalk(continuation){
  if(!soundOn())return;
  const scene=book.scenes[page];
  if(!scene.talkAudio)return;
  stopNarration();dialogue(true);
  if(scene.who!=='glup')book.art?.react(root,scene);
  const talk=root.querySelector('.talk-button');
  void talk?.offsetWidth;
  talk?.classList.add('talk-speaking');
  // Continue on the same media element that the reader started with a tap.
  const voice=talkVoice=continuation||new Audio();
  voice.src=scene.talkAudio;
  glupMotion?.speak(voice,!!continuation);
  const finish=()=>{if(voice===talkVoice)talk?.classList.remove('talk-speaking');};
  voice.addEventListener('ended',finish,{once:true});
  voice.addEventListener('error',finish,{once:true});
  voice.play().catch(finish);}
 function highlight(index){root?.querySelectorAll('.read-word').forEach((word,i)=>word.classList.toggle('reading',i===index));}
 function followWords(audio,times){const tick=()=>{if(audio!==narration)return;const now=audio.currentTime;let index=-1;for(let i=0;i<times.length;i++){if(times[i][0]<=now)index=i;else break;}if(index>=0&&now>times[index][1]+.3)index=-1;highlight(audio.ended?-1:index);if(!audio.ended)wordFrame=requestAnimationFrame(tick);};wordFrame=requestAnimationFrame(tick);}
 function words(scene){
  const list=scene.text.split(' ');
  if(!scene.wordTimes||scene.wordTimes.length!==list.length)return scene.text;
  return list.map((word,i)=>`${i===scene.lineBreak?'<br class="reader-break">':''}<span class="read-word">${word}</span>`).join(' ');
 }
 function playNarration(){
  if(!soundOn())return;
  const scene=book.scenes[page], src=scene.audioNarration;
  if(!src)return;
  stopNarration();
  const audio=narration=new Audio(src);
  const times=scene.wordTimes;
  dialogue(false);
  if(times)followWords(audio,times);
  // All story action follows audible playback, even when the page buffers.
  audio.addEventListener('playing',()=>{
   if(audio!==narration)return;
   if(book.art?.replay)book.art.replay(root);
   else root.querySelector('.moon-scene').getAnimations({subtree:true}).forEach(a=>{if(a instanceof CSSAnimation)a.currentTime=0;});
   glupMotion?.narrate(audio);
  },{once:true});
  audio.addEventListener('ended',()=>{
   if(audio!==narration||!scene.talkAudio)return;
   if(soundOn())playTalk(audio);
   else dialogue(true);
  },{once:true});
  audio.play().catch(error=>{if(audio===narration&&error.name!=='NotAllowedError')dialogue(true);});
 }
 function soundOn(){return !muted;}
 function toggleSound(resume=true){
  muted=!muted;
  const button=root.querySelector('[data-read-action="sound"]');
  button.setAttribute('aria-pressed',String(muted));
  button.setAttribute('aria-label',muted?'Turn on sound':'Mute sound');
  if(muted){
   stopNarration();stopMusic();dialogue(true);
  }else{
   startMusic();
   if(started&&resume)playNarration();
   else dialogue(false);
  }
 }
 // Both music tracks are already attenuated; do not rely on media volume on iOS.
 function startMusic(){
  stopMusic();
  if(!book.music||!soundOn()||document.getElementById('music-button')?.dataset.muted==='true')return;
  music=new Audio(book.music);
  music.loop=true;
  music.play().catch(()=>{});
 }
 function stopMusic(){if(music){music.pause();music=null;}}
 document.addEventListener('visibilitychange',()=>{if(!music)return;if(document.hidden)music.pause();else music.play().catch(()=>{});});
 function close(){glupMotion?.stop();glupMotion=null;stopNarration();stopMusic();events?.abort();events=null;root=null;}
 function open(element,home,entry,startPage){
  close();root=element;onHome=home;book=entry;
  page=Number.isInteger(startPage)&&startPage>0&&startPage<=book.scenes.length?startPage-1:0;
  started=false;
  muted=document.getElementById('sound-button')?.dataset.muted==='true';
  startMusic();
  events=new AbortController();
  root.addEventListener('click',handle,{signal:events.signal});
  root.addEventListener('keydown',event=>{
   if(event.altKey||event.metaKey||event.ctrlKey||event.repeat)return;
   const action={ArrowLeft:'back',ArrowRight:'next'}[event.key];
   if(!action)return;
   event.preventDefault();
   root.querySelector(`[data-read-action="${action}"]`)?.click();
  },{signal:events.signal});
  render();
 }
 function render(){
  stopNarration();
  if(page>0)started=true;
  const scene=book.scenes[page];
  root.innerHTML=`<article class="reader readalong-book" aria-label="${book.title}">
   ${StoryReader.header(book.title,{muted})}
   ${illustration(scene)}
   ${StoryReader.readPanel({scene,words:words(scene),page,total:book.scenes.length,started})}
  </article>`;
  if(scene.talkAudio)root.querySelector('.moon-scene').insertAdjacentHTML('beforeend',speechBubble(scene));
  glupMotion?.stop();
  glupMotion=null;
  const glup=root.querySelector('.moon-glup');
  if(glup){
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=418;
   canvas.setAttribute('aria-hidden','true');
   glup.prepend(canvas);
   glupMotion=animateStoryGlup(glup,scene,book.art?.flight,!soundOn());
  }
  root.querySelector('h1').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
  if(started&&soundOn())playNarration();
  else if(!soundOn())dialogue(true);
 }
 function handle(event){
  const button=event.target.closest('[data-read-action]');
  if(!button||button.disabled)return;
  switch(button.dataset.readAction){
   case 'home':onHome();break;
   case 'back':if(page>0){page--;render();}break;
   case 'next':if(page<book.scenes.length-1){page++;render();}break;
   case 'restart':page=0;render();break;
   case 'sound':toggleSound();break;
   case 'start':
    started=true;
    button.dataset.readAction='narration';
    button.innerHTML=StoryReader.icons.repeat+' Repeat';
    // fall through
   case 'narration':
    if(muted)toggleSound();
    else{if(music?.paused)music.play().catch(()=>{});playNarration();}
    break;
   case 'talk':
    if(muted)toggleSound(false);
    playTalk();break;
  }
 }
 return {open,close};
})();
