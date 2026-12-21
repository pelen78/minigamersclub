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
const entries={
 prek:[
  ['colors','Color Match','Find a color','colors'],['shapes','Shape Finder','Find shapes and colors','shapes'],['count','Count It!','Count from 1 to 5','numbers'],
  ['letters','Letter Twins','Match capital letters','letters'],['feelings','How Do I Feel?','Match faces to feelings','feelings'],['animals','Animal Sounds','Who says woof?','animals'],
  ['size','Big & Small','Compare two sizes','shapes'],['memory','First Pairs','Find 3 matching pairs','shapes'],['patterns','What Comes Next?','Continue two alternating colors','shapes']
 ],
 kinder:[
  ['count','Count & Add','Put two groups together','numbers'],['shapes','Shape Detective','Count the sides','shapes'],['numbers','Number Neighbors','Numbers up to 20','numbers'],
  ['letters','Letter Partners','Match big and small letters','letters'],['feelings','Feeling Stories','Listen to a little story','feelings'],['animals','Animal Homes','Discover where animals live','animals'],
  ['size','Big & Small','Find the biggest, smallest or middle size','shapes'],['memory','Memory Match','Find 4 matching pairs','shapes'],['patterns','Pattern Builder','Continue a three-part pattern','shapes']
 ],
 grade1:[
  ['math','Math Blast','Add within 20','numbers'],['subtract','Take Away','Subtract within 20','numbers'],['count','Groups of Ten','Count tens and ones','numbers'],
  ['letters','Spell It!','Complete a familiar word','letters'],['feelings','Kind Choices','Think about helping others','feelings'],['animals','Animal Habitats','Match animals to their habitats','animals'],
  ['size','Big & Small','Order four sizes in either direction','shapes'],['memory','Memory Challenge','Find 6 matching pairs','shapes'],['patterns','Pattern Puzzles','Repair a four-part pattern','shapes']
 ]
};
const games=Object.fromEntries(Object.entries(entries).map(([grade,items])=>[grade,items.map(([kind,name,desc,category])=>({id:kind,kind,name,desc,category,art:categories.find(c=>c.id===category).art}))]));
const colors=[['Red','#eb5859'],['Blue','#489edd'],['Yellow','#f4c84f'],['Green','#67b67f'],['Orange','#f39853'],['Purple','#ae88cc']];
const matchColors=[...colors,['Pink','#f497b6'],['Brown','#9a6a43'],['Black','#34363d'],['White','#fffdf8']];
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
 const others=shuffle(habitats.filter(([,place])=>place!==answer)).slice(0,3);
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
// Include plausible mistakes first, then fill from nearby values without duplicates.
function numberOptions(n,min,max,mistakes=[],count=4){
 const close=shuffle([-3,-2,-1,1,2,3]).map(d=>n+d);
 const options=new Set([n]);
 for(const v of [...mistakes,...close]){
  if(v>=min&&v<=max)options.add(v);
  if(options.size===count)break;
 }
 return [...options].map(value=>choice(String(value),value));
}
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
const shapeClues={
 circle:'Find the shape with no straight sides.',
 triangle:'Find the shape with 3 sides.',
 square:'Find the shape with 4 equal sides.',
 rectangle:'Find the shape with two long sides and two short sides.',
 star:'Find the shape with five points.',
 hexagon:'Find the shape with six sides.'
};
function detective(target){
 const other=shuffle(Object.keys(shapeClues).filter(name=>name!==target)).slice(0,3);
 const paints=shuffle(colors);
 return q(shapeClues[target],'',[target,...other].map((s,i)=>choice(cap(s),s,shape(s,paints[i][1]))),target);
}

