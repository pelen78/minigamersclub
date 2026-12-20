'use strict';
window.MiniStory=(()=>{
 const books=[window.MunchyBugStory,window.LittleSeedStory,window.QuietForestStory,window.MoonlightStory,window.SadCloudStory,window.RedBalloonStory],art=window.StoryArt;
const leaves='<path fill="#86bc78" d="M0 110V40Q26 45 30 93Q39 57 69 54Q68 88 45 110M52 110Q70 84 95 89L78 110"/><path fill="#66a671" d="M0 77Q33 72 46 110H0Z"/>';
const coverScenes={
 bug:'<path fill="#a8d886" d="M0 90Q140 76 300 93V110H0Z"/>'+leaves+'<g transform="translate(300 20) scale(-1 .85)">'+leaves+'</g>',
 seed:'<circle cx="55" cy="35" r="16" fill="#ffdc80"/><path fill="#fff" opacity=".8" d="M210 46q2-12 16-11a16 16 0 0 1 31 2q13-1 14 9Z"/><path fill="#b7d991" d="M0 75Q65 68 180 99L300 73V110H0Z"/><path fill="#99c88a" d="M300 71Q220 66 135 110H300Z"/>',
 moonlight:'<path fill="#fff2be" d="M67 20a20 20 0 1 0 16 31Q55 50 67 20"/>'+[[20,65],[91,76],[112,19],[225,36],[265,67],[203,84],[281,18],[34,19]].map(([x,y],i)=>'<path transform="translate('+x+' '+y+') scale('+(i%2 ? .8 : .45)+')" fill="#fff6cc" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9"/>').join('')};
 const formats=[
  {id:'play-along',label:'Play-Along',icon:'<path d="M9 13V6a2 2 0 0 1 4 0v5l5 1q3 1 3 4l-1 4q-.4 2-3 2h-5q-2 0-3.5-2L4 14.5Q2.6 12.6 5 12q1 0 4 2.5ZM5 8a6 6 0 1 1 12 0"/>'},
  {id:'read-along',label:'Read-Along',icon:'<path d="M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14"/>'}
 ];
 const formatOf=entry=>entry.format||'play-along';
 const positions=new Map();
 let selected=formats[0].id,library;
 function cover(entry){
  const format=formatOf(entry);
  return `<button class="story-cover" data-action="story" data-story="${entry.id}" data-format="${format}"${format===selected?'':' hidden'} aria-label="${format==='play-along'?'Play':'Read'} ${entry.title}">
   <span class="story-cover-art ${entry.theme}-cover" aria-hidden="true">
    <svg class="cover-landscape" viewBox="0 0 300 110" preserveAspectRatio="none">${entry.coverLandscape||coverScenes[entry.theme]||''}</svg><span class="cover-bug">${entry.coverArt|| (entry.theme==='seed'?window.SeedArt.plant(4,true):entry.theme==='moonlight'?window.MoonlightArt.star():art.bug())}</span>
   </span>
   <span class="story-cover-title">${entry.title}</span>
  </button>`;
 }
 function card(){
  return `<section class="story-library home-stories" id="stories-library" aria-labelledby="stories-title">
   <header class="stories-heading">
    <h2 class="home-section-title" id="stories-title" tabindex="-1">Stories</h2>
    <div class="story-filters" role="group" aria-label="Choose story type">
     ${formats.map(({id,label,icon})=>`<button class="story-tab" data-action="story-filter" data-filter="${id}" aria-pressed="${id===selected}" aria-controls="story-shelf"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${label}</button>`).join('')}
    </div>
   </header>
   <div class="story-strip">
    <button class="story-scroll" aria-label="Previous stories" aria-controls="story-shelf" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <div class="story-shelf" id="story-shelf" role="group">${books.map(cover).join('')}</div>
    <button class="story-scroll" aria-label="Next stories" aria-controls="story-shelf" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
   </div>
  </section>`;
 }

 // Keep one horizontal row and remember the first visible book in each format.
 function mount(){
  const strip=document.querySelector('#stories-library .story-strip');
  const shelf=strip.querySelector('.story-shelf');
  const [prev,next]=strip.querySelectorAll('.story-scroll');
  const covers=Array.from(shelf.children);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let cards,step,last,width;
  function update(){
   // Resizing can fire a scroll event before we measure the new card widths.
   if(strip.clientWidth!==width)return;
   const left=Math.max(0,Math.min(last,Math.round(shelf.scrollLeft/step)));
   positions.set(selected,left);
   prev.disabled=left<=0;
   next.disabled=left>=last;
  }
  function arrange(){
   // Three covers need about 340 px, plus space for both arrows on longer shelves.
   width=strip.clientWidth;
   const capacity=width<(cards.length>3?440:340)?2:3;
   const count=Math.min(cards.length,capacity);
   last=cards.length-count;
   prev.hidden=next.hidden=!last;
   shelf.style.setProperty('--slots',count);
   step=cards.length>1?cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left:shelf.clientWidth;
   let first=Math.min(last,positions.get(selected)||0);
   const focused=cards.indexOf(document.activeElement);
   if(focused>=0)first=Math.min(focused,Math.max(first,focused-count+1));
   shelf.scrollLeft=first*step;
   update();
  }
  function show(){
   cards=covers.filter(button=>button.dataset.format===selected);
   for(const button of covers)button.hidden=button.dataset.format!==selected;
   shelf.setAttribute('aria-label',formats.find(f=>f.id===selected).label+' stories');
   arrange();
  }
  function move(direction){
   shelf.scrollTo({left:(positions.get(selected)+direction)*step,behavior:motion.matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  shelf.addEventListener('scroll',update,{passive:true});
  // Keep native scrolling. A swipe on a cover can end without moving the
  // scroll container after a format change. In that case advance one book.
  let swipe;
  shelf.addEventListener('touchstart',event=>{
   const touch=event.touches[0];
   swipe=event.touches.length===1?{x:touch.clientX,y:touch.clientY,left:shelf.scrollLeft}:null;
  },{passive:true});
  shelf.addEventListener('touchend',event=>{
   if(!swipe||shelf.scrollLeft!==swipe.left)return;
   const touch=event.changedTouches[0];
   const dx=swipe.x-touch.clientX,dy=swipe.y-touch.clientY;
   if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.5))move(Math.sign(dx));
  },{passive:true});
  shelf.addEventListener('keydown',event=>{
   const i=cards.indexOf(event.target);
   if(i<0||event.altKey||event.metaKey||event.ctrlKey)return;
   const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:cards.length-1}[event.key];
   if(target===undefined)return;
   event.preventDefault();
   cards[target]?.focus();
  });
  show();
  const resize=new ResizeObserver(arrange);
  resize.observe(strip);
  library={show,close(){
   // A pending scroll event on a detached shelf would save position zero.
   shelf.removeEventListener('scroll',update);
   resize.disconnect();
  }};
 }
 function filter(format){
  if(selected===format||!formats.some(f=>f.id===format))return;
  selected=format;
  document.querySelectorAll('.story-filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===selected)));
  library.show();
 }
 function open(element,home,id){
  close();
  const book=books.find(entry=>entry.id===id)||books[0];
  selected=formatOf(book);
  const player=selected==='read-along'?window.ReadAlongPlayer:window.PlayAlongPlayer;
  player.open(element,home,book);
 }
 function close(){
  library?.close();library=null;
  window.ReadAlongPlayer?.close();window.PlayAlongPlayer?.close();
 }
 return {open,close,card,mount,filter};
})();
