// The ear and tail surfaces are shared between pages. A separate front pass
// for Mama's tail on the reunion page lets it curl around both bodies.
const {PI,sin,cos,hypot,min,max}=Math;
const ivory=0xffebc9,chestnut=0x59283a,nose=0x321d2a;
const smooth=(x,a,b)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const ease=(a,b,u)=>a+(b-a)*u;
// In the last recording the two replies (including Pip's laugh) follow
// Glup. Each track starts at a 40 ms frame in the full mix.
const greetings={
 fox:{start:18,levels:'0762111fe1a440025565112efec9ffffffebbf610000'},
 mama:{start:62,levels:'0017f9bdffffffffffffff81000000'}
};
let pinna,smile,resting,curling;
function shapes(T){
 if(pinna)return;
 pinna=new T.SphereGeometry(1,32,32);
 const p=pinna.attributes.position;
 for(let i=0;i<p.count;i++){
  const taper=1-.53*p.getY(i);
  p.setX(i,p.getX(i)*taper);
  p.setZ(i,p.getZ(i)*taper);
 }
 pinna.computeVertexNormals();
 smile=new T.SphereGeometry(1,24,16);
 const lip=smile.attributes.position;
 for(let i=0;i<lip.count;i++)lip.setY(i,lip.getY(i)+.64*lip.getX(i)**2);
 smile.computeVertexNormals();
}

