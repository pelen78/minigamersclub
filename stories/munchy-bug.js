'use strict';
window.MunchyBugStory={
 id:'glup-munchy-bug',title:'Glup and the Munchy Bug',theme:'bug',
 scenes:[
  {id:'egg',task:'hatch',items:["egg"],text:"Oh, a tiny egg! Tap it!",success:'hatch',reply:"Hello, little Munchy Bug!"},
  {id:'monday',task:'feed',items:["strawberry"],text:"It's Monday! Tap the strawberry."},
  {id:'tuesday',task:'feed',items:["blueberry","blueberry"],text:"Tuesday! Let's feed him two blueberries."},
  {id:'wednesday',task:'feed',items:["banana","banana","banana"],text:"Wednesday! Tap the three banana bites."},
  {id:'thursday',task:'feed',items:["carrot","carrot","carrot","carrot"],text:"Thursday! Four crunchy carrots!"},
  {id:'friday',task:'feed',items:["apple","orange","banana","broccoli","blueberry"],text:"It's Friday! Let's eat a rainbow!"},
  {id:'tummy',task:'leaf',items:["leaf"],text:"Ooh, a tummy ache! Tap the leaf.",success:'better',reply:"Ah, much better!"},
  {id:'sleep',task:'sleep',items:["star","star","star"],text:"He's sleepy. Tap the stars.",success:'cozy',reply:"Good night, little Bug."},
  {id:'cocoon',task:'reveal',items:["cocoon"],text:"What's wiggling? Tap the cocoon!",success:'wings',reply:"Wow! A butterfly! We helped him grow!"}
 ]
};
