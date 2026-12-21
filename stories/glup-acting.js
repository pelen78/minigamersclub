'use strict';

// Timed performances in the same 418-unit space as the character model.
const animateStoryGlup=(()=>{
 const {sin,cos,min,max,PI}=Math;
 const mix=(a,b,k)=>a+(b-a)*k;
 const blend=(a,b,k)=>a.map((value,i)=>mix(value,b[i],k));
 function ease(t,start,end){
  const u=min(1,max(0,(t-start)/(end-start)));
  return u*u*(3-2*u);
 }
 function pulse(t,a,b,c,d){return ease(t,a,b)-ease(t,c,d);}
 // Arm bend xyz, palm xyz, wrist angle, spread and index extension.
 // Both hands are specified on the right. The renderer mirrors the left.
 const hands={
  rest:[112,42,13,121,61,30,1.16,.23,0],
  hip:[121,47,32,99,59,65,2.22,.24,0],
  offer:[119,42,33,140,30,56,-.37,.86,0],
  hug:[108,66,60,63,64,97,-2.94,.29,0],
  clasp:[98,79,58,34,84,101,-3.04,.15,0],
  cheek:[112,62,62,91,36,87,-1.94,.45,0],
  ear:[126,34,45,125,-4,60,-1.55,.68,0],
  call:[109,60,58,77,39,102,-1.98,.38,0],
  shade:[129,-10,46,97,-77,85,-2.94,.2,0],
  high:[123,-12,28,137,-44,34,-1.24,.99,0],
  wide:[118,17,22,140,-7,35,-.65,1,0],
  reach:[119,42,32,139,53,48,.53,.76,0],
  down:[115,45,38,129,56,61,.84,.18,1],
  point:[117,28,39,138,18,52,-.1,.16,1],
  sky:[120,3,29,128,-30,47,-1.04,.18,1],
  follow:[119,17,31,136,-6,46,-.55,.24,1],
  wave:[119,38,49,128,1,70,-1.43,.98,0]
 };
 const expressions={
  smile:{open:.52,wow:0,care:0,blink:0},
  soft:{open:.06,wow:0,care:0,blink:0},
  concern:{open:.04,wow:0,care:.92,blink:0},
  oh:{open:.64,wow:1,care:0,blink:0},
  happy:{open:.68,wow:0,care:0,blink:1},
  squint:{open:.09,wow:.7,care:0,blink:1}
 };
 const gaze={star:[.93,.72],friend:[1,.1],flower:[.85,.93],up:[.64,-1],sky:[.92,-.78],
  front:[0,0],ground:[.23,1],left:[-.94,.04],balloon:[-.84,-1],far:[1,-.24]};
 // Seconds are relative to each recording. Tilt is in degrees and dip in atlas pixels.
 function beat(time,left,right,look,tilt,expression,dip=0){
  return {time,left:hands[left],right:hands[right],look:gaze[look],tilt:tilt*Math.PI/180,...expressions[expression],dip};
 }
 // The first track stages the narration. The second starts with the character
 // recording, including when the reader taps the speaker to hear it again.
 const scenes={
  light:[
   [beat(0,'hip','rest','far',-5,'smile'),beat(1.9,'rest','hip','friend',0,'smile'),
    beat(2.55,'cheek','offer','star',7,'oh',5),beat(3.8,'hip','reach','star',11,'soft',19)],
   [beat(.28,'hip','offer','star',4,'smile',9),beat(.92,'rest','reach','star',9,'soft',17),
    beat(1.5,'hug','reach','star',13,'concern',26),beat(2.13,'hug','offer','star',7,'concern',16)]],
  lost:[
   [beat(0,'rest','offer','star',7,'soft',8),beat(1.5,'cheek','rest','star',12,'concern',18),
    beat(3.6,'hug','reach','star',6,'concern',23)],
   [beat(.45,'cheek','reach','star',10,'concern',26),beat(1.45,'hug','offer','star',5,'concern',13),
    beat(2.25,'hug','reach','star',8,'soft',18)]],
  forest:[
   [beat(0,'rest','offer','friend',3,'soft'),beat(1.2,'hug','offer','friend',8,'smile',8),
    beat(2.8,'hip','offer','far',-5,'smile')],
   [beat(.26,'hug','offer','friend',6,'soft',7),beat(.87,'hug','hug','friend',9,'soft',13),
    beat(1.28,'hip','offer','far',-2,'smile'),beat(1.8,'hip','follow','sky',-10,'smile'),
    beat(2.38,'hip','point','far',-5,'smile')]],
  firefly:[
   [beat(0,'rest','offer','friend',3,'soft'),beat(1.5,'cheek','offer','sky',-9,'oh'),
    beat(3,'hip','follow','far',-6,'smile')],
   [beat(.3,'rest','offer','friend',5,'soft'),beat(1.3,'cheek','sky','sky',-12,'oh'),
    beat(3.1,'hip','shade','far',-4,'smile'),beat(4.7,'rest','follow','sky',-8,'smile')]],
  lake:[
   [beat(0,'hip','down','star',8,'soft',8),beat(1.9,'rest','offer','friend',1,'oh'),
    beat(3,'hug','sky','up',-13,'oh')],
   [beat(.6,'hip','shade','sky',-9,'soft'),beat(1.65,'hug','offer','up',-12,'smile'),
    beat(2.5,'hug','offer','sky',0,'soft',10),beat(3.35,'hug','offer','sky',-11,'smile')]],
  hill:[
   [beat(0,'wide','offer','star',9,'soft',9),beat(1.4,'hip','offer','sky',-4,'smile'),
    beat(3.4,'hip','sky','up',-11,'smile')],
   [beat(.44,'hip','follow','sky',-4,'smile'),beat(.98,'hip','sky','up',-12,'smile'),
    beat(1.58,'rest','offer','friend',4,'soft',9),beat(2.1,'hug','hug','front',-3,'happy',14),
    beat(2.7,'hug','offer','sky',-8,'smile')]],
  moon:[
   [beat(0,'rest','offer','up',-12,'soft'),beat(1.75,'hip','rest','friend',2,'soft'),
    beat(3.56,'cheek','cheek','friend',4,'oh',8)],
   [beat(.65,'wide','offer','friend',6,'smile'),beat(1.45,'clasp','clasp','friend',1,'happy',7),
    beat(2.65,'wide','high','sky',-12,'smile')]],
  home:[
   [beat(0,'hug','offer','friend',5,'soft'),beat(1.9,'rest','follow','far',-3,'oh'),
    beat(3.7,'clasp','clasp','up',-10,'soft')],
   [beat(.31,'high','high','up',-8,'smile'),beat(.91,'wide','sky','sky',-9,'smile'),
    beat(1.48,'clasp','clasp','up',-3,'happy',10),beat(1.94,'wide','high','up',-9,'smile'),
    beat(2.47,'high','high','up',-7,'smile'),beat(3.28,'hug','hug','up',-10,'soft',7)]],
  goodnight:[
   [beat(0,'hug','offer','up',-10,'smile'),beat(.42,'rest','wave','up',-7,'smile'),
    beat(2.3,'rest','wave','up',-10,'smile'),beat(3.28,'hug','hug','up',-9,'soft',8),
    beat(5.6,'hug','hug','sky',-6,'happy',14)]],
  hide:[
   [beat(0,'hip','rest','left',2,'concern'),beat(1.14,'hip','shade','far',8,'concern',12),
    beat(3.1,'rest','shade','sky',-10,'oh'),beat(4.26,'hip','offer','sky',-5,'soft')],
   [beat(.4,'ear','rest','sky',-6,'concern'),beat(1.6,'hug','hip','up',-10,'concern',9),
    beat(3.52,'hug','offer','sky',-3,'soft',5)]],
  listen:[
   [beat(0,'rest','hip','sky',-8,'concern'),beat(2.3,'hug','rest','sky',-11,'concern',4),
    beat(4.65,'ear','rest','up',-12,'soft',17)],
   [beat(.23,'hug','hip','sky',-6,'soft',14),beat(.62,'hug','down','ground',6,'soft',20),
    beat(1.08,'hug','offer','sky',-6,'soft',14),beat(1.57,'hug','wide','up',-10,'smile',10)]],
  drop:[
   [beat(0,'hip','sky','up',-9,'soft'),beat(1.25,'hip','point','friend',1,'oh'),
    beat(2.24,'hip','down','flower',12,'oh',17),beat(3.65,'clasp','clasp','flower',6,'smile',11)],
   [beat(.48,'cheek','offer','flower',10,'soft',23),beat(1.36,'hip','reach','flower',6,'smile',14),
    beat(2.45,'hip','sky','up',-9,'smile')]],
  thirst:[
   [beat(0,'hip','rest','left',-6,'soft'),beat(.95,'rest','hip','friend',4,'soft'),
    beat(2.32,'hip','down','flower',9,'concern',14)],
   [beat(.23,'hip','down','flower',12,'smile',16),beat(.65,'rest','point','friend',5,'smile',5),
    beat(1.22,'wide','sky','sky',-9,'oh'),beat(1.8,'high','high','up',-6,'smile'),
    beat(2.09,'wide','offer','sky',-6,'smile')]],
  shower:[
   [beat(0,'rest','offer','sky',-9,'soft'),beat(.98,'wide','offer','front',4,'happy'),
    beat(2.34,'ear','offer','sky',-11,'smile'),beat(3.72,'ear','hip','sky',-8,'happy')],
   [beat(.35,'ear','rest','up',-12,'soft'),beat(1.12,'ear','offer','sky',-6,'happy',10),
    beat(2.23,'wide','wide','sky',-6,'happy')]],
  bloom:[
   [beat(0,'hip','down','flower',11,'soft',14),beat(2.2,'hip','reach','friend',5,'smile'),
    beat(3.52,'wide','wide','flower',6,'smile')],
   [beat(.31,'clasp','clasp','flower',4,'happy',6),beat(.75,'wide','offer','flower',8,'smile'),
    beat(1.12,'clasp','clasp','flower',5,'happy',10),beat(1.85,'hug','offer','flower',5,'soft')]],
  splash:[
   [beat(0,'hip','down','ground',8,'soft'),beat(1.18,'wide','wide','ground',5,'smile'),
    beat(2.21,'high','high','front',-5,'happy'),beat(4.46,'hip','wide','sky',-10,'smile')],
   [beat(.35,'hip','hip','sky',-6,'happy',11),beat(1,'wide','wide','front',4,'smile'),
    beat(1.74,'high','high','up',-4,'happy'),beat(2.22,'wide','offer','sky',-5,'smile')]],
  dance:[
   [beat(0,'rest','sky','up',-10,'smile'),beat(2,'high','wide','far',6,'happy'),
    beat(3.55,'wide','high','sky',-5,'smile')],
   [beat(.35,'wide','offer','sky',6,'smile'),beat(.95,'high','sky','up',-9,'smile'),
    beat(1.58,'hug','hug','front',3,'happy',11),beat(2.29,'hug','offer','sky',-9,'smile'),
    beat(2.8,'wide','wide','sky',-7,'smile')]],
  // In flight the left hand stays on the string. Only the free hand gestures.
  string:[
   [beat(0,'rest','hip','balloon',-6,'soft'),beat(1.42,'rest','wide','ground',5,'oh'),
    beat(2.16,'rest','rest','balloon',-7,'soft'),beat(3.89,'rest','wide','ground',6,'oh')],
   [beat(.25,'rest','high','front',2,'oh'),beat(.84,'rest','cheek','ground',5,'oh'),
    beat(1.32,'rest','down','ground',9,'oh'),beat(2.13,'rest','down','ground',6,'smile'),
    beat(2.75,'rest','wide','front',0,'smile')]],
  town:[
   [beat(0,'rest','offer','far',0,'smile'),beat(2.5,'rest','down','flower',5,'oh')],
   [beat(.45,'rest','hug','balloon',-6,'oh'),beat(1.71,'rest','wide','far',0,'smile')]],
  woods:[
   [beat(0,'rest','down','flower',4,'soft'),beat(1.92,'rest','offer','sky',-6,'smile')],
   [beat(.66,'rest','ear','sky',-5,'soft'),beat(1.89,'rest','follow','far',1,'smile')]],
  peaks:[
   [beat(0,'rest','wide','far',0,'smile'),beat(2.32,'rest','call','friend',-1,'oh'),
    beat(4.24,'rest','ear','far',0,'soft')],
   [beat(.12,'rest','call','friend',2,'oh'),beat(.56,'rest','call','far',-4,'oh'),
    beat(.84,'rest','ear','far',-5,'soft'),beat(1.5,'rest','ear','sky',2,'smile'),
    beat(2.1,'rest','cheek','friend',-2,'happy')]],
  ocean:[
   [beat(0,'rest','wide','front',0,'smile'),beat(1.77,'rest','down','flower',6,'oh'),
    beat(3.02,'rest','cheek','friend',-3,'squint'),beat(4.27,'rest','reach','flower',5,'smile')],
   [beat(.61,'rest','cheek','flower',5,'oh'),beat(1.64,'rest','wide','front',-4,'happy')]],
  dunes:[
   [beat(0,'rest','wide','far',0,'smile'),beat(2.34,'rest','shade','flower',6,'soft'),
    beat(3.87,'rest','offer','flower',3,'oh')],
   [beat(.2,'rest','point','far',1,'smile'),beat(.72,'rest','down','flower',7,'oh'),
    beat(1.52,'rest','point','friend',2,'smile'),beat(2.24,'rest','reach','flower',5,'smile')]],
  dusk:[
   [beat(0,'rest','rest','sky',-3,'soft'),beat(1.61,'rest','shade','left',2,'concern'),
    beat(3.52,'rest','shade','far',4,'concern'),beat(4.58,'rest','cheek','sky',-4,'concern')],
   [beat(.52,'rest','cheek','balloon',-6,'concern'),beat(1.74,'rest','offer','balloon',1,'concern')]],
  guide:[
   [beat(0,'rest','ear','far',-4,'soft'),beat(1.72,'rest','offer','sky',-3,'smile'),
    beat(4.34,'rest','shade','flower',3,'soft')],
   [beat(.7,'rest','point','friend',1,'oh'),beat(1.92,'rest','down','flower',5,'smile')]],
  landing:[
   [beat(0,'rest','wide','ground',6,'soft'),beat(2.38,'rest','rest','ground',5,'happy'),
    beat(3.8,'rest','hug','balloon',-8,'soft')],
   [beat(.32,'rest','hip','balloon',-5,'smile'),beat(.93,'rest','offer','balloon',-12,'soft'),
    beat(1.41,'rest','hug','balloon',-7,'happy',7),beat(1.86,'rest','hug','balloon',-8,'soft')]]
 };

 // The sneeze uses overlapping motions timed to the sniffle, inhale, sneeze
 // and Glup's reply. The jump follows a parabola between takeoff and landing.
 function sneeze(t,voice,clock,still,vocal){
  const {rest,offer,wide:out,ear:listen,cheek,hug}=hands;
  const sniff=pulse(t,1.19,1.68,2,2.64),flinch=pulse(t,2.94,3.1,3.17,3.47);
  const air=min(1,max(0,(t-3.13)/.75)),jump=4*air*(1-air);
  const land=pulse(t,3.76,3.92,3.94,4.23);
  const surprise=pulse(t,2.24,2.87,3.82,4.76);
  const whoa=pulse(voice,0,.22,.55,1.03),bless=pulse(voice,.76,1.29,1.54,2.52);
  const wow=surprise+whoa;
  const care=sniff*.8+pulse(t,4.2,5,6.1,6.54)*.94;
  const look=ease(t,1.3,1.84);
  const blink=still?0:max(pulse(clock%4.7,.54,.63,.65,.78),flinch,
   pulse(t,3.72,3.86,3.94,4.08),pulse(voice,1.28,1.43,1.54,1.76));
  const restMouth=.51*(1-care)+.17*wow;
  const open=vocal!==null?mix(restMouth,vocal,pulse(voice,0,.08,2.46,2.82)):restMouth;
  // Lead with the eyes, then bring the hands up. Ease out of the landing
  // before the voice begins so the gesture flows into the spoken line.
  const palms=pulse(t,2.63,3.1,3.18,3.53)+pulse(voice,.02,.42,.66,1.22);
  const spread=pulse(t,3.18,3.53,3.7,4.52);
  const comfort=ease(t,4.25,5.56);
  const gentle=ease(voice,.76,1.32);
  let left=blend(rest,listen,sniff);
  left=blend(left,out,spread);
  left=blend(left,cheek,comfort*.84+palms*(1-comfort*.84));
  left=blend(left,hug,gentle);
  let right=blend(rest,offer,.18+look*.42);
  right=blend(right,out,spread);
  right=blend(right,cheek,palms);
  right=blend(right,offer,gentle);
  right=blend(right,out,.45*pulse(voice,1.68,2.17,2.4,2.84));
  const tilt=.018*sin(clock*2.4)-.13*sniff+.085*flinch-.15*jump+.095*land
   -.078*look+.095*whoa+.145*bless;
  return {clock,tilt,jump,left,right,open,blink,wow,care,
   spring:8*flinch-4*jump+9*land+2*bless,
   yaw:.09+.109*look-.1*flinch-.06*whoa,
   pitch:.024+.135*look-.2*flinch-.1*bless,
   lookX:.45+.35*look,lookY:-.16-.79*look+.67*flinch,
   squash:flinch*.095+land*.075-jump*.03};
 }
 function moveArm(a,b,u){
  const arm=blend(a,b,u),delta=b[6]-a[6];
  // Follow the shorter turn and let the elbow lead a small outward arc.
  arm[6]=a[6]+Math.atan2(sin(delta),cos(delta))*u;
  const reach=Math.hypot(a[3]-b[3],a[4]-b[4]);
  arm[0]+=6*min(1,reach/65)*4*u*(1-u);
  arm[3]+=min(9,reach*.12)*4*u*(1-u);
  return arm;
 }
 function sample(track,t,first){
  let a=first;
  for(const b of track){
   if(t<b.time){
    const start=max(a.time,b.time-.63);
    if(t<=start)return {...a};
    const u=ease(t,start,b.time);
    const pose={left:moveArm(a.left,b.left,u),right:moveArm(a.right,b.right,u),
     look:blend(a.look,b.look,ease(t,start,b.time-.04))};
    for(const key of ['tilt','dip','wow','care','open','blink'])pose[key]=mix(a[key],b[key],u);
    return pose;
   }
   a=b;
  }
  return {...a};
 }
 const idle=[[beat(0,'rest','offer','friend',0,'soft')]];
 function perform(id,tracks,t,voice,clock,still,vocal){
  if(id==='sneeze')return sneeze(t,voice,clock,still,vocal);
  const [narration,line]=tracks;
  const base=sample(narration,t,narration[0]);
  const p=line&&voice>0?sample(line,voice,{...base,time:0}):base;
  const [lookX,lookY]=p.look;
  const walking=['forest','hill','hide','thirst'].includes(id);
  const dancing=id==='dance'||id==='splash';
  const stride=walking&&t<4?sin(t*2*PI):0;
  const step=dancing?.86*sin(clock*6.98):stride;
  if(id==='goodnight'&&t>.42&&t<2.3){
   const wave=sin((t-.42)*10)*pulse(t,.42,.62,2,2.3);
   p.right=[...hands.wave];
   p.right[3]+=8*wave;
   p.right[6]+=.4*wave;
  }
  if(id==='shower')p.tilt+=.072*sin(clock*6.2);
  if(dancing){
   p.tilt+=.084*sin(clock*3.49);
   const sway=sin(clock*4.2);
   const amount=ease(t,2,2.75)*(1-ease(voice,0,.32));
   p.left=moveArm(p.left,blend(hands.high,hands.offer,.5+.5*sway),amount);
   p.right=moveArm(p.right,blend(hands.high,hands.offer,.5-.5*sway),amount);
  }
  if(vocal!==null){
   // Let Glup listen while the echo repeats his call.
   const weight=ease(voice,0,.06)*(id==='peaks'?1-ease(voice,.55,.71):1);
   p.open=mix(p.open,vocal,weight);
  }
  const blink=still?0:pulse(clock%4.15,1.27,1.39,1.41,1.54);
  const dip=p.dip*.64+4*Math.abs(step);
  return {clock,left:p.left,right:p.right,lookX,lookY,step,dip,
   blink:max(blink,p.blink),wow:p.wow,care:p.care,open:p.open,
   tilt:p.tilt*.83+.019*sin(clock*2.45)+.04*stride,
   yaw:lookX*.205,pitch:-lookY*.174,
   spring:3*Math.abs(step)+2*sin(clock*3.2),jump:0,squash:0};
 }

 return (button,scene,flight,silent)=>{
  const {id}=scene;
  const tracks=scene.poses?.(beat)||scenes[id]||idle;
  const render=createGlupVolume(button.querySelector('canvas'));
  const fly=flight?.(button,id,ease);
  const walk=button.closest('.wish-walk');
  const trail=walk?.parentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const levels=Array.from(scene.who==='glup'&&scene.speech||'',v=>parseInt(v,16)/15);
  const loud=j=>((levels[j-1]||0)+2*(levels[j]||0)+(levels[j+1]||0))*.25;
  const origin=performance.now();
  let narration=null,dialogue=null,raf,stopped=false,previous,transition;
  let time=0,started=origin;
  function resume(){
   transition={from:previous,start:performance.now()};
  }
  function draw(now){
   if(stopped||!button.isConnected)return;
   const still=reduced.matches;
   const clock=still?0:(now-origin)/1000;
   // The player can reuse one audio element for both clips. Preserve the
   // narration time when it switches sources, even on a manual replay.
   if(!dialogue){
    if(narration)time=narration.currentTime;
    else if(silent)time=clock;
   }
   const t=still?0:time;
   const voice=still?0:dialogue?.currentTime||0;
   const speaking=!still&&levels.length&&dialogue&&!dialogue.paused&&!dialogue.ended;
   const i=Math.floor(voice*25);
   const vocal=speaking?mix(loud(i),loud(i+1),voice*25-i):null;
   const pose=perform(id,tracks,t,voice,clock,still,vocal);
   if(transition&&!still){
    const {from,start}=transition;
    const u=ease(now-start,0,275);
    for(const key of ['left','right'])pose[key]=moveArm(from[key],pose[key],u);
    for(const key of ['tilt','jump','squash','pitch','yaw','lookX','lookY','care','spring','dip','step']){
     if(key in pose)pose[key]=mix(from[key],pose[key],u);
    }
    if(u===1)transition=null;
   }
   if(fly)pose.flight=fly(t,still?0:(now-started)/1000,still,pose);
   if(walk){
    // Glup takes steps while the star drifts a little ahead of him.
    const travel=still?1:ease(t,0,3.95);
    const walking=still?0:sin(t*7.38)*pulse(t,0,.32,3.52,4.2);
    const glance=still?0:.2*sin(2.6*clock);
    const checkStar=still?0:pulse(clock%5.6,.15,.65,1.04,1.48);
    const lookY=id==='firefly'?-.66+glance:pose.lookY;
    // Swing opposite the leading foot, then let the dialogue gestures take over.
    const swing=still?0:pulse(t,0,.38,3.44,4.12)*(1-ease(voice,0,.3));
    const arm=side=>moveArm(hands.rest,hands.offer,.42-.39*side*walking);
    Object.assign(pose,{
     left:moveArm(pose.left,arm(-1),swing),right:moveArm(pose.right,arm(1),swing),
     yaw:.357+glance*.34-.09*checkStar,pitch:mix(id==='firefly'?.16:.025,-.14,checkStar),
     lookX:.75+glance,lookY:mix(lookY,.96,checkStar),
     step:walking,stride:walking*27,tilt:-.058+.069*walking+.027*sin(clock*2.8),
     dip:-5*Math.abs(walking)+2*sin(3*clock),spring:6*walking
    });
    trail.style.setProperty('--walk',travel-.5);
    if(id==='hill')trail.style.setProperty('--climb',((1-travel)*8-6)+'%');
   }else if(!still&&!fly&&id!=='sneeze'){
    pose.tilt+=.031*sin(clock*3.3);
    pose.yaw+=.055*sin(clock*2.54);
    if(!speaking){
     const glance=pulse(clock%5.7,4.1,4.49,4.83,5.21);
     pose.lookX*=1-.84*glance;
     pose.lookY*=1-.77*glance;
     pose.yaw*=1-.71*glance;
    }
    pose.spring+=3.5*sin(clock*3.63);
    if(id==='dance'||id==='splash'){
     pose.jump=Math.max(0,sin(clock*5.3));
     button.style.translate=(3*sin(clock*3.49))+'% '+(-10*pose.jump)+'%';
    }
   }
   scene.move?.(button,pose,t,voice,clock,still);
   render(pose);
   previous=pose;
   if(id==='sneeze'){
    button.style.translate='0 '+(-13*pose.jump)+'%';
    button.style.scale=(1+pose.squash*.58)+' '+(1-pose.squash);
   }
   if(!still)raf=requestAnimationFrame(draw);
  }
  function refresh(){
   cancelAnimationFrame(raf);
   draw(performance.now());
  }
  button.style.backgroundImage='none';
  if(silent&&id==='sneeze')button.closest('.rain-sneeze').classList.add('sneezing');
  reduced.addEventListener('change',refresh);
  refresh();
  return {
   narrate(audio){
    resume();started=performance.now();narration=audio;dialogue=null;
    if(id==='sneeze'){
     // Finished one-shot animations are no longer in getAnimations().
     const stage=button.closest('.rain-sneeze');
     stage.classList.remove('sneezing');
     void stage.offsetWidth;
     stage.classList.add('sneezing');
    }
   },
   speak(audio,automatic){
    if(!automatic)resume();
    time=id==='sneeze'?6.54:max(time,tracks[0].at(-1).time,id==='string'?4.46:0);
    dialogue=audio;
   },
   stop(){stopped=true;cancelAnimationFrame(raf);reduced.removeEventListener('change',refresh);}
  };
 };
})();
