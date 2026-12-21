// All puppets share the same orthographic stage and soft studio light.
// Positive Y points up. A complete puppet fits in a 2 x 2 square.
import * as T from '../assets/stories/vendor/three-182.js';
import {makeFox} from './fox-model.js?v=3';
import {makeDragon,makeSpeckledEgg} from './dragon-model.js?v=1';
const {sin,cos,PI,abs,max,min}=Math;
const clamp=x=>max(0,min(x,1));
const cream=0xffefc9, honey=0xffaf1d, gold=0xffdb31, ink=0x301832, pink=0xff797d;
const round=new T.SphereGeometry(1,32,22);
const small=new T.SphereGeometry(1,16,12);
const paint=new Map();
const shapes=new Map();
function material(hex,gloss){
 const key=hex+':'+gloss;
 if(!paint.has(key)){
  const rgb=new T.Color(hex).convertLinearToSRGB();
  paint.set(key,new T.ShaderMaterial({
   uniforms:{pigment:{value:rgb},shine:{value:gloss}},
   vertexShader:`
    varying vec3 N;
    varying vec3 P;
    void main(){
     N=normalMatrix*normal;
     P=position;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec3 N;
    varying vec3 P;
    uniform vec3 pigment;
    uniform float shine;
    float grain(vec3 p){
     vec3 v=fract(p*vec3(.1031,.11369,.13787));
     v+=dot(v,v.yzx+19.19);
     return fract((v.x+v.y)*v.z)-.5;
    }
    void main(){
     vec3 n=normalize(N);
     float l=dot(n,normalize(vec3(-.46,.74,.61)));
     float velvet=grain(floor(225.*P))*.053+grain(floor(93.*P))*.025;
     float rim=pow(clamp(1.-n.z,0.,1.),2.)*(.48+.46*n.y);
     float spec=pow(max(0.,dot(n,normalize(vec3(-.32,.48,1.)))),26.+52.*shine);
     float bounce=.08*max(-n.y,0.);
     vec3 shadow=mix(vec3(.74,.58,.58),vec3(.61,.69,.86),smoothstep(.6,1.,pigment.b))*pigment+vec3(.066,.042,.073);
     vec3 c=mix(shadow,pigment*1.04,smoothstep(-.59,.82,l));
     c+=vec3(1.,.82,.45)*bounce*length(pigment)*.58;
     c+=vec3(1.,.96,.79)*rim*.41+vec3(.14,.12,.06)*pow(max(.0,l),4.);
     c+=(.12+shine*.68)*spec+velvet*(1.-shine);
     gl_FragColor=vec4(c,1.);
    }`
  }));
 }
 return paint.get(key);
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();
 g.position.set(x,y,z);parent.add(g);return g;
}
function mesh(p,geo,c,x,y,z,s=0){
 const m=new T.Mesh(geo,material(c,s));p.add(m);m.position.set(x,y,z);return m;
}
function ball(p,c,x,y,z,w,h=w,d=w,s=0){
 const m=mesh(p,w>.17||h>.23?round:small,c,x,y,z,s);m.scale.set(w,h,d);return m;
}
function rod(p,c,pts,r){
 const k=JSON.stringify([pts,r]);
 if(!shapes.has(k)){
  const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
  shapes.set(k,new T.TubeGeometry(path,20,r,8,false));
 }
 return mesh(p,shapes.get(k),c,0,0,0);
}
function cylinder(p,c,x,y,z,top,bottom,h){
 const k=[top,bottom,h].join(',');
 if(!shapes.has(k))shapes.set(k,new T.CylinderGeometry(top,bottom,h,40));
 return mesh(p,shapes.get(k),c,x,y,z);
}
const both=cb=>[-1,1].map(cb);
function eyes(p,x,y,z,r,white=true){
 const pair=both(s=>{
  const eye=group(p,x*s,y,z);
  if(white)ball(eye,0xfff9ef,0,0,0,r*1.24,r*1.38,r*.64);
  const pupil=group(eye,0,0,r*.43);
  ball(pupil,0x623323,0,0,0,r,r*1.11,r*.58,.38);
  ball(pupil,0x160e22,0,.08*r,.14*r,.84*r,.96*r,.54*r,.29);
  ball(pupil,0xffffff,-.33*r,.5*r,.65*r,r*.22);
  ball(pupil,0xfff1ca,.3*r,-.36*r,.63*r,r*.1);
  const closed=rod(p,0x452332,[[-r,0,0],[0,r*.46,.02],[r,0,0]],r*.17);
  closed.position.set(x*s,y,z+.06);
  return {eye,pupil,closed};
 });
 return (t,shut=false,look=-.12)=>{
  const blink=shut?1:Math.pow(max(0,cos(t*1.98+.5)),125);
  for(const {eye,pupil,closed} of pair){
   eye.visible=blink<.78;closed.visible=!eye.visible;
   eye.scale.y=1-blink*.94;
   // A fixed gaze keeps both pupils centered while the lids blink.
   if(look!==null){
    pupil.position.x=r*(look+.17*sin(2.2*t));
    pupil.position.y=.12*r*sin(t*3.15);
   }
   closed.rotation.z=shut?PI:0;
  }
 };
}
function face(p,x,y,z,r,smile=1,highEyes=false){
 const blink=highEyes?()=>{}:eyes(p,x,y,z,r,false);
 both(s=>ball(p,pink,s*x*1.38,y-.145,z-.027,r*1.07,r*.59,.036));
 const jaw=group(p,0,y-.105,z+.04);
 const lip=rod(jaw,ink,[[-.1,.02,0],[0,-.042,.01],[.1,.02,0]],.021);
 const mouth=ball(jaw,0x52142a,0,-.012,0,.109,.088,.039);
 const tongue=ball(jaw,0xff6c71,0,-.054,.031,.068,.036,.013);
 return (t,talk,sad=false,happy=false)=>{
  blink(t,happy&&sin(t*3)>.27);
  const open=typeof talk==='number'?talk:talk?.49+.42*sin(16*t):smile*.54+.12*sin(t*3);
  lip.visible=(sad&&!talk)||open<.16;lip.rotation.z=sad?PI:0;
  mouth.visible=tongue.visible=!lip.visible;
  jaw.scale.y=lip.visible?1:.48+open;
 };
}
function wings(p,c,x,y,z,w,h){
 const pair=both(s=>{
  const pivot=group(p,x*s,y,z);
  const feather=ball(pivot,c,s*w*.75,.05,0,w,h,.08);
  feather.rotation.z=s*.45;
  ball(pivot,0xfffaea,s*w,.14,.068,w*.44,h*.22,.018).rotation.z=s*.45;
  return pivot;
 });
 return (t,speed=22)=>pair.forEach((a,i)=>{
  const sign=i?1:-1;
  a.rotation.y=sign*(.42+.52*sin(speed*t));
  a.rotation.z=sign*(.27+.33*cos(speed*t));
 });
}
function star(p){
 if(!shapes.has('star')){
  const points=Array.from({length:10},(_,i)=>{
   const a=i*PI/5,r=i%2?.49:.93;return [r*sin(a),r*cos(a)];
  });
  const mid=(a,b,v)=>[a[0]*(1-v)+b[0]*v,a[1]*(1-v)+b[1]*v];
  const path=new T.Shape();path.moveTo(...mid(points[9],points[0],.68));
  for(let i=0;i<10;i++){
   const a=points[i],b=points[(i+1)%10];
   path.quadraticCurveTo(...a,...mid(a,b,.32));path.lineTo(...mid(a,b,.68));
  }
  const geo=new T.ExtrudeGeometry(path,{depth:.075,bevelThickness:.18,bevelSize:.105,bevelSegments:10,curveSegments:10});
  geo.center();shapes.set('star',geo);
 }
 mesh(p,shapes.get('star'),gold,0,0,0);
 const act=face(p,.248,.06,.232,.1);
 return (t,s)=>{
  p.rotation.y=.16*sin(t*2);p.rotation.z=.15*sin(t*2.9);
  act(t,s.talk,s.id==='lost',s.touched||s.id==='home');
 };
}
function moon(p){
 ball(p,0xffedac,0,0,0,.84);
 for(const [x,y,r] of [[.38,.49,.112],[-.38,-.51,.102],[.52,.23,.067],[-.23,.62,.065]])
  ball(p,0xffda8b,x,y,.544,r,r,.04);
 const act=face(p,.31,.02,.804,.108,.6);
 return (t,s)=>{p.rotation.z=.115*sin(1.83*t);p.rotation.y=-.27+.09*sin(t*2.2);act(t,s.talk,false,s.talk)};
}
function balloon(p){
 const c=0xfc243a;
 ball(p,c,0,.107,0,.745,.805,.735,.32);
 ball(p,c,0,-.235,-.002,.584,.56,.56,.21);
 cylinder(p,c,0,-.83,0,.036,.115,.175);
 ball(p,0xffdbcd,-.399,.52,.468,.077,.176,.036,.2).rotation.z=-.63;
 const act=face(p,.198,-.096,.706,.082);
 return (t,s)=>{p.rotation.y=.13+.13*sin(t*2.1);p.scale.x=1+.023*cos(t*2.05);act(t,s.talk,s.id==='dusk')};
}
function cloud(p){
 const pair=[];
 for(const [x,y,w,h] of [[0,.247,.49,.458],[-.46,.08,.34,.33],[.44,.03,.39,.39],[-.68,-.1,.26,.24],[.68,-.09,.26,.24],[0,-.064,.71,.49]]){
  pair.push(ball(p,0xf3f1ff,x,y,0,w,h,min(w,.47)));
 }
 const act=face(p,.24,-.047,.449,.095);
 const brows=both(s=>ball(p,0x433456,s*.254,.164,.466,.097,.022,.028));
 const arms=both(s=>{const a=group(p,s*.67,-.18,.16);ball(a,0xd5ddff,0,-.115,0,.124,.226,.127);return a});
 return (t,s)=>{
  const sad=['sneeze','hide','listen','drop','thirst'].includes(s.id);
  const achoo=s.id==='sneeze'?max(0,1-abs(s.time-3.09)/.48):0;
  p.rotation.z=.06*sin(t*2.75)+(s.id==='splash'?.125*sin(t*12):0);
  p.rotation.y=-.12+.17*sin(t*1.66);p.position.y=.039*sin(t*3.2);
  p.scale.y=1-.185*achoo+.025*cos(3*t);
  arms.forEach((a,i)=>{
   const side=i?1:-1;
   a.rotation.z=side*(sad?-.51+.4*sin(t*4):1.85+.8*sin(t*6));
   brows[i].rotation.z=side*((sad?-.41:.18)+.1*cos(t*3));
   brows[i].position.y=.164+.024*cos(t*5);
  });
  act(t,achoo>.18?true:s.talk,sad&&!achoo,!sad||achoo>.35);
 };
}
function flower(p,color){
 const petals=[];
 for(let i=0;i<8;i++){
  const a=i*PI/4,base=group(p);base.rotation.z=a;
  const joint=group(base,0,.2,0);
  ball(joint,color,0,.335,0,.275,.369,.16);
  petals.push(joint);
 }
 ball(p,0xffd44f,0,0,.156,.463,.463,.241);
 const act=face(p,.169,.035,.38,.067);
 return (t,s)=>{
  const bud=s.id==='drop'?clamp((s.time-1.95)*1.5):s.id==='bloom'?clamp((s.time-s.index*.4)*1.63):1;
  p.rotation.z=.137*sin(t*2.37);p.rotation.y=-.22+.29*sin(t*2);
  petals.forEach((a,i)=>a.rotation.x=.12+.15*sin(3*t+i*.7)+(1-bud)*.98);
  act(t,s.talk,s.id==='thirst'||bud<.4,s.touched||s.id==='dance');
 };
}
function bird(p,kind,index){
 const owl=kind==='owl',wood=kind==='woodpecker';
 const fur=owl?0xad5832:wood?0x354364:index?0xf85998:0x288be5;
 const belly=owl?0xffdf9f:wood?cream:index?0xffcfbb:0xffe676;
 ball(p,fur,0,-.16,0,.587,.58,.464);
 ball(p,belly,0,-.25,.187,.455,.479,.36);
 const head=group(p,0,.253,.072);
 if(owl){
  both(s=>ball(head,fur,s*.423,.261,-.01,.198,.315,.185).rotation.z=-s*.55);
  for(let i=0;i<7;i++){
   const x=(i%4-1.5)*(i<4?.163:.16)+(i<4?0:.08);
   ball(p,0xdf9752,x,i<4?-.302:-.446,.532-x*x-.015*(i>=4),.06,.067,.023);
  }
 }else{
  for(let i=0;i<3;i++)ball(head,wood?0xff3041:fur,-.04+i*.09,.427-i*.044,0,.087,.245,.085).rotation.z=-.5+i*.26;
 }
 ball(head,fur,0,.007,.01,.613,.503,.448);
 if(owl)both(s=>ball(head,cream,.236*s,-.021,.287,.308,.343,.182));
 const blink=eyes(head,.234,.017,.46,owl?.157:.116);
 const bill=group(head,0,-.12,.476);
 ball(bill,honey,0,.01,0,.127,.081,.153);
 const lower=ball(bill,0xf76314,0,-.047,0,.1,.064,.128);
 if(wood){
  const b=cylinder(bill,honey,0,0,.19,.01,.093,.39);
  b.rotation.x=PI/2;
 }
 const feathers=both(s=>{
  const a=group(p,.435*s,-.021,.055);
  for(let j=0;j<3;j++)ball(a,fur,s*(.079+j*.068),-.18+j*.073,.033*j,.101,.293,.118).rotation.z=s*(.21+j*.24);
  return a;
 });
 both(s=>{
  for(let i=-1;i<=1;i++)ball(p,honey,s*.23+.084*i,-.717,.17,.064,.091,.117);
 });
 return (t,s)=>{
  const singing=s.active||s.talk||s.concert;
  const flight=singing||s.id==='woods'||s.id==='guide';
  const sleep=owl&&!singing;
  const peck=wood&&s.active?max(0,sin(t*27)):0;
  p.rotation.y=wood?.83:owl?-.15:-.38;
  head.rotation.z=(sleep?.21:.105)*sin(3.25*t);
  head.rotation.y=.22*sin(t*2.8);
  head.rotation.x=.06*sin(4*t)+.53*peck;
  head.position.x=.11*peck;
  p.position.y=.043*sin(t*4.6)+(flight?.068*cos(t*6):0);
  blink(t,sleep,-.13);
  const chirp=typeof s.talk==='number'?s.talk:singing?abs(sin(t*10)):0;
  lower.position.y=-.043-.108*chirp;
  feathers.forEach((a,i)=>{
   const v=flight?1.23+.81*sin(t*16):.1+.18*cos(t*3.5);
   a.rotation.z=(i?1:-1)*v;a.rotation.x=-.28*cos(6*t);
  });
 };
}
function frog(p,index){
 const green=index?0x33d7a0:0x8acf40;
 ball(p,green,0,-.261,0,.488,.464,.4);
 ball(p,0xffed9b,0,-.307,.184,.38,.376,.28);
 const head=group(p,0,.148,.081);
 ball(head,green,0,0,0,.686,.438,.409);
 both(s=>ball(head,green,s*.333,.289,.085,.266,.264,.232));
 const blink=eyes(head,.33,.307,.284,.152);
 const mouth=face(head,.245,-.033,.394,.068,1,true);
 const legs=both(s=>{
  const leg=group(p,s*.379,-.365,-.04);
  ball(leg,index?0x13ac81:0x6eb733,.149*s,.01,0,.221,.271,.236);
  ball(leg,green,.135*s,-.288,.125,.259,.09,.245);
  ball(p,green,.279*s,-.44,.37,.087,.234,.113).rotation.z=.21*s;
  for(let i=-1;i<=1;i++)ball(p,green,.241*s+.087*i,-.653,.4,.066,.071,.113);
  return leg;
 });
 return (t,s)=>{
  blink(t);mouth(t,s.active);head.rotation.z=.107*sin(t*3.8);
  p.rotation.y=-.24+.22*sin(2*t);
  const leap=s.active?max(0,sin(t*9.8)):0;
  legs.forEach((leg,i)=>{
   leg.position.y=-.365+.067*sin(t*5.6)-.11*leap;
   leg.rotation.z=(i?1:-1)*(.23*sin(4*t)+.39*leap);
  });
 };
}
function whale(p){
 ball(p,0x258ec8,-.145,-.037,0,.692,.543,.472);
 ball(p,0xbaf2f3,-.193,-.155,.052,.595,.41,.449);
 const head=group(p,-.135,.035,0);
 const blink=eyes(head,.19,.07,.412,.089,false);
 const act=face(head,.19,.07,.445,.089,1,true);
 const tail=group(p,.376,.01,0);
 ball(tail,0x2186bd,.177,.034,-.037,.294,.21,.185).rotation.z=.7;
 both(s=>ball(tail,0x249dde,.278+s*.15,.236,0,.115,.209,.087).rotation.z=-s*.88);
 const fin=group(p,.284,-.127,.352);
 ball(fin,0x2175bb,0,-.106,0,.098,.204,.079);
 p.rotation.y=-.24;
 return (t,s)=>{
  blink(t,false,null);act(t,s.talk);
  tail.rotation.z=.49+.55*sin(t*4.4);
  fin.rotation.z=.57+.51*cos(t*5);
 };
}
function insect(p,k){
 const fly=k==='firefly',butterfly=k==='butterfly',lady=k==='ladybug';
 const shell=fly?0x372953:lady?0x2d2347:butterfly?0x89398b:0x381c15;
 const body=group(p);
 const light=ball(body,fly?0xffed4a:lady?0xf43138:butterfly?0xb056ba:gold,0,-.217,0,butterfly?.172:.323,.512,.284,.27);
 if(lady){
  both(s=>{for(let j=0;j<3;j++)ball(body,ink,s*.144,-.396+.175*j,.257,.066)});
 }else if(fly){
  ball(body,0xfffd82,0,-.392,0,.31,.343,.286,.5);
  ball(body,0xf89718,0,-.195,0,.333,.034,.292);
 }else if(!butterfly){
  for(const y of [-.098,-.31])ball(body,shell,0,y,0,.34,.084,.308);
 }
 const arms=butterfly?both(s=>{
  const a=group(body,s*.114,-.13,-.07);
  for(const side of [-1,1]){
   const b=group(a,s*.351,side*.317,0);
   b.rotation.z=-side*s*.8;
   ball(b,side<0?0xf3479c:0x9741e6,0,0,0,.284,.473,.12);
   ball(b,side<0?0xffce3d:0xff99e1,0,.061,.117,.13,.206,.032);
   ball(b,cream,0,-.192,.11,.069);
  }
  return a;
 }):null;
 const flap=wings(body,fly?0xffead1:0xb1edff,.237,.075,-.04,.332,.16);
 const flutter=fly?wings(body,0xffdc85,.19,-.017,-.2,.226,.127):null;
 const head=group(body,0,.235,.127);
 ball(head,shell,0,0,0,.355,.324,.298);
 const blink=eyes(head,.14,.014,.27,.089);
 both(s=>{
  rod(head,shell,[[.106*s,.23,0],[.156*s,.421,0],[.253*s,.518,.054]],.018);
  ball(head,fly?gold:pink,s*.253,.518,.054,.052);
  ball(head,pink,s*.217,-.082,.244,.052,.033,.03);
 });
 const smile=rod(head,0xffb077,[[-.072,-.107,.284],[0,-.154,.281],[.072,-.107,.284]],.023);
 return (t,s)=>{
  p.rotation.z=(fly?-.68:.08)+.156*cos(t*4.3);
  p.rotation.y=sin(t*2.8)*.368;head.rotation.z=.083*sin(t*4);
  light.scale.z=.288+.021*sin(t*7);smile.scale.y=1+.15*sin(t*9);
  if(arms)arms.forEach((a,i)=>a.rotation.y=(i?1:-1)*(.54+.59*sin(t*12)));
  flap(t,s.active?31:23);flutter?.(t+.118,23);blink(t);
 };
}
function caterpillar(p){
 const parts=[];
 for(let i=0;i<5;i++){
  const seg=group(p,-.35+i*.245,-.23,-.115*i);
  ball(seg,i%2?0x9fd442:0x75c839,0,0,0,.285-i*.012);
  both(s=>ball(seg,0xffb331,s*.109,-.198,.097,.126,.084,.135));parts.push(seg);
 }
 const head=group(p,-.411,.025,.171);
 ball(head,0x9ee541,0,0,0,.437);
 const act=face(head,.18,.021,.409,.088);
 both(s=>{
  rod(head,0x457929,[[.172*s,.316,0],[.205*s,.517,.036],[s*.331,.602,0]],.021);
  ball(head,honey,s*.331,.602,0,.082);
 });
 return (t,s)=>{
  parts.forEach((g,i)=>{
   g.position.y=-.146+.085*sin(5*t-i*.94);
   g.position.x=-.294+i*.237+.058*sin(5*t-i*.96);
  });
  head.rotation.z=.115*sin(t*4.7);
  head.position.y=.072+.057*cos(t*4.9);
  head.rotation.y=-.18+.163*sin(t*2.124);
  act(t,s.eat,s.id==='tummy'&&!s.eat&&!s.relieved,s.id==='sleep'||s.relieved);
 };
}
function prop(p,k,i){
 const sprig=(x,y,c=0x6cbe2d)=>{
  both(s=>{ball(p,c,x+s*.128,y,.055,.22,.089,.07).rotation.z=.54*s});
 };
 if(k==='pot'){
  cylinder(p,0xcf5929,0,-.056,0,.691,.518,.826);
  cylinder(p,0xa94c25,0,.128,0,.687,.678,.066);
  cylinder(p,0xf67b39,0,.262,0,.761,.75,.225);
  cylinder(p,0xffa550,0,.373,0,.754,.757,.039);
  cylinder(p,0x673218,0,.4,0,.69,.69,.028);
  for(let n=0;n<8;n++)ball(p,0x8b502c,.54*sin(3*n),.408,.45*cos(7*n),.046,.028,.044);
  p.rotation.x=.228;
  return ()=>{};
 }else if(k==='bud'){
  ball(p,0xe84670,0,.11,0,.547,.703,.49);
  both(s=>{
   ball(p,0xff7994,.263*s,.063,.169,.263,.574,.354).rotation.z=-s*.42;
   ball(p,0x50aa38,.256*s,-.35,.23,.203,.462,.327).rotation.z=-s*.69;
  });
  return t=>{p.rotation.z=.118*sin(3*t)};
 }else if(k==='egg'){
  ball(p,cream,0,0,0,.642,.805,.62);
  for(let j=0;j<5;j++){
   const x=.42*cos(j*1.73),y=.43*sin(j*1.73);
   ball(p,j%2?0x70cdd3:honey,x,y,.497,.084,.108,.046);
  }
 }else if(k==='leaf'||k==='leaves'){
  const c=k==='leaf'?0x65b52a:[0xf76318,gold,0x75d92e][i];
  ball(p,c,0,.083,0,.441,.704,.134);
  rod(p,0xbbe974,[[0,-.847,0],[0,0,.14],[0,.47,.117]],.029);
  for(let j=-1;j<=1;j++)both(s=>rod(p,0xd4f765,[[0,j*.245-.13,.132],[.15*s,j*.245,.127],[.313*s,j*.245+.103,.094]],.015));
  p.rotation.z=i%2?-.59:.59;
 }else if(k==='cocoon'){
  for(let j=0;j<7;j++){
   const w=.454-.024*(j-3)**2;
   ball(p,j%2?0xc0da6c:0xa2cb45,0,(j-3)*.179,0,w,.226,w);
  }
  sprig(0,.696);
 }else if(k==='seed'){
  ball(p,0xb86c31,0,0,0,.425,.637,.379);
  ball(p,0xffd570,-.083,-.018,.305,.132,.42,.067);
  p.rotation.z=-.55;
 }else if(k==='rhythm'){
  const c=i?0x2bceb1:0xf55641;
  cylinder(p,c,0,0,0,.661,.661,.89);
  for(const y of [-.409,.414])cylinder(p,gold,0,y,0,.711,.711,.099);
  cylinder(p,cream,0,.471,0,.661,.661,.057);
  for(let j=-3;j<4;j++){
   const a=j*.48;
   rod(p,cream,[[.67*sin(a-.21),-.368,.67*cos(a-.21)],[.68*sin(a),.38,.68*cos(a)],[.67*sin(a+.21),-.368,.67*cos(a+.21)]],.027);
  }
  p.rotation.x=.51;
 }else if(k==='water'){
  cylinder(p,0x21c6bf,.158,-.138,.024,.503,.55,.901);
  cylinder(p,0x058c82,.158,.294,0,.542,.542,.109);
  rod(p,0x22888c,[[.478,.231,0],[.849,.189,0],[.89,-.153,0],[.711,-.39,0],[.486,-.37,0]],.084);
  rod(p,0x239bac,[[-.128,-.31,0],[-.46,-.137,0],[-.806,.231,0]],.106);
  ball(p,gold,-.806,.246,0,.204,.109,.155).rotation.z=.81;
  ball(p,0xffdd2a,.139,-.097,.56,.184,.183,.041);
  p.rotation.x=.178;
 }else if(k==='drop'||k==='rain'){
  ball(p,0x149cf1,0,-.148,0,.531,.576,.512,.45);
  cylinder(p,0x21a7fb,0,.387,0,.012,.478,.945);
  ball(p,0xdcf8ff,-.297,-.071,.411,.076,.17,.035).rotation.z=-.32;
 }else if(k==='banana'){
  rod(p,0xffd124,[[-.611,.428,0],[-.482,-.086,0],[-.193,-.38,0],[.19,-.438,0],[.572,-.259,0]],.189);
  ball(p,0xffdb33,-.41,-.174,0,.23,.32,.21).rotation.z=.62;
  ball(p,0xffcf30,-.611,.425,0,.19);
  ball(p,0xffcf30,.571,-.26,0,.19);
  ball(p,0x854123,-.611,.593,0,.089,.053,.09);
  ball(p,0x9b5117,.699,-.139,0,.077,.049,.071).rotation.z=-.65;
 }else if(k==='broccoli'){
  cylinder(p,0x86c948,0,-.279,0,.238,.172,.825);
  for(let j=0;j<7;j++)ball(p,j%2?0x2fa53c:0x64be34,.429*sin(j),.228+.19*cos(j),.1*cos(j),.296);
 }else if(k==='carrot'){
  cylinder(p,0xff7a19,0,-.092,0,.316,.031,1.129);
  ball(p,0xff7929,0,.431,0,.315,.166,.315);
  both(s=>ball(p,0x51b232,s*.104,.592,0,.101,.292,.122).rotation.z=-s*.35);
  p.rotation.z=-.43;
 }else{
  const berry=k==='strawberry',apple=k==='apple';
  const c=({apple:0xed2325,blueberry:0x4349aa,orange:0xff9717,strawberry:0xee1944})[k];
  if(apple||berry)both(s=>ball(p,c,.179*s,.048,0,.437,.532,.5,.149));
  else ball(p,c,0,0,0,.598,.612,.6,.19);
  if(berry){
   ball(p,c,0,-.248,.02,.43,.442,.41);
   for(let j=0;j<9;j++)ball(p,0xffdc70,.298*(j%3-1),.23-.223*Math.floor(j/3),.502,.027,.044,.027);
  }
  sprig(0,.561,k==='blueberry'?0x232276:0x75c421);
 }
 const tilt=p.rotation.z;
 return t=>{p.rotation.z=tilt+.102*sin(3.3*t);p.rotation.y=.23*sin(t*2.3);p.position.y=.032*sin(4.7*t)};
}
const partColors={green:0x51c449,yellow:0xffd62c,blue:0x3a9aff,red:0xff3438,pink:0xff6696};
function model(p,k,i,tone,node){
 switch(k){
  case 'fox':case 'mama':case 'wag':case 'wrap':return makeFox(p,k,{T,group,mesh,ball,rod,eyes});
  case 'dragon':return makeDragon(p,node,{T,group,mesh,ball,rod,eyes});
  case 'speckled-egg':return makeSpeckledEgg(p,{T,mesh,ball});
  case 'star':return star(p);
  case 'moon':return moon(p);
  case 'balloon':return balloon(p);
  case 'cloud':return cloud(p);
  case 'flower':return flower(p,partColors[tone]||[0xff627f,0xffc51c,0xb67aff,0x4399ed][i%4]);
  case 'owl':case 'woodpecker':case 'birds':case 'bird':return bird(p,k,i);
  case 'frogs':return frog(p,i);
  case 'whale':return whale(p);
  case 'firefly':case 'butterfly':case 'ladybug':case 'bee':return insect(p,k);
  case 'bug':return caterpillar(p);
  default:return prop(p,k,i);
 }
}

