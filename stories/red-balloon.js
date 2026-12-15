'use strict';
const flightSpeech={"string": "02789cfdfddf7852100000007eb9422116fbb6fdcfcb11bc69ffdaaaa97554430000000000", "peaks": "007fffffffffb81000", "dunes": "003badff5ff00cbab7110005cffffecffffc8516a9dfffff9755211210000", "landing": "00011fbd842fd8851eceffcddfc7af8c5cfbffa8ac100000"};
const flightTimes=[
[[0.0, 0.12], [0.12, 0.34], [0.34, 0.62], [0.62, 1.38], [1.38, 1.42], [1.42, 1.84], [1.84, 2.08], [2.6, 2.78], [2.78, 3.06], [3.06, 3.36], [3.36, 3.78], [3.78, 4.08], [4.08, 4.3], [4.3, 4.52]],
[[0.0, 0.26], [0.26, 0.42], [0.42, 1.02], [1.16, 1.2], [1.2, 1.46], [2.02, 2.12], [2.12, 2.38], [2.38, 2.72], [2.72, 3.04], [3.04, 3.34], [3.34, 3.56], [3.56, 3.66], [3.66, 3.96], [3.96, 4.38]],
[[0.0, 0.16], [0.16, 0.28], [0.28, 0.64], [1.14, 1.24], [1.24, 1.46], [1.46, 1.8], [1.8, 2.2], [2.2, 2.4], [2.4, 2.58], [2.58, 2.74], [2.74, 2.98]],
[[0.0, 0.2], [0.2, 0.46], [0.46, 1.02], [1.02, 1.34], [1.34, 2.04], [2.86, 3.04], [3.04, 3.26], [3.26, 3.54], [3.92, 4.02], [4.02, 4.14], [4.14, 4.54], [4.54, 4.94], [4.94, 5.28]],
[[0.0, 0.3], [0.3, 0.46], [0.46, 0.82], [1.24, 1.34], [1.34, 1.66], [1.66, 2.04], [2.04, 2.2], [2.2, 2.58], [2.58, 2.9], [2.9, 3.18], [3.18, 3.68], [3.68, 4.1], [4.1, 4.34], [4.34, 4.94]],
[[0.0, 0.32], [0.32, 0.52], [0.52, 0.76], [1.24, 1.38], [1.38, 1.7], [1.7, 1.92], [1.92, 2.32], [3.08, 3.22], [3.22, 3.52], [3.52, 3.78], [3.78, 3.96], [3.96, 4.08], [4.08, 4.42]],
[[0.0, 0.18], [0.18, 0.46], [0.46, 0.9], [0.9, 1.4], [2.14, 2.36], [2.36, 2.6], [2.6, 2.8], [2.8, 2.94], [2.94, 3.24], [3.6, 3.74], [3.74, 4.0], [4.0, 4.16], [4.16, 4.44], [4.44, 4.68], [4.68, 4.96]],
[[0.0, 0.22], [0.4, 0.48], [1.24, 1.32], [1.32, 1.54], [1.54, 1.96], [1.96, 2.16], [2.16, 2.52], [3.2, 3.32], [3.32, 3.76], [3.76, 3.92], [3.92, 4.24], [4.24, 4.68], [4.68, 4.82], [4.82, 5.12]],
[[0.0, 0.28], [0.28, 0.52], [0.52, 0.96], [0.96, 1.46], [1.46, 1.86], [1.86, 2.24], [2.24, 2.58], [2.58, 2.7], [2.7, 3.0], [3.68, 3.84], [3.84, 4.2], [4.2, 4.62], [4.62, 4.94], [4.94, 5.12], [5.12, 5.54]]
];
window.RedBalloonStory={
 id:'glup-red-balloon',title:'Glup and the Red Balloon',format:'read-along',theme:'flight',
 music:'audio/red-balloon/skyward-drift.mp3',
 scenes:[
  ['string','A Little Tug','A red balloon tugged at Glup’s hand. One little tug, and up he went!','glup','Whoa! My feet are off the ground!'],
  ['town','Tiny Town','Over the rooftops they flew. The big yellow bus looked like a tiny toy.','balloon','Hold on, Glup! Here we go!'],
  ['woods','Above the Trees','In the forest, a little bird flew up to meet them.','bird','Follow me! I know a shortcut!'],
  ['peaks','An Echo in the Snow','They sailed between snowy mountains. Glup called out, and the mountains called back.','glup','Hello!'],
  ['ocean','A Salty Surprise','Over the ocean, a whale sent a fountain of water straight up to Glup!','whale','A little splash to cool you off!'],
  ['dunes','Golden Waves','Beyond the sea, Glup saw more waves. These waves were made of sand!','glup','Look at those golden dunes!'],
  ['dusk','Which Way Home?','The sun slipped away. Glup looked for his house, but all he saw were stars.','balloon','Do you remember the way back?'],
  ['guide','A Familiar Song','Tweet, tweet! Their little friend was back. Glup followed her song over the trees.','bird','There’s your town! Can you see the lights?'],
  ['landing','One Last Tug','One last tug, and Glup landed in his garden. This time, he held on tight.','glup','Same time tomorrow, little balloon?']
 ].map(([id,title,text,who,line],i)=>({
  id,title,text,who,line,page:i+1,wordTimes:flightTimes[i],speech:flightSpeech[id],
  audioNarration:'audio/red-balloon/'+(i+1)+'.mp3',
  talkAudio:'audio/red-balloon/'+id+'.mp3'
 }))
};

