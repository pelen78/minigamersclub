'use strict';
window.MiniStory=(()=>{
 const books=[window.MunchyBugStory,window.LittleSeedStory,window.QuietForestStory,window.MoonlightStory,window.SadCloudStory,window.RedBalloonStory],art=window.StoryArt;
const leaves='<path fill="#86bc78" d="M0 110V40Q26 45 30 93Q39 57 69 54Q68 88 45 110M52 110Q70 84 95 89L78 110"/><path fill="#66a671" d="M0 77Q33 72 46 110H0Z"/>';
const coverScenes={
 bug:'<path fill="#a8d886" d="M0 90Q140 76 300 93V110H0Z"/>'+leaves+'<g transform="translate(300 20) scale(-1 .85)">'+leaves+'</g>',
 seed:'<circle cx="55" cy="35" r="16" fill="#ffdc80"/><path fill="#fff" opacity=".8" d="M210 46q2-12 16-11a16 16 0 0 1 31 2q13-1 14 9Z"/><path fill="#b7d991" d="M0 75Q65 68 180 99L300 73V110H0Z"/><path fill="#99c88a" d="M300 71Q220 66 135 110H300Z"/>',
 moonlight:'<path fill="#fff2be" d="M67 20a20 20 0 1 0 16 31Q55 50 67 20"/>'+[[20,65],[91,76],[112,19],[225,36],[265,67],[203,84],[281,18],[34,19]].map(([x,y],i)=>'<path transform="translate('+x+' '+y+') scale('+(i%2 ? .8 : .45)+')" fill="#fff6cc" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9"/>').join('')};
 function card(){
  const filters=[['all','All'],['play-along','Play-Along'],['read-along','Read-Along']];
  return `<section class="story-library home-stories" id="stories-library" aria-labelledby="stories-title">
   <header class="stories-heading">
    <h2 class="home-section-title" id="stories-title" tabindex="-1">Stories</h2>
    <div class="story-filters" role="group" aria-label="Choose story type">
     ${filters.map(([format,label])=>`<button class="story-tab" data-action="story-filter" data-filter="${format}" aria-pressed="${format==='all'}">${label}</button>`).join('')}
    </div>
   </header>
   <div class="story-shelf">${books.map(entry=>`<button class="story-cover" data-action="story" data-story="${entry.id}" data-format="${entry.format||'play-along'}" aria-label="Read ${entry.title}">
    <span class="story-cover-art ${entry.theme?entry.theme+'-cover':''}" aria-hidden="true">
     <svg class="cover-landscape" viewBox="0 0 300 110" preserveAspectRatio="none">${entry.coverLandscape||coverScenes[entry.theme]||''}</svg><span class="cover-bug">${entry.coverArt|| (entry.theme==='seed'?window.SeedArt.plant(4,true):entry.theme==='moonlight'?window.MoonlightArt.star():art.bug())}</span>
     <span class="cover-spark">✦</span>
    </span>
    <span class="story-cover-title">${entry.title}<span class="story-open-icon" aria-hidden="true">›</span></span>
   </button>`).join('')}</div>
  </section>`;
 }
 function filter(format){document.querySelectorAll('.story-filters button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===format)));document.querySelectorAll('.home-stories .story-cover').forEach(card=>card.hidden=format!=='all'&&card.dataset.format!==format);}

 function open(element,home,id){
  close();
  const book=books.find(entry=>entry.id===id)||books[0];
  const read=book.format==='read-along';
  const player=read?window.ReadAlongPlayer:window.PlayAlongPlayer;
  player.open(element,()=>home(read?'read-along':'play-along'),book);
 }
 function close(){window.ReadAlongPlayer?.close();window.PlayAlongPlayer?.close();}
 return {open,close,card,filter};
})();
