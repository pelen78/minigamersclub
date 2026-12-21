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
function audioButtons(action,enabled,label){
 document.querySelectorAll('button[data-action="'+action+'"]').forEach(button=>{
  button.dataset.muted=String(!enabled);
  button.setAttribute('aria-pressed',String(enabled));
  button.setAttribute('aria-label',label);
 });
}
function musicUI(){audioButtons('music',musicEnabled,musicEnabled?'Mute music':'Play music');}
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
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sprite(art,extra=''){return `<span class="sprite category-art ${extra}" style="--x:${art%3*50}%;--y:${Math.floor(art/3)*100}%" aria-hidden="true"></span>`;}
function later(fn,ms){const session=state.session;const timer=setTimeout(()=>{timers.delete(timer);if(session===state.session)fn();},ms);timers.add(timer);}
function stopAudio(){if(voice){voice.pause();voice.currentTime=0;voice=null;}window.speechSynthesis?.cancel();}
function leave(){window.MiniStory?.close();state.session++;for(const timer of timers)clearTimeout(timer);timers.clear();stopAudio();state.locked=false;}
function speak(text){stopAudio();if(!state.sound||!('speechSynthesis' in window))return;const utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=.86;utterance.pitch=1.04;const english=window.speechSynthesis.getVoices().find(v=>v.lang==='en-US');if(english)utterance.voice=english;window.speechSynthesis.speak(utterance);}
function recording(file,fallback){stopAudio();if(!state.sound)return;const clip=new Audio(`audio/${file}.mp3?v=${voiceRevision}`);voice=clip;clip.volume=.8;clip.play().catch(()=>{if(voice===clip)speak(fallback);});}
function chime(){if(!state.sound)return;try{audioContext??=new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const now=audioContext.currentTime;[523,659,784].forEach((frequency,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.frequency.value=frequency;g.gain.setValueAtTime(.0001,now+i*.085);g.gain.exponentialRampToValueAtTime(.06,now+i*.085+.02);g.gain.exponentialRampToValueAtTime(.0001,now+i*.085+.3);o.connect(g);g.connect(audioContext.destination);o.start(now+i*.085);o.stop(now+i*.085+.31);});}catch{}}
function soundUI(){audioButtons('sound',state.sound,state.sound?'Turn sound off':'Turn sound on');}
function glup(message,pose='idle'){const g=$('#glup');$('#glup-message').textContent=message;g.style.setProperty('--x',pose==='cheer'?'50%':pose==='think'?'100%':'0%');g.className=`sprite glup ${pose}`;}
function focusMain(){
 document.body.dataset.screen=state.screen;
 document.body.toggleAttribute('data-room',!!$('#main .room'));
 soundUI();musicUI();
 startMusic();
 requestAnimationFrame(()=>{
  $('#main').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
 });
}
function menuScreen(screen,markup){
 leave();
 state.screen=screen;
 state.game=null;
 $('#main').innerHTML=markup;
 focusMain();
}
function showHome(auto=false){
 state.grade=null;
 menuScreen('home',Playroom.home());
 if(auto&&state.sound&&!document.hidden){
  // A blocked greeting can still be played by touching Glup.
  const clip=new Audio('audio/glup-welcome.mp3');
  voice=clip;clip.volume=.8;
  clip.play().catch(()=>{if(voice===clip)voice=null;});
 }
}
function showGames(){
 const grade=C.grades.find(g=>g.id===state.grade);
 menuScreen('games',Playroom.shelf(grade,C.games[grade.id],state.completed));
 recording('glup-selectgame','Pick a game.');
}
function showColoringLibrary(){
 leave();state.screen='coloring-library';
 window.MiniColoring.gallery($('#main'));
 focusMain();
}
function showStories(){
 menuScreen('stories',Playroom.stories());
 window.MiniStory.mount();
}
let openedColors=false;
function play(id){
 leave();
 state.screen='play';state.game=C.games[state.grade].find(g=>g.id===id);state.round=0;
 $('#main').innerHTML=Playroom.activity(state.grade,state.game);
 if(id==='memory')startMemory();
 else{
  state.deck=C.lessonDeck(state.grade,id);
  if(isColorMatch()&&!openedColors){
   // Open on the pictured challenge, then resume the normal shuffled questions.
   openedColors=true;
   state.deck=[{prompt:'Find purple!',answer:'Purple',options:['Brown','Purple','Orange','Black'].map(label=>({label,key:label}))}];
   recentQuestions['prek:colors']=[...(recentQuestions['prek:colors']||[]),'Find purple.|Purple'].slice(-12);
  }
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
 focusMain();
}

function progress(n,max=total){
 $('.room-progress').classList.toggle('original-progress',n===0&&max===6);
 $('#round-label').textContent=`${Math.min(n+1,max)} of ${max}`;
 $('#progress').innerHTML=Array.from({length:max},(_,i)=>`<span class="${i<n?'done':i===n?'current':''}"></span>`).join('');
 $('#progress').setAttribute('aria-label',`${n} of ${max} completed`);
}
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
function prekPromptClip(kind,{answer}){
 switch(kind){
  case 'letters':return `letter twins/matching ${answer.toLowerCase()}`;
  case 'feelings':return `prek prompts/find ${answer}`;
  case 'animals':return `prek prompts/${answer.toLowerCase()}`;
 }
}
function sharedPromptClip(kind,{answer,figure}){
 switch(kind){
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
 }
}
function gradeOnePromptClip(kind,q){
 const name=q.clip||{math:'add',subtract:'subtract',count:'tens'}[kind];
 return name&&'grade1/'+name;
}
const promptClips={prek:prekPromptClip,kinder:kinderPromptClip,grade1:gradeOnePromptClip};
function sayPrompt(){
 const q=state.question;
 if(isColorMatch()&&colorClips.has(q.answer))return recording(encodeURI(`prek_color match/find ${q.answer.toLowerCase()}`),q.prompt);
 if(isShapeFinder())return recording(shapeClip(q),q.prompt);
 if(isCountIt())return recording(encodeURI('prek how many/how many buttons'),q.prompt);
 const clip=q.recording||sharedPromptClip(state.game.kind,q)||promptClips[state.grade](state.game.kind,q);
 if(clip)return recording(encodeURI(clip),q.prompt);
 speak(q.prompt);
}
function nextQuestion(){
 state.locked=false;
 state.orderStep=0;
 state.question=state.deck[state.round]??freshQuestion(state.grade,state.game.kind);
 progress(state.round);
 Playroom.question(state.question,isColorMatch(),escapeHtml);
 sayPrompt();
}
function answer(index,button){
 if(state.locked||button.disabled)return;
 const question=state.question,option=question.options[index];
 if(!option)return;
 const expected=question.order?.[state.orderStep]??question.answer;
 const correct=option.key===expected;
 const slot=$('#question-visual .pattern-slot');
 const letter=$('#question-visual .letter-slot');
 if(letter){
  letter.textContent=option.key;
  letter.classList.add(correct?'correct':'wrong');
 }
 if(slot){
  slot.innerHTML=option.visual;
  slot.classList.add(correct?'correct':'wrong');
 }
 if(!correct){
  state.locked=true;
  button.classList.add('wrong');
  $('#feedback').textContent='Let’s try another one. You can do it!';
  glup('Take another look. You can do it!','think');
  recording(encodeURI('prek feedback/try another one'),'Try another one. You can do it!');
  later(()=>{
   if(letter){letter.textContent='_';letter.classList.remove('wrong');}
   if(slot){slot.textContent='?';slot.classList.remove('wrong');}
   button.classList.remove('wrong');
   $('#feedback').textContent='';
   state.locked=false;
  },slot||letter?1100:700);
  return;
 }
 button.classList.add('correct');
 chime();
 if(question.order){
  // A turn is one complete ordering. Correct taps survive retries and replay.
  const hadFocus=button.matches(':focus-visible');
  button.disabled=true;
  Playroom.markSize(button,state.orderStep++);
  if(state.orderStep<question.order.length){
   if(hadFocus)$('#answers button:enabled').focus({preventScroll:true});
   return;
  }
 }
 state.locked=true;
 $('#answers').querySelectorAll('button').forEach(b=>b.disabled=true);
 $('#feedback').textContent='You found it!';
 glup('You found it! Nice thinking.','cheer');
 state.round++;
 progress(state.round);
 later(()=>{
  if(state.round===total)win();
  else{glup('Ready for the next one?');nextQuestion();}
 },slot||letter?1900:1250);
}
function startMemory(){
 state.pairs=C.generate(state.grade,'memory').pairs;
 state.question={prompt:'Turn over two cards. Can you find the matching pictures?'};
 Playroom.question(state.question,false,escapeHtml);
 $('#question-visual').innerHTML='';
 $('#answers').className='room-memory';
 $('#answers').style.setProperty('--pairs',state.pairs);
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
function flip(index){if(state.locked||state.flipped.includes(index)||state.matched.includes(state.deck[index]))return;$('#feedback').textContent='';state.flipped.push(index);renderMemory();if(state.flipped.length<2)return;state.locked=true;const [a,b]=state.flipped;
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
function win(){
 stopAudio();state.screen='win';state.locked=true;
 state.completed[state.grade+':'+state.game.id]=true;
 try{localStorage.setItem('mini-playroom-completed',JSON.stringify(state.completed));}catch{}
 $('#main').innerHTML=Playroom.finish(state.game);
 confetti();
 recording(encodeURI('prek feedback/you did it'),'You did it! Great exploring!');
 focusMain();
}

// Keep the original section links and make Back work between rooms, too.
function route(auto=false,previous=''){
 const [section,id,game]=location.hash.slice(1).split('/');
 const [from,returnId]=previous.slice(1).split('/');
 switch(section){
  case 'levels-title':
   state.grade=null;menuScreen('levels',Playroom.levels(C.grades));
   recording('glup-welcome2','Pick your level.');
   return;
  case 'games':
  case 'play':
   if(!C.grades.some(g=>g.id===id))break;
   state.grade=id;
   if(section==='play'&&C.games[id].some(g=>g.id===game))play(game);
   else showGames();
   return;
  case 'coloring-library-title':
   showColoringLibrary();
   if(from==='color')requestAnimationFrame(()=>document.getElementById('coloring-page-'+returnId)?.focus({preventScroll:true}));
   return;
  case 'color':
   leave();state.screen='coloring';glup('Pick a color and make it yours!');
   window.MiniColoring.open($('#main'),id);focusMain();return;
  case 'stories-title':
   showStories();
   if(from==='story')requestAnimationFrame(()=>window.MiniStory.restore(returnId));
   return;
  case 'story':
   leave();state.screen='story';backgroundMusic.pause();musicContext?.suspend().catch(()=>{});
   window.MiniStory.open($('#main'),()=>navigate('#stories-title',true),id,Number(game));
   focusMain();return;
 }
 showHome(auto);
}
function navigate(hash,back=false){
 const previous=location.hash;
 if(back&&history.state?.from===hash&&hash!==previous){history.back();return;}
 if(hash!==previous){
  const url=location.pathname+location.search+hash;
  if(back)history.replaceState(null,'',url);
  else history.pushState({from:previous},'',url);
 }
 route(false,previous);
}
window.addEventListener('hashchange',event=>route(false,new URL(event.oldURL).hash));
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-action],a[data-action]');
 if(!button||button.disabled)return;
 switch(button.dataset.action){
  case 'home':navigate('',true);break;
  case 'levels':navigate('#levels-title',state.screen!=='home');break;
  case 'coloring-library':navigate('#coloring-library-title',state.screen==='coloring');break;
  case 'coloring':navigate('#color/'+button.dataset.drawing);break;
  case 'stories':navigate('#stories-title');break;
  case 'story':navigate('#story/'+button.dataset.story);break;
  case 'grade':navigate('#games/'+button.dataset.grade);break;
  case 'games':navigate('#games/'+state.grade,true);break;
  case 'start':navigate('#play/'+state.grade+'/'+button.dataset.game);break;
  case 'answer':answer(Number(button.dataset.option),button);break;
  case 'flip':flip(Number(button.dataset.card));break;
  case 'listen':sayPrompt();break;
  case 'music':toggleMusic();break;
  case 'sound':
   state.sound=!state.sound;stopAudio();
   if(!state.sound)audioContext?.suspend();else audioContext?.resume();
   try{localStorage.setItem('mini-playroom-sound',state.sound?'on':'off');}catch{}
   soundUI();
   if(state.sound&&state.screen==='play')sayPrompt();
   if(state.sound&&state.screen==='home')recording('glup-welcome','Hi, friend!');
   break;
  case 'hello':recording('glup-welcome','Hi, friend! Let’s discover something together.');break;
  case 'welcome':recording('glup-welcome2','Pick your level.');break;
  case 'pick-game':recording('glup-selectgame','Pick a game.');break;
 }
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopAudio();audioContext?.suspend();backgroundMusic.pause();musicContext?.suspend().catch(()=>{});}
 else{if(state.sound)audioContext?.resume();startMusic();}
});
// A story deep link can start audio before the first focusMain() call.
soundUI();musicUI();
route(true);
