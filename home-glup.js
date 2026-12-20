// Glup's Moonlight Wish lines, sampled in the same 40 ms windows as the welcome.
const storySpeech={
 light:'00016fcbbaa87a5988bdcc9911000000000acb9dffdf738ffa77986',
 forest:'000110bfff91dffa2111110000009fffa11febad7fec5db5777b753346a80',
 hill:'0009cc6cfc1dff98fffff18ffeff6ffa11affffffe710019fdc36fff411ccecbd9501200',
 home:'0008ffffffffffdd7efc48d91bfb2104feeecba9774100004ffb20fffdda7fffcffaffcffdefdbbb9aa5320',
};
// The waving pose occupies the bottom-left 418px square of the playroom atlas.
function animateHomeGlup(button, clip, sceneId, speech, pose) {
 const canvas=button.querySelector('canvas'), ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const atlas=new Image();
 atlas.src='assets/playroom-atlas.png';
 let frame, stopped=false, start=performance.now()-(sceneId?0:2300);
 const drawPose=pose?.create(button,ctx,sceneId,{part,patch,feature});
 const dancing=sceneId==='dance'||sceneId==='splash';
 const walking=['forest','hill','hide','thirst'].includes(sceneId);
 const lookingUp=['lake','moon','home','goodnight','sneeze','listen','shower','bloom'].includes(sceneId);
 const curious=sceneId==='light'||sceneId==='lost'||sceneId==='drop';
 // RMS of glup-welcome.mp3 sampled every 40 ms, quantized to 4 bits.
 const levels=Array.from(sceneId ? (speech||storySpeech[sceneId]||'') : '8bcb8753210000bdb9767525aca850110002c9ca87600001accbabdaa9226558dcb686ba876531000000001389763ba6caa3ec7300089acbb1101dfa87432100',x=>parseInt(x,16)/15);
 function drawAtlas(){ctx.drawImage(atlas,pose?.atlasX||0,836,418,418,0,0,418,418);}
 function part(path){
  ctx.save();ctx.clip(path);drawAtlas();ctx.restore();
 }
 const hand=new Path2D('M40 158 L94 151 Q99 156 107 175 Q123 166 131 182 C133 194 119 200 125 211 Q143 240 132 253 Q111 258 80 242 L40 214Z');
 const feet=new Path2D('M110 275 Q211 304 304 265 L340 370 H110Z');
 const body=new Path2D('M68 0 H400 V305 H315 V262 Q278 303 214 302 Q149 302 104 248 L102 211 L94 159 Z');
 function patch(x,y,w,h,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,.73,0,0,1);
  g.addColorStop(0,color);g.addColorStop(1,color+'00');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function feature(x,y,w,h,scale){
  ctx.save();ctx.translate(x,y);ctx.scale(1,scale);ctx.translate(-x,-y);
  const path=new Path2D();path.ellipse(x,y,w,h,0,0,Math.PI*2);
  part(path);ctx.restore();
 }
 // Lift alternate feet while keeping the upper edge tucked under the body.
 function step(x,lift){
  ctx.save();
  ctx.translate(0,-12*lift);
  ctx.beginPath();ctx.rect(x,270,110,104);ctx.clip();
  part(feet);ctx.restore();
 }
 function draw(now){
  if(stopped||!button.isConnected)return;
  const t=(now-start)/1000, talking=clip&&!clip.paused&&!clip.ended;
  const pos=clip ? clip.currentTime*25 : 0, i=Math.floor(pos);
  const level=(levels[i]||0)*(1-pos+i)+(levels[i+1]||0)*(pos-i);
  const blink=Math.max(0,1-Math.abs((t+1.8)%3.65-3.3)/.135);
  ctx.clearRect(0,0,418,418);
  if(drawPose)drawPose(t,blink,talking?level:null,false);
  else drawStandard(t,blink,talking,level);
  frame=requestAnimationFrame(draw);
 }
 function drawStandard(t,blink,talking,level){
  const stride=dancing ? Math.sin(t*7) : walking&&t<4 ? Math.sin(t*Math.PI*2) : 0;
  const sway=Math.sin(t*2.4);
  const lean=dancing ? .115*Math.sin(t*7) : curious ? .10+.095*sway : lookingUp ? -.085+.055*sway : .075*stride;
  const nod=sceneId ? .03*sway+.045*Math.abs(stride) : 0;
  const greeting=dancing||sceneId==='bloom'||sceneId==='goodnight'||sceneId==='home';
  const wave=sceneId
   ? (greeting ? .6+.4*Math.cos(t*2) : .32)*Math.sin(t*(greeting?9:5))
   : Math.min(1,Math.max(0,2.2-t))*Math.sin(t*10);
  if(stride){
   step(110,Math.max(0,stride));
   step(220,Math.max(0,-stride));
  }else part(feet);
  ctx.save();ctx.translate(211,296);
  ctx.rotate(lean+.024*Math.sin(t*2)+.035*wave);
  ctx.scale(1, .967-nod+.009*Math.sin(t*2.7)+(talking ? .008*Math.sin(t*6) : 0));
  ctx.translate(-211,-296);
  part(body);
  // Fill behind the raised hand as it swings away from the cheek.
  patch(117,207,32,51,'#efb640');
  if(blink>0){
   for(const [x,y] of [[176,166],[276,153]]){
    patch(x,y,36,36,'#ffe082');
    if(blink<.8)feature(x,y,29,30,1-blink);
    else{
     ctx.beginPath();ctx.moveTo(x-19,y+5);ctx.quadraticCurveTo(x,y-13,x+18,y+2);
     ctx.strokeStyle='#623312';ctx.lineCap='round';ctx.lineWidth=5;ctx.stroke();
    }
   }
  }
  if(talking){
   patch(232,204,40,30,'#ffdf79');
   patch(253,194,15,16,'#ffdf79');
   if(level<.09){
    ctx.beginPath();ctx.moveTo(211,197);ctx.quadraticCurveTo(231,207,254,193);
    ctx.strokeStyle='#613012';ctx.lineWidth=4;ctx.lineCap='round';ctx.stroke();
   }else feature(232,198,31,27,.12+Math.min(1,level*1.42));
  }
  ctx.translate(124,240);ctx.rotate(.23*wave+.035*Math.sin(t*3));ctx.translate(-124,-240);
  part(hand);ctx.restore();
 }
 function refresh(){
  cancelAnimationFrame(frame);
  if(stopped||!button.isConnected||!atlas.naturalWidth)return;
  if(reduced.matches){
   ctx.clearRect(0,0,418,418);
   if(drawPose)drawPose(0,0,null,true);
   else drawAtlas();
  }
  else draw(performance.now());
  canvas.style.background='none';
  if(sceneId)button.style.backgroundImage='none';
 }
 atlas.onload=refresh;
 reduced.addEventListener('change',refresh);
 return {
  ready:atlas.decode().catch(()=>{}),
  speak(audio){clip=audio;},
  wave(){start=performance.now();},
  stop(){stopped=true;cancelAnimationFrame(frame);reduced.removeEventListener('change',refresh);}
 };
}