function tailGeometry(T,front){
 const parts=[0,1].map(i=>new T.CylinderGeometry(1,1,1,28,i?16:32,true));
 const samples=parts.map((part,j)=>{
  const p=part.attributes.position;
  return Array.from({length:p.count},(_,i)=>{
   const x=p.getX(i),z=p.getZ(i),v=p.getY(i)+.5;
   const seam=(front?.638:.667)+.018*sin(8*Math.atan2(x,z));
   const u=j?seam+(1-seam)*v:v*seam;
   return {u,x,z,r:(front?.216:.202)*sin(u*PI)**.63*(front?.36+u*1.05:.77+u*.39)};
  });
 });
 let last;
 // Sweep one continuous cross-section down two joined Bezier curves.
 function bend(a){
  if(a===last)return;
  last=a;
  const point=u=>{
   const c=u<.46
    ?[[.16,-.51],[.45,-.74],[.72,-.56],[.724,-.295]]
    :[[.724,-.295],[.726,-.03],[.57,.027],[.744,.237]];
   const h=u<.46
    ?[[.13,-.476],[.745,-.058],[.759,-.791],[.088,-.762]]
    :[[.088,-.762],[-.42,-.741],[-1.13,-1.006],[-1.364,-.364]];
   const f=u<.46?u/.46:(u-.46)/.54;
   const v=1-f,coeff=[v*v*v,3*f*v*v,3*v*f*f,f*f*f];
   return [0,1].map(axis=>c.reduce((s,b,i)=>s+coeff[i]*ease(b[axis],h[i][axis],a),0));
  };
  for(const [j,geo] of parts.entries()){
   const p=geo.attributes.position;
   const rows=new Map();
   samples[j].forEach(({u,x,z,r},i)=>{
    const key=Math.round(u*20000);
    if(!rows.has(key)){
     const [px,py]=point(u),[lx,ly]=point(u-.001),[rx,ry]=point(u+.001);
     const d=hypot(rx-lx,ry-ly)||1;
     rows.set(key,[px,py,(ry-ly)/d,(lx-rx)/d]);
    }
    const [px,py,nx,ny]=rows.get(key);
    p.setXYZ(i,px+nx*r*x,py+ny*r*x,r*z);
   });
   p.needsUpdate=true;geo.computeVertexNormals();
  }
 }
 bend(0);
 return {parts,bend};
}
function tail(p,front,fur,{T,group,mesh}){
 const geo=front?(curling??=tailGeometry(T,true)):(resting??=tailGeometry(T,false));
 const joint=group(p,0,0,front?.36:-.275);
 geo.parts.forEach((g,i)=>{mesh(joint,g,i?ivory:fur,0,0,0).frustumCulled=false});
 return (t,state)=>{
  if(front){
   const wrap=state.still?1:smooth(state.time,1.48,3.46);
   geo.bend(wrap);
   joint.rotation.z=.035*sin(3.6*t)*wrap;
  }
  else{
   joint.rotation.y=.14+.28*sin(3.3*t);
   joint.rotation.z=.053*sin(t*4.82);
  }
 };
}
export function makeFox(p,kind,parts){
 const {T,group,mesh,ball,rod,eyes}=parts;
 const mama=kind==='mama'||kind==='wrap',fur=mama?0xdc5423:0xff8129,light=mama?0xec6626:0xff9737;
 if(kind==='wag'){
  // Turn the same tail Pip wears around its root, just behind the leaves.
  const root=group(p,.09,-.27,0),brush=group(root,-.16,.51,0);
  const swish=tail(brush,false,fur,parts);
  root.scale.setScalar(1.23);
  return (t,state)=>{
   const {time,voiceTime,still}=state,v=voiceTime??0;
   const show=still?1:smooth(time,2.6,3.28);
   const wag=still?0:smooth(v,.8,1.34)*(1-smooth(v,2.01,2.36));
   root.visible=show>0;
   root.position.y=-.27-(1-show)*.78;
   root.rotation.z=.49+(still?0:.28*sin(t*3.8)*(1-wag)+.5*wag*sin(v*13.8));
   swish(still?0:t,state);
  };
 }
 if(kind==='wrap'){
  p.scale.setScalar(1/1.22);p.position.x=.26/1.22;
  return tail(p,true,fur,parts);
 }
 shapes(T);
 const trunk=group(p,-.068,-.025,0),head=group(trunk,0,.198,.068);
 const back=group(trunk);
 const swish=tail(back,false,fur,parts);
 const belly=group(trunk,0,-.427,0);
 ball(belly,fur,0,0,0,.326,.384,.299);
 ball(belly,ivory,-.028,.023,.17,.215,.311,.164);
 for(const s of [-1,1])ball(belly,ivory,s*.084,.17,.21,.119,.15,.094).rotation.z=-s*.63;
 // Face, muzzle and both eyes move as one rigid head.
 ball(head,fur,0,0,0,.518,.431,.412);
 ball(head,fur,0,-.089,0,.549,.322,.382);
 const joints=[-1,1].map(s=>{
  const ear=group(head,s*.272,.145,-.083);
  mesh(ear,pinna,chestnut,0,.248,0).scale.set(.166,.304,.106);
  mesh(ear,pinna,light,0,.19,.02).scale.set(.181,.275,.117);
  mesh(ear,pinna,0xffb394,0,.244,.081).scale.set(.123,.207,.064);
  mesh(ear,pinna,0xf57d78,0,.247,.116).scale.set(.089,.157,.038);
  ball(head,ivory,s*.218,-.161,.204,.303,.176,.164).rotation.z=s*.24;
  ball(head,ivory,s*.113,-.19,.25,.185,.158,.152);
  ball(head,0xff9a85,s*.292,-.121,.367,.081,.045,.019).rotation.y=s*.4;
  for(let j=0;j<3;j++)ball(head,0xbd5238,s*(.267+.032*j),-.111-(j%2)*.025,.39-.009*j,.0095);
  const brow=group(head,s*.211,.221,.334);
  rod(brow,0x77311c,[[-.064,-.004,s*.023],[.001,.019,.006],[.065,-.004,-s*.029]],.016);
  const leg=group(trunk,s*.228,-.636,.014);
  ball(leg,fur,0,.034,.015,.159,.178,.19);
  ball(leg,chestnut,0,-.124,.135,.136,.105,.165);
  const arm=group(trunk,s*.211,-.345,.176);
  ball(arm,fur,s*.031,-.129,0,.098,.192,.109).rotation.z=s*.19;
  ball(arm,0x71342d,s*.05,-.274,.025,.093,.135,.096);
  ball(arm,chestnut,s*.048,-.36,.086,.1,.081,.126);
  return {s,arm,leg,ear,brow};
 });
 ball(head,ivory,0,-.241,.179,.353,.133,.185);
 const blink=eyes(head,.203,.008,.372,.102);
 const mouth=group(head,0,-.21,.41);
 mesh(mouth,smile,0x561d2b,0,0,0).scale.set(.102,.077,.02);
 ball(mouth,0xff8280,0,-.036,.014,.068,.031,.013);
 const sad=rod(head,0x512234,[[-.071,-.245,.411],[0,-.215,.427],[.071,-.245,.411]],.012);
 for(const s of [-1,1])ball(head,0xffefd6,s*.062,-.126,.379,.116,.079,.093);
 ball(head,nose,0,-.076,.468,.063,.045,.054,.24);
 ball(head,0xffefe1,-.021,-.055,.507,.014,.008,.009);
 for(const s of [-1,1])ball(head,light,s*.054,.385,-.008,.075,.089,.085).rotation.z=-s*.73;
 const hello=greetings[kind];
 let opened=.32;
 return (t,state)=>{
  const {id,time,voiceTime,still,talk}=state;
  const v=voiceTime??0,beat=sin(t*3.21);
  const finale=id==='echo-finale',hug=id==='echo-hug',sing=id==='echo-song',found=id==='echo-answer';
  const wait=id==='echo-listen',meet=id==='echo-pip';
  const sadFace=wait?(1-.48*smooth(time,1.52,2.51)):meet?(still?1:smooth(v,2.43,3.26)):0;
  const leaf=meet&&!still?smooth(v,.93,1.58)*(1-smooth(v,2.21,2.79)):0;
  const idea=sing&&!still?1-smooth(time,.48,1.04):0;
  const introduce=hug&&!still?smooth(v,1.08,1.7)*(1-smooth(v,2.71,3.56)):0;
  const always=still?0:1;
  const run=hug&&!mama?sin(smooth(time,0,1.44)*PI)*always:0;
  const stride=sin(time*13.1)*run;
  const nestle=hug?(still?1:smooth(time,1.31,2.88)):0;
  // The call begins after Pip explains her plan. Her echo needs no lip motion.
  const breath=sing&&!still?smooth(v,1.46,1.88)*(1-smooth(v,1.94,2.19)):0;
  const call=still?0:sing?smooth(v,1.63,2.04)*(1-smooth(v,3.94,4.39)):
   found&&mama?smooth(time,3.04,3.7)*(1-smooth(v,2.09,2.71)):0;
  const relief=found&&!still?smooth(v,2.58,3.04)*(1-smooth(v,3.89,4.49)):0;
  const frame=Math.floor(v*25)-hello.start;
  const replying=finale&&!still&&frame>=0&&frame<hello.levels.length;
  const reply=replying?parseInt(hello.levels[frame],16)/15:0;
  const giggle=finale&&!still&&!mama&&v>.73&&v<1.38?sin((v-.73)*PI/.65):0;
  const facing=mama||!(found||sing||hug)?1:-1;
  p.scale.x=facing;
  back.visible=!(hug&&mama);
  swish(t,state);
  trunk.position.y=-.025+.024*beat+.027*breath+.026*reply+.034*leaf+.053*relief+.021*giggle*Math.abs(sin(v*18));
  trunk.rotation.z=.033*beat+run*.096-.078*nestle;
  belly.scale.y=1+.057*breath+.019*sin(3*t);
  head.position.x=(mama?-.092:-.032)*nestle;
  head.position.y=.198+.018*sin(t*3.35)+.042*breath-.047*sadFace+.039*leaf-(mama?.109:.004)*nestle;
  head.rotation.x=-.066+.051*sin(2.43*t)+.16*sadFace-.223*breath-.197*leaf+.1*giggle+.082*relief+(mama?.18:-.117)*nestle;
  head.rotation.y=-.223+.139*sin(t*1.77)-.216*run-.17*nestle+.085*reply-.21*leaf+(mama?-.17:.81)*introduce;
  head.rotation.z=.069*sin(t*1.88)+.039*beat-.111*sadFace-.084*nestle+.087*reply;
  blink(t,giggle>.34||(!still&&hug&&time>2.15&&time<3.35),null);
  const speaking=replying||(talk!==false&&state.mouth!=null&&(!sing||v<4.21));
  const volume=replying?reply:state.mouth;
  opened+=((speaking?.103+volume*.95:.49+.17*beat+.1*relief)-opened)*.64;
  mouth.visible=speaking||sadFace<.5; sad.visible=!mouth.visible;
  mouth.scale.set(1,max(.17,opened),1);
  for(const {s,arm,leg,ear,brow} of joints){
   ear.rotation.z=-s*(.43+.071*sin(t*3.2+s)+sadFace*.81+.64*idea-.11*leaf+.14*stride+.16*reply);
   ear.rotation.x=.118*sin(t*3.6+s)+.137*run;
   brow.rotation.z=-s*.49*sadFace;
   brow.position.y=.236+.021*beat-.018*sadFace+.031*reply;
   leg.rotation.x=s*stride*.92;
   leg.position.y=-.636+.085*max(0,s*stride);
   const wave=finale&&s===-1?.5+.5*sin(5*t):0;
   const point=(!mama&&s===1&&hug?introduce:0)+(s===-1?leaf:0);
   arm.rotation.z=s*(.05+.071*beat+wave*1.84+.7*nestle+call*1.06+point*1.12+relief*(mama?1.19:1.79))+s*.32*run;
   arm.rotation.x=-.127+.068*sin(4.1*t+s)+s*stride*.79+.24*breath+.086*reply;
  }
 };
}
