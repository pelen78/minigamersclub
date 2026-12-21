'use strict';

// The family call has an echo, but only the first voice drives the speaker's mouth.
window.LostEchoStory=(()=>{
 const directory='audio/lost-echo/';
 const story=[
  ["call","The Mountain","High in the mountains, Glup tried out his biggest hello.","glup","Hello!"],
  ["question","An Echo with a Question","His hello bounced back. Then his echo asked a question.","fox","Hello? Are you lost, too?"],
  ["search","A Wiggly Clue","Had his echo gotten lost? Glup peeked behind a fern.","fox","Down here! See my tail wiggle?"],
  ["pip","Meet Pip","Two ears popped up. Then a nose. Then a little fox!","fox","I’m Pip. I chased a leaf! Now I can’t find Mama."],
  ["listen","A Little Help","Pip’s ears drooped. Glup sat down beside her.","glup","I’ll stay right here with you."],
  ["song","The Secret Song","Pip’s ears perked up. She had an idea!","fox","I’ll sing our secret song! Yip, yip, yoo‑hoo!"],
  ["answer","Across the Lake","The call echoed back. Then a voice answered from across the lake.","mama","Yip, yip, yoo‑hoo! I hear you, Pip!"],
  ["hug","A Fluffy Hug","Pip raced to Mama. One fluffy tail wrapped around them both.","fox","Mama! This is Glup! He stayed with me!"],
  ["finale","One Last Hello","Glup tried one last hello. Now his echo had friends!","glup","Hello!"]
 ];
 const times=[
  [[0,0.28],[0.28,0.46],[0.46,0.52],[0.52,0.96],[1.52,1.7],[1.7,1.94],[1.94,2.14],[2.14,2.28],[2.28,2.56],[2.56,3.11]],
  [[0,0.22],[0.22,0.48],[0.48,0.8],[0.8,1.3],[1.72,1.9],[1.9,2.04],[2.04,2.35],[2.35,2.66],[2.66,2.78],[2.78,3.51]],
  [[0,0.24],[0.24,0.38],[0.38,0.66],[0.66,1],[1,1.46],[2.1,2.24],[2.24,2.46],[2.46,2.86],[2.86,3],[3,3.3]],
  [[0,0.22],[0.22,0.44],[0.44,0.76],[0.76,1.04],[1.42,1.6],[1.6,1.66],[1.66,1.94],[2.44,2.52],[2.52,2.6],[2.6,2.74],[2.74,3]],
  [[0,0.36],[0.36,0.54],[0.54,1.12],[1.56,1.78],[1.78,1.96],[1.96,2.2],[2.2,2.4],[2.4,2.74]],
  [[0,0.34],[0.34,0.54],[0.54,0.98],[0.98,1.24],[1.58,1.78],[1.78,1.97],[1.97,2.1],[2.1,2.62]],
  [[0,0.18],[0.18,0.38],[0.38,0.74],[0.74,1.18],[1.76,1.96],[1.96,2.08],[2.08,2.36],[2.36,2.76],[2.76,3.08],[3.08,3.36],[3.36,3.54],[3.54,3.76]],
  [[0,0.2],[0.2,0.46],[0.46,0.72],[0.72,1.1],[1.56,1.8],[1.8,2.1],[2.1,2.48],[2.48,2.78],[2.78,3.2],[3.2,3.32],[3.32,3.62]],
  [[0,0.3],[0.3,0.46],[0.46,0.82],[0.82,1.08],[1.08,1.64],[2.06,2.25],[2.25,2.44],[2.44,2.74],[2.74,3],[3,3.3]]
 ];
 const speech={
   "call": "006dcecfedff96100",
   "question": "0113accefffffffe322100000000001258ab967afceffedca99931a84cfedfea3210000",
   "search": "00559ffee95acbdfffda720000002546867eea7439fced759a47feff200000",
   "pip": "00136cddeb4145aca610022110000000afff84bffff835fffdffffff82111110000000453467879b823544875423188878789989acda8ac822100000",
   "listen": "007fba773ffca7657ffe9664cfddbbf67ac853200000",
   "song": "00134cfe8337e77bb623dc13e8134fbffda7433000000000000222397620000159762002228fffffd428ffedffedeffdeec6200000",
   "answer": "001237ec910038fdffffdc20110000002347ffffea46fffffeeffeefffc2100000000000378cbd3226cdfefda9ca52127cdffc401100000000",
   "hug": "00023455fffffe4affffffe81111111232ef547743039bcdecc51110000000249633301779cd54861145654443100000",
   "finale": "007ddedffeffa71000"
 };
 // A second set of gestures begins with the spoken line, including on replay.
 const gestures=b=>({
  call:[
   [b(0,'hip','shade','sky',-6,'smile'),b(1.39,'rest','offer','friend',4,'soft'),
    b(2.4,'wide','wide','up',-6,'oh'),b(2.97,'call','call','far',4,'soft')],
   [b(.3,'call','call','far',-7,'oh'),b(.74,'ear','rest','far',9,'soft'),
    b(1.3,'hip','ear','up',-11,'oh'),b(2.01,'offer','high','far',7,'smile')]],
  question:[
   [b(0,'ear','rest','sky',-9,'smile'),b(1.04,'hip','ear','far',7,'oh'),
    b(1.94,'rest','shade','left',-7,'soft'),b(3.35,'hip','ear','friend',14,'soft',12)],
   [b(.48,'ear','rest','far',-7,'oh'),b(1.16,'hip','ear','star',9,'soft'),
    b(1.86,'cheek','offer','friend',11,'concern',8),b(2.55,'rest','ear','star',4,'soft',11)]],
  search:[
   [b(0,'ear','rest','left',-12,'concern'),b(1.14,'rest','shade','friend',8,'soft'),
    b(2,'hip','point','star',5,'smile'),b(3.25,'rest','reach','star',13,'soft',20)],
   [b(.36,'hip','down','flower',9,'soft',20),b(1.17,'rest','point','far',-8,'oh'),
    b(1.68,'hip','follow','sky',4,'smile'),b(2.25,'wide','offer','friend',-6,'happy')]],
  pip:[
   [b(0,'rest','down','star',8,'soft',13),b(.87,'wide','point','friend',-10,'oh'),
    b(1.72,'cheek','follow','friend',11,'smile'),b(2.82,'wide','high','far',-6,'happy')],
   [b(.66,'hip','wave','friend',6,'smile'),b(1.62,'hip','follow','sky',-5,'oh'),
    b(2.29,'rest','point','far',3,'smile'),b(2.81,'rest','ear','friend',5,'soft'),
    b(3.65,'hug','cheek','friend',10,'concern'),b(4.46,'hug','reach','friend',8,'concern',10)]],
  listen:[
   [b(0,'cheek','rest','star',7,'concern'),b(.9,'rest','reach','star',13,'concern',6),
    b(2.38,'hug','rest','friend',6,'soft',17)],
   [b(.62,'hug','offer','friend',-6,'soft',14),b(1.55,'rest','reach','friend',9,'smile',15)]],
  song:[
   [b(0,'rest','ear','friend',6,'soft'),b(1.03,'hip','point','far',-8,'oh'),
    b(1.57,'hip','ear','friend',8,'soft'),b(2.48,'wide','offer','friend',-6,'smile')],
   [b(.46,'rest','ear','friend',8,'soft'),b(1.23,'cheek','ear','friend',-5,'smile'),
    b(2.16,'wide','wide','far',-8,'oh'),b(2.66,'hip','sky','sky',6,'smile'),
    b(3.72,'wide','offer','sky',-5,'happy'),b(4.64,'hip','ear','left',9,'oh'),
    b(5.46,'ear','hip','sky',-7,'smile'),b(6.38,'hip','shade','far',6,'soft')]],
  answer:[
   [b(0,'hip','ear','up',-11,'soft'),b(1.2,'ear','hip','left',8,'oh'),
    b(2.39,'rest','shade','far',9,'soft'),b(3.55,'wide','sky','sky',-4,'oh')],
   [b(.55,'ear','point','far',9,'smile'),b(1.41,'high','wide','far',-5,'happy'),
    b(2.25,'hip','wave','sky',-7,'smile'),b(2.9,'hip','ear','sky',5,'soft'),
    b(3.55,'wide','offer','friend',8,'smile'),b(4.18,'high','high','sky',-6,'happy')]],
  hug:[
   [b(0,'hip','offer','friend',6,'smile'),b(1.04,'wide','high','friend',-11,'happy'),
    b(2.2,'hug','cheek','friend',7,'soft'),b(3.52,'hug','hug','friend',-6,'smile')],
   [b(.42,'offer','wide','friend',5,'smile'),b(1.31,'hip','offer','friend',4,'smile'),
    b(2.01,'hip','wave','far',-8,'happy'),b(2.85,'hug','offer','friend',8,'smile'),
    b(3.57,'clasp','clasp','friend',-6,'soft')]],
  finale:[
   [b(0,'hip','wave','friend',-7,'smile'),b(1.1,'high','wide','far',6,'happy'),
    b(2.37,'ear','hip','friend',-6,'soft'),b(3.34,'call','call','far',3,'smile')],
   [b(.37,'call','call','far',-6,'oh'),b(.88,'ear','rest','star',8,'smile'),
    b(1.26,'cheek','cheek','friend',-6,'happy'),b(1.98,'hip','ear','star',8,'smile'),
    b(2.87,'ear','wide','far',-6,'oh'),b(3.58,'high','high','front',3,'happy'),b(4.35,'hip','wave','front',-6,'smile')]]
 });
 const ease=(v,a,b)=>{const u=Math.min(1,Math.max(0,(v-a)/(b-a)));return u*u*(3-2*u)};
 function move(button,pose,t,voice,clock,still){
  const stage=button.parentElement,shot=stage.dataset.shot;
  const set=(key,value)=>stage.style.setProperty('--'+key,value);
  // Use the page clock so the leaves part with "ears", "nose" and "fox".
  if(shot==='echo-pip'){
   const ears=ease(t,.14,.56),nose=ease(t,1.3,1.78),fox=ease(t,2.13,2.84);
   set('peek',still?1:.3*ears+.39*nose+.31*fox);
   set('part',still?1:fox);
   // One bright leaf drifts past as Pip tells Glup what she chased.
   const gust=still?0:ease(voice,.82,3.51);
   set('leaf',gust);
   set('drift',Math.sin(gust*Math.PI*2.3));
  }
  if(shot==='echo-answer')set('arrival',still?1:ease(t,1.82,3.34));
  if(shot==='echo-hug'){
   const run=ease(t,0,1.44);
   set('run',still?1:run);
   set('bounce',still?0:Math.abs(Math.sin(t*9))*Math.sin(run*Math.PI));
  }
  if(shot==='echo-listen'){
   const sit=still?1:ease(t,1.45,2.32);
   set('sit',sit);pose.dip+=17*sit;
  }
  if(still)return;
  if(shot==='echo-call'||shot==='echo-search'){
   const start=shot==='echo-call'?0:1.17,duration=shot==='echo-call'?1.48:1.71;
   const u=ease(t,start,start+duration);
   const foot=Math.sin((t-start)*10.7)*Math.sin(Math.PI*u);
   pose.step=foot;pose.stride=foot*22;pose.tilt+=.083*foot;
   set('walk',u);pose.dip-=Math.abs(foot)*5;
  }
  if(shot==='echo-question'||shot==='echo-search'){
   const calling=ease(voice,0,.21)*(1-ease(voice,2.07,2.51));
   set('rustle',Math.sin(clock*4)*.48+Math.sin(voice*12)*calling*1.26);
   if(shot==='echo-search')set('signal',ease(t,2.6,3.28));
  }
  // Glup listens while the valley (or the foxes) answers.
  if((shot==='echo-call'||shot==='echo-finale')&&voice>.64){
   pose.open=.42+.1*Math.sin(clock*3.1);
  }
  if(shot==='echo-finale'&&voice>3.27){
   pose.step=Math.sin(clock*6.6);pose.tilt+=.072*pose.step;
   pose.right=[...pose.right];pose.right[6]+=.37*Math.sin(clock*9.7);
  }
 }
 const scenes=story.map(([name,title,text,who,line],i)=>({
  id:'echo-'+name,name,page:i+1,title,text,who,line,move,
  speaker:who==='mama'?'Mama':who==='fox'?(i<3?'the little voice':'Pip'):null,
  poses:beat=>gestures(beat)[name],speech:speech[name],wordTimes:times[i],
  audioNarration:directory+(i+1)+'.mp3',talkAudio:directory+name+'.mp3'
 }));
 const foxArt=`<svg viewBox="0 0 100 100" aria-hidden="true">
  <g class="echo-resting-tail"><path fill="#fa782d" d="M58 74Q72 81 75 61Q76 46 91 42Q100 94 54 88Z"/>
  <path fill="#ffefcc" d="M75 61Q76 46 91 42Q94 50 91 64L85 60L80 65Z"/></g>
  <ellipse fill="#ef782d" cx="47" cy="73" rx="22" ry="20"/>
  <ellipse fill="#ffe6ba" cx="46" cy="73" rx="13" ry="15"/>
  <g fill="#713126"><ellipse cx="35" cy="90" rx="9" ry="5"/><ellipse cx="59" cy="90" rx="9" ry="5"/></g>
  <path fill="#ef782d" d="M15 47Q10 21 16 7Q30 8 36 19Q46 16 57 19Q72 5 78 7Q82 26 77 47Z"/>
  <path fill="#ffad9c" d="M20 32L19 14L33 24ZM60 24L74 14L72 32Z"/>
  <ellipse fill="#ff8b35" cx="46" cy="43" rx="32" ry="24"/>
  <path fill="#fff1d3" d="M14 44Q35 44 46 51Q59 43 78 44C74 75 20 75 14 44"/>
  <g fill="#331d2a"><ellipse cx="32" cy="40" rx="6" ry="8"/><ellipse cx="59" cy="40" rx="6" ry="8"/>
  <ellipse cx="46" cy="48" rx="4" ry="3"/><path d="M38 53Q46 70 54 53Z"/></g>
  <circle fill="white" cx="30" cy="37" r="2"/><circle fill="white" cx="57" cy="37" r="2"/></svg>`;
 const wiggleArt=`<svg viewBox="0 0 100 100" aria-hidden="true">
  <path fill="#ff8129" d="M47 77C22 53 54 42 53 25L69 22Q88 64 47 77Z"/>
  <path fill="#fff1d3" d="M52 31Q58 19 53 5Q69 11 72 30L65 27L62 34L58 28Z"/>
 </svg>`;
 const tailArt=`<span class="echo-tail" aria-hidden="true"><svg viewBox="0 0 122 122">
  <path fill="#f67b36" d="M92 76Q112 69 111 87C109 106 62 115 42 106L38 89C95 96 113 82 92 76"/>
  <path fill="#fff0ce" d="M46 107Q9 105 14 77Q26 88 49 90L45 94L50 98L46 102L49 104Z"/>
 </svg></span>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const fern='<span class="echo-fern" aria-hidden="true"><img src="assets/stories/lands/echo-fern.webp" alt="" draggable="false"></span>';
 const glyph='<svg viewBox="0 0 40 46" aria-hidden="true"><path fill="#ffe75a" stroke="#fffbd3" stroke-width="1.7" d="M12 9Q12 7 15 6L36 2Q38 2 38 5V31C39 40 21 42 22 34Q22 28 32 28V14L18 17V36C18 45 1 46 2 38Q2 31 12 32Z"/></svg>';
 function scene(sc,actor){
  const p=sc.page;
  const sounds=p===1||p===2||p===6||p===7||p===9;
  // The voice and the tail are clues. Pip emerges on the next page.
  const fox=p===2?actor('fox','echo-fox echo-hidden',''):
   p===3?actor('fox','echo-fox echo-wag',wiggleArt):
   p>3?actor('fox','echo-fox echo-pup',foxArt):'';
  const mama=p>6?actor('mama','echo-mama',foxArt):'';
  return `<div class="moon-scene echo-scene ${sc.id}" role="group" aria-label="${sc.title}">
   <div class="echo-weather" aria-hidden="true">${repeat(p<5?9:17,i=>`<i style="--i:${i};--offset:${(i*43+6)%100}%;--alt:${i%4}"></i>`)}</div>
   ${actor('glup','story-glup moon-glup','')}
   ${mama}${fox}${p===8?tailArt:''}
   ${p>1&&p<5?fern:''}
   ${sounds?`<div class="echo-trail" aria-hidden="true">${repeat(3,i=>`<i style="--i:${i}">${p<5?'':glyph}</i>`)}</div>`:''}
   ${p===8?'<span aria-hidden="true" class="echo-hearts"><i>♥</i><i>♥</i><i>♥</i></span>':''}
  </div>`;
 }
 function replay(root){
  for(const animation of root.querySelector('.echo-scene').getAnimations({subtree:true})){
   if(animation instanceof CSSAnimation)animation.currentTime=0;
  }
 }
 function react(root){
  const stage=root.querySelector('.echo-scene');
  // Re-trigger a burst of notes even for a second tap mid-call.
  for(const a of stage.querySelector('.echo-trail')?.getAnimations({subtree:true})||[])a.currentTime=0;
 }
 return {id:'glup-lost-echo',title:'Glup and the Lost Echo',format:'read-along',theme:'echo',
  music:directory+'valley-waltz.mp3',shelfCover:'assets/stories/covers/lost-echo.webp',
  scenes,art:{scene,replay,react}};
})();