window.RedBalloonStory.art=(()=>{
 const book=window.RedBalloonStory;
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const eyes=`<g class="sky-eyes" fill="#36223d">${[0,40].map(x=>`<g transform="translate(${x} 0)"><ellipse rx="6" ry="8"/><circle cx="-1.5" cy="-3" r="2" fill="white"/></g>`).join('')}</g>`;
 const smile='<path class="sky-mouth" d="M11 10Q20 24 29 10" fill="none" stroke="#492341" stroke-width="4" stroke-linecap="round"/>';
 const face=`<ellipse cx="-9" cy="10" rx="8" ry="4" fill="#ffaaa7"/><ellipse cx="49" cy="10" rx="8" ry="4" fill="#ffaaa7"/>${eyes}${smile}`;
 function balloon(worried=false){
  return `<svg viewBox="0 0 160 192" aria-hidden="true">
   <defs><radialGradient id="ruby-silk" cx=".32" cy=".25" r=".78"><stop stop-color="#ff8981"/><stop offset=".45" stop-color="#ff3b45"/><stop offset=".86" stop-color="#e90f36"/><stop offset="1" stop-color="#b60d3c"/></radialGradient></defs>
   <path d="M80 171Q68 185 73 186L89 185Q90 181 80 171" fill="#cf1638"/>
   <path d="M80 174C54 174 7 125 7 75C7 -20 153 -20 153 75C153 126 106 174 80 174" fill="url(#ruby-silk)" stroke="#ff5b62" stroke-width="2"/>
   <path d="M29 63Q34 38 57 28" stroke="#fff" opacity=".8" stroke-linecap="round" stroke-width="10" fill="none"/><circle cx="25" cy="79" r="4" fill="#fff" opacity=".65"/>
   <path d="M128 106Q122 126 106 139" stroke="#ff8991" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>
   <g transform="translate(60 96)">${worried?face.replace('M11 10Q20 24 29 10','M11 16Q20 5 29 16'):face}</g>
  </svg>`;
 }
 book.coverArt=balloon();
 book.coverLandscape='<path d="M0 83q32-45 71 0q35-10 50 27H0M203 110q22-38 36-27q27-64 61-20v47" fill="#ffffffc9"/>';
 const bird=`<svg viewBox="0 0 190 152">
  <path fill="#2773a7" d="M117 79Q170 82 182 57Q186 89 164 94L184 97Q154 122 114 104"/>
  <path fill="#38b7d0" d="M49 38Q40 17 53 12L66 29Q61 4 81 8L78 41Z"/>
  <path fill="#32afd5" d="M27 78Q19 32 65 29Q97 24 116 66Q130 83 155 89Q132 142 72 129Q28 123 27 78"/>
  <path fill="#fff3bf" d="M32 90Q55 66 79 90T126 119Q56 149 32 90"/>
  <path class="sky-wing" d="M90 91Q106 44 157 20Q165 40 150 55Q169 50 155 73Q133 110 90 91" fill="#2480bc" stroke="#59cede" stroke-width="4" stroke-linejoin="round"/>
  <path class="sky-mouth" fill="#ffae35" d="M32 61L5 76 35 83Z"/>
  <g class="sky-eyes"><ellipse cx="58" cy="62" rx="9" ry="11" fill="#24243b"/><circle cx="56" cy="58" r="3.5" fill="#fff"/></g>
  <ellipse cx="68" cy="78" rx="10" ry="5" fill="#ff9c99"/>
 </svg>`;
 const whale=`<svg viewBox="0 0 320 200">
  <path class="sky-tail" d="M212 131Q262 113 254 70Q224 71 214 24Q255 21 268 51Q281 18 316 17Q315 61 277 70Q280 153 223 161" fill="#436db2"/>
  <path d="M11 110C16 13 163 0 206 80Q220 106 264 105Q249 189 117 190Q13 190 11 110" fill="#5c8cce"/>
  <path d="M15 131Q86 91 150 138Q190 159 246 144Q201 192 104 190Q37 187 15 131" fill="#d6f4ff"/>
  <path d="M133 128Q174 125 194 167Q149 175 133 128" fill="#3867ac"/>
  <g transform="translate(49 102) scale(1.45)">${face}</g>
  <path d="M52 65q15-17 39-17" stroke="#93c6f7" stroke-width="9" stroke-linecap="round" fill="none"/>
 </svg>`;
 const cloud='<svg viewBox="0 0 240 90"><path d="M22 86Q-13 62 14 43Q26 35 48 40C57 8 98 9 109 26C138 -22 196 8 191 46Q232 31 239 72Q238 86 213 86Z" fill="#fff"/></svg>';
 const tree=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0V-86H6V0" fill="#835250"/><path d="M0-202Q-8-195-32-136H-20L-49-90H-34L-61-39Q0-24 61-39L34-90H49L20-136H32Z" fill="${c}" stroke-linejoin="round" stroke="${c}" stroke-width="9"/><path fill="#fff" opacity=".16" d="M0-200V-34L-58-40L-32-90H-48L-17-136H-30Z"/></g>`;
 function village(night){
  return repeat(15,i=>`<g transform="translate(${i*105-40} ${418-i*73%60})">
   <rect width="96" height="165" rx="5" fill="${night?'#4d507e':['#ffdf97','#ffd3b1','#fff6cd','#a8e0cc'][i%4]}"/>
   <path d="M-6 0L46-46 102 0V7H-6Z" fill="${night?'#342e61':['#de685d','#6289ac','#ef946a'][i%3]}"/>
   ${repeat(4,j=>`<rect x="${15+j%2*39}" y="${20+Math.floor(j/2)*45}" width="24" height="28" rx="4" fill="${night?'#ffe397':'#6da5ba'}" stroke="${night?'#c08671':'#fff'}" stroke-width="4"/>`)}
  </g>`);
 }
 const bus=`<g class="sky-bus"><rect x="0" y="455" width="138" height="54" rx="14" fill="#ffbb22" stroke="#e48825" stroke-width="4"/>
 ${repeat(5,i=>`<rect x="${7+i*26}" y="463" rx="4" width="20" height="21" fill="#455577"/>`)}
 <path stroke="#ce7434" stroke-width="4" d="M4 493H136"/>${[26,111].map(x=>`<circle fill="#34344b" cx="${x}" cy="510" r="11"/><circle fill="white" cx="${x}" cy="510" r="5"/>`).join('')}</g>`;
 function panorama(p){
  const night=p>=7;
  let shapes='';
  if(p===1||p===9){
   shapes=`<path fill="${night?'#54658e':'#9bce91'}" d="M0 365Q210 218 633 366T1500 300V540H0"/><path d="M0 455Q830 250 1500 428V540H0" fill="${night?'#375d70':'#64bc8b'}"/>
    ${repeat(19,i=>`<path d="M${i*86} 474v-114l21-19 21 19v114" fill="#fff2d0"/>`)}
    <path stroke="#f0d9a9" stroke-width="17" d="M0 381H1500M0 426H1500"/>
    <path d="M0 440Q375 387 730 443T1500 415V540H0" fill="${night?'#44957c':'#8ed456'}"/>
    ${repeat(40,i=>`<g transform="translate(${i*137%1500} ${455+i*31%85}) scale(${.5+i%4*.22})"><path d="M0 30V0" stroke="#33955a" stroke-width="4"/><path fill="#33955a" d="M0 23Q2 9 19 9Q15 25 0 23"/>${repeat(5,j=>`<circle cy="-8" r="6.5" transform="rotate(${j*72})" fill="${['#fffef2','#ffa2aa','#ffcd67'][i%3]}"/>`)}<circle r="5" fill="#ff932d"/></g>`)}`;
  }else if(p===2||p===8){
   shapes=`<path d="M0 390Q260 145 670 344T1500 270V540H0" fill="${night?'#444678':'#90cbb4'}"/>${village(night)}<path d="M0 479H1500V540H0Z" fill="#585e7a"/><path stroke="#ffe1ac" stroke-dasharray="42 24" stroke-width="6" d="M0 526H1500"/>${p===2?bus:repeat(8,i=>tree(i*211,540,.7,'#21445a'))}`;
  }else if(p===3){
   shapes=`<path fill="#88cab0" d="M0 334Q220 134 713 326T1500 287V540H0"/><path d="M0 445Q800 247 1500 405V540H0" fill="#37988b"/>${repeat(29,i=>tree(i*55,458,.68+i*7%11*.06,'#4fac8d'))}${repeat(17,i=>tree(i*96,556,1+i*5%8*.11,i%2?'#236e70':'#288579'))}`;
  }else if(p===4){
   shapes=repeat(7,i=>`<g transform="translate(${i*262-65} 540) scale(${[1,.8,1.29,.76,1.48,.91,1.2][i]})">
    <path d="M-255 0L0-311 255 0" fill="#8cb3dc"/><path d="M0-311L255 0H-42" fill="#577eb8"/>
    <path d="M-97-192L0-311 98-192 43-222 12-183-11-231-45-201-54-221Z" fill="#fbffff"/></g>`)+'<path d="M0 441Q250 404 598 475T1500 404V540H0" fill="#e8f8ff"/>';
  }else if(p===5){
   shapes=`<path d="M0 341Q300 319 670 344T1500 320V540H0" fill="#39bad5"/><path d="M0 398Q420 315 730 401T1500 364V540H0" fill="#168abb"/>${repeat(64,i=>`<path stroke="#adf8fb" stroke-linecap="round" stroke-width="5" opacity=".65" d="M${i*139%1500} ${350+i*47%186}h${i%4*9+12}"/>`)}`;
  }else{
   shapes=`<path d="M0 342Q250 195 670 325T1500 263V540H0" fill="${night?'#825986':'#ffd389'}"/><path d="M0 395Q300 537 894 301Q1130 203 1500 407V540H0" fill="${night?'#654575':'#f2a351'}"/><path d="M894 301Q1042 281 1106 465L640 540H0V395Q300 537 894 301" fill="${night?'#4b3866':'#dc7450'}"/><path fill="${night?'#362e5c':'#ffd06e'}" d="M0 473Q220 354 615 461T1500 390V540H0"/>`;
  }
  return `<svg class="sky-land" aria-hidden="true" viewBox="0 0 1500 540" preserveAspectRatio="xMidYMax slice">${shapes}</svg>`;
 }
 const hint='<span class="talk-hint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v14M5 12l7 7 7-7"/></svg></span>';
 function scene(s){
  const p=s.page;
  function actor(who,classes,art){
   const pos=who==='glup'?'style="--x:0%;--y:100%"':'';
   return s.who===who
    ? `<button class="${classes} talk-button" ${pos} data-read-action="talk" aria-label="Hear ${who==='glup'?'Glup':'the '+who} speak">${art}${hint}</button>`
    : `<span class="${classes}" ${pos} aria-hidden="true">${art}</span>`;
  }
  return `<div class="moon-scene sky-scene sky-${s.id} ${p>=7?'sky-night':''}" role="group" aria-label="${s.title}">
   <div class="sky-sun" aria-hidden="true"></div>
   ${p>=7?repeat(26,i=>`<i class="sky-star" style="left:${(i*23+3)%100}%;top:${(i*37+5)%58}%;--delay:-${i*.31}s" aria-hidden="true">✦</i>`):''}
   ${repeat(5,i=>`<div class="sky-cloud" aria-hidden="true" style="--i:${i};top:${[21,48,5,34,55][i]}%;width:${[22,17,12,19,26][i]}cqw">${cloud}</div>`)}
   ${panorama(p)}
   ${p===4?repeat(30,i=>`<i class="sky-snow" aria-hidden="true" style="left:${i*17%100}%;animation-delay:-${i*.71}s"></i>`):''}
   <div class="sky-trip">
    <div class="sky-pair">
     <div class="sky-tether">
      ${actor('balloon','sky-balloon',balloon(p===7))}
      <svg class="sky-string" viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><path stroke="#83414d" stroke-width="2.5" fill="none" d="M20 0C3 26 38 53 20 100"/></svg>
     </div>
     ${actor('glup','story-glup moon-glup sky-rider','')}
    </div>
   </div>
   ${s.who==='bird'?actor('bird','sky-bird',bird):''}
   ${p===5?`<div class="sky-surf"><div class="sky-spout" aria-hidden="true">${repeat(9,i=>`<i style="--i:${i}"></i>`)}</div>${actor('whale','sky-whale',whale)}</div><div class="sky-wave" aria-hidden="true"></div>`:''}
   ${p===4?'<div class="sky-echo" aria-hidden="true"><i></i><i></i><i></i></div>':''}
  </div>`;
 }
 function replay(root){
  for(const animation of root.querySelector('.sky-scene').getAnimations({subtree:true})){
   if(animation instanceof CSSAnimation)animation.currentTime=0;
  }
 }
 function react(root){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const actor=root.querySelector('.talk-button');
  actor.animate([{scale:'1'},{scale:'1.1 .92'},{scale:'.96 1.08'},{scale:'1'}],{duration:560});
 }
 return {scene,replay,react};
})();
