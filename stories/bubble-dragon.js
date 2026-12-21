'use strict';

window.BubbleDragonStory=(()=>{
 const scenes=[
  {id:'egg',text:"Psst! Something's wiggling. Tap the egg!",success:'baby',reply:'A baby dragon!'},
  {id:'belly',text:"He's got the hiccups! Tap his tummy!",success:'d-shy',reply:'Oh! I make bubbles instead of fire.'},
  {id:'three',text:'I love bubbles! Pop all three!',success:'d-pop',reply:'Pop, pop, pop!'},
  {id:'blue',text:'Pop the blue bubble!',success:'colors',reply:'You found all three!'},
  {id:'wings',text:"Oh! A butterfly's stuck! Pop her bubble!",success:'d-free',reply:"You're free, little butterfly!"},
  {id:'tune',text:'Tap the bubbles to play a tune!',success:'d-sing',reply:'My bubbles can sing!'},
  {id:'float',text:"Uh-oh! I'm floating away! Pop my bubble!",success:'safe',reply:'Phew! Thanks for catching me!'},
  {id:'rainbow',text:"Let's make a rainbow! Tap his tummy!",success:'d-wow',reply:'I made a rainbow!'},
  {id:'party',text:"It's a bubble party! Pop the bubbles!",success:'d-love',reply:'I love my bubbles!'}
 ];

 // A lilting waltz. The bass, bells, wing flaps and dance share the same clock.
 function createScore(ctx,note,music,signal){
  const start=ctx?.currentTime??0,step=.28;
  const chords=[[262,330,392],[196,294,370],[220,330,392],[175,262,349],
   [165,247,330],[175,262,349],[196,294,392],[131,262,330]];
  const tune=[659,0,784,0,1047,0,988,784,0,587,0,0,
   523,0,659,784,659,0,523,0,0,440,0,0,
   494,0,659,784,0,0,880,0,0,698,659,523,
   587,0,494,0,392,494,523,0,0,0,0,0];
  let tick=0,page=0;
  function bar(){
   if(!ctx||ctx.state!=='running'||document.hidden)return;
   const now=ctx.currentTime-start;
   if(tick*step<now-.12)tick=Math.floor(now/step);
   while(tick*step<now+.13){
    const d=Math.max(0,tick*step-now),part=tick%6;
    const chord=chords[Math.floor(tick/6)%8],n=tune[tick%tune.length];
    if(!part)note(chord[0]*.5,1.4,.062,d,chord[0]*.5,'sine',music);
    if(part===2||part===4){
     for(const f of chord.slice(1))note(f,.56,.024,d,f,'triangle',music);
    }
    if(n&&page!==5){
     note(n,1.12,.037,d,n,'sine',music);
     note(n*2.004,.36,.009,d,n*2,'sine',music);
    }
    if(page===8&&part%2===0)note(5250,.113,.045,d,0,'noise',music);
    tick++;
   }
  }
  const timer=setInterval(bar,77);
  signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
  function pop(index,melodic=false){
   const n=[523.25,659.25,784,1046.5,1318.5][index%5];
   note(n*.42,.12,.18,0,n*1.66);
   note(3250,.096,.18,.036,0,'noise');
   note(n,melodic?1.69:.49,.118,.049,n);
   note(n*2.006,.55,.032,.061);
  }
  return {pop,scene(i){page=i;bar()},get beat(){
   const elapsed=ctx?.state==='running'?ctx.currentTime-start:performance.now()/1000;
   return elapsed/(step*2);
  }};
 }

 const notes='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M22 16 53 9Q57 8 57 13V44C57 56 36 59 36 48C36 42 43 38 50 39V24L28 29V50C28 62 7 64 7 54C7 47 14 43 21 44V18Z"/></svg>';
 const spectrum=['#ff5e78','#ff9639','#ffdb36','#6be390','#41d7fa','#6b88ff','#bc74ff'];
 const rainbow='<svg class="bd-arc" viewBox="0 0 800 420" preserveAspectRatio="none" aria-hidden="true">'+
  spectrum.map((c,i)=>'<path d="M'+(24+i*15)+' 400 A'+(376-i*15)+' '+(376-i*15)+' 0 0 1 '+(776-i*15)+' 400" fill="none" style="stroke:'+c+';stroke-width:16;stroke-linecap:round" pathLength="1"/>').join('')+'</svg>';

 // Keep the same hit areas and a friendly illustration without WebGL.
 const eggArt='<svg viewBox="0 0 100 100"><path fill="#ffedc9" d="M50 10C74 10 98 90 50 90S26 10 50 10Z"/><circle cx="43" cy="30" r="5" fill="#60dbac"/><circle cx="63" cy="50" r="8" fill="#eb9dec"/><circle cx="34" cy="63" r="7" fill="#ffc343"/><circle cx="52" cy="77" r="5" fill="#65dbac"/></svg>';
 const dragonArt='<svg viewBox="0 0 100 100"><path fill="#c693ff" d="M29 66Q12 39 4 59Q15 58 16 73Q21 68 29 80ZM71 66Q88 39 96 59Q85 58 84 73Q79 68 71 80Z"/><path fill="#ffbd36" d="M32 23 30 5 43 17M68 23 70 5 57 17"/><g fill="#52d9ab"><ellipse cx="50" cy="68" rx="21" ry="23"/><circle cx="34" cy="84" r="10"/><circle cx="66" cy="84" r="10"/><ellipse cx="50" cy="37" rx="30" ry="25"/></g><ellipse cx="50" cy="73" rx="14" ry="13" fill="#ffdb77"/><g fill="#3f2634"><circle cx="38" cy="35" r="6"/><circle cx="62" cy="35" r="6"/><path d="M43 48H57Q50 59 43 48Z"/></g><g fill="white"><circle cx="36" cy="33" r="2"/><circle cx="60" cy="33" r="2"/></g><ellipse cx="50" cy="43" rx="9" ry="4" fill="#95f5c4"/><g fill="#188267"><circle cx="47" cy="43" r="1"/><circle cx="53" cy="43" r="1"/></g></svg>';
 const film='<i class="bd-film"></i>';
 function playScene({stage,field,actions,state,sc,page,audio,signal,make,center,
  animate,point,burst,on,later,wait,line,complete,motion}){
  const {id}=sc;
  const party=id==='party',big=['egg','belly','rainbow'].includes(id);
  const buttons=[];
  let finished=false,remaining=0,hint,progress=0,event=0;
  stage.dataset.scene=id;
  stage.classList.toggle('bd-close',big);
  stage.classList.toggle('bd-air',id==='float');
  stage.classList.toggle('bd-party',party);
  stage.classList.remove('bd-landing','bd-show-arc');
  audio.score.scene(page);
  if(party||id==='rainbow'){
   make(field,'bd-sky',rainbow);
   if(party)stage.classList.add('bd-show-arc');
  }
  const dragon=make(field,'bd-friend',dragonArt);
  dragon.dataset.puppet='dragon';
  dragon.hidden=id==='egg';
  function mood(name){
   dragon.dataset.mood=name;
   dragon.dataset.event=++event;
  }
  mood(party?'dance':big?'wave':'watch');
  function puppet(beat,joy,still){
   const s=Math.sin(Math.PI*beat),sway=Math.sin(beat*1.81);
   if(party)return {left:s<0?'high':'offer',right:s<0?'offer':'high',step:s,jump:.7*Math.abs(s),
    slide:s*5,lean:s*.123,x:s*.57,y:-.55};
   if(joy)return;
   if(id==='float')return {left:'high',right:s>0?'high':'offer',step:s,lean:.14*s,x:.3,y:.64};
   if(id==='egg')return {left:'cheek',right:'down',dip:6+6*sway,lean:.12+.057*s};
   if(id==='belly'||id==='rainbow')return {left:state.care?'cheek':'offer',right:finished?'sky':'point',lean:.061*s,step:.58*s};
   if(id==='wings')return {left:'cheek',right:'sky',lean:.086*sway,step:s*.48};
   if(id==='tune')return {left:s>0?'high':'hip',step:s,lean:.113*sway,jump:.32*Math.max(0,s)};
   if(!still)return {left:sway<-.35?'offer':'hip',lean:.08*sway,step:s*.74,slide:2*s};
  }
  state.perform=puppet;
  function control(kind,label,art='',slot=0){
   const node=make(actions,'bd-item bd-'+kind,art,'button');
   node.dataset.storyAction='item';node.dataset.item=slot;
   node.type='button';node.setAttribute('aria-label',label);
   buttons.push(node);
   return node;
  }
  function stopHint(){
   clearTimeout(hint);
   for(const item of buttons)item.classList.remove('pa-target');
  }
  function guide(button,now=false){
   stopHint();
   if(!button)return;
   point(button);
   function light(){
    if(button.disabled||finished)return;
    button.classList.add('pa-target');
    if(!button.querySelector('.pa-finger'))button.insertAdjacentHTML('beforeend',PlayAlongArt.finger);
   }
   if(now)light();else hint=later(light,1900);
  }
  function listen(button,fn){
   on(button,'click',()=>{
    if(signal.aborted||button.disabled)return;
    audio.wake();button.disabled=true;stopHint();
    fn();
   });
  }
  function spray(button,i){
   audio.score.pop(i,id==='tune');
   burst(button);
   if(motion.matches)return;
   const area=stage.getBoundingClientRect(),[x,y]=center(button);
   for(let n=0;n<10;n++){
    const a=.1+n*Math.PI/5,dist=button.offsetWidth*(.43+.36*Math.random());
    const bead=make(actions,'bd-bead',film,'span');
    bead.style.left=x-area.left+'px';bead.style.top=y-area.top+'px';
    const dx=dist*Math.cos(a),dy=dist*Math.sin(a);
    animate(bead,[{opacity:.94,scale:.53},{translate:dx*.7+'px '+dy*.77+'px',offset:.55,opacity:.99},
     {translate:dx+'px '+(dy+27)+'px',scale:.27,opacity:0}],480+n*20);
    later(()=>bead.remove(),480+n*20);
   }
  }
  function blow(count){
   const bounds=stage.getBoundingClientRect(),r=dragon.getBoundingClientRect();
   for(let j=0;j<count;j++){
    later(()=>{
     const item=make(field,'bd-puff',film,'span');
     item.style.left=r.left-bounds.left+r.width*.40+'px';
     item.style.top=r.top-bounds.top+r.height*.48+'px';
     const dx=(-.22-.09*(j%3))*bounds.width,dy=(-.12-.16*(j%2))*bounds.height;
     item.style.setProperty('--puff',8+j%3*3);
     if(motion.matches){item.style.translate=dx+'px '+dy+'px'}
     else animate(item,[{scale:.15,opacity:0},{scale:.74,opacity:1,offset:.12},
      {translate:dx*.62+'px '+dy*.5+'px',offset:.41},
      {translate:dx+'px '+dy+'px',scale:1.09,opacity:.93,offset:.9},
      {translate:dx+'px '+dy+'px',scale:1.26,opacity:0}],1440,0,'ease-out');
     later(()=>item.remove(),1440);
    },j*171);
   }
  }
  function reveal(){
   finished=true;stopHint();
   if(!party)mood('wave');
   complete();
  }
  async function hatch(egg){
   finished=true;
   audio.stop();audio.effect('crack');
   egg.classList.add('bd-cracked');
   animate(egg,[{rotate:'-12deg'},{rotate:'13deg'},{rotate:'-8deg'},{rotate:'9deg'},{rotate:'0deg'}],460);
   await wait(448);
   burst(egg);egg.hidden=true;dragon.hidden=false;
   mood('wave');audio.effect('grow');
   animate(dragon,[{scale:.36,opacity:0},{scale:1.08,translate:'-50% -6%',opacity:1,offset:.69},
    {scale:1,translate:'-50% 0'}],580);
   await wait(400);
   await complete();
  }
  async function tickle(button){
   finished=true;
   button.hidden=true;audio.stop();
   mood(id==='belly'?'hic':'sneeze');
   if(id==='belly'){
    later(()=>{blow(4);audio.effect('drip')},157);
    await Promise.all([line('d-hic','Hic!'),wait(1250)]);
    state.care=true;
    mood('shy');
   }else{
    later(()=>{blow(3);audio.effect('breeze')},255);
    later(()=>{
     stage.classList.add('bd-show-arc');
     audio.effect('magic');burst(dragon);blow(3);
    },944);
    await Promise.all([line('d-sneeze','Achoo! Achoo!'),wait(2020)]);
    mood('wave');
   }
   await complete();
  }
  function bubble(label,i,skin='',stuff=''){
   const button=control('orb',label,stuff+film,i);
   if(skin)button.classList.add('bd-'+skin);
   button.style.setProperty('--delay',-i*.91+'s');
   animate(button,[{scale:.36,opacity:0},{scale:1.08,opacity:1,offset:.77},{scale:1}],420,i*74);
   return button;
  }
  async function rescue(button){
   finished=true;
   spray(button,3);
   if(id==='wings'){
    button.querySelector('.bd-film').hidden=true;
    const fly=button.querySelector('.bd-fly');
    fly.classList.add('bd-free');
    animate(fly,[{translate:'0 0'},{translate:'-18cqw -11cqh',offset:.32},
     {translate:'10cqw 8cqh',offset:.72},{translate:'0 -5cqh'}],1940,0,'ease-in-out');
    audio.effect('flutter');
   }else{
    button.hidden=true;state.watch=false;
    stage.classList.remove('bd-air');
    stage.classList.add('bd-landing');
    later(()=>audio.effect('drip'),515);
   }
   mood('wave');await wait(536);await complete();
  }
  function setColors(){
   const order=['blue','yellow','pink'];
   const shades=['pink','blue','yellow'];
   const target=()=>buttons[shades.indexOf(order[progress])];
   for(const [i,color] of shades.entries()){
    const orb=bubble('Pop the '+color+' bubble',i,color);
    listen(orb,()=>{
     if(orb!==target()){
      audio.effect('hint');
      animate(orb,[{rotate:'0deg'},{rotate:'-11deg'},{rotate:'12deg'},{rotate:'0deg'}],310);
      orb.disabled=false;guide(target(),true);return;
     }
     spray(orb,progress++);orb.hidden=true;
     if(progress===order.length){reveal();return}
     const key=order[progress];
     line(key,progress===1?'Now the yellow one!':'And the pink one!');
     guide(target());
    });
   }
   guide(target());
  }
  function playBubbles(){
   const melody=id==='tune',count=party?5:3;
   remaining=count;
   for(let i=0;i<count;i++){
    const name=(melody?'Musical bubble ':'Pop bubble ')+(i+1);
    const orb=bubble(name,i,'',melody?notes:'');
    listen(orb,async()=>{
     spray(orb,i);
     orb.hidden=true;
     state.cheer=performance.now();
     if(melody){
      mood('wave');later(()=>{if(!finished)mood('watch')},520);
     }
     if(!finished){
      if(--remaining>0){guide(buttons.find(b=>!b.disabled));return}
      if(!party){reveal();return}
      finished=true;
      audio.effect('magic');blow(5);
      await Promise.all([line('special','Your bubbles make you special, little dragon!'),wait(1500)]);
      if(signal.aborted)return;
      complete();
      // After the last line the party stays playable until Play again or Stories.
      for(const [j,b] of buttons.entries())later(()=>refill(b),320+135*j);
     }else if(party)later(()=>refill(orb),660);
    });
   }
   guide(buttons[0]);
  }
  function refill(orb){
   orb.disabled=false;orb.hidden=false;
   animate(orb,[{scale:0,opacity:.12},{scale:1.08,offset:.71},{scale:1}],460);
  }
  line(id,sc.text);
  switch(id){
   case 'egg':{
    const egg=control('egg','Hatch the dragon egg','<span class="bd-shell" data-puppet="speckled-egg">'+eggArt+'</span>');
    listen(egg,()=>hatch(egg));guide(egg,true);
    break;
   }
   case 'belly':case 'rainbow':{
    const tummy=control('tummy',"Tickle the dragon's tummy");
    listen(tummy,()=>tickle(tummy));guide(tummy,true);
    if(id==='belly')later(()=>{if(!finished){mood('hic');blow(1);audio.effect('drip')}},1460);
    break;
   }
   case 'blue':setColors();break;
   case 'wings':{
    const butterfly='<span class="bd-fly" data-puppet="butterfly">'+SeedArt.item('butterfly')+'</span>';
    const cage=bubble('Free the butterfly',0,'cage',butterfly);
    listen(cage,()=>rescue(cage));guide(cage,true);break;
   }
   case 'float':{
    state.watch=true;
    const giant=bubble('Pop the bubble around Glup',0,'giant');
    listen(giant,()=>rescue(giant));guide(giant,true);break;
   }
   default:playBubbles();
  }
 }
 return {id:'glup-bubble-dragon',title:'Glup and the Bubble Dragon',theme:'bubbles',
  shelfCover:'assets/stories/covers/bubble-dragon.webp',scenes,playScene,createScore,
  backdrop:'<div class="bd-dust" aria-hidden="true"></div>'};
})();
