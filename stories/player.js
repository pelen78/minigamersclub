'use strict';
window.MiniStory=(()=>{
 const books=[window.MunchyBugStory,window.LittleSeedStory,window.MoonlightStory,window.SadCloudStory],art=window.StoryArt;
 let book=books[0],drag=null,ignoreClickUntil=0;
 const icons={back:'‹',next:'›',home:'⌂',replay:'↻'};
 let page=0,progress=[],root=null,events=null,onHome=null;
 const current=()=>book.scenes[page];
 const done=()=>progress[page].size===current().items.length;
 const glup=(cheer=false)=>`<span class="story-glup sprite" style="--x:${cheer?'50%':'0%'};--y:100%" aria-hidden="true"></span>`;
const leaves='<path fill="#86bc78" d="M0 110V40Q26 45 30 93Q39 57 69 54Q68 88 45 110M52 110Q70 84 95 89L78 110"/><path fill="#66a671" d="M0 77Q33 72 46 110H0Z"/>';
const coverScenes=[
'<path fill="#a8d886" d="M0 90Q140 76 300 93V110H0Z"/>'+leaves+'<g transform="translate(300 20) scale(-1 .85)">'+leaves+'</g>',
'<circle cx="55" cy="35" r="16" fill="#ffdc80"/><path fill="#fff" opacity=".8" d="M210 46q2-12 16-11a16 16 0 0 1 31 2q13-1 14 9Z"/><path fill="#b7d991" d="M0 75Q65 68 180 99L300 73V110H0Z"/><path fill="#99c88a" d="M300 71Q220 66 135 110H300Z"/>',
'<path fill="#fff2be" d="M67 20a20 20 0 1 0 16 31Q55 50 67 20"/>'+[[20,65],[91,76],[112,19],[225,36],[265,67],[203,84],[281,18],[34,19]].map(([x,y],i)=>'<path transform="translate('+x+' '+y+') scale('+(i%2 ? .8 : .45)+')" fill="#fff6cc" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9"/>').join('')];
 function card(){
  const filters=[['all','All'],['play-along','Play-Along'],['read-along','Read-Along']];
  return `<section class="story-library home-stories" id="stories-library" aria-labelledby="stories-title">
   <header class="stories-heading">
    <h2 class="home-section-title" id="stories-title" tabindex="-1">Stories</h2>
    <div class="story-filters" role="group" aria-label="Choose story type">
     ${filters.map(([format,label])=>`<button class="story-tab" data-action="story-filter" data-filter="${format}" aria-pressed="${format==='all'}">${label}</button>`).join('')}
    </div>
   </header>
   <div class="story-shelf">${books.map((entry,index)=>`<button class="story-cover" data-action="story" data-story="${entry.id}" data-format="${entry.format||'play-along'}" aria-label="Read ${entry.title}">
    <span class="story-cover-art ${entry.theme==='rain'?'rain-cover':entry.theme==='seed'?'seed-cover':entry.theme==='moonlight'?'moonlight-cover':''}" aria-hidden="true">
     <svg class="cover-landscape" viewBox="0 0 300 110" preserveAspectRatio="none">${entry.coverLandscape||coverScenes[index]}</svg><span class="cover-bug">${entry.coverArt|| (entry.theme==='seed'?window.SeedArt.plant(4,true):entry.theme==='moonlight'?window.MoonlightArt.star():art.bug())}</span>
     <span class="cover-spark">✦</span>
    </span>
    <span class="story-cover-title">${entry.title}<span class="story-open-icon" aria-hidden="true">›</span></span>
   </button>`).join('')}</div>
  </section>`;
 }
 function filter(format){document.querySelectorAll('.story-filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===format)));document.querySelectorAll('.home-stories .story-cover').forEach(card=>card.hidden=format!=='all'&&card.dataset.format!==format);}

 function open(element,home,id){close();book=books.find(entry=>entry.id===id)||books[0];if(book.format==='read-along'){window.ReadAlongPlayer.open(element,()=>home('read-along'),book);return;}root=element;onHome=()=>home('play-along');page=0;progress=book.scenes.map(()=>new Set());events=new AbortController();root.addEventListener('click',handle,{signal:events.signal});for(const name of ['pointerdown','pointermove','pointerup','pointercancel'])root.addEventListener(name,handlePlantDrag,{signal:events.signal});render(true);}
 function close(){window.ReadAlongPlayer?.close();events?.abort();events=null;root=null;drag=null;ignoreClickUntil=0;}
 function dots(){return `<div class="story-count" role="img" aria-label="${progress[page].size} of ${current().items.length} completed">${current().items.map((_,i)=>`<span class="${i<progress[page].size?'filled':''}" aria-hidden="true">${i<progress[page].size?'✓':'○'}</span>`).join('')}</div>`;}
 function actor(){const scene=current(),complete=done(),eaten=progress[page].size;if(book.theme==='seed')return window.SeedScenes.actor(scene,eaten,complete);
  if(scene.task==='hatch'&&!complete)return `<button class="story-focus-object story-egg" data-story-action="item" data-item="0" aria-label="Tap the egg to hatch it">${art.item('egg')}<span class="tap-rings" aria-hidden="true"></span></button>`;
  if(scene.task==='reveal')return complete?`<div class="story-butterfly">${art.butterfly()}<span class="story-sparkles" aria-hidden="true">✧ ✦ ✧</span></div>`:`<button class="story-focus-object story-cocoon" data-story-action="item" data-item="0" aria-label="Tap the cocoon to reveal the surprise">${art.item('cocoon')}<span class="tap-rings" aria-hidden="true"></span></button>`;
  if(scene.task==='sleep'&&complete)return `<div class="story-focus-object sleeping">${art.item('cocoon')}<span class="sleep-stars" aria-hidden="true">✦ · ✧</span></div>`;
  return `${scene.task==='hatch'&&complete?'<span class="hatch-sparkles" aria-hidden="true">✧ ✦ ✧</span>':''}${scene.task==='sleep'&&eaten?`<div class="cocoon-wrap" style="opacity:${eaten/3}">${art.item('cocoon')}</div>`:''}<div class="story-bug ${eaten?'nibble':''}" style="--bug-scale:${Math.min(1.05,.7+page*.043+eaten*.025)}">${art.bug(scene.task==='leaf'&&!complete)}</div>`;
 }
 function items(){const scene=current();if(book.theme==='seed')return window.SeedScenes.items(scene,progress[page]);if(['hatch','reveal'].includes(scene.task))return '';
  return `<div class="story-items" role="group" aria-label="${scene.task==='sleep'?'Tap each star':'Tap each food to feed Bug'}">${scene.items.map((name,i)=>`<button class="story-item ${progress[page].has(i)?'eaten':''}" data-story-action="item" data-item="${i}" ${progress[page].has(i)?'disabled':''} aria-label="${scene.task==='sleep'?'Light star':`Feed ${name}`} ${i+1}">${art.item(name)}<span class="food-check" aria-hidden="true">✓</span></button>`).join('')}</div>`;
 }
 function render(newPage=false){if(!root)return;const scene=current(),complete=done(),night=scene.task==='sleep';
  root.innerHTML=`<article class="storybook ${night?'story-night':''} ${book.theme==='seed'?'seed-book seed-scene-'+scene.task:''} ${complete?'scene-complete':''}" aria-labelledby="story-page-title">
   <nav class="story-toolbar" aria-label="Story controls"><button class="book-home" data-story-action="home" aria-label="Back to Glup Games">${icons.home}<span>Home</span></button><span class="story-book-name">${book.title}</span><button hidden disabled aria-label="Listen to this page">♪</button><span class="story-page-number" aria-label="Page ${page+1} of ${book.scenes.length}">${page+1} / ${book.scenes.length}</span></nav>
   <div class="book-spread ${newPage?'page-arrival':''}"><div class="story-garden ${scene.task==='leaf'?'tummy-scene':''}"><span class="garden-sun" aria-hidden="true"></span><span class="garden-cloud" aria-hidden="true"></span><span class="garden-flower flower-one" aria-hidden="true">✿</span><span class="garden-flower flower-two" aria-hidden="true">✿</span>${glup(complete)}<div class="story-actor">${actor()}</div>${scene.task==='leaf'&&!complete?`<div class="extra-treats" aria-hidden="true">${['cookie','cupcake','candy'].map(x=>art.item(x)).join('')}</div>`:''}</div>
   <div class="story-page-copy"><h1 id="story-page-title">${scene.title}</h1><p>${scene.text}</p><div class="story-interaction">${items()}${dots()}</div><p class="story-response" role="status">${complete?scene.success:scene.hint||(scene.task==='hatch'?'Tap the egg.':scene.task==='reveal'?'Tap the cocoon.':scene.task==='sleep'?'Tap the stars.':'Tap to feed Bug.')}</p></div></div>
   <nav class="book-pager" aria-label="Book pages"><button class="page-arrow previous-page" data-story-action="previous" aria-label="Previous page" ${page===0?'disabled':''}>${icons.back}</button><div class="page-dots" aria-hidden="true">${book.scenes.map((_,i)=>`<span class="${i===page?'current':''} ${progress[i].size===book.scenes[i].items.length?'read':''}"></span>`).join('')}</div>${complete?(page===book.scenes.length-1?`<div class="story-ending"><button class="book-replay" data-story-action="restart" aria-label="Play story again">${icons.replay}</button><button class="page-arrow" data-story-action="home" aria-label="Back to Glup Games">${icons.home}</button></div>`:`<button class="page-arrow next-page" data-story-action="next" aria-label="Next page">${icons.next}</button>`):'<span class="next-space" aria-hidden="true"></span>'}</nav>
  </article>`;
  if(newPage){root.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
 }
 function handle(event){const button=event.target.closest('button[data-story-action]');if(!button||button.disabled||!root)return;const action=button.dataset.storyAction;
  if(action==='home'){onHome();return;}
  if(action==='restart'){page=0;progress=book.scenes.map(()=>new Set());render(true);return;}
  if(action==='previous'&&page>0){page--;render(true);return;}
  if(action==='next'&&done()&&page<book.scenes.length-1){page++;render(true);return;}
  if(action==='item'&&performance.now()>ignoreClickUntil)completeItem(Number(button.dataset.item));
 }
 function completeItem(index){if(!root||!Number.isInteger(index)||index<0||index>=current().items.length||progress[page].has(index))return;progress[page].add(index);render();root.querySelector(done()?'.next-page, .book-replay':'.story-item:not(:disabled)')?.focus({preventScroll:true});}
 function handlePlantDrag(event){
  if(current().task!=='plant'||done())return;
  if(event.type==='pointerdown'){const seed=event.target.closest('.plant-seed');if(!seed||event.button!==0)return;drag={seed,x:event.clientX,y:event.clientY,id:event.pointerId,moved:false};seed.setPointerCapture(event.pointerId);return;}
  if(!drag||event.pointerId!==drag.id)return;
  if(event.type==='pointermove'){const x=event.clientX-drag.x,y=event.clientY-drag.y;if(Math.hypot(x,y)>8)drag.moved=true;drag.seed.style.translate=`${x}px ${y}px`;return;}
  const currentDrag=drag;drag=null;currentDrag.seed.style.translate='';if(currentDrag.seed.hasPointerCapture(event.pointerId))currentDrag.seed.releasePointerCapture(event.pointerId);
  if(event.type==='pointerup'&&currentDrag.moved){ignoreClickUntil=performance.now()+400;const pot=root.querySelector('.planting-pot').getBoundingClientRect();if(event.clientX>=pot.left-25&&event.clientX<=pot.right+25&&event.clientY>=pot.top+pot.height*.5&&event.clientY<=pot.bottom+25)completeItem(0);}
 }
 return {open,close,card,filter};
})();
