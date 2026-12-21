// The feet stay on the ground under a nodding head and independently hinged wings.
// Geometry is shared between pages, including the curved horns and wing membranes.
let horn,membrane,shell,smile;
const {sin,cos,max,PI}=Math;
const mint=0x68e4b7, light=0x95efbe, teal=0x19ae91, gold=0xffc039, custard=0xffe389;
const both=fn=>[-1,1].map(fn);

export function makeSpeckledEgg(p,{T,mesh,ball}){
 if(!shell){
  shell=new T.SphereGeometry(1,48,40);
  const pos=shell.attributes.position;
  for(let j=0;j<pos.count;j++){
   const h=pos.getY(j),r=.6*(1-.15*h);
   pos.setXYZ(j,r*pos.getX(j),.825*h,r*pos.getZ(j));
  }
  shell.computeVertexNormals();
 }
 mesh(p,shell,0xffefd0,0,0,0,.15);
 const dots=[[-.11,.53,.117],[.29,.31,.094],[-.37,.145,.117],[.06,.022,.15],
  [.46,-.125,.10],[-.30,-.30,.116],[.123,-.49,.115],[-.465,-.03,.04],[.316,-.313,.038]];
 dots.forEach(([x,y,r],i)=>{
  const h=y/.825,k=1-.15*h;
  const z=Math.sqrt(.36*k*k*(1-h*h)-x*x);
  const slope=.36/.825*k*(.15*(1-h*h)+k*h);
  const spot=ball(p,[teal,0xc984ff,gold][i%3],x,y,z,r,r,.033,.16);
  spot.rotation.set(-Math.atan2(slope,Math.hypot(x,z)),Math.atan2(x,z),0,'YXZ');
 });
 return t=>{
  const tick=max(0,sin(t*3.1))**3;
  p.rotation.z=.142*tick*sin(22*t);
  p.position.x=.073*tick*sin(t*22);
  p.position.y=-.09+.04*tick;
 };
}

