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
 // Head centre, then outer and inner radii in fractions of the actor's
 // rectangle. In tight scenes the paper can graze a wing or an antenna,
 // but eyes and mouths need to stay clear, including on silent characters.
 const characters={
  'moon-glup':[.51,.45,.327,.408,.24,.226], 'moon-little-star':[.5,.49,.5,.51,.34,.29],
  'moon-disc':[.5,.5,.46,.46,.33,.29], 'guide-fly':[.63,.4,.62,.64,.51,.52],
  'rain-cloud':[.5,.52,.46,.46,.28,.23], 'rain-flower':[.5,.32,.47,.30,.25,.20],
  'sky-balloon':[.5,.51,.43,.44,.3,.28], 'sky-bird':[.5,.35,.41,.48,.28,.26],
  'echo-fox':[.455,.413,.33,.37,.252,.193], 'echo-mama':[.455,.413,.33,.37,.252,.193],
  'sky-whale':[.38,.46,.37,.47,.26,.25]
 };
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));

 function followSpeaker(stage,signal){
  const bubble=stage.querySelector('[data-dialogue]');
  const tail=bubble.querySelector('.talk-tail path');
  const bar=stage.parentElement.querySelector('.reader-toolbar');
  const actors=[];
  const inValley=stage.classList.contains('echo-scene');
  for(const [name,shape] of Object.entries(characters)){
   for(const node of stage.querySelectorAll('.'+name))actors.push({node,shape});
  }
  const speaker=actors.find(a=>a.node.matches('.talk-button'));
  if(!speaker)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame,box,sizes,last=0;
  // Measure alternative line breaks once when the dialogue opens or the
  // viewport changes. Only use a narrower version if the full one won't fit.
  function measure(){
   bubble.style.width='';
   const w=bubble.offsetWidth,h=bubble.offsetHeight;
   sizes=[{w,h}];
   for(const scale of [.82,.66]){
    const width=Math.max(170,Math.round(w*scale));
    if(width>=sizes[sizes.length-1].w)break;
    bubble.style.width=width+'px';
    if(bubble.scrollWidth>bubble.clientWidth+1)break;
    sizes.push({w:bubble.offsetWidth,h:bubble.offsetHeight});
   }
  }
  function overlap(b,a,rx,ry){
   return Math.min(b.left+b.w-a.x+rx,a.x+rx-b.left,b.top+b.h-a.y+ry,a.y+ry-b.top);
  }
  function position(){
   const area=stage.getBoundingClientRect();
   for(const actor of actors){
    const [cx,cy,rx,ry,fx,fy]=actor.shape,node=actor.node;
    // Reserve the firefly's entire flight so the paper stays still as it passes.
    const rect=node.matches('.guide-fly')?
     {left:area.left+node.offsetLeft,top:area.top+node.offsetTop,width:node.offsetWidth,height:node.offsetHeight}:
     node.getBoundingClientRect();
    actor.x=rect.left-area.left+cx*rect.width;
    actor.y=rect.top-area.top+cy*rect.height;
    actor.rx=rect.width*rx;actor.ry=rect.height*ry;
    actor.fx=rect.width*fx;actor.fy=rect.height*fy;
   }
   const margin=clamp(area.width*.018,8,25);
   const gap=clamp(area.height*.061,19,44);
   const {x,y,rx,ry}=speaker;
   // Keep the replay button still while characters bob and turn.
   if(!box||actors.some(a=>overlap(box,a,a.fx,a.fy)>-(a===speaker?9:2))){
    const top=Math.max(...Array.from(bar.children,n=>n.getBoundingClientRect().bottom))-area.top+7;
    let best=Infinity,choice;
    for(const {w,h} of sizes){
     if(h>area.height-top-margin&&choice)continue;
     const xs=[x-w/2,margin,area.width-w-margin];
     const ys=[y-h/2,top,area.height-h-margin];
     for(const a of actors){
      const pad=a===speaker?gap:margin;
      xs.push(a.x-a.rx-w-pad,a.x+a.rx+pad,a.x-a.fx-w-6,a.x+a.fx+6);
      ys.push(a.y-a.ry-h-pad,a.y+a.ry+pad,a.y-a.fy-h-6,a.y+a.fy+6);
     }
     for(const left of xs)for(const upper of ys){
      const b={w,h,left:clamp(left,margin,area.width-w-margin),top:clamp(upper,top,area.height-h-margin)};
      const dx=x-b.left-w/2,dy=y-b.top-h/2;
      const distance=Math.hypot(Math.max(0,Math.abs(dx)-w/2),Math.max(0,Math.abs(dy)-h/2));
      let score=distance+.25*Math.hypot(dx,dy)+(dy<0?gap:0)+(sizes[0].w-w)*.65;
      // Keep the conversation above the two listeners and the tail hug.
      if(inValley){
       if(dy<0)score+=gap*4;
       if(Math.abs(dx)>w/2-12&&dy<0)score+=gap*4;
       if(dy>h/2&&Math.abs(dx)<w/2-20)score-=gap*2;
       if(x<area.width*.45&&dx>0)score+=gap;
      }
      // Allow a little more space above the speaker when the tail
      // points straight down, especially on tall phone screens.
      const above=dy>h/2&&Math.abs(dx)<w/2-20;
      score+=Math.max(0,distance-Math.max(rx,ry)-gap*1.5)*(above ? .5 : 3);
      // Don't point through a different character (e.g. Glup under the balloon).
      const vx=clamp(x,b.left+24,b.left+w-24)-x,vy=clamp(y,b.top+24,b.top+h-24)-y;
      // Prefer a tail that comes out squarely from an edge, away from a corner.
      if(Math.abs(dx)>w/2-20&&Math.abs(dy)>h/2-20)score+=gap*2;
      for(const a of actors){
       const speaking=a===speaker;
       if(!speaking){
        const ax=a.x-x,ay=a.y-y;
        const t=clamp((ax*vx+ay*vy)/(vx*vx+vy*vy||1),0,1);
        if(Math.abs(ax-vx*t)<a.fx+4&&Math.abs(ay-vy*t)<a.fy+4)score+=area.width+area.height;
       }
       score+=Math.max(0,overlap(b,a,a.fx,a.fy)+(speaking?15:6))*150;
       score+=Math.max(0,overlap(b,a,a.rx,a.ry)+(speaking?gap:margin))*(speaking?10:4);
      }
      if(score<best){choice=b;best=score}
     }
    }
    box=choice;
    // Preserve fractional text widths so the last word cannot wrap after measuring.
    bubble.style.width=box.w===sizes[0].w?'':box.w+'px';
    bubble.style.left=box.left+'px';bubble.style.top=box.top+'px';
   }
   const {w,h}=box;
   // Start the tail inside a straight edge of the paper and stop short of
   // the character. The curved tip follows the speaker even during a replay.
   const tx=x-box.left,ty=y-box.top;
   const vertical=Math.max(-ty,ty-h)>Math.max(-tx,tx-w);
   const sx=vertical?clamp(tx,Math.min(38,w/2),w-38):tx<0?3:w-3;
   const sy=vertical?(ty<0?3:h-3):clamp(ty,Math.min(38,h/2),h-38);
   const dx=tx-sx,dy=ty-sy,len=Math.hypot(dx,dy)||1;
   const faceLimit=len-Math.hypot(speaker.fx*dx,speaker.fy*dy)/len-5;
   const reach=Math.min(clamp(len-Math.hypot(rx*dx,ry*dy)/len-5,15,gap),Math.max(9,faceLimit));
   const u=dx*reach/len,v=dy*reach/len;
   const base=Math.min(17,reach*.54,Math.min(w,h)*.18);
   const bx=vertical?base:0,by=vertical?0:base;
   tail.setAttribute('d',`M${sx-bx} ${sy-by} Q${sx+u*.32} ${sy+v*.32} ${sx+u} ${sy+v} Q${sx+bx+u*.6} ${sy+by+v*.6} ${sx+bx} ${sy+by} Z`);
  }
  function update(now){
   if(signal.aborted||bubble.hidden)return;
   if(now-last>=50){position();last=now}
   if(!reduced.matches)frame=requestAnimationFrame(update);
  }
  function layout(){
   cancelAnimationFrame(frame);
   box=null;
   if(bubble.hidden||signal.aborted)return;
   measure();position();
   if(!reduced.matches)frame=requestAnimationFrame(update);
  }
  const resize=new ResizeObserver(entries=>{
   // Ignore a notification caused by our own choice of line breaks.
   if(box&&!bubble.hidden&&entries.every(e=>e.target===bubble)&&
      bubble.offsetWidth===box.w&&bubble.offsetHeight===box.h)return;
   layout();
  });
  reduced.addEventListener('change',layout,{signal});
  for(const element of [stage,bar,bubble])resize.observe(element);
  signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);resize.disconnect()},{once:true});
 }
 return {header,readPanel,playPanel,icons,followSpeaker};
})();
