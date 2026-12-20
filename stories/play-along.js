'use strict';

window.PlayAlongPlayer=(()=>{
 const art=window.PlayAlongArt;
 const colors=['green','red','blue','yellow'];
 const counts=['one','two','three','four','five'];
 const greetings={bee:'Hello, bee!',butterfly:'Hi, butterfly!',ladybug:'Hello, ladybug!'};
 const labels={hatch:'Hatch the egg',leaf:'Feed Bug the leaf',sleep:'Light a star',reveal:'Open the cocoon',
  discover:'Discover the seed',plant:'Plant the seed',water:'Water the seed',sun:'Move a cloud',grow:'Grow a leaf',
  rain:'Water the plant',bloom:'Open the flower'};
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const icon=path=>'<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">'+path+'</svg>';
 const homeIcon=icon('<path d="M3 15L16 4l13 11M7 13v15h7v-8h4v8h7V13"/>');
 const backIcon=icon('<path d="M20 5 9 16l11 11"/>');
 const musicIcon=icon('<path d="M12 23V8l15-4v16M12 14l15-4"/><ellipse cx="8" cy="24" rx="4" ry="3"/><ellipse cx="23" cy="21" rx="4" ry="3"/><path class="slash" d="M3 3l26 26"/>');
 const replayIcon=icon('<path d="M6 15a11 11 0 1 1 2.5 8M6 6v9h9"/>');
 const center=node=>{
  const rect=node.getBoundingClientRect();
  return [rect.left+rect.width/2,rect.top+rect.height/2];
 };
 const make=(parent,cls,html='',tag='div')=>{
  const node=document.createElement(tag);
  node.className=cls;node.innerHTML=html;parent.append(node);return node;
 };
 function animate(el,frames,duration,delay=0,easing='cubic-bezier(.25,.7,.38,1)'){
  if(motion.matches)return;
  return el.animate(frames,{duration,delay,easing,fill:'backwards'});
 }
 function picture(book){
  return `<article class="pa pa-${book.theme}" aria-label="${book.title}">
   ${book.backdrop||art.backdrop}
   <header>
    <button data-story-action="home" aria-label="Back to stories">${homeIcon}</button>
    <button data-story-action="previous" aria-label="Play previous page">${backIcon}</button>
    <h1>${book.title}</h1><small></small>
    <button data-story-action="music">${musicIcon}</button>
    <button data-story-action="sound">${art.speaker}</button>
   </header>
   <button class="pa-bubble" data-story-action="listen" aria-label="Listen again">
    <span class="swatch" hidden></span><span class="pa-line" role="status" aria-live="polite"></span>${replayIcon}
   </button>
   <div class="pa-shadow"></div><canvas width="418" height="418" aria-hidden="true"></canvas>
   <div class="pa-field" aria-hidden="true"></div>
   <div class="pa-action"></div>
   <button data-story-action="restart" class="pa-again" hidden>Play again</button>
  </article>`;
 }

 // A continuous performance across page changes. All arms use Glup's rounded
 // volume model, including transitions between pointing, listening and cheering.
 function perform(canvas,voice,state,signal){
  const draw=createGlupVolume(canvas);
  const poses={
   hip:[121,47,32,99,59,65,2.22,.24,0],hug:[108,66,60,63,64,97,-2.94,.29,0],
   cheek:[112,62,62,91,36,87,-1.94,.45,0],offer:[119,42,33,140,30,56,-.37,.86,0],
   point:[117,28,39,138,18,52,-.1,.16,1],down:[115,45,38,129,56,61,.84,.18,1],
   high:[123,-12,28,137,-44,34,-1.24,.99,0],sky:[120,3,29,128,-30,47,-1.04,.18,1]
  };
  let left=poses.hip,right=poses.point,x=1,y=.3,open=.38,last=0,raf;
  function frame(now){
   if(signal.aborted)return;
   raf=requestAnimationFrame(frame);
   if(document.hidden||now-last<29)return;
   const still=motion.matches,t=still?0:now/1000,blend=still?1:1-Math.exp(-(now-last)/119);
   last=now;
   const since=now-state.cheer,joy=since<490||state.done;
   const {watch,sleepy,care}=state;
   const tx=joy?0:state.x,ty=joy?-.23:state.y;
   x+=(tx-x)*blend;y+=(ty-y)*blend;
   const pointing=y>.51?'down':y<-.45?'sky':'point';
   let a=joy?'high':sleepy?'hug':care?'cheek':watch?'hug':x<0?pointing:'hip';
   let b=joy?'high':sleepy?'cheek':watch?'offer':x<0?'hip':pointing;
   const pose=state.perform?.(still?0:voice.score.beat,joy,still);
   if(pose){
    a=pose.left??a;b=pose.right??b;
    x=pose.x??x;y=pose.y??y;
   }
   function move(hand,pose){
    return hand.map((v,i)=>{
     const delta=poses[pose][i]-v;
     return v+blend*(i===6?Math.atan2(Math.sin(delta),Math.cos(delta)):delta);
    });
   }
   left=move(left,a);right=move(right,b);
   const volume=voice.mouth();
   open+=((volume!==null?.075+.91*volume:joy?.8:watch?.55:care||sleepy?.05:.29)-open)*.71;
   const jump=pose?.jump??(still||since>490?0:Math.max(0,Math.sin(since/490*Math.PI)));
   const lean=pose?.lean??0;
   canvas.style.transform='translate('+(pose?.slide||0)+'%,'+(-jump*8)+'%)';
   draw({clock:t,left,right,lookX:x,lookY:y,tilt:lean+.095*x*y+.022*Math.sin(t*2.6),
    pitch:-y*.15,yaw:x*.215,spring:2*Math.sin(t*3),jump,step:pose?.step||0,open,
    blink:sleepy&&volume===null?.92:still?0:Math.max(0,1-Math.abs((t%3.84)-1.7)*7),
    wow:watch?.68:0,care:care?.84:0,dip:pose?.dip??(sleepy?10:0)});
  }
  raf=requestAnimationFrame(frame);
  signal.addEventListener('abort',()=>cancelAnimationFrame(raf),{once:true});
 }

 let session;
 function close(){session?.abort();session=null}
 function open(root,home,book){
  close();
  session=new AbortController();
  const {signal}=session;
  const audio=playAlongSound(book.theme,signal);
  const state={x:1,y:0,cheer:-Infinity};
  const seed=book.theme==='seed';
  document.body.classList.add('playing-story');
  root.innerHTML=picture(book);
  const stage=root.querySelector('.pa'),get=selector=>stage.querySelector(selector);
  const action=name=>get('[data-story-action="'+name+'"]');
  const actions=get('.pa-action'),field=get('.pa-field'),swatch=get('.swatch');
  let page=0,scene;
  function controls(){
   for(const name of ['sound','music']){
    const button=action(name);
    button.setAttribute('aria-pressed',String(!audio[name]));
    button.setAttribute('aria-label',(audio[name]?'Mute ':'Turn on ')+(name==='music'?'music':'voice and sounds'));
   }
   action('listen').disabled=!audio.sound;
  }
  function line(key,text){
   get('.pa-line').textContent=text;
   swatch.hidden=!colors.includes(key);
   if(!swatch.hidden)swatch.style.background=art.toneColors[key][0];
   return audio.play(key);
  }
  function show(index){
   scene?.abort();audio.stop();
   scene=new AbortController();page=index;
   const sc=book.scenes[index];
   field.replaceChildren();actions.replaceChildren();
   action('restart').hidden=true;action('previous').disabled=page===0;
   get('small').textContent=(page+1)+' / '+book.scenes.length;
   stage.classList.toggle('night',sc.task==='sleep');
   stage.classList.toggle('shade',sc.task==='sun');
   stage.classList.toggle('look-up',['sun','sleep','rain'].includes(sc.task));
   stage.classList.toggle('rainy',sc.task==='rain');
   stage.classList.toggle('sunny',sc.task==='sun');
   Object.assign(state,{watch:false,sleepy:false,care:sc.task==='leaf',done:false,cheer:-Infinity,x:1,y:.2,perform:null});
   playScene(sc,scene.signal);
  }
  function playScene(sc,cancel){
   const {task,items}=sc;
   const timers=new Set();
   const later=(fn,ms)=>{
    if(cancel.aborted)return;
    const id=setTimeout(()=>{timers.delete(id);if(!cancel.aborted)fn()},ms);
    timers.add(id);return id;
   };
   const wait=ms=>new Promise(resolve=>later(resolve,ms));
   const on=(node,event,fn)=>node.addEventListener(event,fn,{signal:cancel});
   cancel.addEventListener('abort',()=>timers.forEach(id=>clearTimeout(id)),{once:true});
   const buttons=[];
   let picked=0,processed=0,queue=Promise.resolve(),hintTimer,ready=true,previousTarget;
   const active=()=>buttons.filter(button=>!button.disabled);
   const pot=()=>get('#pa-pot'),bug=()=>get('.pa-bug');
   const setPlant=(size,bud=true)=>{
    pot().classList.add('grow');
    pot().classList.toggle('budding',!bud);
    pot().style.setProperty('--size',size);
   };
   function showBug(sad=false){
    const insect=make(field,'pa-bug',StoryArt.bug(sad));
    insect.style.setProperty('--size',Math.min(1,.72+page*.046));
    return insect;
   }
   function point(button){
    if(!button)return;
    const [x,y]=center(button.querySelector('.petals')||button);
    const [gx,gy]=center(get('canvas'));
    state.x=Math.max(-1,Math.min(1,(x-gx)/(stage.clientWidth*.22)));
    state.y=Math.max(-1,Math.min(1,(y-gy)/(stage.clientHeight*.23)));
   }
   function hint(immediate=false){
    clearTimeout(hintTimer);
    const target=task==='colors'?buttons[items.indexOf(colors[processed])]:active()[0];
    if(!target||target.disabled||!ready)return;
    point(target);
    const indicate=()=>{
     if(target.disabled||!ready)return;
     previousTarget?.classList.remove('pa-target');
     previousTarget=target;
     target.classList.add('pa-target');
     if(!target.querySelector('.pa-finger'))target.insertAdjacentHTML('beforeend',art.finger);
    };
    if(immediate)indicate();else hintTimer=later(indicate,2300);
   }
   function burst(node){
    if(motion.matches)return;
    const [x,y]=center(node),area=stage.getBoundingClientRect();
    for(let i=0;i<9;i++){
     const a=i*Math.PI*2/9,r=area.width*(.065+.022*(i%3));
     const star=make(field,'pa-particle',art.spark);
     star.style.left=(x-area.left)+'px';star.style.top=(y-area.top)+'px';
     const dx=Math.round(r*Math.cos(a)),dy=Math.round(r*Math.sin(a));
     animate(star,[{opacity:0,transform:'scale(0)'},{opacity:1,offset:.16},
      {opacity:0,transform:`translate(${dx}px,${dy}px) rotate(80deg) scale(.6)`}],790,i*12)?.finished.then(()=>star.remove(),()=>{});
    }
   }
   function number(i){
    get('.pa-count')?.remove();
    const label=make(field,'pa-count',String(i));
    animate(label,[{opacity:0,scale:.65},{opacity:1,scale:1.12,offset:.7},{scale:1}],280);
   }
   // Work from measured screen positions. A berry arrives at the actual mouth
   // and a drop leaves the spout even with the watering can turned sideways.
   async function travel(button,destination,ms=580,endScale=.12,arc=.09){
    const [x,y]=center(button),dx=destination[0]-x,dy=destination[1]-y;
    button.classList.add('pa-flying');
    animate(button,[
     {transform:'translate(0,0) scale(1)'},
     {transform:`translate(${dx*.53}px,${dy*.57-stage.clientHeight*arc}px) scale(.87) rotate(-16deg)`,offset:.57},
     {transform:`translate(${dx}px,${dy}px) scale(${endScale}) rotate(5deg)`}
    ],ms,0,'ease-in-out');
    await wait(motion.matches?90:ms);
    button.hidden=true;
   }
   function waterDrop(i,can){
    const area=stage.getBoundingClientRect(),box=pot().getBoundingClientRect();
    const tip=new DOMPoint(15,59).matrixTransform(can.querySelector('svg').getScreenCTM());
    const tx=box.left+box.width*(.5+.1*Math.sin(i*3.6)),ty=box.top+box.height*.14;
    const d=make(field,'pa-particle',art.drop);
    d.style.left=(tx-area.left)+'px';d.style.top=(ty-area.top)+'px';
    animate(d,[{transform:`translate(${tip.x-tx}px,${tip.y-ty}px) scale(.6)`,opacity:.1},
     {opacity:1,offset:.1},{transform:'translate(0,0)',opacity:1}],410,0,'ease-in');
    later(()=>{if(i%4===1)burst(d);audio.effect('drip',i);d.remove()},410);
   }
   async function pour(can){
    const c=can.getBoundingClientRect(),p=pot().getBoundingClientRect();
    const pose=`translate(${p.left+p.width*.47-c.left-c.width*.08}px,${p.top-c.top-c.height*1.06}px) rotate(-35deg)`;
    animate(can,[{transform:'none',opacity:1},{transform:pose,offset:.245},{transform:pose,offset:.735,opacity:1},
     {transform:'translate(175%,0) rotate(12deg)',opacity:0}],2240,0,'ease-in-out');
    for(let i=0;i<11;i++)later(()=>waterDrop(i,can),565+i*94);
    await wait(2150);can.hidden=true;
   }
   async function colorCue(){
    const key=colors[processed];
    ready=true;state.watch=false;
    hint();
    await line(key,'Find '+key+'!');
   }
   function select(button,i){
    if(!ready||button.disabled||cancel.aborted)return;
    audio.wake();
    if(task==='colors'&&items[i]!==colors[processed]){
     audio.effect('hint');
     animate(button,[{rotate:'0deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],385);
     hint(true);return;
    }
    if(!picked||task==='colors')audio.stop();
    if(task==='colors')ready=false;
    clearTimeout(hintTimer);
    const usingKeyboard=button.matches(':focus-visible');
    button.classList.remove('pa-target');button.disabled=true;
    picked++;
    if(picked===processed+1&&task!=='colors'&&processed===0)state.watch=true;
    if(picked<items.length){
     const next=active()[0];
     if(usingKeyboard)next?.focus({preventScroll:true});
     if(task!=='colors')hint();
    }
    // Fast consecutive taps are acknowledged immediately. Deliver the actions
    // in order so that two spoken numbers can never play over one another.
    queue=queue.then(async()=>{
     if(cancel.aborted)return;
     await react(button,items[i]);
     if(cancel.aborted)return;
     processed++;
     if(processed===items.length)await complete();
     else if(task==='colors'){await wait(530);colorCue()}
     else if(processed===picked){state.watch=false;hint()}
    });
   }
   async function react(button,name){
    const n=processed+1;
    state.watch=true;point(button);
    if(task==='hatch'){
     audio.effect('crack');
     animate(button,[{rotate:'0deg'},{rotate:'14deg'},{rotate:'-13deg'},{rotate:'7deg'},{scale:.8}],465);
     await wait(455);burst(button);button.hidden=true;
     animate(showBug(),[{transform:'scale(.14)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],490);
    }else if(task==='feed'||task==='leaf'){
     const mouth=bug().querySelector('.chew');
     later(()=>bug()?.classList.add('bite'),motion.matches?0:405);
     await travel(button,center(mouth||bug()),520);
     audio.effect('munch');
     bug().style.setProperty('--size',Math.min(1.06,.74+page*.046+n*.025));
     later(()=>bug()?.classList.remove('bite'),420);
     await wait(180);
     if(task==='leaf'){
      bug().innerHTML=StoryArt.bug();state.care=false;burst(bug());await wait(290);
     }else{
      number(n);state.watch=false;
      const word=counts[n-1];
      await Promise.all([line(word,word[0].toUpperCase()+word.slice(1)+'!'),wait(480)]);
     }
    }else if(task==='sleep'){
     audio.effect('bell',n);burst(button);
     await travel(button,center(bug()),420,.2);
     get('.pa-cocoon-shell').style.opacity=n/3;bug().style.opacity=1-n/3;
     state.sleepy=n===3;
    }else if(task==='reveal'){
     audio.effect('flutter');await wait(270);burst(button);button.hidden=true;
     const wings=make(field,'pa-wing',StoryArt.butterfly());
     animate(wings,[{opacity:.1,scale:.18},{opacity:1,scale:1}],670);
     await wait(450);
    }else if(task==='discover'){
     audio.effect('grow');burst(button);
     animate(button,[{rotate:'0deg'},{rotate:'-16deg',scale:1.18},{rotate:'10deg'},{rotate:'0deg'}],510);
     await wait(600);
    }else if(task==='plant'){
     const box=pot().getBoundingClientRect();
     await travel(button,[box.left+box.width*.5,box.top+box.height*.17],680,.2,.19);
     pot().classList.remove('empty');audio.effect('rustle');burst(pot());await wait(420);
    }else if(task==='water'){
     await pour(button);
    }else if(task==='sun'){
     audio.effect('breeze');
     animate(button,[{opacity:1,translate:'-50% 0'},{opacity:0,translate:(button.dataset.item==='0'?'-217%':'165%')+' -22%'}],480);
     await wait(465);button.hidden=true;
     if(n===2){
      stage.classList.remove('shade');setPlant(.54,false);audio.effect('grow');burst(get('.sun'));await wait(675);
     }
    }else if(task==='grow'||task==='rain'){
     const rain=task==='rain',box=pot().getBoundingClientRect();
     const to=rain?[box.left+box.width*.5,box.top+box.height*.11]:center(get('#pa-plant'));
     await travel(button,to,470,rain?.45:.26,rain?0:.12);
     audio.effect(rain?'drip':'grow',n);setPlant(rain?.82+.045*n:.54+.094*n, rain&&n===4);
     number(n);if(n===items.length)burst(get('#pa-plant'));await wait(220);
    }else if(task==='colors'){
     button.classList.add('happy');burst(button.querySelector('.petals'));
     audio.effect('bell',processed);state.cheer=performance.now();
    }else if(task==='friends'){
     audio.effect(name==='ladybug'?'bell':name);
     const [x,y]=center(get('#pa-bloom'));
     const i=items.indexOf(name);
     const friend=make(field,'pa-visitor',SeedArt.item(name));friend.hidden=true;
     const area=stage.getBoundingClientRect();
     const dest=[x+[-.15,.16,.13][i]*area.width,y+[-.07,-.03,.13][i]*area.height];
     friend.style.left=((dest[0]-area.left)/area.width*100-6)+'%';
     friend.style.top=((dest[1]-area.top)/area.height*100-5)+'%';
     await travel(button,dest,595,.63);friend.hidden=false;burst(friend);
     await Promise.all([line(name,greetings[name]),wait(550)]);
    }else if(task==='bloom'){
     button.hidden=true;pot().classList.remove('budding');
     get('#pa-bloom').innerHTML=art.flower('pink',true);
     pot().classList.add('awake');make(field,'pa-visitor',SeedArt.item('bee'));
     await wait(355);burst(get('#pa-bloom'));
    }
   }
   async function complete(){
    if(cancel.aborted)return;
    const last=page===book.scenes.length-1;
    state.watch=false;state.x=1;state.y=-.1;
    if(task!=='sleep')state.cheer=performance.now();
    if(last){if(!audio.score)audio.effect('magic');state.done=true}
    if(sc.success){
     await Promise.all([line(sc.success,sc.reply),wait(last?1600:850)]);
    }
    await wait(last?150:task==='colors'?1160:695);
    if(last){
     action('restart').hidden=false;action('restart').focus({preventScroll:true});
    }else show(page+1);
   }

   if(book.playScene){
    if(page>0)root.focus({preventScroll:true});
    book.playScene({stage,field,actions,state,sc,page,audio,signal:cancel,
     make,center,animate,point,burst,on,later,wait,line,complete,motion});
    return;
   }
   if(seed&&task!=='discover'){
    field.innerHTML='<div class="pa-shadow pot"></div>'+art.pot;
    if(task==='plant')pot().classList.add('empty');
    if(task==='grow')setPlant(.54,false);
    if(task==='rain')setPlant(.82,false);
    if(['colors','friends','bloom'].includes(task))setPlant(1);
    if(task==='bloom')pot().classList.add('budding');
   }
   if(['feed','leaf','sleep'].includes(task))showBug(task==='leaf');
   if(task==='sleep')make(field,'pa-cocoon-shell',StoryArt.item('cocoon'));

   items.forEach((name,i)=>{
    let svg;
    if(task==='colors')svg=art.stem(name);
    else{
     const item=task==='water'?art.can:task==='bloom'
      ?'<svg viewBox="0 0 100 100"><ellipse cx="50" cy="47" rx="33" ry="42" fill="#ff8fa4"/><path fill="#489760" d="M15 48Q50 52 50 86Q66 47 85 48Q84 92 50 93Q15 92 15 48"/></svg>'
      :seed?SeedArt.item(name):StoryArt.item(name);
     svg='<span class="pa-object">'+item+'</span>';
    }
    const button=make(actions,'pa-choice pa-'+(task==='colors'?'plant-color':name),svg,'button');
    buttons.push(button);button.dataset.item=i;button.dataset.storyAction='item';
    const label=task==='colors'?name+' flower':task==='feed'?'Feed Bug a '+name:task==='friends'?'Greet the '+name:labels[task];
    button.setAttribute('aria-label',label+(items.filter(k=>k===name).length>1?' '+(i+1):''));
    const gap=task==='sun'?24:[0,0,34,30,23.5,19][items.length];
    button.style.setProperty('--x',(items.length===1?(seed?64:67):50+(i-(items.length-1)/2)*gap)+'%');
    button.style.setProperty('--w','min('+[0,38,32,28,23,19][items.length]+'cqw,27cqh)');
    if(task==='colors')button.style.setProperty('--base',i===1||i===2?'3%':'1%');
    if(task==='bloom'){
     const locate=()=>{
      const area=stage.getBoundingClientRect(),[x,y]=center(get('#pa-bloom'));
      button.style.setProperty('--x',(x-area.left)+'px');
      button.style.setProperty('--y',(y-area.top)+'px');
     };
     locate();
     const resize=new ResizeObserver(locate);resize.observe(stage);
     cancel.addEventListener('abort',()=>resize.disconnect(),{once:true});
    }
    if(task==='plant')allowDrag(button,pot(),on,()=>select(button,i));
    on(button,'click',()=>select(button,i));
    animate(button,[{opacity:.1,scale:.55},{opacity:1,scale:1.05,offset:.8},{scale:1}],335,i*65);
   });
   if(task==='colors'){
    // Let children play immediately if they already know the first color.
    line(sc.id,sc.text).then(()=>{if(!cancel.aborted&&!picked&&ready)colorCue()});
   }else line(sc.id,sc.text);
   hint(items.length===1||task==='feed'||task==='sun');
   if(page>0)root.focus({preventScroll:true});
  }
  controls();
  perform(get('canvas'),audio,state,signal);
  signal.addEventListener('abort',()=>{
   scene?.abort();document.body.classList.remove('playing-story');
  },{once:true});
  stage.addEventListener('click',event=>{
   const button=event.target.closest('button');
   if(!button||button.disabled)return;
   switch(button.dataset.storyAction){
    case 'home':home();break;
    case 'restart':show(0);break;
    case 'previous':if(page>0)show(page-1);break;
    case 'listen':audio.replay();break;
    case 'sound':audio.toggleSound();controls();break;
    case 'music':audio.toggleMusic();controls();break;
   }
  },{signal});
  show(0);window.scrollTo({top:0,behavior:'instant'});
 }

 // Tapping and dragging the seed both plant it. A missed drag can be retried.
 function allowDrag(button,pot,on,plant){
  let drag,ignoreUntil=0;
  on(button,'pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   button.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  on(button,'pointermove',e=>{
   if(e.pointerId!==drag?.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>8)drag.moved=true;
   if(drag.moved)button.style.transform=`translate(${dx}px,${dy}px)`;
  });
  function release(e){
   if(e.pointerId!==drag?.id)return;
   const {moved}=drag;drag=null;button.style.transform='';
   if(!moved)return;
   ignoreUntil=performance.now()+320;
   const b=pot.getBoundingClientRect();
   if(e.type==='pointerup'&&e.clientX>=b.left-25&&e.clientX<=b.right+25&&e.clientY>=b.top-25&&e.clientY<=b.bottom+25)plant();
  }
  on(button,'pointerup',release);on(button,'pointercancel',release);
  on(button,'click',e=>{if(e.detail&&performance.now()<ignoreUntil)e.stopImmediatePropagation()});
 }
 return {open,close};
})();
