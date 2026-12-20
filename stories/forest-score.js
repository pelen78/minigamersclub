'use strict';

// One bar of eight eighth notes, 100 bpm. Both the dance and the instruments
// follow the audio clock, even when the music bus is turned down.
function createForestScore(ctx,note,music,fx,signal){
 const tickLength=.30;
 const melody=[659,784,880,0,784,659,0,523, 587,659,784,0,587,0,0,0,
  523,587,659,0,880,784,659,0, 587,0,494,0,523,0,0,0];
 const roots=[131,98,110,98];
 // Give animal taps and concert solos the full boost. Their echoes in the
 // accompaniment get half as many dB so Glup stays clear over the music.
 const callGain={owl:3.16,birds:3.55,frogs:3.55,woodpecker:2,fireflies:1.8};
 const recentCalls=[];
 let start=0,next=0,layers=0,lesson=false;
 const clock=()=>ctx?.currentTime??performance.now()/1000;

 // Pairs of gliding whistles, little wooden clacks and filtered air are used
 // both for the children's taps and as quieter answers in the accompaniment.
 function play(name,i=0,delay=0,bus=fx,level=1){
  const boost=callGain[name]??1;
  if(bus===fx&&boost>1){
   // Leave headroom when several fingers trigger calls on the same beat.
   const now=clock();
   while(recentCalls.length&&now-recentCalls[0]>.1)recentCalls.shift();
   recentCalls.push(now);
   level/=Math.sqrt(recentCalls.length);
  }
  const gain=level*(bus===music?Math.sqrt(boost):boost);
  const sound=(f,len,vol,time=0,end=f,wave='sine')=>note(f,len,vol*gain,delay+time,end,wave,bus);
  function bell(f,time=0){
   sound(f,1.24,.088,time);
   sound(f*2.004,.51,.023,time);
   sound(f*3,.23,.014,time);
  }
  switch(name){
   case 'owl':
    sound(484,.38,.105,0,402);sound(845,.24,.015,0,805);
    sound(427,.66,.11,.31,333);sound(850,.5,.019,.31,674);
    break;
   case 'birds':{
    const f=i?1240:940;
    sound(f,.155,.078,0,f*1.69);sound(f*1.6,.23,.069,.119,f);
    sound(f*1.07,.22,.07,.274,f*1.72);
    break;
   }
   case 'frogs':
    for(let k=0;k<5;k++){
     const f=(i?273:215)+(k<3?k:4-k)*43;
     sound(f,.13,.10,k*.053,f*.63,'triangle');
     sound(2*f,.11,.036,k*.053,1.14*f);
    }
    sound(375,.26,.065,.34,164,'triangle');
    break;
   case 'leaves':
    for(let k=0;k<5;k++)sound([980,1800,2600,1600,750][k],.36,.12,k*.085,0,'noise');
    sound(679,.55,.032,.08,1020);
    break;
   case 'rain':{
    const f=[523,659,784][i];
    sound(f*.53,.18,.09,0,f*1.6);
    bell(f,.10);sound(2400,.16,.06,.115,0,'noise');
    break;
   }
   case 'woodpecker':
    for(let k=0;k<3;k++){
     sound(838,.12,.079,k*.18,550,'triangle');
     sound(2180,.1,.19,k*.18,0,'noise');
     sound(318,.18,.106,k*.18,229);
    }
    break;
   case 'rhythm':{
    const f=i?400:250;
    sound(f,.48,.16,0,f*.34);sound(f*1.5,.24,.071,0,f*.81,'triangle');
    sound(i?2700:1280,.14,.15,0,0,'noise');
    break;
   }
   case 'fireflies':bell([784,1047,1318][i]);bell([1047,1318,1568][i],.145);break;
   case 'star':[523,659,784,1047,1318,1568].forEach((f,k)=>bell(f,.122*k));break;
  }
 }
 function eighth(t,delay){
  const p=t%32,b=t%8,bar=Math.floor(p/8);
  const tone=(f,len,gain,type='sine')=>note(f,len,gain,delay,f,type,music);
  const answer=(name,i,level)=>play(name,i,delay,music,level);
  let root=roots[bar];
  if(p>=28)root=131;
  if(b===0||b===4){
   tone(root,1.95,.037,'triangle');
   tone(root*3,1.75,.019);
  }
  if(p===14)answer('owl',0,.21);
  if(layers<2||lesson)return;
  if(melody[p])tone(melody[p]/2,.88,.034,'triangle');
  if(p===7||p===29)answer('birds',bar%2,.19);
  if(layers>=3&&(p===10||p===26))answer('frogs',bar%2,.22);
  if(layers>=4&&b===6&&bar%2===0)answer('leaves',0,.25);
  if(layers>=5&&[3,11,18,27].includes(p))answer('rain',[2,1,0,0][bar],.18);
  if(layers>=6&&p===21)answer('woodpecker',0,.23);
  if(layers>=7&&(b===0||b===4||p===19))answer('rhythm',b===0?0:1,.25);
  if(layers>=8&&p===31)answer('fireflies',0,.18);
  if(layers>=9&&melody[p]){
   tone(melody[p],.95,.047);
   tone(melody[p]*2,.35,.014);
  }
 }
 function schedule(){
  if(!layers||ctx?.state!=='running'||document.hidden)return;
  const elapsed=clock()-start;
  next=Math.max(next,Math.ceil((elapsed-.025)/tickLength));
  while(next*tickLength<=elapsed+.1){
   eighth(next,Math.max(0,next*tickLength-elapsed));next++;
  }
 }
 const timer=setInterval(schedule,45);
 signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
 return {
  scene(index){
   recentCalls.length=0;
   layers=index;lesson=index===6;
   if(!index){start=clock();next=0}
  },
  hit(name,i,index){
   if(ctx?.state!=='suspended')play(name,i);
   if(index===undefined)return; // A demonstration or a solo at the concert.
   if(!layers||index===8){start=clock();next=0}
   layers=Math.max(layers,index+1);schedule();
  },
  get beat(){return ((ctx?.state==='running'?clock()-start:performance.now()/1000))/(tickLength*2)}
 };
}