const sizeClues={
 largest:'Find the biggest shape!',
 smallest:'Find the smallest shape!',
 middle:'Find the middle-sized shape.',
 ascending:'Tap from smallest to biggest.',
 descending:'Tap from biggest to smallest.'
};
const sizeTasks={
 prek:['big','small'],
 kinder:['largest','smallest','middle'],
 grade1:['ascending','descending']
};
function sizeQuestion(grade,figure=pick(prekShapes),task=pick(sizeTasks[grade])){
 const scales={prek:[4,9],kinder:[4,7,10],grade1:[4,6,8,10]}[grade];
 const tint=figure==='star'?'#00adb7':pick(colors)[1];
 const options=scales.map((units,i)=>{
  const key=grade==='prek'?(i?'big':'small'):units;
  const label=grade==='prek'?cap(key)+' '+figure:cap(figure)+', size '+units;
  return choice(label,key,shape(figure,tint,'calc(var(--big-size) * '+units+' / '+scales.at(-1)+')'));
 });
 if(grade==='prek'){
  return {...q(`Which ${figure} is ${task==='big'?'bigger':'smaller'}?`,'',options,task),figure};
 }
 const prompt=sizeClues[task],recording=grade+'/'+task;
 if(grade==='kinder'){
  const answer={smallest:scales[0],middle:scales[1],largest:scales[2]}[task];
  return {...q(prompt,'',options,answer),figure,recording};
 }
 const order=task==='ascending'?scales:scales.slice().reverse();
 const question=q(prompt,'',options,order[0]);
 // A puzzle should never arrive already lined up in the requested order.
 if(question.options.every((o,i)=>o.key===order[i]))question.options.push(question.options.shift());
 return {...question,figure,recording,order};
}

const repeats={
 prek:[[0,1]],
 kinder:[[0,0,1],[0,1,1],[0,1,2]],
 grade1:[[0,1,0,2],[0,1,2,1],[0,0,1,2],[0,1,2,2],[0,1,1,2],[0,1,2,3]]
};
function patternQuestion(grade,unit=pick(repeats[grade])){
 const repair=grade==='grade1';
 const paints=shuffle(colors).slice(0,{prek:2,kinder:3,grade1:4}[grade]);
 const sequence=unit.concat(unit);
 // The intact repeat supplies a unique clue for every interior gap.
 const gap=repair?rnd(1,sequence.length-2):grade==='prek'?sequence.length:sequence.length-1;
 if(gap===sequence.length)sequence.push(unit[0]);
 const answer=paints[sequence[gap]][0];
 const visual=sequence.map((index,i)=>i===gap?'<span class="pattern-slot">?</span>':blob(paints[index][1],42)).join('');
 const prompt=repair?'Which color is missing?':'Which color comes next?';
 const question=q(prompt,'<div class="pattern">'+visual+'</div>',paints.map(([name,color])=>choice(name,name,blob(color,50))),answer);
 if(repair)question.recording='grade1/missing';
 return question;
}

