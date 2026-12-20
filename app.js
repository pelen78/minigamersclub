'use strict';
const C=window.MiniCatalog;
const $=s=>document.querySelector(s);
const state={screen:'grades',grade:null,category:null,game:null,round:0,question:null,locked:false,sound:true,matched:[],flipped:[],deck:[],session:0,completed:{}};
try{state.completed=JSON.parse(localStorage.getItem('mini-playroom-completed')||'{}')||{};state.sound=localStorage.getItem('mini-playroom-sound')!=='off';}catch{}
let voice=null,audioContext=null,timers=new Set();
// Music has its own mute preference and gain, independent from Glup and effects.
const backgroundMusic=$('#background-music');
let musicEnabled=true,musicStarted=false,musicContext=null,musicGain=null;
try{musicEnabled=localStorage.getItem('mini-playroom-music')!=='off';}catch{}
backgroundMusic.volume=.1;
function musicUI(){const b=$('#music-button');b.dataset.muted=String(!musicEnabled);b.setAttribute('aria-pressed',String(musicEnabled));b.setAttribute('aria-label',musicEnabled?'Mute music':'Play music');}
function startMusic(){
 if(!musicEnabled||document.hidden||!musicStarted||state.screen==='story')return;
 // A separate gain also keeps music quiet on mobile browsers that ignore media volume.
 if(!musicContext){try{const Context=window.AudioContext||window.webkitAudioContext;if(Context){musicContext=new Context();musicGain=musicContext.createGain();musicGain.gain.value=.1;musicContext.createMediaElementSource(backgroundMusic).connect(musicGain);musicGain.connect(musicContext.destination);backgroundMusic.volume=1;}}catch{musicContext=null;backgroundMusic.volume=.1;}}
 musicContext?.resume().catch(()=>{});
 backgroundMusic.play().catch(()=>{});
}
function toggleMusic(){musicEnabled=!musicEnabled;try{localStorage.setItem('mini-playroom-music',musicEnabled?'on':'off');}catch{}musicUI();if(musicEnabled)startMusic();else{backgroundMusic.pause();musicContext?.suspend().catch(()=>{});}}
// Start only after a real interaction; never compete with browser autoplay rules.
document.addEventListener('click',event=>{musicStarted=true;if(event.target.closest('[data-action="music"], [data-action="story"]'))return;startMusic();});
window.addEventListener('pagehide',()=>{backgroundMusic.pause();musicContext?.suspend().catch(()=>{});});
window.addEventListener('pageshow',()=>{startMusic();});
// Refresh replaced recordings on each visit; reuse them while this page stays open.
const voiceRevision=Date.now().toString(36);
const total=6;
const speaker='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4zM17 8q5 4 0 8"/></svg>';
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sprite(art,extra=''){return `<span class="sprite category-art ${extra}" style="--x:${art%3*50}%;--y:${Math.floor(art/3)*100}%" aria-hidden="true"></span>`;}
// Menu covers can share the category grid layout without changing the cards inside Memory.
const activityCovers={size:0,memory:1,patterns:2,'kinder:count':3,subtract:4,'grade1:count':5};
function gameSprite(game){
 const cover=activityCovers[state.grade+':'+game.kind]??activityCovers[game.kind];
 return cover===undefined?sprite(game.art):sprite(cover,'activity-art');
}
function later(fn,ms){const session=state.session;const timer=setTimeout(()=>{timers.delete(timer);if(session===state.session)fn();},ms);timers.add(timer);}
function stopAudio(){if(voice){voice.pause();voice.currentTime=0;voice=null;}window.speechSynthesis?.cancel();}
function leave(){homeGlup?.stop();homeGlup=null;window.MiniStory?.close();state.session++;for(const timer of timers)clearTimeout(timer);timers.clear();stopAudio();state.locked=false;}
function speak(text){stopAudio();if(!state.sound||!('speechSynthesis' in window))return;const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=.86;utterance.pitch=1.04;const english=window.speechSynthesis.getVoices().find(v=>v.lang==='en-US');if(english)utterance.voice=english;window.speechSynthesis.speak(utterance);}
function recording(file,fallback){stopAudio();if(!state.sound)return;const clip=new Audio(`audio/${file}.mp3?v=${voiceRevision}`);voice=clip;clip.volume=.8;clip.play().catch(()=>{if(voice===clip)speak(fallback);});}
function chime(){if(!state.sound)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const now=audioContext.currentTime;[523,659,784].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.frequency.value=frequency;g.gain.setValueAtTime(.0001,now+i*.085);g.gain.exponentialRampToValueAtTime(.06,now+i*.085+.02);g.gain.exponentialRampToValueAtTime(.0001,now+i*.085+.3);o.connect(g);g.connect(audioContext.destination);o.start(now+i*.085);o.stop(now+i*.085+.31);});}catch{}}
function soundUI(){const b=$('#sound-button');b.dataset.muted=String(!state.sound);b.setAttribute('aria-label',state.sound?'Turn sound off':'Turn sound on');}
function glup(message,pose='idle'){const g=$('#glup');$('#glup-message').textContent=message;g.style.setProperty('--x',pose==='cheer'?'50%':pose==='think'?'100%':'0%');g.className=`sprite glup ${pose}`;}
function focusMain(){document.body.dataset.screen=state.screen;requestAnimationFrame(()=>{$('#main').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});});}
function crumb(){const toLevels=state.screen==='games';return `<nav class="crumb" aria-label="Back"><button data-action="${toLevels?'home':'games'}"><svg class="crumb-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${toLevels?'Back to Levels':'Games'}</button></nav>`;}
function heading(eyebrow,title,sub){return `<h1 class="scene-title">${title}</h1>`;}
const levelIcons=[
'<circle cx="18" cy="44" r="12"/><rect x="35" y="33" width="23" height="23" rx="5"/><path d="M32 6 19 26h26Z"/>',
'<rect x="4" y="31" width="26" height="26" rx="4"/><rect x="34" y="31" width="26" height="26" rx="4"/><rect x="19" y="3" width="26" height="25" rx="4"/><path stroke-width="2.8" d="M27 21l5-11 5 11m-8-4h6M14 38v12h5c5 0 5-6 0-6h-5 4c5 0 5-6 0-6Zm38 2a6 6 0 1 0 0 8"/>',
'<path d="M32 16Q19 8 5 12v39q14-4 27 4 13-8 27-4V12q-14-4-27 4v39M13 23l10 2m-10 8 10 2m18-10 10-2m-10 12 10-2"/>'];
let homeGlup;
function setupHomeGlup(auto){
 const button=$('.home-mascot');
 const clip=new Audio(`audio/glup-welcome.mp3?v=${voiceRevision}`);
 clip.preload='auto';
 clip.volume=.8;
 const motion=animateHomeGlup(button,clip);
 let pending=auto, attempt=0;
 const jump=auto ? jumpIntoClassroom(button) : null;
 if(jump){
  jump.pause();
  // Don't spend the jump in a background tab. Start the greeting on landing.
  motion.ready.then(()=>{
   if(!button.isConnected)return;
   if(document.hidden)document.addEventListener('visibilitychange',startJump,{once:true});
   else startJump();
  });
  jump.onfinish=retry;
 }
 function startJump(){if(button.isConnected)jump.play();}
 function retry(){
  if(pending && !document.hidden && (!jump || jump.playState==='finished'))greet();
 }
 function greet(){
  if(jump && jump.playState!=='finished'){pending=true;return;}
  pending=false;
  motion.wave();
  button.classList.remove('needs-tap');
  if(!state.sound||document.hidden)return;
  stopAudio();
  voice=clip;
  const id=++attempt;
  clip.play().catch(error=>{
   if(voice!==clip||id!==attempt)return;
   voice=null;
   if(error.name==='NotAllowedError'){
    pending=true;
    button.classList.add('needs-tap');
   }else speak('Hi, friend! Let’s discover something together.');
  });
 }
 if(!jump)retry();
 return {
  greet,retry,
  stop(){
   pending=false;
   document.removeEventListener('visibilitychange',startJump);
   jump?.cancel();
   motion.stop();
  },
  mute(){pending=false;button.classList.remove('needs-tap');}
 };
}
// Retry blocked autoplay on any interaction that keeps the welcome screen open.
// Run after the controls so navigating away or muting can cancel the greeting.
document.addEventListener('click',()=>homeGlup?.retry());
document.addEventListener('keydown',event=>{
 if(!event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey &&
    !['Enter',' ','Escape'].includes(event.key))homeGlup?.retry();
});
function selectHomeSection(hash){
 const nav=$('.home-navigation');
 const current=Array.from(nav.querySelectorAll('a')).find(link=>link.hash===hash);
 nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
 (current || nav.querySelector('a')).setAttribute('aria-current','location');
}
$('.home-navigation').addEventListener('click',event=>{
 const link=event.target.closest('a');
 if(link)selectHomeSection(link.hash);
});
window.addEventListener('hashchange',()=>selectHomeSection(location.hash));
function showGrades(auto=false,section='#levels-title'){
 selectHomeSection(section);
 leave();
 state.screen='grades';state.grade=null;state.category=null;state.game=null;
 $('.glup-panel').classList.remove('playing');
 glup("Hi! I'm Glup. Which level shall we explore?");
 $('#main').innerHTML=`<section class="home-hero" aria-labelledby="home-title">
   <div class="home-hero-copy">
    <h1 id="home-title">Hi, I’m <span class="hero-name">Glup!</span></h1>
    <p>Ready to <span class="hero-play">play</span>, <span class="hero-color">color</span>, or <span class="hero-read">read</span>?</p>
   </div>
   <button class="home-mascot" data-action="home-hello" aria-label="Say hello to Glup">
    <canvas class="sprite" width="418" height="418" style="--x:0%;--y:100%" aria-hidden="true"></canvas>
    <span class="tap-hint" aria-hidden="true">${speaker}</span>
   </button>
 </section>
 <section class="home-levels" aria-labelledby="levels-title">
  <h2 class="home-section-title" id="levels-title" tabindex="-1">Choose your level</h2>
  <div class="home-levels-grid">${C.grades.map((grade,index)=>`<button class="home-level ${grade.color}" data-action="grade" data-grade="${grade.id}">
   <svg class="level-icon" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${levelIcons[index]}</svg><span class="home-level-name">${grade.name}</span><span class="home-card-arrow" aria-hidden="true">›</span>
  </button>`).join('')}</div>
 </section>
 <div class="home-shelves">${window.MiniColoring.card()}${window.MiniStory.card()}</div>`;
 focusMain();
 window.MiniStory.mount();
 startMusic();
 homeGlup=setupHomeGlup(auto);
}
function showColoringLibrary(drawing){
 leave();
 state.screen='coloring-library';
 glup('Pick a picture to color!');
 window.MiniColoring.gallery($('#main'));
 focusMain();
 if(drawing)requestAnimationFrame(()=>document.getElementById(`coloring-page-${drawing}`)?.focus());
}
function showGames(){leave();state.screen='games';state.category='all';$('.glup-panel').classList.remove('playing');const list=C.games[state.grade];const level=C.grades.find(g=>g.id===state.grade),name=level.name;glup('Pick a game. I’ll be right here with you!');
 $('#main').innerHTML=crumb()+`<section class="home-panel games-panel" data-grade="${state.grade}"><header class="panel-heading"><svg class="heading-accent" viewBox="0 0 36 34" aria-hidden="true"><path d="M5 29q3-8 12-11" stroke="#f3b63f"/><path d="M21 21q2-9 9-15" stroke="#4aa3dc"/></svg><div class="panel-title"><h1 class="scene-title">${name}</h1><p class="panel-motto">${level.motto}</p></div><p class="panel-note">${level.note[0]}<br>${level.note[1]} <svg class="doodle-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 15 2 11 2 7.2 2 4.3 4.3 2 7.1 2c2 0 3.8 1.1 4.9 2.8C13.1 3.1 14.9 2 16.9 2 19.7 2 22 4.3 22 7.2 22 11 19 15 12 20z"/></svg></p></header><div class="tiles game-tiles">${list.map(g=>{const cat=C.categories.find(c=>c.id===g.category);return `<button class="tile game-tile ${cat.color}" data-action="start" data-game="${g.id}">${state.completed[state.grade+':'+g.id]?'<span class="check-mark" aria-label="Played">✓</span>':''}${gameSprite(g)}<span class="tile-title"><span class="tile-name">${g.name}</span></span></button>`;}).join('')}</div></section><p class="home-tagline"><span class="tagline-swoosh" aria-hidden="true"></span><svg class="doodle-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C5 15 2 11 2 7.2 2 4.3 4.3 2 7.1 2c2 0 3.8 1.1 4.9 2.8C13.1 3.1 14.9 2 16.9 2 19.7 2 22 4.3 22 7.2 22 11 19 15 12 20z"/></svg><span>Small steps. Brighter tomorrows.</span><span class="tagline-swoosh" aria-hidden="true"></span></p>`;
 recording('glup-selectgame','Pick a game.');focusMain();}