export function makeDragon(p,node,{T,group,mesh,ball,rod,eyes}){
 if(!horn){
  horn=new T.CylinderGeometry(.021,.112,.23,20,18);
  const pos=horn.attributes.position;
  for(let j=0;j<pos.count;j++){
   const h=pos.getY(j)/.23+.5;
   pos.setX(j,pos.getX(j)+.10*sin(h*PI*.75));
  }
  horn.computeVertexNormals();
  smile=new T.SphereGeometry(1,28,18);
  const lip=smile.attributes.position;
  for(let i=0;i<lip.count;i++)lip.setY(i,lip.getY(i)+.56*lip.getX(i)**2);
  smile.computeVertexNormals();
  const shape=new T.Shape();
  shape.moveTo(0,0);
  shape.bezierCurveTo(.22,.38,.45,.45,.59,.12);
  shape.quadraticCurveTo(.424,.18,.405,-.044);
  shape.quadraticCurveTo(.27,.026,.226,-.173);
  shape.quadraticCurveTo(.103,-.11,0,-.22);
  shape.lineTo(0,0);
  membrane=new T.ExtrudeGeometry(shape,{depth:.029,bevelThickness:.016,bevelSize:.019,bevelSegments:4,curveSegments:13});
 }
 const body=group(p),head=group(body,0,.255,.024);
 const tail=group(body,.189,-.515,-.208);
 for(let j=0;j<10;j++){
  const u=j/9;
  ball(tail,mint,u*.592,-.058*sin(PI*u)+.209*u*u,0,.185-.123*u);
  if(j>2&&j%2)ball(tail,teal,u*.592,.095-.113*u+.239*u*u,0,.061,.112,.06).rotation.z=-.39*u;
 }
 ball(body,mint,0,-.347,0,.406,.458,.362);
 ball(body,custard,0,-.412,.164,.317,.329,.237);
 for(let i=0;i<3;i++){
  ball(body,0xffdd72,0,-.292-i*.108,.298-i*.006,.247-i*.012,.099,.112);
 }
 const sides=both(s=>{
  const wing=group(body,s*.31,-.252,-.157);
  wing.scale.x=s;
  mesh(wing,membrane,0xe4a2ff,0,0,0);
  for(const pts of [
   [[.002,0,.04],[.205,.239,.04],[.411,.313,.04],[.595,.118,.04]],
   [[.235,.24,.049],[.335,.16,.049],[.408,-.04,.049]],
   [[.235,.24,.049],[.234,.04,.049],[.224,-.169,.049]]
  ])rod(wing,0xb66fe3,pts,.021);
  const shoe=group(body,s*.276,-.686,.197);
  ball(shoe,mint,0,0,0,.19,.199,.198);
  ball(shoe,custard,0,-.04,.189,.093,.078,.024);
  for(let j=-1;j<=1;j++)ball(shoe,custard,j*.072,.058+.025*(1-j*j),.17,.031,.038,.029);
  const arm=group(body,s*.297,-.282,.121);
  ball(arm,mint,s*.095,-.069,.075,.163,.111,.12).rotation.z=-s*.6;
  ball(arm,mint,s*.189,-.142,.123,.111,.11,.102);
  for(let j=-1;j<=1;j++)ball(arm,light,s*(.244+j*.037),-.168+j*.04,.158,.053,.049,.047);
  return {s,arm,shoe,wing};
 });
 // The entire face lives under one pivot so its features stay aligned.
 ball(head,mint,0,0,0,.572,.478,.458);
 ball(head,mint,0,-.134,.021,.583,.345,.436);
 const brows=both(s=>{
  const cone=group(head,s*.292,.322,-.05);
  cone.scale.x=s;
  mesh(cone,horn,gold,0,.114,0);
  ball(cone,gold,.071,.229,0,.021);
  ball(head,teal,s*.463,.224,-.174,.118,.155,.094).rotation.z=-s*.73;
  ball(head,teal,s*.508,.063,-.163,.113,.132,.083).rotation.z=-s*.89;
  ball(head,0xff8b92,s*.364,-.128,.355,.089,.054,.025).rotation.y=s*.6;
  for(let j=0;j<3;j++)ball(head,light,s*(.42+.044*j),.16-.06*j,.268-.032*j,.035-j*.004);
  return rod(head,0x184638,[[s*.15,.255,.365],[s*.221,.278,.335],[s*.283,.245,.31]],.014);
 });
 ball(head,teal,0,.416,-.13,.104,.119,.118);
 ball(head,mint,0,.403,.017,.102,.096,.101);
 for(const [x,y,z] of [[-.042,.32,.336],[.052,.335,.321],[0,.267,.388]])ball(head,light,x,y,z,.03,.031,.016);
 const blink=eyes(head,.221,.041,.407,.119);
 ball(head,light,0,-.088,.436,.164,.102,.112);
 both(s=>ball(head,0x14614e,s*.067,-.070,.535,.0195,.027,.012).rotation.z=-s*.33);
 const mouth=group(head,0,-.237,.426);
 mesh(mouth,smile,0x4d102b,0,0,0).scale.set(.131,.108,.021);
 ball(mouth,0xff7384,0,-.046,.016,.081,.037,.014);
 const line=rod(head,0x55223c,[[-.085,-.242,.425],[0,-.212,.443],[.085,-.242,.425]],.012);
 let open=.3,shy=0,event,started=-10;
 return (t,state)=>{
  const mode=node.dataset.mood,party=mode==='dance',listen=mode==='watch';
  if(node.dataset.event!==event){event=node.dataset.event;started=t}
  const elapsed=t-started;
  const pulse=delay=>Math.exp(-(((elapsed-delay)/.118)**2));
  const hic=mode==='hic'?pulse(.19):mode==='sneeze'?pulse(.32)+pulse(1.05):0;
  const beat=state.beat??t*1.86,wiggle=sin(t*3.4),step=sin(PI*beat);
  const leap=party?.119*Math.abs(step):.102*hic;
  shy+=((mode==='shy'?1:0)-shy)*.22;
  p.position.y=-.042+leap;
  body.rotation.z=party?.112*step:.042*wiggle-.036*shy;
  body.scale.y=1+.013*sin(t*4)+.027*hic;
  body.position.y=(body.scale.y-1)*.63;
  tail.rotation.z=.19*sin(5.8*t)+.2*leap;
  tail.rotation.y=-.41+.53*cos(t*3.1);
  head.rotation.y=-.21+.146*sin(t*1.85)+.085*shy;
  head.rotation.x=(listen?-.193:-.077)+.053*cos(t*2.65)+.28*shy-.13*hic;
  head.rotation.z=.054*sin(t*2.21)-.084*shy;
  head.position.y=.255+.017*wiggle-.045*shy;
  blink(t,hic>.49,-.065);
  const speech=state.dragonVoice;
  open+=((speech==null?.66+.094*wiggle:.115+.883*speech)-open)*.65;
  mouth.visible=shy<.5||speech!=null||hic>.17;line.visible=!mouth.visible;
  mouth.scale.set(1-.45*hic,max(.16,open+hic*.63),1);
  for(let i=0;i<2;i++){
   const {s,arm,shoe,wing}=sides[i];
   brows[i].position.y=-.033*shy+.016*hic;
   shoe.rotation.z=s*.27+.16*step;
   shoe.position.y=-.686+(party?.066*max(0,s*step):.018*sin(4*t+s));
   wing.rotation.y=-s*(.62+.51*sin(t*(party?13:8.3)+.34)+.14*hic);
   wing.rotation.z=.21+.18*wiggle;
   arm.rotation.z=s*(.29+.23*sin(t*4+s)+hic*.94+(party?1+.62*s*step:mode==='wave'?.9+.47*sin(t*8):0));
   arm.rotation.y=-s*(.26+shy*1.37+.2*sin(t*3+s));
  }
 };
}
