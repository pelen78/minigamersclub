const test = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const C = require('../catalog.js');

const grades = ['prek','kinder','grade1'];
const rounds = (grade,kind) => {
  const deck = C.lessonDeck(grade,kind);
  if (deck.length) assert.equal(deck.length,6,grade+'/'+kind);
  return deck.length ? deck : Array.from({length:6},()=>C.generate(grade,kind));
};
function recorded(file) {
  assert.ok(existsSync(join(__dirname, '..', 'audio', file+'.mp3')), file);
}

test('all 27 activities offer valid, unambiguous answers and playable sets',()=>{
  for (const [level,grade] of grades.entries()) {
    const games = C.games[grade];
    assert.equal(new Set(games.map(g=>g.id)).size,9);
    assert.equal(games[6].id,'size');
    for (const game of games) {
      for (let run=0;run<50;run++) for (const q of rounds(grade,game.kind)) {
        if (game.kind==='memory') {
          assert.equal(q.pairs,[3,4,6][level]);
          continue;
        }
        const keys=q.options.map(o=>o.key);
        assert.equal(new Set(keys).size,keys.length);
        assert.ok(keys.includes(q.answer));
        if(q.recording) recorded(q.recording);
        if(q.clip) recorded(grade+'/'+q.clip);
        if(grade==='kinder'&&game.id==='shapes') recorded('kinder/'+q.answer);
      }
    }
  }
});

test('sizes progress from comparing two to finding a rank and ordering four',()=>{
  for (let i=0;i<80;i++) for(const [level,grade] of grades.entries()){
    const deck=rounds(grade,'size');
    assert.equal(new Set(deck.map(q=>q.figure)).size,5);
    assert.equal(new Set(deck.map(q=>q.prompt+'|'+q.figure)).size,6);
    if(level) assert.equal(new Set(deck.map(q=>q.recording)).size,level===1?3:2);
    for(const q of deck){
      assert.equal(q.options.length,level+2);
      const byWidth=q.options.slice().sort((a,b)=>width(a)-width(b));
      function width(o){return Number(o.visual.match(/--big-size\) \* (\d+)/)[1])}
      const keys=byWidth.map(o=>o.key);
      if(level===0)assert.equal(q.answer,q.prompt.includes('bigger')?keys[1]:keys[0]);
      if(level===1)assert.equal(q.answer,keys[q.prompt.includes('middle')?1:q.prompt.includes('biggest')?2:0]);
      if(level===2){
        assert.deepEqual(q.order,q.recording.endsWith('ascending')?keys:keys.reverse());
        assert.notDeepEqual(q.options.map(o=>o.key),q.order);
      }
    }
  }
});

test('patterns use longer units, with a solvable interior gap in first grade',()=>{
  for (const [level,grade] of grades.entries()) for(const q of rounds(grade,'patterns')){
    const colors=[...q.visual.matchAll(/--paint:(#[0-9a-f]+)|class="pattern-slot"/g)].map(m=>m[1]);
    const gap=colors.indexOf(undefined),period=level+2;
    assert.equal(q.options.length,period);
    assert.equal(colors.length,[5,6,8][level]);
    if(level===2) assert.ok(gap>0&&gap<colors.length-1);
    else assert.equal(gap,colors.length-1);
    colors[gap]=q.options.find(o=>o.key===q.answer).visual.match(/--paint:(#[0-9a-f]+)/)[1];
    assert.deepEqual(colors.slice(period),colors.slice(0,-period));
  }
});

test('spelling, emotions and shapes cover different clues in all six rounds',()=>{
  const spelling=rounds('grade1','letters');
  assert.equal(new Set(spelling.map(q=>q.picture)).size,6);
  for(const q of spelling){
    assert.ok(!q.prompt.includes(q.picture));
    const restored=q.visual.replace(/<[^>]+>/g,'').replace('_',q.answer);
    assert.equal(restored,q.picture);
  }
  assert.equal(new Set(rounds('grade1','feelings').map(q=>q.clip)).size,6);
  assert.equal(new Set(rounds('kinder','shapes').map(q=>q.answer)).size,6);
  assert.equal(C.animalSoundDeck().length,6);
  assert.equal(new Set(C.animalHomesDeck(6).map(q=>q.answer)).size,6);
  assert.equal(new Set(C.habitatDeck().map(q=>q.answer)).size,6);
});

test('buttons, tens, neighbors and equations are consistent with the answers',()=>{
  for(let run=0;run<50;run++){
    for(const grade of grades) for(const q of rounds(grade,'count')){
      const ones=(q.visual.match(/class="counter"/g)||[]).length;
      const tens=(q.visual.match(/class="ten-block"/g)||[]).length;
      assert.equal(10*tens+ones,q.answer);
      assert.ok(q.answer<={prek:5,kinder:10,grade1:39}[grade]);
    }
    const neighbors=rounds('kinder','numbers');
    assert.equal(neighbors.filter(q=>q.numberCue.startsWith('before')).length,3);
    for(const q of neighbors){
      const [direction,n]=q.numberCue.split('-');
      assert.equal(q.answer,Number(n)+(direction==='before'?-1:1));
    }
    for(const kind of ['math','subtract']){
      let crossed=0;
      for(const q of rounds('grade1',kind)){
        const [a,b]=q.visual.match(/\d+/g).map(Number);
        assert.equal(q.answer,kind==='math'?a+b:a-b);
        assert.ok(q.answer>=0&&q.answer<=20);
        if(kind==='math'?a<10&&b<10&&a+b>10:a>10&&a-b<10)crossed++;
      }
      assert.ok(crossed>=3);
    }
  }
});