function play(id){leave();state.screen='play';state.game=C.games[state.grade].find(g=>g.id===id);state.round=0;$('.glup-panel').classList.add('playing');glup('Let’s give it a try!');
 $('#main').innerHTML=crumb()+`<section class="play-panel" data-activity="${state.grade}:${id}" aria-label="${state.game.name}"><div class="play-header"><h1>${state.game.name}</h1><span id="round-label" class="round-label"></span></div><div class="progress" id="progress" aria-label="Activity progress"></div><div class="question-row"><div class="question" id="question"></div></div><div class="question-visual" id="question-visual"></div><div id="answers"></div><p id="feedback" class="feedback" role="status"></p><div id="play-actions" class="play-actions"><button class="secondary listen" data-action="listen">${speaker} Listen again</button><button class="secondary back-games" data-action="games" data-category="${state.category||'all'}"><svg class="back-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>Back to games</button></div></section>`;
 if(id==='memory')startMemory();
 else{
  state.deck=[];
  if(id==='animals'){
   if(state.grade==='prek')state.deck=C.animalSoundDeck();
   if(state.grade==='grade1')state.deck=C.habitatDeck();
   if(state.grade==='kinder'){
    state.deck=C.animalHomesDeck(total,state.previousHomes);
    state.previousHomes=state.deck.map(q=>q.answer);
   }
  }
  nextQuestion();
 }
 focusMain();}
