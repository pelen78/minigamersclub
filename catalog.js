/* Grade-specific activities. Rendering and sound live in app.js. */
(function(root){
'use strict';
const categories=[
 {id:'colors',name:'Colors',art:0,color:'peach'}, {id:'shapes',name:'Shapes & logic',art:1,color:'mint'},
 {id:'numbers',name:'Numbers',art:2,color:'lilac'}, {id:'letters',name:'Letters',art:3,color:'pink'},
 {id:'feelings',name:'Feelings',art:4,color:'yellow'}, {id:'animals',name:'Animals',art:5,color:'mint'}
];
const grades=[{id:'prek',name:'Pre-K',tag:'Little discoveries',desc:'Match, notice and count to 5.',words:['Explore','Create','Play'],motto:'Explore, create, and play!',note:['Little learners.','Big possibilities!'],art:0,color:'peach'},
 {id:'kinder',name:'Kindergarten',tag:'Growing explorers',desc:'Build patterns, count and connect.',words:['Build','Think','Discover'],motto:'Build, think, and discover!',note:['Growing minds.','Big ideas!'],art:1,color:'mint'},
 {id:'grade1',name:'1st Grade',tag:'Ready for a challenge',desc:'Solve, spell and discover more.',words:['Learn','Solve','Grow'],motto:'Learn, solve, and grow!',note:['Bright minds.','Bright futures!'],art:3,color:'lilac'}];
// Games follow the illustration from left to right, one row at a time.
const sizeGame=['size','Big & Small','Compare two shapes','shapes'];
const entries={
 prek:[
  ['colors','Color Match','Find a color','colors'],['shapes','Shape Finder','Find shapes and colors','shapes'],['count','Count It!','Count from 1 to 5','numbers'],
  ['letters','Letter Twins','Match capital letters','letters'],['feelings','How Do I Feel?','Match faces to feelings','feelings'],['animals','Animal Sounds','Who says woof?','animals'],
  sizeGame,['memory','First Pairs','Find 3 matching pairs','shapes'],['patterns','What Comes Next?','Try a simple pattern','shapes']
 ],
 kinder:[
  ['count','Count & Add','Put two groups together','numbers'],['shapes','Shape Detective','Count the sides','shapes'],['numbers','Number Neighbors','Numbers up to 20','numbers'],
  ['letters','Letter Partners','Match big and small letters','letters'],['feelings','Feeling Stories','Listen to a little story','feelings'],['animals','Animal Homes','Discover where animals live','animals'],
  sizeGame,['memory','Memory Match','Find 4 matching pairs','shapes'],['patterns','Pattern Builder','Look for a repeating pattern','shapes']
 ],
 grade1:[
  ['math','Math Blast','Add within 20','numbers'],['subtract','Take Away','Subtract within 20','numbers'],['count','Groups of Ten','Count tens and ones','numbers'],
  ['letters','Spell It!','Complete a familiar word','letters'],['feelings','Kind Choices','Think about helping others','feelings'],['animals','Animal Habitats','Match animals to their habitats','animals'],
  sizeGame,['memory','Memory Challenge','Find 6 matching pairs','shapes'],['patterns','Pattern Puzzles','Discover the missing piece','shapes']
 ]
};
const games=Object.fromEntries(Object.entries(entries).map(([grade,items])=>[grade,items.map(([kind,name,desc,category])=>({id:kind,kind,name,desc,category,art:categories.find(c=>c.id===category).art}))]));
const colors=[['Red','#eb5859'],['Blue','#489edd'],['Yellow','#f4c84f'],['Green','#67b67f'],['Orange','#f39853'],['Purple','#ae88cc']];
const matchColors=[...colors,['Pink','#f497b6'],['Brown','#9a6a43'],['Black','#34363d'],['White','#fffdf8']];
const shapes=['circle','square','triangle','star'];
const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[rnd(0,a.length-1)];
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
const cap=s=>s[0].toUpperCase()+s.slice(1);
const animalNames=['Dog','Cat','Cow','Duck','Dolphin','Bird','Bee','Fish','Butterfly'];
const animalSounds={Dog:'woof',Cat:'meow',Cow:'moo',Duck:'quack',Rooster:'cock-a-doodle-doo',Pig:'oink'};
const wildAnimals=['Beaver','Camel','Bear','Bat','Horse','Penguin'];
const animalHomes=[
 ['Which animal lives in the ocean?','Dolphin',['Dog','Camel','Cow']],
 ['Which animal builds a nest for its eggs?','Bird',['Bat','Cat','Cow']],
 ['Which animal lives in a hive?','Bee',['Duck','Beaver','Fish']],
 ['Which animal builds a lodge with sticks in a pond?','Beaver',['Bat','Cow','Bee']],
 ['Which animal has a hump and lives in the desert?','Camel',['Bear','Cat','Dolphin']],
 ['Which animal spends the winter in a den in the forest?','Bear',['Camel','Horse','Dolphin']],
 ['Which animal has a mane and can sleep in a stable?','Horse',['Beaver','Bear','Penguin']],
 ['Which animal waddles on the ice in Antarctica?','Penguin',['Bat','Camel','Horse']],
 ['Which animal sleeps upside down in a cave?','Bat',['Bird','Cow','Beaver']]
];
const animalSheets=[
 {names:animalNames,columns:3,art:''},
 {names:['Rooster','Pig'],columns:2,art:' farm-art'},
 {names:wildAnimals,columns:3,art:' wild-art'}
];
function animalChoice(name){
 const sheet=animalSheets.find(s=>s.names.includes(name));
 if(!sheet)return choice(name);
 const {names,columns,art}=sheet,i=names.indexOf(name);
 const rows=Math.ceil(names.length/columns);
 const x=i%columns*100/(columns-1),y=rows===1?0:Math.floor(i/columns)*100/(rows-1);
 return choice(name,name,`<span class="sprite animal-art${art}" style="--x:${x}%;--y:${y}%" aria-hidden="true"></span>`);
}
const habitats=[
 ['Camel','Desert','A camel has wide feet for walking on hot sand. Which habitat is its home?'],
 ['Dolphin','Ocean','A dolphin swims in deep salt water. Which habitat is its home?'],
 ['Beaver','Pond','A beaver builds a lodge in still, fresh water. Which habitat is its home?'],
 ['Bear','Forest','A brown bear finds berries among tall trees. Which habitat is its home?'],
 ['Penguin','Polar ice','An emperor penguin walks on Antarctic ice. Which habitat is its home?'],
 ['Bat','Cave','A bat sleeps upside down in a dark, rocky shelter. Where does it rest?']
];
function habitatQuestion([animal,answer,prompt]){
 const others=shuffle(habitats.filter(([,place])=>place!==answer)).slice(0,2);
 const options=[answer,...others.map(([,place])=>place)].map(place=>
  choice(place,place,`<span class="habitat" style="--landscape:${habitats.findIndex(([,name])=>name===place)}" aria-hidden="true"></span>`));
 return {...q(prompt,animalChoice(animal).visual,options,answer),clip:animal.toLowerCase()};
}
function habitatDeck(){return shuffle(habitats).map(habitatQuestion);}
function animalQuestion([prompt,answer,wrong]){
 return q(prompt,'',[answer,...wrong].map(animalChoice),answer);
}
function animalHomesDeck(rounds,previous=[]){
 // Include the animals missed last time, then randomize the order of this game.
 const pool=shuffle(animalHomes);
 const unseen=pool.filter(([,name])=>!previous.includes(name));
 const seen=pool.filter(([,name])=>previous.includes(name));
 return shuffle([...unseen,...seen].slice(0,rounds)).map(animalQuestion);
}
function animalSoundRound(name){
 return q(`Who says ${animalSounds[name]}?`,'<span class="sound-cue" aria-hidden="true">♪</span>',Object.keys(animalSounds).map(animalChoice),name);
}
function animalSoundDeck(){
 return shuffle(Object.keys(animalSounds)).map(animalSoundRound);
}
const shape=(s,color='#55b7bd',size='64px')=>`<span class="shape ${s}" style="--shape-color:${color};--shape-size:${size}" aria-hidden="true"></span>`;
const blob=(color,size=66)=>`<span class="paint-dot${color==='#fffdf8'?' paint-white':''}" style="--paint:${color};--dot-size:${size}px" aria-hidden="true"></span>`;
const face=(feeling)=>`<span class="face ${feeling}" aria-hidden="true"><i></i><i></i><b></b></span>`;
const feelingStories={
 happy:'Sam is playing a favorite game with friends. How might Sam feel?',
 sad:'Leo lost his favorite toy. How might he feel?',
 surprised:'A friend gives Mia a lovely surprise. How might she feel?',
 angry:'Mia clenches her fists when someone knocks over her tower on purpose. How might she feel?',
 scared:'Thunder booms and Leo hides under his blanket. How might he feel?',
 cold:'Sam forgot a coat and is shivering in the snow. How might Sam feel?',
 hot:'Mia has been running in the sun, and sweat is dripping down her face. How might she feel?',
 tired:'It is past bedtime, and Leo keeps yawning. How might he feel?',
 confused:'Two friends point in opposite directions and both say, “Go this way.” How might Sam feel?'
};
function choice(label,key=label,visual=''){return {label,key,visual};}
function q(prompt,visual,options,answer){return{prompt,visual,options:shuffle(options),answer};}
function numberOptions(n,min=0,max=40){const pool=Array.from({length:max-min+1},(_,i)=>i+min).filter(v=>v!==n);return shuffle([n,...shuffle(pool).slice(0,3)]).map(n=>choice(String(n),n));}
function counters(n){return `<div class="counters">${Array.from({length:n},(_,i)=>`<span class="counter" style="--i:${i}"></span>`).join('')}</div>`;}
/* Pre-K Shape Finder: a shuffled deck of every shape and color+shape prompt, dealt without repeats. */
const prekShapes=['circle','square','triangle','star','rectangle'];
const prekColors=[...colors,['Pink','#f497b6']];
let shapeDeck=[],lastShape='';
function prekShape(){
 if(!shapeDeck.length){
  const all=[...prekShapes.map(s=>[null,s]),...prekShapes.flatMap(s=>prekColors.map(c=>[c,s]))];
  shapeDeck=shuffle(all);
  if(shapeDeck.length>1&&shapeDeck[shapeDeck.length-1].join()===lastShape)shapeDeck.unshift(shapeDeck.pop());
 }
 const [c,s]=shapeDeck.pop();lastShape=[c,s].join();
 const item=(col,sh)=>choice(cap(col?`${col[0].toLowerCase()} ${sh}`:sh),`${col?col[0]:''}-${sh}`,shape(sh,(col||pick(prekColors))[1]));
 if(!c){
  const others=shuffle(prekShapes.filter(v=>v!==s)).slice(0,3),tints=shuffle(prekColors);
  return q(`Find the ${s}.`,'',[s,...others].map((v,i)=>choice(cap(v),v,shape(v,tints[i][1]))),s);
 }
 /* Every option gets its own color; one distractor is the same shape in another color. */
 const tints=shuffle(prekColors.filter(v=>v!==c)).slice(0,3),others=shuffle(prekShapes.filter(v=>v!==s));
 const opts=[[c,s],[tints[0],s],[tints[1],others[0]],[tints[2],others[1]]],target=`${c[0]}-${s}`;
 return q(`Find the ${c[0].toLowerCase()} ${s}.`,'',opts.map(([col,sh])=>item(col,sh)),target);
}
function generate(grade,kind){
 const difficulty={prek:0,kinder:1,grade1:2}[grade];
 if(difficulty===undefined)throw new Error('Unknown grade');
 if(kind==='colors'){
  const opts=shuffle(difficulty?colors:matchColors).slice(0,4),c=pick(opts);
  return q(`Find ${c[0].toLowerCase()}.`,'<span class="question-symbol">?</span>',opts.map(v=>choice(v[0],v[0],blob(v[1]))),c[0]);
 }
 if(kind==='shapes'){
  if(!difficulty)return prekShape();
  const s=pick(['circle','square','triangle']);
  const prompt=difficulty?({circle:'Find the shape with no straight sides.',square:'Find the shape with 4 equal sides.',triangle:'Find the shape with 3 sides.'}[s]):`Find the ${s}.`;
  return q(prompt,'',shapes.map((v,i)=>choice(cap(v),v,shape(v,colors[i][1]))),s);
 }
 if(kind==='size'){
  const figure=pick(prekShapes);
  const big=Math.random()>.5;
  const options=[choice(`Small ${figure}`,'small',shape(figure,'#56b9ba','calc(var(--big-size) * 4 / 9)')),choice(`Big ${figure}`,'big',shape(figure,'#56b9ba','var(--big-size)'))];
  return {...q(`Which ${figure} is ${big?'bigger':'smaller'}?`,'',options,big?'big':'small'),figure};
 }
 if(kind==='count'){
  if(difficulty===0){const n=rnd(1,5);return q('How many buttons can you count?',counters(n),numberOptions(n,1,5),n);}
  if(difficulty===1){const a=rnd(1,5),b=rnd(1,5);return q('How many buttons altogether?',`<div class="groups">${counters(a)}<span>+</span>${counters(b)}</div>`,numberOptions(a+b,1,10),a+b);}
  const tens=rnd(1,3),ones=rnd(0,9),n=tens*10+ones;
  return q('How many? Each long block is ten.',`<div class="tens">${Array.from({length:tens},()=>'<span class="ten-block">10</span>').join('')}${counters(ones)}</div>`,numberOptions(n,10,39),n);
 }
 if(kind==='numbers'){
  const n=rnd(2,19),before=Math.random()>.5,direction=before?'before':'after',answer=before?n-1:n+1;
  return {...q(`What comes ${direction} ${n}?`,`<div class="letter-block">${n}</div>`,numberOptions(answer,1,20),answer),numberCue:`${direction}-${n}`};
 }
 if(kind==='math'||kind==='subtract'){
  const a=kind==='subtract'?rnd(3,20):rnd(1,10),b=kind==='subtract'?rnd(1,a):rnd(1,10),result=kind==='subtract'?a-b:a+b;
  return q(kind==='subtract'?'Take the second number away from the first. How many are left?':'Add the two numbers. What is the sum?',`<div class="equation">${a} ${kind==='subtract'?'−':'+'} ${b} = ?</div>`,numberOptions(result,0,20),result);
 }
 if(kind==='letters'){
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  if(difficulty<2){const upper=pick(alphabet),target=difficulty?upper.toLowerCase():upper;
   const opts=shuffle(alphabet.filter(v=>v!==upper)).slice(0,3).map(v=>difficulty?v.toLowerCase():v);
   return q(difficulty?`Find the small letter for ${upper}.`:`Find the matching letter ${upper}.`,`<div class="letter-block">${upper}</div>`,[target,...opts].map(v=>choice(v)),target);}
  const word=pick(['cat','dog','sun','hat','cup','bed','pig','map']),index=rnd(0,2),letter=word[index];
  const blocks=word.split('').map((l,i)=>i===index?'<span class="letter-block letter-slot">_</span>':`<span class="letter-block">${l}</span>`);
  const others=shuffle(alphabet.map(c=>c.toLowerCase()).filter(c=>c!==letter)).slice(0,3);
  return {...q(`Complete the word ${word}.`,`<div class="word-blocks">${blocks.join('')}</div>`,[letter,...others].map(v=>choice(v)),letter),clip:word};
 }
 if(kind==='patterns'){
  const items=shuffle(colors).slice(0,3),pattern=difficulty===0?[0,1,0,1]:difficulty===1?pick([[0,0,1,0,0],[0,1,2,0,1]]):pick([[0,1,1,0,1],[0,0,1,1,0]]);
  const next=difficulty===0?0:difficulty===1?(pattern[1]===0?1:2):(pattern[1]===1?1:0);
  const swatches=pattern.map(i=>blob(items[i][1],42)).join('');
  const question=q('Which color comes next?',`<div class="pattern">${swatches}<span class="pattern-slot">?</span></div>`,items.map(v=>choice(v[0],v[0],blob(v[1],50))),items[next][0]);
  if(difficulty===0)question.completedVisual=`<div class="pattern">${swatches}${blob(items[next][1],42)}</div>`;
  return question;
 }
 if(kind==='feelings'){
  if(difficulty<2){
   const feelings=Object.keys(feelingStories);
   const answer=pick(feelings);
   const options=[answer,...shuffle(feelings.filter(feeling=>feeling!==answer)).slice(0,2)];
   const prompt=difficulty===0?`Find the ${answer} face.`:feelingStories[answer];
   return q(prompt,'',options.map(feeling=>choice(cap(feeling),feeling,face(feeling))),answer);
  }
  const stories=[['invite','A friend feels left out. What could you do?','Invite them to play',['Walk away','Hide the toys']],['crayons','Your friend drops their crayons. What could you do?','Help pick them up',['Kick them away','Laugh at them']],['listen','Someone is speaking. What is a kind choice?','Listen to them',['Shout over them','Take their book']]];
  const [clip,prompt,answer,wrong]=pick(stories);return {...q(prompt,face('happy'),[answer,...wrong].map(v=>choice(v)),answer),clip};
 }
 if(kind==='animals'){
  if(difficulty===0)return animalSoundRound(pick(Object.keys(animalSounds)));
  return difficulty===1?animalQuestion(pick(animalHomes)):habitatQuestion(pick(habitats));
 }
 if(kind==='memory')return {memory:true,pairs:grade==='prek'?3:grade==='grade1'?6:4};
 throw new Error(`Unknown game ${kind}`);
}
const api={categories,grades,games,colors,generate,animalSoundDeck,animalHomesDeck,habitatDeck,shuffle,shape,blob};
if(typeof module!=='undefined')module.exports=api;else root.MiniCatalog=api;
})(typeof window!=='undefined'?window:this);
