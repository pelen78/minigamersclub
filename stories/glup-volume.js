'use strict';

// Orthographic renderer for the three read-alongs. All poses share a
// 418-unit stage. Positive z points toward the reader.
function createGlupVolume(canvas){
 const {min,max,sin,cos,sqrt,PI}=Math;
 const size=418, count=size*size, cx=209, cy=185, radius=111;
 const screen=canvas.getContext('2d');
 const surface=document.createElement('canvas');
 surface.width=surface.height=size;
 const buffer=surface.getContext('2d');
 const frame=buffer.createImageData(size,size), pixels=frame.data;
 const depth=new Float32Array(count), skin=new Float32Array(count);
 const coverage=new Uint8ClampedArray(count);
 const grain=new Float32Array(count);
 // Fixed, fine grain so the highlights retain Glup's velvety finish.
 for(let i=0;i<count;i++)grain[i]=(Math.random()+Math.random()-1)*8;
 for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
  const r=radius*radius-x*x-y*y;
  if(r>0)skin[(y+cy)*size+x+cx]=sqrt(r);
 }

 // Intersect parallel rays with a tapered capsule. Smoothly join adjacent
 // surfaces before computing the normals, including across wrists and fingers.
 function bone(a,b,blend=7){
  const [x,y,z,r]=a, dx=b[0]-x,dy=b[1]-y,dz=b[2]-z,dr=b[3]-r;
  const x0=max(1,Math.floor(min(x-r,b[0]-b[3]))),x1=min(size-1,max(x+r,b[0]+b[3]));
  const y0=max(1,Math.floor(min(y-r,b[1]-b[3]))),y1=min(size-1,max(y+r,b[1]+b[3]));
  // A joint pointing at the camera can project wholly inside its neighbour.
  // Keep both end caps, even when the nearer one has the smaller radius.
  const k=dx*dx+dy*dy-dr*dr;
  if(k<=0&&a!==b){
   bone(a,a,blend);bone(b,b,blend);return;
  }
  const inv=k>0?1/k:0;
  const slope=k>0?dz/sqrt(k*(k+dz*dz)):0;
  for(let v=y0;v<y1;v++){
   const py=v-y,row=v*size;
   for(let u=x0;u<x1;u++){
    const px=u-x, p=px*dx+py*dy+r*dr, q=r*r-px*px-py*py;
    const height=q+p*p*inv;
    if(height<=0)continue;
    const t=min(1,max(0,p*inv+slope*sqrt(height)));
    const d=q+t*(2*p-k*t);
    if(d<=0)continue;
    const i=row+u,front=z+t*dz+sqrt(d),back=depth[i];
    coverage[i]=max(coverage[i],d*128/(r+t*dr));
    const join=max(0,blend-Math.abs(front-back));
    depth[i]=max(front,back)+(join>0?join*join/(4*blend):0);
   }
  }
 }
 function ball(x,y,z,r){
  const center=[x,y,z,r];
  bone(center,center);
 }
 // Sweep a rounded arm through the bend instead of joining straight pieces
 // at a corner. The radius depends on position along the arm, never on how
 // far the hand travels or how much of the forearm faces the camera.
 function roundedArm(shoulder,bend,palm){
  let prev=shoulder;
  for(let i=1;i<=10;i++){
   const t=i/10,u=1-t,a=u*u*u,b=3*u*t,c=t*t*t;
   const point=[
    a*shoulder[0]+b*bend[0]+c*palm[0],
    a*shoulder[1]+b*bend[1]+c*palm[1],
    a*shoulder[2]+b*bend[2]+c*palm[2],
    a*shoulder[3]+b*24+c*palm[3]
   ];
   // Adjacent sections already share a tangent ball. Blending them again
   // would add a raised ring at each join.
   bone(prev,point,0);
   prev=point;
  }
 }
 function arm(side,hand,breath){
  // Each pose moves the elbow and palm in space. The wrist follows both
  // and the three fingers curl together as the palm turns toward the cheek.
  const [ex,ey,ez,hx,hy,hz,turn,spread,extension]=hand;
  const point=(x,y,z,r=24)=>[cx+side*x,cy+y,z,r];
  const lift=min(1,max(0,(36-hy)/85));
  const shoulder=point(89,26-lift*38,10,27);
  const a=turn+breath*.024, c=cos(a),s=sin(a);
  const joint=(x,y,z,r)=>point(hx+c*x-s*y,hy+s*x+c*y+breath*1.65,hz+z,r);
  roundedArm(shoulder,point(ex,ey,ez),joint(0,0,0,24));
  for(let j=-1;j<=1;j++){
   const length=23+spread*9-5*j*j+extension*(j===-1?21:-11);
   const finger=joint(length,j*(13+spread*8),4-5*spread+extension*7,10.5);
   bone(joint(9,j*12,0,12),finger,7);
  }
  // Roll the thumb inwards as the hand drops, curling it into the palm
  // on the way down. Keep the pointing hand open around the index finger.
  const roll=max(-1,min(1,1.45*(c-s)));
  const thumb=(roll+(1-roll)*extension)*min(1,hx/58);
  bone(joint(-2,-12*thumb,3,12),joint(8,-27*thumb,8,10.6),8);
 }
 function holdBalloon(f){
  // Invert the body's translation, rotation and breathing. The hand stays
  // on the cord while the shoulder, elbow and legs follow the pendulum.
  const dx=f.gripX-f.x,dy=f.gripY-f.y,c=cos(f.tilt),s=sin(f.tilt);
  const x=cx+(dx*c+dy*s)/.97,y=cy+(dy*c-dx*s)/f.scaleY;
  const bend=[(cx-114+x)/2-20+f.lift*8,(cy+y)/2+12,40];
  roundedArm([cx-89,cy-7,12,27],bend,[x,y,57,27]);
  const angle=-f.angle*.8-f.tilt;
  const finger=(u,v,z,r)=>[x+cos(angle)*u-sin(angle)*v,y+sin(angle)*u+cos(angle)*v,z,r];
  for(let i=-1;i<=1;i++){
   bone(finger(-15,i*15,66,11),finger(5-3*i*i,i*15,77,10),5);
  }
  bone(finger(17,4,70,12),finger(8,-10,83,10),5);
 }
 function looseCord(f,clock){
  screen.save();screen.translate(f.gripX,f.gripY);screen.rotate(-f.angle*.8);
  screen.beginPath();screen.moveTo(0,3);
  screen.bezierCurveTo(-2,55,-46+9*sin(clock*3),48,-36+12*sin(clock*3-1),89+4*sin(clock*4));
  screen.lineCap='round';screen.lineWidth=8;screen.strokeStyle='#ffeed5';screen.stroke();
  screen.lineWidth=5;screen.strokeStyle='#a72d47';screen.stroke();
  screen.restore();
 }

 // Paint the expression in facial coordinates. The renderer maps this onto
 // the curved surface as Glup turns and resolves occlusion with the same depth.
 const map=document.createElement('canvas');
 map.width=map.height=224;
 const pen=map.getContext('2d',{willReadFrequently:true});
 pen.translate(112,112);
 function oval(x,y,w,h,color){
  pen.fillStyle=color;pen.beginPath();pen.ellipse(x,y,w,h,0,0,2*PI);pen.fill();
 }
 function eyes(side,p){
  const open=1-p.blink;
  pen.save();pen.translate(side*47,-22);
  const y=-45-p.wow*7,lean=side*p.care*7;
  pen.lineCap='round';
  pen.beginPath();pen.moveTo(-13,y-lean);
  pen.quadraticCurveTo(0,y-10+8*p.care,13,y+lean);
  pen.strokeStyle='#ae6624';pen.lineWidth=5;pen.stroke();
  const h=26*open*(1+.065*p.wow);
  pen.translate(0,(1-open)*4);
  if(h>1){
   pen.save();
   const white=pen.createRadialGradient(0,0,12,0,0,27);
   white.addColorStop(0,'#fffffa');white.addColorStop(.74,'#f8eee1');white.addColorStop(1,'#d38b49');
   oval(0,0,24,h,white);pen.clip();
   pen.translate(p.lookX*5-side*1.4,p.lookY*4+1);
   pen.scale(1-.1*p.wow,1-.1*p.wow);
   const iris=pen.createLinearGradient(0,-18,0,20);
   iris.addColorStop(0,'#231419');iris.addColorStop(.52,'#482315');iris.addColorStop(.95,'#985128');
   oval(0,0,19.5,21,'#4c2415');oval(0,0,18,20,iris);
   oval(0,-1,13,15,'#2a1614');oval(7,-9,5.3,5.3,'#fff');oval(-7,8,2,2,'#ffdaac');
   pen.restore();
  }
  pen.beginPath();pen.moveTo(-23,-3*open);
  pen.bezierCurveTo(-18,-h*1.24-10*p.blink,15,-h*1.26-10*p.blink,23,-4*open);
  pen.strokeStyle='#542411';pen.lineWidth=3.3+2*p.blink;pen.stroke();
  pen.restore();
 }
 function expression(p){
  pen.clearRect(-112,-112,224,224);
  eyes(-1,p);eyes(1,p);
  const w=22+p.open*7-13*p.wow, smile=10*(1-p.wow)-17*p.care;
  const top=15+smile*.28, gap=p.open*(34-5*p.wow);
  pen.save();pen.translate(0,top);
  const corner=gap*.28;
  pen.beginPath();pen.moveTo(-w,corner);
  pen.bezierCurveTo(-w,-gap*.64+smile,w,-gap*.64+smile,w,corner);
  pen.bezierCurveTo(w,gap*1.17+smile,-w,gap*1.17+smile,-w,corner);
  pen.closePath();pen.fillStyle='#52190d';pen.fill();
  pen.strokeStyle='#572210';pen.lineWidth=3.5;pen.stroke();pen.clip();
  const tongue=pen.createLinearGradient(0,gap*.15,0,gap*.8);
  tongue.addColorStop(0,'#be3c36');tongue.addColorStop(1,'#ff9782');
  oval(0,gap*.84+smile*.75,w*.77,gap*.43+.1,tongue);
  pen.restore();
  const tex=pen.getImageData(0,0,224,224).data;
  for(let i=0;i<tex.length;i+=4){
   if(tex[i+3]===0||tex[i+3]===255)continue;
   const a=tex[i+3]/255;
   tex[i]*=a;tex[i+1]*=a;tex[i+2]*=a;
  }
  return tex;
 }
 function gradient(before,z,after){
  const a=z-before,b=after-z;
  if(Math.abs(a)>5)return Math.abs(b)>5?0:b;
  return Math.abs(b)>5?a:(a+b)*.5;
 }
 function light(p){
  const face=expression(p),ca=cos(p.yaw),sa=sin(p.yaw),cb=cos(p.pitch),sb=sin(p.pitch);
  for(let y=1;y<size-1;y++){
   const row=y*size;
   for(let x=1;x<size-1;x++){
    const i=row+x,z=depth[i],j=i*4;
    if(z<-500){pixels[j+3]=0;continue;}
    const dx=gradient(depth[i-1],z,depth[i+1]),dy=gradient(depth[i-size],z,depth[i+size]);
    const nz=1/sqrt(1+dx*dx+dy*dy);
    const diffuse=(.26*dx+.59*dy+.76)*nz;
    const shade=min(1,max(0,.38+.62*diffuse));
    // Soft contact shadows where a hand, lock of hair or chin blocks light.
    let shadow=0;
    for(let step=4;step<=16&&step<y;step+=6){
     const top=i-step*size;
     shadow+=min(1,max(0,(depth[top]-z-step)/23))
       +min(1,max(0,(depth[top-step]-z-step*1.35)/28))
       +min(1,max(0,(depth[top+step]-z-step*1.35)/28));
    }
    const grainLight=grain[i]-shadow*4.1;
    const rim=(1-nz)**3*(.65+dy*nz*.35);
    let r=188+100*shade+grainLight+51*rim,g=106+123*shade+grainLight+70*rim,b=14+99*shade*shade+grainLight*.7+91*rim;
    if(skin[i]===z){
     // Inverse rotation maps each visible point back into the face material.
     const u=ca*(x-cx)-sa*z, v=cb*(y-cy)+sb*(sa*(x-cx)+ca*z);
     const cheek=max(0,1-((Math.abs(u)-69)**2/520+(v-18)**2/348));
     g-=cheek*56;b+=cheek*9;
     // Filter in premultiplied colour space for smooth subpixel eye movement.
     const tx=Math.floor(u),ty=Math.floor(v),k=((112+ty)*224+112+tx)*4;
     if(face[k+3]||face[k+7]||face[k+899]||face[k+903]){
      const fx=u-tx,fy=v-ty;
      const a=(1-fx)*(1-fy),b1=fx*(1-fy),c=(1-fx)*fy,d=fx*fy;
      const sample=i=>face[i]*a+face[i+4]*b1+face[i+896]*c+face[i+900]*d;
      const base=1-sample(k+3)/255;
      r=r*base+sample(k);g=g*base+sample(k+1);b=b*base+sample(k+2);
     }
    }
    pixels[j]=r;pixels[j+1]=g;pixels[j+2]=b;pixels[j+3]=coverage[i];
   }
  }
  buffer.putImageData(frame,0,0);
 }
 // Separate ankle and rounded foot. Compensate for body lean at the
 // ankle so the planted foot stays level during a step.
 function foot(x,y,angle,scale){
  const c=cos(angle),s=sin(angle);
  for(let py=Math.floor(y-48);py<=y+48;py++)for(let px=Math.floor(x-48);px<=x+48;px++){
   const u=((px-x)*c+(py-y)*s)/(39*scale);
   const v=(-(px-x)*s+(py-y)*c)/(27*scale);
   const h=1-u*u-v*v;
   if(h<=0)continue;
   const i=py*size+px;
   depth[i]=max(depth[i],12+36*sqrt(h));
   coverage[i]=max(coverage[i],h*3900);
  }
 }
 function contact(lift){
  if(lift>=1)return;
  screen.save();
  screen.translate(cx,cy+161);
  screen.scale(1,.136);
  const shade=screen.createRadialGradient(0,0,0,0,0,134);
  shade.addColorStop(0,'rgba(31,15,20,.64)');
  shade.addColorStop(.52,'rgba(38,24,22,.45)');
  shade.addColorStop(1,'rgba(40,27,25,0)');
  screen.globalAlpha=1-lift;screen.fillStyle=shade;
  screen.fillRect(-134,-134,268,268);screen.restore();
 }
 return function render(p,star){
  depth.fill(-1000);
  coverage.fill(0);
  const breath=sin(p.clock*2.72),f=p.flight;
  const tilt=f?.tilt??p.tilt,dip=p.dip||0;
  for(const side of [-1,1]){
   const kick=f?f.lift*(.52+.48*sin(p.clock*4.15+side*.92)):0;
   const raised=max(0,side*(p.step||0));
   const level=p.step===undefined?0:side*61*sin(tilt)*(1-(f?.lift||0));
   const lift=raised*19+kick*15+level;
   const stride=star?(p.step||0)*side*27:0;
   const toe=cx+side*(56+p.jump*12+kick*24)+stride;
   const sole=cy+134-p.jump*11-lift;
   bone([cx+side*42,cy+84,-18,21],[cx+side*49+stride*.4,sole-13,-4,21],8);
   bone([cx+side*49+stride*.4,sole-13,-4,21],[toe,sole,1,20],6);
   foot(toe,sole,-tilt-side*(kick*.66+raised*.47),1+.09*raised);
   const x=cx+side*71+6*sin(p.clock*2.5+side)+p.spring*side;
   const y=cy-144+side*4+3*breath+p.spring*.55;
   bone([cx+side*44,cy-87,-11,10],[x,y,-10,9]);
   ball(x,y,-10,26);
  }
  for(let i=0;i<count;i++)if(skin[i]){
   depth[i]=skin[i];coverage[i]=max(coverage[i],skin[i]*skin[i]*128/radius);
  }
  // The curled tuft turns with the forehead.
  const x=cx+58*p.yaw, y=cy-91-50*p.pitch;
  bone([x-7,y,67,14],[x+9,y-6,68,18]);
  bone([x+9,y-6,68,18],[x+15,y-20,62,13]);
  bone([x+15,y-20,62,13],[x+5,y-31,58,5]);
  if(f)holdBalloon(f);
  else arm(-1,p.left,breath);
  arm(1,p.right,-breath);
  light(p);
  screen.clearRect(0,0,size,size);screen.save();
  contact(f?.lift??max(0,p.jump||0));
  if(f)looseCord(f,p.clock);
  screen.translate(f?.x??cx,f?.y??cy+5+breath*1.8+dip);
  screen.rotate(tilt);
  // A step lifts the whole body without stretching it through the top
  // of the canvas. A crouch still shortens the body at the knees.
  screen.scale(.97,f?.scaleY??1+breath*.011-max(0,dip)/175);
  if(star){
   const palm=screen.getTransform().transformPoint({x:77,y:67});
   star.style.left=palm.x/size*100+'%';
   star.style.top=palm.y/size*100+'%';
  }
  screen.drawImage(surface,-cx,-cy);
  screen.restore();
 };
}
