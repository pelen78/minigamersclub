'use strict';

window.StoryStage=(()=>{
 const lands={
  echo:['echo','echo','echo','echo','echo/1','echo/1','echo/1','echo/1','echo/1'],
  bubbles:['bubbles','bubbles','bubbles','bubbles','bubbles','bubbles/1','bubbles/1','bubbles/1','bubbles/1'],
  moonlight:['stars','stars','wish','wish','wish/1','stars','stars','stars','stars'],
  rain:Array(9).fill('garden'),
  flight:['garden/1','valley','valley/1','peaks','peaks/1','dunes','dunes/1','stars/1','garden/1'],
  forest:['forest','forest','forest/1','forest','forest/1','forest','forest','forest','forest'],
  seed:Array(9).fill('garden/1'),
  bug:['bug','bug','bug','bug','bug','bug','bug','bug/1','bug']
 };
 const path=name=>'assets/stories/lands/'+name.split('/')[0]+'.webp';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let engine;
 function load(){return engine??=import('./cast.js?v=6')}
 function readCast(stage,add){
  for(const [selector,kind] of [
   ['.moon-little-star','star'],['.moon-disc','moon'],['.guide-fly','firefly'],
   ['.sky-balloon','balloon'],['.sky-whale','whale'],['.sky-bird','bird'],
   ['.echo-pup','fox'],['.echo-wag','wag'],['.echo-mama','mama'],['.echo-tail','wrap'],
   ['.rain-cloud','cloud'],['.rain-flower','flower']
  ])stage.querySelectorAll(selector).forEach((node,i)=>add(node,kind,i));
 }
 function playCast(stage,sc,add){
  if(stage.classList.contains('pa-bubbles')){
   for(const el of stage.querySelectorAll('[data-puppet]'))add(el,el.dataset.puppet);
   return;
  }
  const kinds={birds:'birds',frogs:'frogs',leaves:'leaves',rain:'rain',owl:'owl',
   woodpecker:'woodpecker',rhythm:'rhythm',fireflies:'firefly',star:'star'};
  for(const el of stage.querySelectorAll('.qf-actor')){
   const btn=el.parentElement;
   const key=Object.keys(kinds).find(k=>btn.classList.contains('qf-'+k));
   if(key)add(el,kinds[key],Number(btn.dataset.item)||0);
  }
  for(const el of stage.querySelectorAll('.pa-object,.petals')){
   const btn=el.closest('[data-item]');
   if(!btn)continue;
   const i=Number(btn.dataset.item);
   const kind=sc.task==='colors'?'flower':sc.task==='bloom'?'bud':sc.items[i];
   add(el,kind,i,sc.items[i]);
  }
  add(stage.querySelector('.pa-field .pa-bug'),'bug');
  add(stage.querySelector('.pa-cocoon-shell'),'cocoon');
  add(stage.querySelector('.pa-wing'),'butterfly');
  add(stage.querySelector('.qf-cloud'),'cloud');
  const pot=stage.querySelector('#pa-pot');
  if(pot){
   add(pot,'pot');
   add(pot.querySelector('#pa-bloom'),pot.classList.contains('awake')?'flower':'bud',0,'pink');
  }
  for(const el of stage.querySelectorAll('.pa-visitor'))add(el,el.dataset.friend||'bee');
 }
 function mount(stage,book,page,signal,playhead){
  const sc=book.scenes[page],names=lands[book.theme];
  if(!names)return;
  const [name,bottom]=names[page].split('/');
  stage.dataset.shot=sc.id;
  stage.querySelector('.storybook-land')?.remove();
  const land=document.createElement('div');
  land.className='storybook-land';
  land.setAttribute('aria-hidden','true');
  land.style.backgroundImage=`url("${path(name)}")`;
  land.style.backgroundPosition=bottom?'center bottom':'center top';
  if(book.theme==='rain'||book.theme==='seed'){
   land.innerHTML='<svg width="0" height="0"><defs><linearGradient id="leaf-shade" x2=".17" y2="1">'+
    '<stop stop-color="#c1ed46"/><stop offset=".44" stop-color="#72c238"/><stop offset=".48" stop-color="#49a12a"/>'+
    '<stop offset=".95" stop-color="#167342"/></linearGradient></defs></svg>';
  }
  stage.prepend(land);
  const next=names[page+1];
  if(next&&path(next)!==path(name))new Image().src=path(next);

  // Preserve native buttons and all SVG hit geometry. A device without
  // WebGL can still finish every page with the existing vector actors.
  let controller,observer,refresh,queued=false;
  const end=()=>{controller?.abort();observer?.disconnect()};
  signal.addEventListener('abort',end,{once:true});
  const start=performance.now();
  function rebuild(cast){
   queued=false;
   if(signal.aborted||!stage.isConnected)return;
   controller?.abort();
   controller=new AbortController();
   const list=[];
   const add=(node,kind,index=0,tone)=>{if(node&&kind)list.push({node,kind,index,tone})};
   if(book.format==='read-along')readCast(stage,add);
   else playCast(stage,sc,add);
   // Character voices use the same 25 samples per second as Glup's.
   // Keep a silent frame during pauses in the actual recording.
   const levels=Array.from(sc.speech||'',v=>parseInt(v,16)/15);
   const level=i=>((levels[i-1]||0)+2*(levels[i]||0)+(levels[i+1]||0))*.25;
   const state=()=>{
    const {time=(performance.now()-start)/1000,voiceTime,dragonVoice,beat}=playhead?.()||{};
    let mouth=null;
    if(voiceTime!=null&&levels.length){
     const sample=voiceTime*25,i=Math.floor(sample);
     mouth=level(i)*(1-sample+i)+level(i+1)*(sample-i);
    }
    return {time,voiceTime,mouth,dragonVoice,beat,id:sc.id,concert:stage.classList.contains('qf-concert')};
   };
   refresh=cast(stage,list,state,controller.signal);
  }
  load().then(({cast})=>{
   if(signal.aborted)return;
   rebuild(cast);
   if(book.format==='read-along')return;
   // A hatch, a newly arrived bug, the open flower and the forest finale
   // create actors after the initial page has been mounted.
   observer=new MutationObserver(records=>{
    if(queued||signal.aborted)return;
    const added=records.some(r=>Array.from(r.addedNodes).some(n=>
     n.matches?.('.pa-bug,.pa-wing,.pa-visitor,.qf-friend')||
     (r.target.matches('.pa-bug,#pa-bloom')&&n.matches?.('svg'))
    ));
    if(added){queued=true;queueMicrotask(()=>rebuild(cast))}
    else if(reduced.matches)refresh?.();
   });
   const options={childList:true,subtree:true};
   // A hatching dragon is revealed in place. Redraw it even when motion is reduced.
   if(book.theme==='bubbles')options.attributeFilter=['hidden','data-mood'];
   observer.observe(stage,options);
  }).catch(error=>{
   end();
   console.warn('Using illustrated characters on this device.',error);
  });
 }
 return {mount};
})();