function progress(n,max=total){$('#round-label').textContent=`${Math.min(n+1,max)} of ${max}`;$('#progress').innerHTML=Array.from({length:max},(_,i)=>`<span class="${i<n?'done':i===n?'current':''}"></span>`).join('');$('#progress').setAttribute('aria-label',`${n} of ${max} completed`);}
/* Avoid repeats: remember recent questions per game (also across visits) and prefer the least recently asked. */
let recentQuestions={};try{recentQuestions=JSON.parse(localStorage.getItem('mini-playroom-recent')||'{}')||{};}catch{}
function freshQuestion(grade,kind){const id=grade+':'+kind,recent=recentQuestions[id]||[],key=q=>q.prompt+'|'+String(q.answer),age=q=>{const seen=recent.lastIndexOf(key(q));return seen<0?Infinity:recent.length-seen;};const tried=[];let pick=null;for(let i=0;i<40&&!pick;i++){const q=C.generate(grade,kind);if(age(q)>6)pick=q;else tried.push(q);}for(const gap of [2,1]){if(pick)break;const fresh=tried.filter(q=>age(q)>gap);if(fresh.length)pick=fresh[Math.floor(Math.random()*fresh.length)];}pick??=tried[0];recentQuestions[id]=[...recent,key(pick)].slice(-12);try{localStorage.setItem('mini-playroom-recent',JSON.stringify(recentQuestions));}catch{}return pick;}
/* Recorded voice for Pre-K Color Match; colors without a recording fall back to the browser voice. */
const colorClips=new Set(['Black','Blue','Brown','Green','Orange','Pink','Purple','Red','White','Yellow']);
function isColorMatch(){return state.grade==='prek'&&state.game?.kind==='colors';}
function isShapeFinder(){return state.grade==='prek'&&state.game?.kind==='shapes';}
/* Recorded voice for Pre-K Shape Finder; a missing file falls back to the browser voice. */
function shapeClip(q){return encodeURI(`prek shape match/find ${String(q.answer).replace('-',' ').toLowerCase()}`);}
/* Recorded voice for Pre-K Count It!; every round uses the same prompt. */
function isCountIt(){return state.grade==='prek'&&state.game?.kind==='count';}
function prekPromptClip(kind,{answer,figure}){
 switch(kind){
  case 'letters':return `letter twins/matching ${answer.toLowerCase()}`;
  case 'feelings':return `prek prompts/find ${answer}`;
  case 'animals':return `prek prompts/${answer.toLowerCase()}`;
  case 'size':return figure==='circle'?`prek prompts/${answer}`:`prek prompts/${figure} ${answer}`;
  case 'memory':return 'prek prompts/turn over two cards';
  case 'patterns':return 'prek prompts/which color comes next';
 }
}
function kinderPromptClip(kind,q){
 switch(kind){
  case 'shapes':
  case 'animals':return 'kinder/'+q.answer.toLowerCase().replaceAll(' ','-');
  case 'letters':return 'kinder/letter-'+q.answer;
  case 'numbers':return 'kinder/'+q.numberCue;
  case 'count':return 'kinder/altogether';
  case 'feelings':return 'feeling stories/'+q.answer;
  case 'memory':
  case 'patterns':return prekPromptClip(kind,q);
 }
}
function gradeOnePromptClip(kind,q){
 if(kind==='memory'||kind==='patterns')return prekPromptClip(kind,q);
 const name=q.clip||{math:'add',subtract:'subtract',count:'tens'}[kind];
 return name&&'grade1/'+name;
}
const promptClips={prek:prekPromptClip,kinder:kinderPromptClip,grade1:gradeOnePromptClip};
function sayPrompt(){
 const q=state.question;
 if(isColorMatch()&&colorClips.has(q.answer))return recording(encodeURI(`prek_color match/find ${q.answer.toLowerCase()}`),q.prompt);
 if(isShapeFinder())return recording(shapeClip(q),q.prompt);
 if(isCountIt())return recording(encodeURI('prek how many/how many buttons'),q.prompt);
 const clip=promptClips[state.grade](state.game.kind,q);
 if(clip)return recording(encodeURI(clip),q.prompt);
 speak(q.prompt);
}
function nextQuestion(){state.locked=false;state.question=state.deck[state.round]??freshQuestion(state.grade,state.game.kind);const q=state.question;progress(state.round);$('#question').textContent=q.prompt;$('#question').classList.toggle('long',q.prompt.length>30);$('#question-visual').innerHTML=q.visual;$('#answers').className=`answers ${q.options.length===2?'two':''}`;$('#answers').innerHTML=q.options.map((o,i)=>`<button class="answer" data-action="answer" data-option="${i}" aria-label="${escapeHtml(o.label)}">${o.visual||''}<span class="answer-label">${escapeHtml(o.label)}</span></button>`).join('');$('#feedback').textContent='';sayPrompt();}
function answer(index,button){if(state.locked)return;const option=state.question.options[index];if(!option)return;
 const slot=state.grade==='kinder'&&state.game.kind==='patterns'&& $('#question-visual .pattern-slot');
 const letter=$('#question-visual .letter-slot');
 if(letter){
  letter.textContent=option.key;
  letter.classList.add(option.key===state.question.answer?'correct':'wrong');
 }
 if(slot)slot.innerHTML=option.visual;
 if(option.key===state.question.answer){
  state.locked=true;
  $('#answers').querySelectorAll('button').forEach(b=>b.disabled=true);
  button.classList.add('correct');
  if(state.question.completedVisual)$('#question-visual').innerHTML=state.question.completedVisual;
  $('#feedback').textContent='You found it!';
  glup('You found it! Nice thinking.','cheer');
  chime();state.round++;progress(state.round);
  later(()=>{if(state.round===total)win();else{glup('Ready for the next one?');nextQuestion();}},slot||letter?1900:1250);
 }
 else{state.locked=true;button.classList.add('wrong');$('#feedback').textContent='Let’s try another one. You can do it!';glup('Take another look. You can do it!','think');recording(encodeURI('prek feedback/try another one'),'Try another one. You can do it!');later(()=>{if(letter){letter.textContent='_';letter.classList.remove('wrong');}if(slot)slot.textContent='?';button.classList.remove('wrong');state.locked=false;},slot||letter?1100:700);}}