const kindChoices=[
 ['invite','A friend feels left out. What could you do?','sad','Invite them to play','Walk away','Hide the toys'],
 ['crayons','Your friend drops their crayons. What could you do?','surprised','Help pick them up','Kick them away','Laugh at them'],
 ['listen','Someone is speaking. What is a kind choice?','happy','Listen to them','Shout over them','Take their book'],
 ['fall','A friend falls down. How can you help?','scared','Ask if they are OK','Race ahead','Point and laugh'],
 ['share','Two kids want one toy. What could they do?','angry','Take turns','Grab the toy','Hide it'],
 ['sad','A friend looks sad. What could you say?','sad','Want to talk?','Go away!','Stop crying!']
];
function kindnessQuestion([clip,prompt,mood,answer,...wrong]){
 return {...q(prompt,face(mood),[answer,...wrong].map(v=>choice(v)),answer),clip};
}
function countQuestion(grade,amount){
 if(grade==='prek'){
  const n=amount??rnd(1,5);
  return q('How many buttons can you count?',counters(n),numberOptions(n,1,5,[],3),n);
 }
 if(grade==='kinder'){
  const a=amount?.[0]??rnd(1,5),b=amount?.[1]??rnd(1,5),n=a+b;
  return q('How many buttons altogether?',`<div class="groups">${counters(a)}<span>+</span>${counters(b)}</div>`,numberOptions(n,1,10,[pick([a,b]),n-1,n+1]),n);
 }
 const tens=amount?.[0]??rnd(1,3),ones=amount?.[1]??rnd(0,9),n=tens*10+ones;
 const blocks=Array.from({length:tens},()=>'<span class="ten-block">10</span>').join('');
 return q('How many? Each long block is ten.',`<div class="tens">${blocks}${counters(ones)}</div>`,numberOptions(n,0,49,[tens+ones,n+pick([-10,10]),n+pick([-1,1])]),n);
}
function neighbor(n,direction){
 const answer=direction==='before'?n-1:n+1;
 return {...q(`What comes ${direction} ${n}?`,`<div class="letter-block">${n}</div>`,numberOptions(answer,1,20,[n,2*n-answer]),answer),numberCue:direction+'-'+n};
}
function arithmetic(kind,a,b){
 const subtract=kind==='subtract',result=subtract?a-b:a+b;
 const prompt=subtract?'Take the second number away from the first. How many are left?':'Add the two numbers. What is the sum?';
 const wrong=[result+pick([-1,1]),subtract?a+b:Math.abs(a-b),result+pick([-2,2])];
 return q(prompt,`<div class="equation">${a} ${subtract?'−':'+'} ${b} = ?</div>`,numberOptions(result,0,20,wrong),result);
}

const alphabet='abcdefghijklmnopqrstuvwxyz'.split('');
const words=['cat','dog','sun','hat','cup','bed','pig','map'];
function letterOptions(target,count){
 const similar='bdpq|mnuw|ceoa|iljt|hnr|sfz|vxy|gq|kt'.split('|').find(group=>group.includes(target))||'';
 return [...new Set([target,...shuffle(similar),...shuffle(alphabet)])].slice(0,count);
}
function spelling(word,index){
 const letter=word[index];
 const blocks=word.split('').map((l,i)=>i===index?'<span class="letter-block letter-slot">_</span>':`<span class="letter-block">${l}</span>`).join('');
 // The spoken word and picture give the clue without printing the missing letter.
 const visual=`<div class="word-blocks">${blocks}</div>`;
 return {...q('Complete the word.',visual,letterOptions(letter,4).map(v=>choice(v)),letter),clip:word,picture:word};
}

