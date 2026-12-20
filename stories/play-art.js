'use strict';
// Scenery shared by the two Play-Along books.
window.PlayAlongArt=(()=>{
const backdrop=`<div class="sky" aria-hidden="true">
<svg class="cloud" viewBox="0 0 200 65"><path id="pa-fluff" d="M23 65a23 23 0 1 1 10-44q14-22 37-10C94-11 132 4 138 24q24-10 32 8c36-6 37 33 12 33Z" fill="#fff"/></svg>
<svg class="cloud far" viewBox="0 0 200 65"><use href="#pa-fluff"/></svg>
<svg viewBox="0 0 150 150" class="sun"><circle cx="75" cy="75" r="52" fill="#ffe172"/><circle cx="75" cy="75" r="65" fill="none" stroke="#ffea8a" stroke-width="11" stroke-dasharray="1 28.18" stroke-linecap="round"/><path d="M48 70q6-12 13 0M89 70q6-12 13 0M66 82q10 12 19 0" fill="none" stroke="#815536" stroke-width="5" stroke-linecap="round"/><g fill="#ff9c74"><ellipse cx="47" cy="83" rx="10" ry="6"/><ellipse cx="103" cy="83" rx="10" ry="6"/></g></svg>
<svg id="pa-meadow" viewBox="0 0 960 460" preserveAspectRatio="none"><defs>
<linearGradient id="pa-lawn" x2="0" y2="1"><stop stop-color="#b7e182"/><stop offset="1" stop-color="#71bc76"/></linearGradient>
<linearGradient id="pa-clay" x2="0.6" y2="1"><stop stop-color="#ffa878"/><stop offset="1" stop-color="#d76c4f"/></linearGradient>
<linearGradient id="pa-aqua" x2=".2" y2="1"><stop stop-color="#69e3e6"/><stop offset="1" stop-color="#20aab9"/></linearGradient></defs>
<path d="M-20 37Q150-32 473 68Q790-39 986 8V460H-20Z" fill="#cae99b"/>
<path d="M-15 161Q334 44 985 67V460H-15Z" fill="#90cf77"/>
<path d="M-20 139Q383 70 980 171V462H-20Z" fill="url(#pa-lawn)"/>
<path d="M-5 301Q139 268 299 302T625 323Q835 245 980 268V470H-20Z" fill="#65ae7166"/>
<g id="pa-grass"></g></svg>
</div>`;
const pot=`<div id="pa-pot" aria-hidden="true">
<div id="pa-plant"><svg viewBox="0 0 150 130"><path d="M75 125Q87 71 75 7" fill="none" stroke="#44915c" stroke-width="10" stroke-linecap="round"/><path d="M80 84Q22 80 19 41Q77 38 80 84" fill="#59b960"/><path d="M79 65Q79 28 130 32Q128 64 79 65" fill="#3d9d64"/></svg><div id="pa-bloom"><svg viewBox="0 0 100 100"><ellipse cx="50" cy="47" rx="33" ry="42" fill="#ff8fa4"/><path fill="#489760" d="M15 48Q50 52 50 86Q66 47 85 48Q84 92 50 93Q15 92 15 48"/></svg></div></div>
<svg viewBox="0 0 200 142"><path fill="url(#pa-clay)" d="M16 24h168l-19 99q-3 13-16 13H51q-14 0-17-13Z"/><path fill="#ac5c42" opacity=".45" d="M17 40h166l-4 21Q95 70 21 61Z"/><rect x="2" y="4" width="196" height="48" rx="15" fill="#ffac78"/><ellipse cx="100" cy="21" rx="89" ry="16" fill="#8c5439"/><ellipse cx="100" cy="25" rx="77" ry="10" fill="#69432e"/><g class="noseed"><path d="M84 27Q78-6 106-11Q130 5 115 27Z" fill="#e1a761" stroke="#955739" stroke-width="3"/><circle cx="95" cy="12" r="3" fill="#604532"/><circle cx="108" cy="12" r="3" fill="#604532"/></g><path d="M51 88q8 10 16 0t16 0t16 0t16 0t16 0t16 0" stroke="#ffca98" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg></div>`;
const can=`<svg viewBox="0 0 200 160"><path d="M140 53C185 6 217 104 154 110" fill="none" stroke="#1597aa" stroke-width="16"/><path d="M77 88L27 51 17 67 76 137" fill="#24abba"/><path d="M6 69l20-34q17 6 13 23L27 76Q13 82 6 69Z" fill="#5bdae4" stroke="#04879b" stroke-width="4"/><path d="M85 53C80 0 147-6 144 58" fill="none" stroke="#289fad" stroke-width="14"/><path d="M60 44h102v89q0 12-12 12H73q-13 0-13-12Z" fill="url(#pa-aqua)" stroke="#16899c" stroke-width="4"/><ellipse cx="111" cy="45" rx="50" ry="9" fill="#137c91" stroke="#8af0ed" stroke-width="5"/><path d="M110 65C105 78 90 93 90 104a21 21 0 0 0 42 0Q132 93 110 65" fill="white"/><path d="M99 105q0 7 8 9" stroke="#8ae6ea" fill="none" stroke-width="5" stroke-linecap="round"/></svg>`;
const finger=`<svg class="pa-finger" viewBox="0 0 76 91" aria-hidden="true"><path fill="white" stroke="#156374" stroke-width="4.5" stroke-linejoin="round" d="M25 46V12C25 1 40 1 40 12V32Q49 24 54 35Q64 32 66 42Q74 41 73 53L70 72Q66 87 47 87Q30 87 23 75L6 54C0 44 12 38 25 54Z"/></svg>`;
const speaker=`<svg viewBox="0 0 32 32"><g stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M3 12h5l8-7v22l-8-7H3z" fill="currentColor"/><path class="waves" d="M21 11q5 5 0 10M25 6q10 10 0 20"/><path class="slash" d="M21 12l8 8m0-8-8 8"/></g></svg>`;
const toneColors={yellow:['#ffdf3b','#eda620'],red:['#ff6357','#d63636'],blue:['#56b9ff','#3475ec'],green:['#95e06a','#189457'],pink:['#ff96b4','#e84880']};
function flower(key,open=false){
 const [a,b]=toneColors[key];let p='';
 for(let i=0;i<8;i++)p+='<ellipse cx="60" cy="29" rx="17" ry="25" fill="'+a+'" stroke="'+b+'" stroke-width="3.5" transform="rotate('+45*i+' 60 60)"/>';
 return '<svg viewBox="0 0 120 120" aria-hidden="true"><g>'+p+'</g><circle cx="60" cy="60" r="28" fill="#fff2bb" stroke="'+b+'" stroke-width="3"/><g class="petal-eyes" fill="#614333"><ellipse cx="49" cy="56" rx="3.9" ry="5.5"/><ellipse cx="71" cy="56" rx="3.9" ry="5.5"/></g><path d="M53 67q7 9 14 0" fill="none" stroke="#6c4737" stroke-width="4" stroke-linecap="round"/><path d="M42 64h3m30 0h3" stroke="#ff9c87" stroke-width="6" stroke-linecap="round"/>'+(open?'':'<g class="petal-check"><circle cx="94" cy="93" r="16" fill="#147458" stroke="white" stroke-width="3"/><path stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M87 93l5 5 9-11"/></g>')+'</svg>'
}
const stem=key=>'<svg class="stalk" viewBox="0 0 120 115" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="60" cy="105" rx="48" ry="6" fill="#145e4036"/><path d="M60 103Q70 56 60 3" fill="none" stroke="#258454" stroke-width="9" stroke-linecap="round"/><path d="M62 93Q13 88 10 54Q52 51 62 93" fill="#368d4a"/><path d="M63 76Q65 39 111 38Q108 76 63 76" fill="#238455"/></svg><span class="petals">'+flower(key)+'</span>';
const spark='<svg viewBox="0 0 40 40"><path fill="#fff7b0" stroke="white" stroke-width="2" d="M20 0Q21 18 40 20Q22 22 20 40Q18 23 0 20Q18 17 20 0"/></svg>';
const drop='<svg viewBox="0 0 32 42"><path fill="#43bdfa" stroke="white" stroke-width="2" d="M16 2C13 9 2 19 2 27a14 14 0 0 0 28 0C30 19 19 9 16 2Z"/><path d="M8 25q-1 8 5 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
function grass(){
 let s='';
 for(let i=1;i<55;i++){
  const x=(177*i+49+i*i*119)%951,y=193+(131*i+i*i*39)%255,scale=.45+(i%3)*.19;
  s+='<g transform="translate('+x+' '+y+') scale('+scale+')" fill="'+(i%4===0?'#ffef9d':'#559d58')+'" opacity=".62">'+(i%4===0?'<circle r="5"/>':'<path d="M0 0Q-15 0-18-11Q-2-5 0 0M1 0Q0-14 11-20Q10-4 1 0"/>')+'</g>'
 }
 return s;
}
return {backdrop:backdrop.replace('<g id="pa-grass"></g>',grass()),pot,can,finger,speaker,toneColors,flower,stem,spark,drop};
})();