function startMemory(){
 state.pairs=C.generate(state.grade,'memory').pairs;
 state.question={prompt:'Turn over two cards. Can you find the matching pictures?'};
 $('#question').textContent=state.question.prompt;
 $('#question-visual').innerHTML='';
 $('#answers').className='memory-grid';
 if(state.grade==='prek')state.memoryArt=C.shuffle(C.categories.map(c=>c.art));
 dealMemory();
}
function dealMemory(){
 state.matched=[];
 state.flipped=[];
 state.locked=false;
 $('#feedback').textContent='';
 let pictures;
 if(state.grade==='prek'){
  // Rotate three pictures through six distinct boards, changing two pictures each round.
  const art=state.memoryArt;
  pictures=[0,1,3].map(offset=>art[(state.round+offset)%art.length]);
  progress(state.round);
 }else{
  pictures=Array.from({length:state.pairs},(_,i)=>i);
  progress(0,state.pairs);
 }
 state.deck=C.shuffle(pictures.flatMap(art=>[art,art]));
 renderMemory();
 sayPrompt();
}
function renderMemory(){const focusIndex=document.activeElement?.dataset?.card;$('#answers').innerHTML=state.deck.map((art,i)=>{const matched=state.matched.includes(art),open=state.flipped.includes(i)||matched;return `<button class="memory-card ${open?'open':''} ${matched?'matched':''}" data-action="flip" data-card="${i}" ${matched?'disabled':''} aria-label="${open?C.categories[art].name+(matched?', matched':''):'Turn over card '+(i+1)}">${open?sprite(art,'memory-art'):'★'}</button>`;}).join('');if(focusIndex!==undefined)$('#answers').querySelector(`[data-card="${focusIndex}"]:not(:disabled)`)?.focus({preventScroll:true});}
function flip(index){if(state.locked||state.flipped.includes(index)||state.matched.includes(state.deck[index]))return;state.flipped.push(index);renderMemory();if(state.flipped.length<2)return;state.locked=true;const [a,b]=state.flipped;
 if(state.deck[a]===state.deck[b]){
  state.matched.push(state.deck[a]);
  $('#feedback').textContent='A matching pair!';
  glup('Two of a kind!','cheer');
  chime();
  const boardComplete=state.matched.length===state.pairs;
  const firstPairs=state.grade==='prek';
  if(!firstPairs)progress(state.matched.length,state.pairs);
  else if(boardComplete)progress(++state.round);
  later(()=>{
   if(!boardComplete){
    state.flipped=[];
    state.locked=false;
    renderMemory();
   }else if(firstPairs&&state.round<total){
    glup('Ready for the next one?');
    dealMemory();
   }else win();
  },900);
 }
 else{const feedback='Remember those pictures. Try another pair.';$('#feedback').textContent=feedback;glup('Let’s remember where those pictures are.','think');recording(encodeURI('prek feedback/try another pair'),feedback);later(()=>{state.flipped=[];state.locked=false;renderMemory();},1250);}}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<22;i++){const e=document.createElement('span');e.className='confetti';e.style.cssText=`--left:${Math.random()*100}%;--delay:${Math.random()*.4}s;--confetti:${C.colors[i%6][1]}`;$('#celebration').append(e);setTimeout(()=>e.remove(),2200);}}
