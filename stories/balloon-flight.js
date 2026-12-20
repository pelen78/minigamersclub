'use strict';

// The cord, the CSS pivot and the centre of the closed hand share one anchor.
window.RedBalloonStory.art.flight=function(button,id,ease){
 const {sin,cos}=Math;
 const pair=button.closest('.sky-pair'), tether=pair.querySelector('.sky-tether');
 const gripX=62,gripY=114;
 pair.style.setProperty('--grip-x',gripX/418*100+'%');
 pair.style.setProperty('--grip-y',gripY/418*100+'%');

 return (t,clock,still,pose)=>{
  // Follow the words "tug", "up" and "landed" on the narration clock.
  let lift=1,squash=0;
  if(id==='string'){
   const tug=ease(t,.75,1.45)-ease(t,1.45,2.07);
   lift=still?1:.22*tug+ease(t,2.78,4.46);
   squash=.07*(ease(t,2.28,2.75)-ease(t,2.75,3.2));
  }else if(id==='landing'){
   lift=still?0:1-ease(t,.85,2.22)+.22*(ease(t,2.22,2.65)-ease(t,2.65,3.2));
   squash=.1*(ease(t,2.03,2.23)-ease(t,2.23,2.59));
  }
  if(id==='string'||id==='landing')pair.parentElement.style.setProperty('--lift',lift);
  // The balloon leads. Glup swings from the fist a fraction of a beat later.
  const phase=clock*1.85,pull=sin(phase),trail=sin(phase-.87);
  const angle=lift*(.28+.24*trail+.04*sin(clock*3.7));
  tether.style.rotate=(.06+.17*pull+.025*sin(clock*3.1))+'rad';
  button.style.rotate=angle+'rad';
  pair.style.translate='0 '+lift*(2.25*cos(phase-.48)-.9*sin(clock*2.7))+'cqh';
  return {gripX,gripY,angle,lift,
   tilt:Math.max(-.34,Math.min(.135,-angle*.43+.04*sin(phase-1.36)+pose.tilt)),
   x:208+3*lift+4*pull,y:192+lift*(15+7*cos(phase-.95))+squash*152+pose.dip,
   scaleY:1-squash+.011*sin(clock*3)};
 };
};