// Balance the six rounds so an entire session cannot skip a skill by chance.
function lessonDeck(grade,kind){
 if(kind==='size'){
  const tasks=sizeTasks[grade];
  const goals=Array.from({length:6/tasks.length},()=>shuffle(tasks)).flat();
  const figures=['star',...shuffle(prekShapes.filter(s=>s!=='star'))];
  figures.push(pick(figures.filter((figure,i)=>i!==4&&goals[i]!==goals[5])));
  return figures.map((figure,i)=>sizeQuestion(grade,figure,goals[i]));
 }
 if(kind==='patterns'){
  const units=repeats[grade];
  return Array.from({length:6/units.length},()=>shuffle(units)).flat().map(unit=>patternQuestion(grade,unit));
 }
 if(grade==='kinder'){
  if(kind==='shapes')return shuffle(Object.keys(shapeClues)).map(detective);
  if(kind==='numbers'){
   const lower=shuffle([2,3,4,5,6,7,8,9]).slice(0,3);
   const upper=shuffle([10,11,12,13,14,15,16,17,18,19]).slice(0,3);
   const directions=shuffle(['before','after','before','after','before','after']);
   return [...lower,...upper].map((n,i)=>neighbor(n,directions[i]));
  }
  if(kind==='count'){
   return [...shuffle([2,3,4,5]).slice(0,3),...shuffle([6,7,8,9,10]).slice(0,3)].map(sum=>{
    const a=rnd(Math.max(1,sum-5),Math.min(5,sum-1));
    return countQuestion(grade,[a,sum-a]);
   });
  }
 }
 if(grade==='grade1'){
  if(kind==='letters')return shuffle(words).slice(0,6).map((word,i)=>spelling(word,[0,2,1][i%3]));
  if(kind==='feelings')return shuffle(kindChoices).map(kindnessQuestion);
  if(kind==='count')return shuffle([1,2,3]).flatMap(tens=>{
   const ones=shuffle([0,1,2,3,4,5,6,7,8,9]).slice(0,2);
   return ones.map(digit=>countQuestion(grade,[tens,digit]));
  });
  if(kind==='math'||kind==='subtract'){
   // Include crossing ten and reaching the upper end of the range in every game.
   const sums=[...shuffle([6,7,8,9,10]).slice(0,2),...shuffle([11,12,13,14,15,16,17,18]).slice(0,3),pick([19,20])];
   return sums.map(sum=>{
    const part=sum>18?10:rnd(Math.max(2,sum-9),Math.min(9,sum-2));
    return kind==='math'?arithmetic(kind,part,sum-part):arithmetic(kind,sum,part);
   });
  }
 }
 return [];
}
function generate(grade,kind){
 const difficulty={prek:0,kinder:1,grade1:2}[grade];
 if(difficulty===undefined)throw new Error('Unknown grade');
 if(kind==='colors'){
  const opts=shuffle(difficulty?colors:matchColors).slice(0,4),c=pick(opts);
  return q(`Find ${c[0].toLowerCase()}.`,'<span class="question-symbol">?</span>',opts.map(v=>choice(v[0],v[0],blob(v[1]))),c[0]);
 }
 if(kind==='shapes')return difficulty?detective(pick(Object.keys(shapeClues))):prekShape();
 if(kind==='size')return sizeQuestion(grade);
 if(kind==='count')return countQuestion(grade);
 if(kind==='numbers')return neighbor(rnd(2,19),pick(['before','after']));
 if(kind==='math'||kind==='subtract'){
  const a=kind==='subtract'?rnd(3,20):rnd(1,10);
  return arithmetic(kind,a,rnd(1,kind==='subtract'?a:10));
 }
 if(kind==='letters'){
  if(grade==='grade1')return spelling(pick(words),rnd(0,2));
  const letter=pick(alphabet),upper=cap(letter);
  const target=difficulty?letter:upper;
  const options=difficulty?letterOptions(letter,4):[upper,...shuffle(alphabet.filter(l=>l!==letter)).slice(0,2).map(cap)];
  return q(difficulty?`Find the small letter for ${upper}.`:`Find the matching letter ${upper}.`,`<div class="letter-block">${upper}</div>`,options.map(v=>choice(v)),target);
 }
 if(kind==='patterns')return patternQuestion(grade);
 if(kind==='feelings'){
  if(grade==='grade1')return kindnessQuestion(pick(kindChoices));
  const feelings=Object.keys(feelingStories),answer=pick(feelings);
  const options=[answer,...shuffle(feelings.filter(feeling=>feeling!==answer)).slice(0,grade==='prek'?2:3)];
  const prompt=difficulty===0?`Find the ${answer} face.`:feelingStories[answer];
  return q(prompt,'',options.map(feeling=>choice(cap(feeling),feeling,face(feeling))),answer);
 }
 if(kind==='animals'){
  if(difficulty===0)return animalSoundRound(pick(Object.keys(animalSounds)));
  return difficulty===1?animalQuestion(pick(animalHomes)):habitatQuestion(pick(habitats));
 }
 if(kind==='memory')return {memory:true,pairs:grade==='prek'?3:grade==='grade1'?6:4};
 throw new Error(`Unknown game ${kind}`);
}
const api={categories,grades,games,colors,generate,lessonDeck,animalChoice,animalSoundDeck,animalHomesDeck,habitatDeck,shuffle,shape,blob};
if(typeof module!=='undefined')module.exports=api;else root.MiniCatalog=api;
})(typeof window!=='undefined'?window:this);
