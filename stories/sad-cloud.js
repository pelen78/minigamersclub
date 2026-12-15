'use strict';
const rainSpeech={"sneeze": "0168cfeffeffae9632000000002539dfec71117efa6669a698352ff888ad861000000000", "listen": "008fda110ffdb7667fffa664dfffdcf78bd964200000", "thirst": "008ffcb5122000000002dea66dfb21dbcfc7101ffaa8774410000", "dance": "0036ffcbbbdeddc334ff9aba9989510000367afcbb98ca8a4116fe843221221000000000"};
const rainTimes=[
[[0.0, 0.58], [0.58, 0.72], [0.72, 0.86], [0.86, 1.34], [1.9, 2.08], [2.08, 2.5], [3.14, 3.2], [3.2, 3.34], [3.34, 3.58], [3.58, 4.32], [4.32, 4.52], [4.52, 4.82], [4.82, 4.96], [4.96, 5.2]],
[[0.0, 0.38], [0.38, 0.52], [0.52, 0.88], [0.88, 1.34], [1.34, 1.68], [1.68, 1.86], [1.86, 2.04], [2.82, 2.98], [2.98, 3.16], [3.16, 3.46], [3.46, 3.62], [3.62, 3.78], [3.78, 4.3]],
[[0.0, 0.42], [0.42, 0.56], [0.56, 0.78], [1.1, 1.48], [1.48, 1.72], [1.72, 2.0], [2.38, 2.76], [2.76, 2.98], [2.98, 3.18], [4.08, 4.2], [4.2, 4.4], [4.4, 4.68], [4.68, 4.86], [4.86, 5.16]],
[[0.0, 0.48], [0.48, 0.72], [0.72, 1.0], [1.0, 1.3], [1.3, 1.54], [1.54, 1.6], [1.6, 1.88], [1.88, 2.26], [2.88, 3.02], [3.02, 3.24], [3.24, 3.64], [3.64, 3.88], [3.88, 4.14]],
[[0.0, 0.58], [0.58, 0.7], [0.7, 0.98], [1.74, 1.8], [1.8, 1.92], [1.92, 2.1], [2.1, 2.48], [2.48, 2.68], [2.68, 3.34]],
[[0.0, 0.48], [0.48, 0.9], [0.9, 1.28], [1.28, 1.58], [1.9, 2.28], [2.28, 2.42], [2.42, 2.68], [2.68, 2.92], [2.92, 3.3], [3.3, 3.48], [3.48, 3.6], [3.6, 3.84]],
[[0.0, 0.46], [0.46, 0.8], [0.8, 1.2], [1.2, 1.68], [1.68, 2.46], [2.46, 2.68], [2.68, 2.98], [2.98, 3.2], [3.2, 3.38], [3.38, 3.88], [3.88, 4.28]],
[[0.0, 0.56], [0.56, 0.74], [0.74, 1.14], [1.14, 1.24], [1.24, 1.54], [2.16, 2.32], [2.92, 3.14], [3.14, 3.3], [3.3, 3.6], [3.6, 4.02], [4.02, 4.26], [4.26, 4.66], [4.66, 4.84], [4.84, 5.12]],
[[0.0, 0.38], [0.38, 0.56], [0.56, 0.8], [0.8, 1.08], [1.58, 1.88], [1.88, 2.0], [2.0, 2.26], [2.8, 3.06], [3.06, 3.22], [3.22, 3.28], [3.28, 3.56], [3.56, 3.98], [3.98, 4.36], [4.36, 4.44], [4.44, 4.66]]
];
window.SadCloudStory={
 id:'glup-sad-cloud',title:'Glup and the Sad Cloud',format:'read-along',theme:'rain',
 music:'audio/soft-pages-turning.mp3',
 scenes:[
  ['sneeze','A Little Sneeze','Glup heard a sniffle. Then, ACHOO! A little cloud sneezed right over his head.','glup','Whoa! Bless you, little cloud!'],
  ['hide','Behind the Hill','The little cloud hid behind a hill. Glup peeked over to say hello.','cloud','I wish I could hide my rain.'],
  ['listen','A Cloud Full of Rain','“When I rain, everyone runs away,” whispered the cloud. Glup sat down to listen.','glup','I’ll stay right here with you.'],
  ['drop','Plip!','One big drop fell on a tiny flower. The flower lifted her head.','flower','Oh! Another drop, please!'],
  ['thirst','A Thirsty Garden','Glup looked around. All the flowers were thirsty, too!','glup','Look! They’re reaching up for you!'],
  ['shower','A Rainy Song','Plip, plop, patter, pat! The little cloud made music on the leaves.','cloud','Can you hear my rainy song?'],
  ['bloom','Hello, Flowers!','Pink, yellow, purple, blue! One by one, the flowers opened wide.','flower','Thank you for the rain!'],
  ['splash','Puddle Jump','Glup jumped into a puddle. Splash! The little cloud giggled so hard she shook.','cloud','Do it again, Glup!'],
  ['dance','Rain and Shine','The sun came out. Under a rainbow, Glup and the flowers danced in the rain.','glup','Rain or shine, you’re my friend!']
 ].map(([id,title,text,who,line],index)=>({
  id,title,text,who,line,page:index+1,wordTimes:rainTimes[index],speech:rainSpeech[id],
  audioNarration:'audio/sad-cloud/'+(index+1)+'.mp3'+(index===0?'?v=2':''),
  talkAudio:'audio/sad-cloud/'+id+'.mp3'+(who==='glup'||who==='cloud'?'?v=2':'')
 }))
};