function win(){stopAudio();state.screen='win';state.locked=true;state.completed[state.grade+':'+state.game.id]=true;try{localStorage.setItem('mini-playroom-completed',JSON.stringify(state.completed));}catch{}glup('Look what you discovered! I’m proud of you.','cheer');$('#main').innerHTML=crumb()+`<section class="play-panel"><div class="win-star" aria-hidden="true">★</div><h1>You did it!</h1><p class="win-copy">${state.game.name} complete.</p><p class="subtitle">A little practice makes a big difference.</p><div class="play-actions"><button class="primary" data-action="start" data-game="${state.game.id}">Play again</button><button class="secondary" data-action="games" data-category="${state.category||'all'}">More games →</button></div></section>`;confetti();const feedback='You did it! Great exploring!';recording(encodeURI('prek feedback/you did it'),feedback);focusMain();}
document.addEventListener('click',event=>{const button=event.target.closest('button[data-action],a[data-action]');if(!button||button.disabled)return;switch(button.dataset.action){
 case 'home':showGrades();break;
 case 'coloring-library':event.preventDefault();showColoringLibrary(button.dataset.drawing);break;
 case 'coloring':leave();state.screen='coloring';glup('Pick a color and make it yours!');window.MiniColoring.open($('#main'),button.dataset.drawing);focusMain();break;
 case 'coloring-home':showGrades(false,'#coloring-library-title');requestAnimationFrame(()=>$('.coloring-cover')?.focus());break;
 case 'story':{
  const id=button.dataset.story;
  leave();state.screen='story';backgroundMusic.pause();musicContext?.suspend().catch(()=>{});focusMain();
  window.MiniStory.open($('#main'),()=>{
   showGrades(false,'#stories-title');
   requestAnimationFrame(()=>{
    $('#stories-library')?.scrollIntoView({block:'start'});
    const cover=document.querySelector(`[data-story="${id}"]`);
    cover?.scrollIntoView({block:'nearest',inline:'nearest'});
    cover?.focus({preventScroll:true});
   });
  },id);
  break;
 }
 case 'story-filter':selectHomeSection('#stories-title');window.MiniStory.filter(button.dataset.filter);break;
 case 'grade':state.grade=button.dataset.grade;showGames();break;
 case 'games':showGames();break;
 case 'start':play(button.dataset.game);break;
 case 'answer':answer(Number(button.dataset.option),button);break;
 case 'flip':flip(Number(button.dataset.card));break;
 case 'listen':sayPrompt();break;
 case 'music':toggleMusic();break;
 case 'sound':state.sound=!state.sound;stopAudio();if(!state.sound)audioContext?.suspend();else audioContext?.resume();try{localStorage.setItem('mini-playroom-sound',state.sound?'on':'off');}catch{}soundUI();if(state.sound)homeGlup?.greet();else homeGlup?.mute();break;
 case 'home-hello':homeGlup.greet();break;
 case 'hello':if(state.sound)document.body.classList.add('glup-greeted');glup('Hi, friend! Let’s discover something together.','cheer');recording('glup-welcome','Hi, friend! Let’s discover something together.');break;
 case 'welcome':glup('Pick your level. Let’s have some fun!','cheer');recording('glup-welcome2','Pick your level.');break;
}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAudio();audioContext?.suspend();backgroundMusic.pause();musicContext?.suspend().catch(()=>{});}else{if(state.sound)audioContext?.resume();startMusic();homeGlup?.retry();}});
soundUI();musicUI();showGrades(true,location.hash);
const openingSection=document.getElementById(location.hash.slice(1));
if(openingSection)requestAnimationFrame(()=>openingSection.scrollIntoView());
