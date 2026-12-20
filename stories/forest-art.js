'use strict';

// Each character has its own moving silhouette, face and hinged joints. All
// coordinates are in a 200-unit square so actors can return at concert scale.
window.ForestArt=(()=>{
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const pair=content=>content+'<g transform="translate(200 0) scale(-1 1)">'+content+'</g>';
 const svg=(s,box='0 0 200 200')=>`<svg viewBox="${box}" aria-hidden="true">${s}</svg>`;
 const radial=(k,a,b,c)=>`<radialGradient id="qf-${k}" cx=".36" cy=".23" r=".81">
  <stop stop-color="${a}"/><stop offset=".66" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
 const linear=(k,a,b)=>`<linearGradient id="qf-${k}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 const paint={
  nut:['#e7a161','#b26346','#813c35'],chest:['#fff9de','#ffe5aa','#f2b26b'],
  eye:['#554452','#271c2d','#120e24'],gold:['#fff697','#ffc633','#f28028'],
  sky:['#9ff5ff','#45b8f6','#377bd7'],rose:['#ffce9a','#ff817c','#de4c65'],
  lime:['#dffa7d','#9bdc44','#3aa957'],jade:['#bcffb2','#51d592','#109481'],
  pond:['#d3fffe','#5fdaff','#2489eb'],lilac:['#f1c3ff','#bd88ed','#7844b9'],
  dusk:['#6682ac','#325189','#233566'],red:['#ffb358','#fc634e','#c83152'],
  mist:['#fffef8','#e0f8ff','#9fd6f6'],amber:['#ffffa1','#ffea47','#ffad1f']
 };
 const paints=Object.entries(paint).map(([key,colors])=>radial(key,...colors)).join('');
 function eye(x,y,r){
  return `<g transform="translate(${x} ${y}) scale(${r/20})"><g class="qf-eyes">
   <ellipse fill="url(#qf-eye)" rx="19" ry="21"/>
   <path fill="#815445" d="M-15 9Q0 20 15 9Q1 28-15 9"/>
   <circle cx="-6" cy="-8" r="5.6" fill="#fff"/><circle cx="7" cy="4" r="2.9" fill="white"/>
  </g></g>`;
 }
 function face(y,gap,r){
  return `<g transform="translate(0 ${y})">
   ${eye(100-gap,0,r)}${eye(100+gap,0,r)}
   ${pair(`<ellipse cx="${100-gap-r*.8}" cy="${r+5}" rx="${r*.91}" ry="${r*.56}" fill="#ff837b" opacity=".78"/>`)}
   <g class="qf-mouth"><path fill="#532334" d="M88 10Q100 13 112 10C114 24 90 30 88 10"/><path fill="#ff8e8b" d="M93 20Q100 14 107 20Q100 26 93 20"/></g>
  </g>`;
 }
 const beak=`<g class="qf-beak"><path fill="#a44330" d="M-14 2Q0-2 14 2Q1 29-14 2"/>
  <path fill="url(#qf-gold)" d="M-16 0Q0-18 16 0Q0 14-16 0"/><path d="M-7-3L-1-5" stroke="#fff9b1" stroke-width="3" stroke-linecap="round"/></g>`;
 const feet=pair(`<g fill="url(#qf-gold)"><ellipse cx="68" cy="177" rx="14" ry="10"/><ellipse cx="61" cy="179" rx="5.5" ry="10"/><ellipse cx="72" cy="179" rx="5.5" ry="10"/></g>`);
 const wing=shade=>pair(`<g class="qf-wing">
   <path fill="${shade}" d="M50 90C19 82 3 129 18 155Q21 159 26 150Q31 167 40 153Q47 160 53 141Q65 111 50 90"/>
   <path fill="#ffffff30" d="M45 99Q30 100 22 125Q34 117 45 99"/>
  </g>`);
 function owl(cover=false){
  return svg(`${cover?'<defs>'+paints+'</defs>':''}
   <ellipse cx="100" cy="129" rx="67" ry="54" fill="url(#qf-nut)"/>
   <ellipse cx="100" cy="137" rx="47" ry="42" fill="url(#qf-chest)"/>
   <path d="M78 143q5 8 10 0M95 143q5 8 10 0M112 143q5 8 10 0M87 157q5 8 10 0M104 157q5 8 10 0" fill="none" stroke="#dc9354" stroke-width="4" stroke-linecap="round"/>
   ${wing('#904032')}${feet}
   <g class="qf-head">
    <path d="M31 55Q17 28 29 9Q44 9 65 26Q101 12 135 26Q156 9 171 9Q183 29 169 55C206 111 161 139 100 139C39 139-6 111 31 55Z" fill="url(#qf-nut)"/>
    ${pair('<path fill="#7f3b32" d="M33 19Q31 33 37 43Q47 34 55 31Z"/>')}
    <path fill="#ffeec4" d="M100 60C60 17 13 69 33 103Q44 123 78 126L100 133L122 126Q156 123 167 103C187 69 140 17 100 60"/>
    ${pair('<circle cx="68" cy="86" r="30" fill="#fffaf0"/><ellipse cx="50" cy="110" rx="11" ry="6.5" fill="#fd9680"/>')}
    <g class="qf-awake">${eye(68,85,23)}${eye(132,85,23)}</g>
    ${cover?'':'<path class="qf-asleep" d="M48 85Q67 110 86 85M114 85Q133 110 152 85" fill="none" stroke="#533034" stroke-width="6.7" stroke-linecap="round"/>'}
    <g transform="translate(100 103) scale(.86)">${beak}</g>
    <path fill="#ffda85" d="M86 32q4 16 9 1M97 28q4 16 9 0M108 33q4 14 8-2"/>
   </g>`);
 }
 function bird(i){
  const body=i?'url(#qf-rose)':'url(#qf-sky)',dark=i?'#df5162':'#377bd7';
  return svg(`<g class="qf-tail" fill="${dark}"><path d="M68 134C11 102 1 133 29 143Q0 165 68 159Z"/></g>
   ${feet}<ellipse cx="100" cy="115" rx="69" ry="67" fill="${body}"/>
   <ellipse cx="100" cy="137" rx="50" ry="43" fill="url(#qf-chest)"/>
   ${wing(dark)}
   <g class="qf-head">
    <path fill="${body}" d="M74 45C36 4 83 2 98 35Q107 2 127 15Q137 24 118 42C193 53 190 148 100 137C14 150 0 69 74 45"/>
    <path fill="#ffffff63" d="M47 75Q53 56 79 53Q62 60 47 75"/>
    ${eye(69,88,15)}${eye(131,88,15)}
    ${pair('<ellipse cx="51" cy="108" rx="12" ry="7" fill="#ff887f"/>')}
    <g transform="translate(100 102)">${beak}</g>
   </g>`);
 }
 function frog(i){
  const body=i?'url(#qf-jade)':'url(#qf-lime)',dark=i?'#068775':'#409934';
  return svg(`<g class="qf-legs" fill="${dark}">${pair('<path d="M79 180C4 188 0 132 22 129Q46 123 70 160Z"/><path d="M36 164Q1 160 13 172Q3 182 49 178Z"/>')}</g>
   <ellipse cx="100" cy="133" rx="61" ry="51" fill="${body}"/>
   <ellipse class="qf-throat" cx="100" cy="138" rx="42" ry="40" fill="url(#qf-chest)"/>
   ${pair(`<path d="M46 113Q41 142 55 165C38 175 44 188 58 182Q75 193 77 181Q91 181 73 164L70 115" fill="${body}"/>`)}
   <g class="qf-head">
    <path fill="${body}" d="M24 74C10 15 73 6 87 44H113C131 4 190 17 176 74C223 164-22 164 24 74"/>
    ${pair('<circle cx="55" cy="59" r="25" fill="#fffef2"/><ellipse fill="#ff927d" cx="40" cy="99" rx="15" ry="8"/>')}
    ${eye(57,60,18)}${eye(143,60,18)}
    <g fill="${dark}"><circle cx="94" cy="79" r="3"/><circle cx="106" cy="79" r="3"/></g>
    <g class="qf-mouth"><path fill="#5c2338" d="M65 96Q99 105 135 96C124 131 78 131 65 96"/><path d="M78 114Q100 101 122 114Q100 130 78 114" fill="#ff9083"/></g>
   </g>`);
 }
 const woodpecker=svg(`<g class="qf-tail"><path fill="#283862" d="M104 152Q36 204 9 189Q12 180 22 176Q-3 170 55 152Z"/></g>
   <path fill="#ed9631" d="M107 137L152 149V142Q164 151 153 164V158L100 151M93 162L146 168V162Q158 171 147 184V177L85 173Z"/>
   <g class="qf-hammer">
    <ellipse cx="89" cy="123" rx="52" ry="59" transform="rotate(23 89 123)" fill="url(#qf-dusk)"/>
    <ellipse cx="111" cy="130" rx="30" ry="47" transform="rotate(14 111 130)" fill="url(#qf-chest)"/>
    <path class="qf-wing" d="M91 99C20 67 6 176 36 150Q42 164 54 144Q84 151 91 99" fill="url(#qf-dusk)"/>
    <path fill="#fcf6d7" d="M40 123Q51 114 69 125Q51 122 38 134Z"/>
    <circle cx="101" cy="70" r="51" fill="url(#qf-dusk)"/>
    <path fill="url(#qf-red)" d="M54 64C58 34 18 27 27 18Q45 10 70 28Q48 1 69 3Q84 4 101 22Q137 20 149 50Q118 33 93 54Q83 69 54 64"/>
    <path fill="#fff8da" d="M148 56C97 12 109 95 56 83C66 122 154 137 148 56"/>
    <path fill="url(#qf-gold)" d="M140 63Q155 60 200 76L144 89Q136 82 140 63"/>
    <path fill="#bd592d" d="M141 76H192L143 82"/>
    ${eye(117,66,15)}<ellipse cx="97" cy="89" rx="13" ry="7" fill="#ff9883"/>
   </g>`);
 function leaf(i){
  return svg(`<path d="M89 159Q97 186 67 188" fill="none" stroke="#7f4c36" stroke-width="13" stroke-linecap="round"/>
   <path d="M91 174C-11 149 21 72 115 6C218 94 158 173 91 174" fill="url(#qf-${['red','gold','lime'][i]})"/>
   <path d="M90 163Q94 81 114 29M96 134L60 112M99 112L138 86M104 80L78 65" stroke="#fff7b2" stroke-width="8" stroke-linecap="round" fill="none" opacity=".69"/>
   <path d="M50 117Q32 95 97 34Q49 88 50 117" fill="#fffdeb88"/>`);
 }
 const cloud=svg(`<path fill="url(#qf-mist)" d="M47 95C-16 98-6 39 32 40C39 19 60 25 64 26C87-15 141 2 143 35Q169 27 176 49C210 55 207 97 162 95Z"/>
   ${face(51,21,8)}`,'0 0 200 100');
 const drop=svg(`<path fill="url(#qf-pond)" stroke="#d0ffff" stroke-width="5" d="M100 12C104 12 172 91 165 132C150 214 41 203 35 130C29 88 93 12 100 12"/>
   <ellipse cx="74" cy="82" rx="11" ry="23" transform="rotate(34 74 82)" fill="#ffffffc9"/>
   ${face(121,25,10)}`);
 function drum(i){
  const color=i?'jade':'rose';
  return svg(`<ellipse cx="100" cy="172" rx="79" ry="13" fill="#14585a33"/>
   <path d="M19 55Q100 35 181 55L170 153C151 186 49 186 30 153Z" fill="url(#qf-${color})"/>
   <path fill="none" stroke="#fff6d3" stroke-width="7" d="M25 72L46 151L64 86L98 166L134 86L153 153L173 71"/>
   <path d="M29 139Q96 183 171 139L169 156Q105 198 31 156Z" fill="url(#qf-gold)"/>
   <ellipse cx="100" cy="70" rx="85" ry="35" fill="${i?'#077b78':'#b93e56'}"/>
   <ellipse cx="100" cy="58" rx="81" ry="33" fill="#fff0c2" stroke="#ffa440" stroke-width="10"/>
   <ellipse class="qf-skin" cx="100" cy="58" rx="67" ry="24" fill="#ffd891"/>
   <path fill="#fff3cc" d="M66 59L91 55L100 42L109 55L134 59L109 64L100 74L91 64Z"/>
   ${pair('<circle cx="48" cy="87" r="6" fill="#fff6af"/>')}<circle cx="100" cy="94" r="6" fill="#fff6af"/>`);
 }
 const firefly=svg(`<path d="M80 66Q81 31 62 24M120 66Q119 31 138 24" stroke="#ffdf9c" stroke-width="6" fill="none"/>
   ${pair('<circle fill="#fff64a" cx="62" cy="23" r="9"/><path class="qf-wing" d="M69 100C13 35-35 148 58 121Q5 165 79 139" fill="#91f7ff" fill-opacity=".77" stroke="#dafffb" stroke-width="4"/>')}
   <ellipse class="qf-bulb" fill="url(#qf-gold)" cx="100" cy="140" rx="42" ry="47"/>
   <ellipse fill="#563072" cx="100" cy="118" rx="40" ry="30"/>
   <ellipse fill="url(#qf-lilac)" cx="100" cy="86" rx="58" ry="50"/>
   ${face(85,22,11)}`);
 const star=svg(`<path fill="url(#qf-amber)" stroke="#fff7be" stroke-width="6" stroke-linejoin="round" d="M83 27Q100-11 117 27L134 62L176 69Q209 74 181 103L151 129L159 166Q164 201 130 183L100 166L66 183Q33 201 41 166L49 129L19 103Q-9 74 24 69L66 62Z"/>
   <path fill="#fffce1" d="M79 64Q97 11 104 28Q99 29 79 64"/>
   ${face(106,26,11)}`);
 const pad=svg(`<ellipse cx="100" cy="35" rx="98" ry="16" fill="none" stroke="#dbffff" stroke-width="4"/>
  <path d="M77 43C-29 44-14 6 98 6S212 48 117 44L98 31Z" fill="url(#qf-jade)"/>
  <path fill="#c6f57c" d="M12 27C11 9 99 0 145 10Q39 9 12 27"/>`,'0 0 200 55');
 const twig=`<path d="M14 54Q96 41 350 8L351 76Q167 53 25 71Q-3 67 14 54" fill="#8b4634"/>
   <path d="M11 57Q14 47 77 49Q200 48 351 7V34Q139 52 11 61" fill="#d89654"/>
   <path d="M72 54Q16 49 15 2Q67 4 72 54" fill="#5cb757"/>
   <path d="M51 49Q23 31 2 42Q16 68 51 49" fill="#a8df58"/>
   <path d="M242 47Q284 59 259 98Q220 89 242 47M251 48Q305 48 305 83Q281 93 251 48" fill="#4fa956"/>`;
 const branch=svg(twig,'0 0 350 100');
 const note=svg(`<path d="M63 127V37L164 12V97H146V54L81 70V137Z" fill="currentColor"/>
   <ellipse cx="50" cy="139" rx="32" ry="24" transform="rotate(-27 50 139)" fill="currentColor"/>
   <ellipse cx="134" cy="111" rx="32" ry="24" transform="rotate(-27 134 111)" fill="currentColor"/>`);
 const actor=(name,i=0)=>({
  owl,birds:bird,frogs:frog,leaves:leaf,rain:()=>drop,woodpecker:()=>woodpecker,
  rhythm:drum,fireflies:()=>firefly,star:()=>star
 })[name](i);
 // Far hills and tree silhouettes share the horizon. The meadow, pond and
 // foreground stay in separate planes as the light changes.
 const pine=`<path d="M0 0Q-18 98-60 134L-34 130Q-48 165-84 198L-45 190Q-61 230-101 262Q0 298 101 262Q61 230 45 190L84 198Q48 165 34 130L60 134Q18 98 0 0Z"/>`;
 const pines=(y,scale)=>times(14,i=>`<g transform="translate(${i*82-35} ${y+(i*83)%117}) scale(${scale+(i%4)*.09})">${pine}</g>`);
 const bush=`<path d="M-20 96Q-19 12 47 33Q55-16 115 13Q144-21 187 44Q240 17 242 96Z"/>`;
 const fern=`<g class="qf-fern"><path fill="url(#qf-frond)" d="M0 0Q-52-27-44-76Q-7-66 0-18Q-7-88 38-102Q54-56 15-13Q44-65 81-37Q69-5 0 0"/>
  <path d="M-30-52L0 0M0 0L29-73M0 0L58-29" fill="none" stroke="#c3ed9159" stroke-width="4"/></g>`;
 const tree=`<path fill="url(#qf-trunk)" d="M-43-11H144Q116 67 110 147Q142 145 278 74Q252 148 116 192Q115 353 146 470Q157 525 217 544Q128 545 101 527Q28 565-24 551Z"/>
  <path d="M79 61Q21 205 84 425Q46 445 20 522L-14 528V0H84M78 499Q98 476 101 417Q96 479 151 529" fill="#743b353b"/>
  <path fill="#ffcd758c" d="M103 173Q90 293 131 453Q103 313 115 194Q162 181 203 146Z"/>
  <path d="M63 142Q42 240 65 283M77 311Q93 417 62 454M104 492Q124 522 156 525" stroke="#82443a44" stroke-width="9" fill="none" stroke-linecap="round"/>
  <g fill="#e99d50"><path d="M76 342Q49 316 17 346Q9 363 71 362"/><path d="M68 371Q42 355 33 373Q51 384 70 382"/></g>
  <g fill="#ffd978"><ellipse cx="44" cy="355" rx="27" ry="8"/><ellipse cx="53" cy="379" rx="18" ry="5"/></g>
  <g class="qf-bough">
   <path d="M-20 285Q73 311 69 222Q147 229 176 168Q239 183 261 132Q360 134 345 48Q409 29 437-27H-40Z" fill="url(#qf-canopy)"/>
   <path d="M-20 177Q45 216 73 142Q125 161 157 97Q205 126 234 58Q369 72 381-44H-30Z" fill="#79c961"/>
   ${times(13,i=>`<ellipse cx="${16+i*26}" cy="${170-i*13-(i%3)*19}" rx="${10+i%4*3}" ry="8" transform="rotate(${i%2?32:-32} ${16+i*26} ${170-i*13-(i%3)*19})" fill="${i%2?'#b8eb72':'#a8db56'}"/>`)}
  </g>
  <g transform="translate(68 550)">${fern}</g>`;
 const flower=(x,y,i)=>`<g transform="translate(${x} ${y}) scale(${.51+i%5*.15})"><g class="qf-bloom">
   <path fill="none" stroke="#359869" stroke-width="5" d="M0 0Q5-8 0-24"/>
   <path fill="#6cc145" d="M0 0Q-21-2-18-17Q0-14 0 0Q4-17 19-13Q17 2 0 0"/>
   <g transform="translate(0 -24)" fill="${['#fffde6','#ffac9b','#fff39b','#e7c4ff'][i%4]}">${times(5,k=>`<ellipse transform="rotate(${k*72})" cy="-8" rx="6.3" ry="8"/>`)}
   <circle r="6.3" fill="#ffb640"/></g></g></g>`;
 // Use fixed scattering so the same glade reappears on every page.
 const scatter=(i,n)=>Math.floor((Math.sin(i*35.792)*43758.5453%1+1)%1*n);
 const grass=times(72,i=>`<path transform="translate(${scatter(i,1000)} ${548+scatter(i+83,220)}) scale(${.45+i%6*.13})" fill="${i%3?'#459e5e59':'#ecffac90'}" d="M0 0Q-13-4-14-17L-3-5L1-23L6-6L17-16Q15-4 0 0"/>`);
 const mushrooms=`<g transform="translate(73 702) rotate(-9)"><g class="qf-bloom">
   <rect x="-14" y="-67" width="28" height="68" rx="14" fill="url(#qf-chest)"/>
   <path fill="url(#qf-red)" d="M-45-51C-35-124 29-123 45-51Q44-39 0-43Q-46-40-45-51"/>
   <g fill="#fff1c3"><circle cx="-21" cy="-71" r="8"/><circle cx="7" cy="-86" r="8"/><circle cx="25" cy="-63" r="6"/></g>
  </g></g>`;
 const backdrop=`<div class="qf-woods" aria-hidden="true">
 <svg viewBox="0 0 1000 780" preserveAspectRatio="none">
  <defs>${paints}
   ${linear('day','#67d9e0','#fffabe')}${linear('night','#232765','#b088c4')}
   ${linear('canopy','#9bd749','#188066')}${linear('trunk','#895048','#c88955')}
   ${linear('meadow','#cfec79','#65bc6a')}${linear('frond','#89da62','#137c68')}
   ${linear('lake','#92eff8','#269ebc')}
   <linearGradient id="qf-light" x2="0" y2="1"><stop stop-color="#ffffc8"/><stop offset=".85" stop-color="#fffbd6" stop-opacity="0"/></linearGradient>
  </defs>
  <path d="M0 0H1000V540H0Z" fill="url(#qf-day)"/>
  <g class="qf-twilight">
   <path d="M0 0H1000V540H0Z" fill="url(#qf-night)"/>
   ${times(58,i=>`<path d="M0-9Q1-1 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9" fill="#fffabc" transform="translate(${scatter(i+3,1000)} ${scatter(i+132,426)}) scale(${i%3*.28+.3})"/>`)}
  </g>
  <g class="qf-scenery">
   <path d="M-10 268Q163 142 452 335Q648 155 1005 201V562H-10Z" fill="#7ec9a7" opacity=".52"/>
   <g fill="#77c6a2">${pines(241,.84)}</g>
   <g fill="#55ac84">${pines(310,.74)}</g>
   <path d="M0 473Q270 392 592 489Q793 401 1000 454V583H0Z" fill="#9ad16a"/>
   ${times(7,i=>`<g transform="translate(${i*166-60} ${441-i*47%55})" fill="${i%2?'#58b975':'#6fc769'}">${bush}</g>`)}
   <path d="M-20 482Q177 443 521 500Q701 475 1020 484V806H-20Z" fill="url(#qf-meadow)"/>
   <path d="M-20 675Q234 642 463 689Q654 719 1020 644V806H-20Z" fill="#2e996444"/>
   <g class="qf-sunbeams" fill="url(#qf-light)" opacity=".24">
    <path d="M580 0H684L298 699H22M698 0H727L523 651H393M765 0H816L734 651H606"/>
   </g>
   ${tree}<g transform="translate(1000 -18) scale(-1.05 1.08)">${tree}</g>
   ${grass}
   <g class="qf-lake">
    <path d="M1078 510Q788 447 512 530Q270 592 441 667Q604 742 1000 703Z" fill="#e3f998" stroke="#81c36a" stroke-width="7"/>
    <path d="M1078 524Q786 463 511 547Q294 591 456 656Q636 718 1000 697Z" fill="url(#qf-lake)"/>
    <g fill="#d4ffff">${times(12,i=>`<ellipse class="qf-glint" cx="${505+scatter(i,468)}" cy="${554+scatter(i+31,112)}" rx="${12+i%4*9}" ry="3"/>`)}</g>
   </g>
   ${times(13,i=>flower(i*73+64,711+i*17%63,i))}
   ${times(9,i=>flower(i*104+55,524-scatter(22+i,29),i+3))}
   ${mushrooms}<g transform="translate(21 317) scale(.58)">${mushrooms}</g>
   ${times(5,i=>`<g transform="translate(${[14,157,800,910,1001][i]} ${805-i%2*23}) scale(${i%2?-1.1:1.4} ${1.24+i%3*.22})">${fern}</g>`)}
  </g>
 </svg>
 ${times(16,i=>`<i class="qf-mote" style="left:${scatter(i+8,98)}%;top:${24+scatter(i+1,68)}%;animation-delay:-${i*.68}s"></i>`)}
 </div>`;
 const lamps=svg(`<path d="M0 5Q500 144 1000 5" fill="none" stroke="#5e472f" stroke-width="4"/>
  ${times(3,i=>`<g>${times(4,k=>{
   const n=i*4+k, t=(n+.5)/12,x=Math.round(1000*t),y=Math.round(5+278*t*(1-t));
   return `<path d="M${x} ${y}v12" stroke="#fbe694" stroke-width="4"/><ellipse cx="${x}" cy="${y+17}" rx="9.5" ry="12" fill="${['#ffdd52','#ff9187','#a2fff0','#ffeeb3'][n%4]}"/>`;
  })}</g>`)}
  `,'0 0 1000 115');
 const coverLandscape=`<g fill="#4f977b">${times(7,i=>`<g transform="translate(${i*55} ${i%3*14}) scale(.34)">${pine}</g>`)}</g>
  <path fill="#89ca62" d="M0 67Q67 54 152 91Q245 56 300 76V110H0Z"/>
  <g transform="translate(89 82) scale(.57 .36)">${twig}</g>
  <path d="M0 37Q24 52 36 34Q74 44 78 0H0M300 36Q252 66 249 21Q215 30 198 0H300" fill="#3c996b"/>
  <path d="M45 58V25L70 21V49" stroke="#fff9a5" fill="none" stroke-width="6"/><g fill="#fff9a5"><ellipse cx="39" cy="58" rx="9" ry="6"/><ellipse cx="64" cy="49" rx="9" ry="6"/></g>`;
 return {actor,backdrop,pad,cloud,branch,note,lamps,coverLandscape,coverArt:owl(true)};
})();