window.SadCloudStory.art=(()=>{
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const colors=['#ff8197','#ffbd53','#b29bff','#60c9f1'];
 const rainbow=repeat(6,i=>`<path d="M${10+i*12} 220a${210-i*12} ${210-i*12} 0 0 1 ${420-i*24} 0" stroke="${['#ff888f','#ffb474','#ffe883','#90db98','#7ad2f2','#b99bee'][i]}" stroke-width="13" fill="none"/>`);
 const hint='<span class="talk-hint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v14M5 12l7 7 7-7"/></svg></span>';
 function cloud(page){
  const happy=page>=6;
  return `<svg class="puff" viewBox="0 0 300 205" aria-hidden="true">
   <defs><radialGradient id="puff-fill" cx=".42" cy=".23" r=".81">
    <stop stop-color="#fff"/><stop offset=".63" stop-color="${happy?'#fffcf4':'#eef2ff'}"/><stop offset="1" stop-color="${happy?'#c8e6fa':'#afc0ea'}"/>
   </radialGradient></defs>
   <path fill="url(#puff-fill)" stroke="#ffffffa8" stroke-width="3" d="M74 171C5 182 1 96 53 88Q50 47 99 49C122 -6 206 3 214 64Q258 57 260 100C306 122 278 188 224 171Q193 199 155 181Q107 202 74 171"/>
   <path d="M117 43Q136 19 166 28M70 82Q71 71 84 68" fill="none" stroke="white" stroke-linecap="round" stroke-width="9"/>
   <g class="puff-face">
   ${[111,190].map((x,i)=>`<g transform="translate(${x} 111) scale(${i?-1:1} 1)">
    <ellipse cx="-17" cy="21" rx="16" ry="9" fill="#ff9ea8" opacity=".76"/>
    <path class="puff-brow" d="${happy?'M-11 -24 Q0 -34 11 -26':'M-12 -19Q4 -19 10 -29'}" stroke="#62618b" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="puff-eye"><ellipse rx="11" ry="14" fill="#343556"/><circle cx="-3" cy="-5" r="4.3" fill="white"/><circle cx="4" cy="5" r="2" fill="#bbc6ff"/></g>
    </g>`).join('')}
    <path class="rain-mouth" d="${happy?'M135 133Q150 157 165 133Z':page===4?'M144 141a6 8 0 1 1 12 0a6 8 0 1 1 -12 0':'M138 145Q150 131 162 145'}" fill="${happy||page===4?'#724661':'none'}" stroke="#41385a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
   </g>
   ${[0,1].map(i=>`<g transform="translate(${i?300:0} 0) scale(${i?-1:1} 1)"><path class="puff-hand" d="M67 146Q51 143 43 131C25 106 7 128 18 145Q35 174 63 165" fill="url(#puff-fill)" stroke="#b8c9ec" stroke-width="2"/></g>`).join('')}
  </svg>`;
 }
 function flower(index){
  return `<svg viewBox="0 0 120 190" aria-hidden="true">
   <path d="M60 182Q73 125 59 66" stroke="#338c69" stroke-width="9" fill="none"/>
   <path class="bud-leaf" fill="#43ad77" d="M65 161Q14 156 11 110Q63 119 65 161M65 140Q65 104 112 95Q111 137 65 140"/>
   <g class="bud-head">
    <g class="bud-petals" fill="${colors[index]}">${repeat(8,i=>`<ellipse cx="60" cy="27" rx="17" ry="22" transform="rotate(${45*i} 60 60)"/>`)}</g>
    <circle cx="60" cy="60" r="29" fill="#ffdf77" stroke="#fff0a1" stroke-width="3"/>
    <g class="puff-eye" fill="#563751"><circle cx="50" cy="56" r="3.5"/><circle cx="70" cy="56" r="3.5"/></g>
    <path class="rain-mouth" d="M53 66Q60 76 67 66" fill="none" stroke="#563751" stroke-width="3" stroke-linecap="round"/>
   </g></svg>`;
 }
 function scene(s){
  const p=s.page;
  function actor(who,classes,art){
   const style=who==='glup'?'style="--x:0%;--y:100%"':'';
   return s.who===who
    ? `<button class="${classes} talk-button" ${style} data-read-action="talk" aria-label="Hear ${who==='glup'?'Glup':'the '+who} speak">${art}${hint}</button>`
    : `<span class="${classes}" ${style} aria-hidden="true">${art}</span>`;
  }
  const garden=repeat(p<5?1:4,i=>{
   const plant=flower(i);
   return `<span class="rain-stem" style="--i:${i};--delay:${i*.38}s">${i===0?actor('flower','rain-flower',plant):'<span class="rain-flower">'+plant+'</span>'}</span>`;
  });
  return `<div class="moon-scene rain-scene rain-${s.id} ${p>=6?'rain-bright':''} ${p>=7?'rain-open':''}" role="group" aria-label="${s.title}">
   <div class="rain-sky" aria-hidden="true">
    <i class="rain-wisp"></i><i class="rain-wisp"></i>
    ${p===9?`<div class="rain-sun"></div><svg class="rain-bow" viewBox="0 0 440 220">${rainbow}</svg>`:''}
    <div class="rain-hills"></div><div class="rain-bank"></div>
    <div class="rain-field">${repeat(38,i=>`<i style="left:${i*37%100}%;top:${i*21%91}%"></i>`)}</div>
    ${p>=6?`<div class="rain-pool">${repeat(3,i=>`<i style="--i:${i}"></i>`)}</div>`:''}
    ${p>=6?repeat(p===9?14:34,i=>`<i class="rain-streak" style="left:${25+i*17%71}%;animation-delay:-${i*.23}s;animation-duration:${.86+i%5*.11}s"></i>`):''}
    ${[1,5].includes(p)?'<i class="rain-tear"></i>':''}
   </div>
   ${actor('cloud','rain-cloud',cloud(p))}
   ${actor('glup','story-glup moon-glup','')}
   ${garden}
   ${p===4?`<div class="first-drop" aria-hidden="true">
    <svg viewBox="0 0 64 82">
     <defs><linearGradient id="water-blue" x2="0" y2="1"><stop stop-color="#90efff"/><stop offset="1" stop-color="#0080e7"/></linearGradient></defs>
     <path d="M32 4C26 21 6 37 6 52a26 26 0 0 0 52 0C58 37 38 21 32 4Z" fill="url(#water-blue)" stroke="white" stroke-width="4" stroke-linejoin="round"/>
     <path d="M28 32Q16 48 19 55" fill="none" stroke="white" stroke-width="6" stroke-linecap="round"/>
    </svg>
    ${repeat(5,i=>`<i style="--angle:${i*34-68}deg"></i>`)}
   </div>`:''}
   ${p>=8?`<span class="rain-spray" aria-hidden="true">${repeat(8,i=>`<i style="--dx:${(i%2?1:-1)*(9+i*.9)}cqw;--dy:-${8+i%3*6}cqh"></i>`)}</span>`:''}
  </div>`;
 }
 function react(root,s){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const target=root.querySelector('.talk-button');
  target.animate([{scale:'1'},{scale:'1.12 .92',offset:.22},{scale:'.95 1.1',translate:'0 -5cqh',offset:.55},{scale:'1',translate:'0 0'}],{duration:620,easing:'ease-in-out'});
  if(s.id==='splash')root.querySelectorAll('.moon-glup,.rain-spray i').forEach(el=>el.getAnimations().forEach(a=>a.currentTime=0));
 }
 window.SadCloudStory.coverArt=cloud(2);
 window.SadCloudStory.coverLandscape='<path d="M0 93Q80 60 300 94V110H0Z" fill="#83c58e"/>';
 function replay(root){
  const stage=root.querySelector('.rain-scene');
  stage.getAnimations({subtree:true}).forEach(animation=>{
   if(animation instanceof CSSAnimation)animation.currentTime=0;
  });
 }
 return {scene,react,replay};
})();
