'use strict';

// Use the jumping pose in the bottom middle cell. Work in its 418px coordinates.
window.RedBalloonStory.art.glupPose={
 atlasX:418,
 create(button,ctx,sceneId,{part,patch,feature}){
  const pair=button.closest('.sky-pair'), tether=pair.querySelector('.sky-tether');
  const gripX=62, gripY=114;
  pair.style.setProperty('--grip-x',gripX/418*100+'%');
  pair.style.setProperty('--grip-y',gripY/418*100+'%');
  const head=new Path2D('M102 0H358V81L318 118Q327 186 314 224L293 267C248 309 161 304 121 266L95 218Q94 175 104 135L112 99Z');
  const arm=new Path2D('M323 113H407V231H344Q316 225 318 196L323 155Z');
  const leftFoot=new Path2D('M88 300Q146 264 169 277Q185 286 181 318V370H88Z');
  const rightFoot=new Path2D('M221 314Q221 274 246 277Q264 277 315 303V370H221Z');
  const {sin,cos,PI}=Math;
  function pivot(x,y,angle,shape){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
   part(shape);ctx.restore();
  }
  function roundedJoint(x,y,w,h,angle){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w,h);
   const gold=ctx.createRadialGradient(-.25,-.45,.09,0,0,1);
   gold.addColorStop(0,'#fff4ac');gold.addColorStop(.54,'#ffdb65');
   gold.addColorStop(.85,'#f6b839');gold.addColorStop(1,'#d78a27');
   ctx.fillStyle=gold;ctx.beginPath();ctx.arc(0,0,1,0,2*PI);ctx.fill();ctx.restore();
  }
  function grip(t,angle,stretch){
   ctx.save();ctx.translate(gripX,gripY);ctx.rotate(-angle*.8);
   // Thread the loose end out below the fingers. Only this end flutters.
   ctx.beginPath();ctx.moveTo(0,5);
   ctx.bezierCurveTo(-2,55,-46+9*sin(t*3),48,-36+12*sin(t*3-1),89+4*sin(t*4));
   ctx.lineCap='round';ctx.lineWidth=8;ctx.strokeStyle='#ffeed5';ctx.stroke();
   ctx.lineWidth=5;ctx.strokeStyle='#a72d47';ctx.stroke();
   ctx.scale(1+.04*stretch,1-.05*stretch);
   roundedJoint(-3,1,33,32,0);
   roundedJoint(-9,-18,22,13,-.12);
   roundedJoint(-11,0,24,13,0);
   roundedJoint(-8,17,20,12,.12);
   roundedJoint(16,-6,13,23,-.58);
   ctx.restore();
  }
  function reach(x,y,bend){
   const gold=ctx.createLinearGradient(gripX-18,gripY+51,gripX+35,gripY+29);
   gold.addColorStop(0,'#df9228');gold.addColorStop(.48,'#ffe17b');gold.addColorStop(1,'#e69e27');
   ctx.beginPath();ctx.moveTo(gripX,gripY+5);
   ctx.quadraticCurveTo(gripX-bend,y-32,x,y);
   ctx.strokeStyle=gold;ctx.lineCap='round';ctx.lineWidth=45;ctx.stroke();
  }
  function face(blink,level){
   if(blink>0){
    for(const [x,y] of [[161,149],[259,159]]){
     patch(x,y,36,37,'#ffe07a');
     if(blink<.8)feature(x,y,26,27,1-blink);
     else{
      ctx.beginPath();ctx.moveTo(x-17,y+3);ctx.quadraticCurveTo(x,y-11,x+17,y+4);
      ctx.strokeStyle='#603014';ctx.lineWidth=5;ctx.stroke();
     }
    }
   }
   if(level===null)return;
   patch(206,200,43,35,'#ffdc70');
   patch(186,186,14,17,'#ffdc70');
   patch(228,189,14,17,'#ffdc70');
   if(level<.09){
    ctx.beginPath();ctx.moveTo(183,190);ctx.quadraticCurveTo(205,203,230,194);
    ctx.strokeStyle='#643113';ctx.lineWidth=4;ctx.stroke();
   }else feature(207,198,34,29,.12+Math.min(.96,level*1.35));
  }
  function ease(t,from,to){
   const u=Math.max(0,Math.min(1,(t-from)/(to-from)));
   return u*u*(3-2*u);
  }
  return (t,blink,level,still)=>{
   // Follow the words "tug", "up" and "landed" on the first and last pages.
   let lift=1, squash=0;
   if(sceneId==='string'){
    const tug=ease(t,.75,1.45)-ease(t,1.45,2.07);
    lift=still?1:.22*tug+ease(t,2.78,4.46);
    squash=.07*(ease(t,2.28,2.75)-ease(t,2.75,3.2));
   }else if(sceneId==='landing'){
    lift=still?0:1-ease(t,.85,2.22)+.22*(ease(t,2.22,2.65)-ease(t,2.65,3.2));
    squash=.1*(ease(t,2.03,2.23)-ease(t,2.23,2.59));
   }
   if(sceneId==='string'||sceneId==='landing')pair.parentElement.style.setProperty('--lift',lift);
   // The balloon leads. Glup swings from the fist a fraction of a beat later.
   const phase=t*1.85, pull=sin(phase), trail=sin(phase-.87);
   const angle=lift*(.28+.24*trail+.04*sin(t*3.7));
   tether.style.rotate=(.06+.17*pull+.025*sin(t*3.1))+'rad';
   button.style.rotate=angle+'rad';
   pair.style.translate='0 '+lift*(2.25*cos(phase-.48)-.9*sin(t*2.7))+'cqh';

   const tilt=-angle*.48+.055*sin(phase-1.36)-.025;
   const x=208+3*lift+4*pull, y=199+lift*(16+7*cos(phase-.95))+squash*148;
   const scaleY=.96-squash+.012*sin(t*3);
   const shoulderX=x-91*cos(tilt)-4*sin(tilt), shoulderY=y-91*sin(tilt)+4*cos(tilt);
   reach(shoulderX,shoulderY,16-17*lift);
   ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(.96,scaleY);ctx.translate(-208,-190);
   // Let the feet kick out in turn. Settle both soles back on the grass.
   const kick=sin(t*4.15-.6);
   pivot(155,286,-.31+lift*(.41+.52*kick),leftFoot);
   pivot(246,286,.29+lift*(-.49-.46*sin(t*4.15-1.76)),rightFoot);
   const wave=level===null?0:.21*sin(t*9);
   roundedJoint(315,193,29,26,0);
   pivot(310,193,.85*(1-lift)+.17+.36*sin(phase-1.4)+wave,arm);
   part(head);
   face(blink,level);
   ctx.restore();
   grip(t,angle,lift*(1+trail)*.5);
  };
 }
};