// Anchor the jump at Glup's feet. The last 15% of the atlas cell is transparent.
function jumpIntoClassroom(button){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const box=button.getBoundingClientRect();
 const card=document.querySelector('.home-level:last-child').getBoundingClientRect();
 const feet=box.top+box.height*.85;
 const sideBySide=card.top<feet;
 const dx=(sideBySide ? card.left+card.width*.5 : card.right-Math.min(card.width*.41,box.width*.62))-box.left-box.width/2;
 const dy=sideBySide ? card.top-feet : card.top-feet;
 const height=sideBySide ? box.height*.22 : Math.min(box.height*.46,box.top*.72);
 const pose=(offset,x,y,angle,sx,sy)=>({
  offset,transform:`translate(${x}px,${y}px) rotate(${angle}deg) scale(${sx},${sy})`
 });
 const frames=[pose(0,dx,dy,4,.82,.82),pose(.23,dx,dy,4,.82,.82),
  pose(.35,dx,dy,-7,.94,.65)];
 // Uniform horizontal motion and a parabolic arc, then a soft landing.
 for(let i=0;i<=32;i++){
  const t=i/32, scale=.83+.17*t;
  frames.push(pose(.41+.43*t,dx*(1-t),dy*(1-t)+4*(height+dy*.46)*t*(t-1),
   -11+15*t,scale,scale+.11*(1-t)));
 }
 frames.push(pose(.89,0,0,1,1.11,.83),pose(.955,0,0,-1,.98,1.035),pose(1,0,0,0,1,1));
 return button.animate(frames,{duration:1240});
}