// Render into one off-screen atlas. Each HTML control keeps its real hit area,
// accessibility label, native keyboard handler and existing touch animations.
let renderer;
function gpu(){
 if(!renderer){
  const canvas=document.createElement('canvas');
  const options={alpha:true,antialias:true,powerPreference:'low-power'};
  const context=canvas.getContext('webgl2',options);
  if(!context)throw new Error('WebGL 2 unavailable');
  renderer=new T.WebGLRenderer({canvas,context,...options});
  renderer.setClearColor(0,0);
 }
 return renderer;
}
export function cast(stage,list,state,signal){
 if(signal.aborted||!stage.isConnected||!list.length)return;
 const gpuStage=gpu(), canvas=gpuStage.domElement;
 const scene=new T.Scene(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const n=list.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);
 const side=n<4?384:n<7?272:208;
 const camera=new T.OrthographicCamera(-cols,cols,rows,-rows,.1,25);
 camera.position.z=8;
 gpuStage.setSize(cols*side,rows*side,false);
 const actors=list.map(({node,kind,index=0,tone},i)=>{
  const col=i%cols,row=Math.floor(i/cols);
  const cell=group(scene,1-cols+col*2,rows-1-row*2);
  const body=group(cell);
  const act=model(body,kind,index,tone,node);
  const view=document.createElement('canvas');
  view.className='story-model';view.width=view.height=side;
  view.setAttribute('aria-hidden','true');
  const ctx=view.getContext('2d');
  ctx.globalCompositeOperation='copy';
  node.append(view);node.setAttribute('data-model',kind);
  return {node,view,ctx,act,cell,index,x:col*side,y:row*side};
 });
 let raf,last=-Infinity,dirty=true;
 const first=performance.now();
 function stop(){
  cancelAnimationFrame(raf);
  for(const {node,view} of actors){view.remove();node.removeAttribute('data-model')}
  scene.clear();
 }
 signal.addEventListener('abort',stop,{once:true});
 const refresh=()=>{dirty=true};
 reduced.addEventListener('change',refresh,{signal});
 stage.addEventListener('click',refresh,{signal});
 function draw(now){
  if(signal.aborted)return;
  raf=requestAnimationFrame(draw);
  if(document.hidden||now-last<32||reduced.matches&&!dirty)return;
  last=now;dirty=false;
  if(gpuStage.getContext().isContextLost()){stop();return}
  const t=reduced.matches?0:(now-first)/1000;
  const shared=state();
  for(const {act,node,index,cell} of actors){
   const item=node.closest('button');
   const active=!!item?.classList.contains('qf-playing');
   const talk=!reduced.matches&&item?.classList.contains('talk-speaking')?(shared.mouth??true):false;
   const touched=!!item?.classList.contains('happy')||active;
   cell.visible=node.isConnected&&!node.closest('[hidden]');
   if(!cell.visible)continue;
   act(t+index*.56,{...shared,index,talk,active,touched,still:reduced.matches,
    eat:node.classList.contains('bite'),relieved:node.classList.contains('relieved')});
   cell.scale.setScalar(.97);
  }
  gpuStage.render(scene,camera);
  for(const a of actors)if(a.cell.visible)a.ctx.drawImage(canvas,a.x,a.y,side,side,0,0,side,side);
 }
 draw(first);
 return refresh;
}
