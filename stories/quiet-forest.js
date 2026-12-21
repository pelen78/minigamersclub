'use strict';

window.QuietForestStory=(()=>{
 const art=window.ForestArt;
 const scenes=[
  {id:'owl',text:'Shh! The forest lost its song. Tap the sleepy owl!',success:'hoot',reply:'Hoo, hoo! Our first sound!',items:['Sleepy owl']},
  {id:'birds',text:"Tap the birds. Let's hear them sing!",success:'singers',reply:'Tweet, tweet! Two little singers!',items:['Blue bird','Pink bird']},
  {id:'frogs',text:'Tap the frogs by the pond!',success:'bounce',reply:'Ribbit! What a bouncy beat!',items:['Green frog','Mint frog']},
  {id:'leaves',text:'Can you wake the wind? Tap the leaves!',success:'swish',reply:'Swish! The trees are dancing!',items:['Red leaf','Golden leaf','Green leaf']},
  {id:'rain',text:'Tap the raindrops to play a tune!',success:'listen',reply:'Drip, drop! Listen to that!',items:['Left drop','Middle drop','Right drop']},
  {id:'woodpecker',text:"Who's drumming? Tap the woodpecker!",success:'turn',reply:"Tap, tap, tap! Now it's your turn!",items:['Woodpecker']},
  {id:'rhythm',text:'Copy my beat! Tap the drums that glow.',success:'friends',reply:"You got it! Let's call our friends!",items:['Red drum','Green drum']},
  {id:'fireflies',text:'Light up the stage! Tap the fireflies!',success:'lights',reply:"Look! Everybody's here!",items:['First firefly','Second firefly','Third firefly']},
  {id:'star',text:"Tap the star! Let's play together!",success:'song',reply:'The forest has its song again! And you helped make it!',items:['Concert star']}
 ];
 // Horizontal center, distance from ground, width and height limit in percent.
 // Taller phones can use a raised ground line without scaling the actors.
 const places={
  owl:[[70,25,42,42,34]],
  birds:[[55,15,28,29,22],[81,36,29,28,43]],
  frogs:[[54,17,27,27,16],[82,28,27,27,25]],
  leaves:[[47,37,21,23,42],[66,14,23,24,19],[86,31,23,24,36]],
  rain:[[49,34,19,16,36],[68,32,19,16,34],[87,34,19,16,36]],
  woodpecker:[[69,18,39,41,30]],
  rhythm:[[54,15,29,32,21],[83,16,29,32,21]],
  fireflies:[[48,35,21,22,41],[67,14,23,24,20],[86,38,22,23,43]],
  star:[[76,44,24,23,49]]
 };
 const band=[
  ['owl',0,[16,39,25,23,42]],['birds',0,[12,14,20,20,21]],
  ['birds',1,[28,9,17,17,15]],['woodpecker',0,[88,24,19,19,28]],
  ['frogs',0,[75,11,21,20,16]],['frogs',1,[90,6,16,16,9]]
 ];
 function place(node,[x,b,w,h,t=b]){
  const s=node.style;
  s.setProperty('--x',x+'%');s.setProperty('--base',b+'%');s.setProperty('--tall',t+'%');
  s.setProperty('--w',`min(${w}cqw,${h}cqh)`);
 }
 function playScene({stage,field,actions,state,sc,page,audio,signal,make,center,
  animate,point,burst,on,later,wait,line,complete,motion}){
  const {id,items}=sc;
  stage.dataset.scene=id;
  stage.classList.remove('qf-show','qf-concert','qf-windy');
  stage.classList.toggle('qf-evening',page>=7);
  audio.score.scene(page);
  let listening=id==='owl'||id==='woodpecker',drumming=0,dance=false;
  // The same round hands, feet and body as the read-alongs. Glup picks
  // up each friend's movement before the band comes together.
  state.perform=(beat,joy,still)=>{
   const swing=Math.sin(beat*Math.PI),sway=Math.sin(beat*Math.PI/2);
   if(dance&&!still)return {
    left:swing<0?'offer':'high',right:swing<0?'high':'offer',x:.53*swing,y:-.18,
    jump:.66*Math.abs(swing),lean:.145*swing,slide:swing*6,step:swing
   };
   if(joy)return;
   if(listening)return {left:'cheek',right:'offer',lean:-.135+.055*sway};
   if(drumming)return {left:drumming===1?'high':'hug',right:'down',lean:.12,dip:8};
   if(still)return;
   switch(id){
    case 'birds':return {left:swing>0?'high':'offer',lean:.064*swing,step:.48*swing};
    case 'frogs':return {jump:Math.max(0,sway)*.54,dip:Math.max(0,-sway)*11,left:sway>.4?'high':'hip'};
    case 'leaves':return {left:sway<0?'offer':'high',lean:sway*.16,slide:sway*3};
    case 'rain':return {left:'offer',lean:-.066*sway};
    case 'fireflies':return {left:'cheek',lean:.08*sway,step:.45*swing};
   }
  };
  const buttons=[];
  let finished=false,progress=0,hintTimer;

  function musicNotes(node,count=3){
   if(motion.matches)return;
   const [cx,cy]=center(node),bounds=stage.getBoundingClientRect();
   for(let j=0;j<count;j++){
    const n=make(actions,'qf-note',art.note,'span');
    n.style.color=['#ffdd5a','#ff8595','#b3ffeb'][j%3];
    n.style.left=cx-bounds.left+'px';n.style.top=cy-bounds.top+'px';
    const dx=(j%2?1:-1)*(5+2*j);
    animate(n,[{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.2},
     {opacity:1,transform:`translate(${dx}cqw,-11cqh) rotate(${dx}deg)`,offset:.58},
     {opacity:0,transform:`translate(${dx*1.2}cqw,-23cqh) rotate(${-dx*2}deg)`}],1250,j*145,'ease-out');
    later(()=>n.remove(),1280+j*145);
   }
  }
  function cue(target,now=false){
   clearTimeout(hintTimer);
   for(const b of buttons)b.classList.remove('pa-target');
   if(!target)return;
   point(target);
   function indicate(){
    if(finished||target.disabled)return;
    target.classList.add('pa-target');
    if(!target.querySelector('.pa-finger'))target.insertAdjacentHTML('beforeend',PlayAlongArt.finger);
   }
   if(now)indicate();else hintTimer=later(indicate,1450);
  }
  function solo(node,name,i){
   const actor=node.querySelector('.qf-actor');
   node.classList.add('qf-playing');
   if(name==='frogs'){
    animate(actor,[{transform:'scale(1.1,.86)'},{transform:'translateY(-66%) rotate(-9deg)',offset:.42},
     {transform:'translateY(0) scale(1.12,.82)',offset:.85},{transform:'none'}],770,0,'ease-in-out');
    const pad=field.querySelectorAll('.qf-pad')[i];
    if(pad)animate(pad,[{scale:'.8'},{scale:'1.13 .8'},{scale:'1'}],480,550);
   }else if(name==='birds'||name==='owl'){
    const side=i?1:-1;
    animate(actor,[{transform:'rotate(0)'},{transform:`translate(${side*12}%,-28%) rotate(${side*12}deg)`},
     {transform:`translate(${-side*13}%,-17%) rotate(${-side*10}deg)`},{transform:'none'}],1140,0,'ease-in-out');
   }else if(name==='woodpecker'){
    const head=actor.querySelector('.qf-hammer');
    if(!motion.matches)head.animate([{rotate:'-8deg'},{rotate:'10deg',offset:.55},{rotate:'-8deg'}],
     {iterations:3,duration:180,easing:'ease-in-out'});
    const chips=make(node,'qf-chips',art.note,'span');
    burst(chips);later(()=>chips.remove(),550);
   }else if(name==='leaves'){
    const dx=(i===2?-1:1)*stage.clientWidth*.13;
    animate(actor,[{transform:'none'},{transform:`translate(${dx}px,-48%) rotate(120deg)`,offset:.38},
     {transform:`translate(${-dx*.5}px,-8%) rotate(300deg)`,offset:.8},{transform:'rotate(360deg)'}],1300,0,'ease-in-out');
    stage.classList.add('qf-windy');
   }else if(name==='rain'){
    const y=stage.getBoundingClientRect().top+stage.clientHeight*.785-center(node)[1];
    animate(actor,[{transform:'none'},{transform:`translateY(${y}px) scale(.6,1.25)`,offset:.88},
     {transform:`translateY(${y}px) scale(1.08,.14)`}],420,0,'ease-in');
    later(()=>{
     node.style.visibility='hidden';
     const wave=make(field,'qf-wave');place(wave,places.rain[i]);
     audio.score.hit('rain',i,page);
     burst(wave);musicNotes(wave,2);
     if(!motion.matches)for(let k=0;k<6;k++){
      const splash=make(wave,'qf-splash');
      const dx=(k-2.5)*21,dy=-(k%3+1)*13;
      animate(splash,[{transform:'scale(.35)'},
       {transform:`translate(${dx*.7}px,${dy}px)`,offset:.45},
       {transform:`translate(${dx}px,6px) scale(.4)`,opacity:0}],540,0,'ease-out');
     }
     animate(wave,[{scale:'.1'},{scale:'1.3',opacity:0}],850);
     later(()=>wave.remove(),850);
    },410);
   }else if(name==='fireflies'){
    field.querySelectorAll('.qf-lamps g')[i].classList.add('qf-lit');
    animate(actor,[{transform:'none'},{transform:'translate(-14%,-30%) rotate(-16deg)'},
     {transform:'translate(30%,-35%) rotate(14deg)'},{transform:'none'}],940,0,'ease-in-out');
   }
   if(name!=='rain'){burst(node);musicNotes(node)}
  }
  function gather(){
   stage.classList.add('qf-show');
   for(const [name,i,coords] of band){
    const friend=make(actions,'qf-pos qf-friend qf-'+name+' qf-playing',
     '<span class="qf-actor">'+art.actor(name,i)+'</span>','button');
    place(friend,coords);friend.dataset.item=i;
    friend.disabled=true;
    friend.setAttribute('aria-label','Play '+scenes.find(s=>s.id===name).items[i].toLowerCase());
    friend.style.setProperty('--lag',(-.13*actions.childElementCount)+'s');
    if(id!=='star')animate(friend,[{transform:`translate(${coords[0]<50?-45:45}cqw,20cqh) rotate(-18deg)`},{transform:'none'}],640,i*140);
    if(id!=='star')continue;
    on(friend,'click',()=>{
     audio.wake();audio.score.hit(name,i);
     solo(friend,name,i);
    });
   }
  }
  function concert(){
   stage.classList.add('qf-concert');
   dance=true;
   for(const friend of actions.querySelectorAll('.qf-friend'))friend.disabled=false;
   const friends=Array.from(actions.querySelectorAll('.qf-friend'));
   function chorus(i){
    if(!document.hidden)musicNotes(friends[i%friends.length],2);
    later(()=>chorus(i+1),i<friends.length?240:1200);
   }
   if(!motion.matches)chorus(0);
  }
  function reward(){
   finished=true;cue();listening=false;drumming=0;state.watch=true;
   if(id==='star')concert();
   if(id==='fireflies')later(gather,605);
   later(complete,id==='star'?1070:id==='fireflies'?1140:685);
  }
  function choose(button,i){
   if(finished||button.disabled)return;
   audio.wake();audio.stop();listening=false;
   if(id!=='rain')audio.score.hit(id,i,page);
   button.disabled=true;progress++;
   point(button);state.cheer=performance.now();
   solo(button,id,i);
   if(progress===items.length)reward();
   else cue(buttons.find(b=>!b.disabled));
  }
  // Light the next drum until the child finds it. The pattern can be copied
  // at any speed. Beginning early cancels the demonstration immediately.
  const rhythm=[0,1,0];
  let demo=true;
  function strike(i){
   const drum=buttons[i];
   point(drum);drumming=i+1;
   audio.score.hit('rhythm',i);
   animate(drum.querySelector('.qf-actor'),[{scale:'1.13 .79'},{scale:'.92 1.1'},{scale:'1'}],345);
   musicNotes(drum,1);
   later(()=>{drumming=0},280);
  }
  function shine(i){
   buttons.forEach((b,j)=>b.classList.toggle('qf-lit',i===j));
  }
  async function demonstrate(){
   if(signal.aborted||!demo)return;
   for(const i of rhythm){
    if(!demo)return;
    shine(i);strike(i);await wait(480);
    if(!demo)return;
    shine(-1);await wait(120);
   }
   if(!demo)return;
   demo=false;shine(rhythm[0]);cue(buttons[0],true);
  }
  function drumTap(button,i){
   if(finished)return;
   audio.wake();audio.stop();
   demo=false;
   if(i!==rhythm[progress]){
    shine(rhythm[progress]);cue(buttons[rhythm[progress]],true);
    animate(buttons[rhythm[progress]],[{scale:1},{scale:1.13},{scale:1}],430);
    return;
   }
   strike(i);burst(button);
   markers.children[progress].classList.add('qf-lit');
   progress++;
   if(progress===rhythm.length){
    buttons.forEach(b=>{b.disabled=true});shine(-1);
    reward();
   }else{
    shine(rhythm[progress]);cue(buttons[rhythm[progress]],true);
   }
  }

  let markers;
  if(id==='rhythm'){
   markers=make(field,'qf-pattern',rhythm.map(i=>'<i class="qf-drum-'+i+'"></i>').join(''));
  }
  if(id==='owl'){
   const branch=make(field,'qf-pos qf-branch',art.branch);place(branch,places.owl[0]);
   make(field,'qf-snooze','<i>Z</i><i>z</i><i>z</i>');
  }
  if(id==='woodpecker'){
   const tree=make(field,'qf-pos qf-log');place(tree,places.woodpecker[0]);
  }
  if(id==='rain')make(field,'qf-cloud',art.cloud);
  if(id==='fireflies'||id==='star')make(field,'qf-lamps',art.lamps);
  if(id==='star')gather();
  items.forEach((label,i)=>{
   const coords=places[id][i];
   if(id==='frogs')place(make(field,'qf-pos qf-pad',art.pad),coords);
   const button=make(actions,'qf-pos pa-choice qf-'+id,
    '<span class="qf-actor">'+art.actor(id,i)+'</span>','button');
   place(button,coords);
   button.style.setProperty('--lag',-i*.64+'s');
   button.dataset.storyAction='item';button.dataset.item=i;
   button.setAttribute('aria-label',label);
   buttons.push(button);
   on(button,'click',()=>{
    if(id==='owl')field.querySelector('.qf-snooze').hidden=true;
    if(id==='rhythm')drumTap(button,i);else choose(button,i);
   });
   animate(button,[{scale:.56,opacity:.1},{scale:1.07,opacity:1,offset:.82},{scale:1}],410,i*88);
  });
  const speaking=line(id,sc.text);
  if(id==='rhythm'){
   point(buttons[0]);shine(0);speaking.then(demonstrate);
  }else cue(buttons[0],items.length===1);
 }
 return {id:'glup-quiet-forest',title:'Glup and the Quiet Forest',theme:'forest',
  coverArt:art.coverArt,coverLandscape:art.coverLandscape,backdrop:art.backdrop,scenes,playScene};
})();
