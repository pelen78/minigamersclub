'use strict';
window.LittleSeedStory={
 id:'glup-little-seed',title:'Glup and the Little Seed',theme:'seed',
 scenes:[
  {id:'discover',task:'discover',items:["seed"],text:"Look! Tap the tiny seed."},
  {id:'plant',task:'plant',items:["seed"],text:"Let's plant it! Tap the seed again."},
  {id:'water',task:'water',items:["water"],text:"Our seed is thirsty! Tap the watering can.",success:'drip',reply:"Drip, drop!"},
  {id:'sun',task:'sun',items:["cloud","cloud"],text:"Let's find the sun! Tap both clouds."},
  {id:'grow',task:'grow',items:["leaf","leaf","leaf"],text:"A sprout! Tap the three leaves."},
  {id:'rain',task:'rain',items:["drop","drop","drop","drop"],text:"Here comes the rain! Tap the drops."},
  {id:'colors',task:'colors',items:["yellow","red","blue","green"],text:"Ooh, look at all the colors!"},
  {id:'friends',task:'friends',items:["bee","butterfly","ladybug"],text:"Our friends are here! Tap each one."},
  {id:'bloom',task:'bloom',items:["flower"],text:"One last tap! Let's open the flower!",success:'flower',reply:"We grew a beautiful flower together!"}
 ]
};
