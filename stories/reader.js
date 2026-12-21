'use strict';

// The two readers share the book controls. Page changes and audio remain
// under each player's control, especially when a child needs to tap the scene.
window.StoryReader=(()=>{
 const svg=body=>`<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
 const icons={
  home:svg('<path stroke-width="5.2" d="M28 16H5m10-10L5 16l10 10"/>'),
  sound:svg('<path stroke-width="3" fill="currentColor" d="M3 12H9L16 5V27L9 20H3Z"/><path class="waves" stroke-width="3.2" d="M21 10Q27 16 21 22M25 5Q35 16 25 27"/><path class="slash" stroke-width="3.6" d="m21 12 8 8m0-8-8 8"/>'),
  music:svg('<g stroke-width="3"><path d="M12 23V8l15-4v16M12 13l15-4"/><ellipse fill="currentColor" cx="8" cy="24" rx="4" ry="3"/><ellipse fill="currentColor" cx="23" cy="21" rx="4" ry="3"/><path class="slash" d="M3 3l26 26"/></g>'),
  back:svg('<path stroke-width="6.5" d="M21 5 10 16l11 11"/>'),
  next:svg('<path stroke-width="6.5" d="m11 5 11 11-11 11"/>'),
  repeat:svg('<g stroke-width="4"><path d="M5 12A12 12 0 0 1 27 12m-6-1 6 2 2-6M27 20A12 12 0 0 1 5 20m6 1-6-2-2 6"/></g>'),
  start:svg('<path fill="currentColor" stroke-width="4" d="M8 5v22l18-11Z"/>')
 };
 function header(title,{play=false,muted=false}={}){
  const attr=play?'data-story-action':'data-read-action';
  return `<header class="reader-toolbar">
   <button class="reader-home" ${attr}="home" aria-label="Back to Stories">${icons.home}<span>Stories</span></button>
   <h1 tabindex="-1">${title}</h1>
   <div class="reader-switches">
    ${play?`<button ${attr}="music" aria-label="Mute music">${icons.music}</button>`:''}
    <button ${attr}="sound" aria-pressed="${muted}" aria-label="${muted?'Turn on sound':'Mute sound'}">${icons.sound}</button>
   </div>
  </header>`;
 }
 function readPanel({scene,words,page,total,started}){
  const last=page===total-1;
  return `<nav class="reader-panel" aria-label="Book pages">
   <button class="reader-turn" data-read-action="back" aria-label="Previous page" ${page===0?'disabled':''}>${icons.back}</button>
   <div class="reader-copy">
    <p class="reader-line" aria-label="${scene.title}. ${scene.text}">${words}</p>
    <div class="reader-tools">
     ${scene.audioNarration?`<button class="reader-listen" data-read-action="${started?'narration':'start'}">${started?icons.repeat+' Repeat':icons.start+' Start'}</button>`:''}
     <small aria-live="polite">${page+1} / ${total}</small>
    </div>
   </div>
   <button class="reader-turn" data-read-action="${last?'restart':'next'}" aria-label="${last?'Read again':'Next page'}">${last?icons.repeat:icons.next}</button>
  </nav>`;
 }
 function playPanel(){
  return `<nav class="reader-panel" aria-label="Story controls">
   <button class="reader-turn" data-story-action="previous" aria-label="Play previous page">${icons.back}</button>
   <div class="reader-copy">
    <p class="reader-line"><span class="swatch" hidden></span><span class="pa-line" role="status" aria-live="polite"></span></p>
    <div class="reader-tools">
     <button class="reader-listen" data-story-action="listen" aria-label="Listen again">${icons.repeat} Repeat</button>
     <small></small>
    </div>
   </div>
  </nav>`;
 }
 return {header,readPanel,playPanel,icons};
})();
