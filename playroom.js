'use strict';

// Each rectangle is in the original illustration's coordinate space. Offsets
// skip the browser margin around the artwork. All controls remain real buttons.
window.Playroom = (() => {
  const sheets = {
    home:     [1878,1212,45,42],
    levels:   [1870,1186,47,28],
    shelf:    [1936,1220,59,62],
    activity: [1586,992,0,0],
    color:    [1586,992,0,0],
    stories:  [1585,992,0,0]
  };
  const percent = (n,d) => d ? (100*n/d).toFixed(5)+'%' : '0%';
  function image(sheet, [x,y,w,h], property='--art') {
    const [width,height,dx,dy] = sheets[sheet];
    const pos = percent(x+dx,width-w)+' '+percent(y+dy,height-h);
    return `${property}:url("assets/playroom/${sheet}.png") ${pos}/${percent(width,w)} ${percent(height,h)} no-repeat;`;
  }
  function place([x,y,w,h], width=1790, height=1120) {
    return `--x0:${x};--width:${w};--left:${percent(x,width)};--top:${percent(y,height)};--w:${percent(w,width)};--h:${percent(h,height)};`;
  }
  function piece(name, sheet, source, target=source, width, height) {
    return `<span class="room-piece ${name}" aria-hidden="true" style='${place(target,width,height)}${image(sheet,source)}'></span>`;
  }
  function control(cls, action, label, sheet, rect, width, height) {
    return `<button type="button" class="room-piece room-control ${cls}" data-action="${action}" aria-label="${label}" style='${place(rect,width,height)}${image(sheet,rect)}'></button>`;
  }
  // Stretch only the clear wall and wood between objects on a wide display.
  // A band ends at the given y. Each [start,end] range is free of artwork.
  const shelfGaps=[[460,466],[852,856],[889,896],[1283,1287],[1320,1326],[1732,1737]];
  const toyGaps=[[479,485],[848,854],[902,911],[1260,1272],[1326,1331],[1733,1736]];
  const expanses = {
    home:[
      [92,[500,633],[1500,1542]],
      [405,[305,373],[1495,1530]],
      [452,[424,430],[1460,1535]],
      [1120,[584,604],[1140,1156]]
    ],
    levels:[
      [92,[500,633],[1500,1542]],
      [403,[305,350],[1495,1530]],
      [455,[338,353],[1366,1416]],
      [1120,[581,595],[1174,1192]]
    ],
    shelf:[
      [121,[480,622],[1399,1540]],
      [383,...toyGaps],
      [474,...shelfGaps],
      [692,...toyGaps],
      [756,...shelfGaps],
      [839,[500,506],...toyGaps.slice(1)],
      [986,...toyGaps],
      [1120,...shelfGaps]
    ],
    stories:[
      [105,[431,608],[1112,1338]],
      [203,[519,681],[1160,1424]],
      [518,[778,794],[1113,1128]],
      [610,[519,681],[1160,1424]],
      [992,[778,794],[1113,1128]]
    ],
    activity:[
      [173,[441,477],[1160,1371]],
      [573,[258,306],[1384,1393]]
    ],
    color:[
      [110,[394,426],[1232,1374]],
      [418,[316,404],[1363,1367]]
    ]
  };
  function panorama(sheet,w,h) {
    if(!expanses[sheet])return '';
    let top=0;
    const bands=expanses[sheet].map(([bottom,...gaps],index)=>{
      const stops=[0,...gaps.flat(),w];
      const height=bottom-top;
      const featherAbove=(sheet==='activity'||sheet==='color')&&index===1?12:0;
      const pieces=stops.slice(1).map((end,i)=>{
        const x=stops[i],width=end-x;
        return `<span style='flex:${i%2} 0 calc(${width} * var(--unit));${image(sheet,[x,top-featherAbove,width,height+featherAbove])}'></span>`;
      }).join('');
      top=bottom;
      return `<div style="height:${percent(height,h)};--overlap:calc(${featherAbove} * var(--unit))">${pieces}</div>`;
    });
    return `<div aria-hidden="true" class="panorama">${bands.join('')}</div>`;
  }

  function toolbar(sheet, back) {
    const compact = ['color','stories','activity'].includes(sheet);
    const w = compact?(sheet==='stories'?1585:1586):1790, h = compact?992:1120;
    const shelf = sheet==='shelf';
    const logo = compact ? [34,10,sheet==='activity'?411:354,90] : [33,14,shelf?409:468,101];
    // The star in two source captures was obscured by a browser Save badge.
    // Use the unobstructed logo from the same set, including its window light.
    const cleanLogo = sheet==='levels' || shelf;
    const brand = cleanLogo
      ? piece('room-brand-fix','home',[0,0,150,115],shelf?[4,5,138,106]:[0,0,150,115])
      : '';
    const backRects = {levels:[42,128,222,76],shelf:[41,126,243,77],color:[36,106,200,69],activity:[36,111,212,69],stories:[36,111,212,69]};
    const sound = compact ? [1381,11,89,89] : [1559,14,100,100];
    const music = compact ? [1478,11,89,89] : [1668,14,100,100];
    return `${panorama(sheet,w,h)}<div class="room-tools">
      ${brand}
      <button type="button" class="room-piece room-control room-logo" data-action="home" aria-label="Glup Games home"
        style='${place(logo,w,h)}${image('home',[33,14,468,101])}'></button>
      ${back ? control('room-back',back[0],back[1],back[2]||sheet,backRects[back[2]||sheet],w,h) : ''}
      ${control('room-audio','sound','Sound',sheet,sound,w,h)}
      ${control('room-music','music','Music',sheet,music,w,h)}
    </div>`;
  }
  const menu = {
    home: {
      title:'What shall we do today?', id:'home-title', row:398, cuts:[0,595,1150,1790],
      toys:[[49,401,532,518],[605,463,536,449],[1153,485,585,420]],
      labels:[[74,916,505,169],[636,916,506,169],[1194,916,524,169]]
    },
    levels: {
      title:'Choose your level!', id:'levels-title', row:398, cuts:[0,589,1186,1790],
      toys:[[70,423,515,488],[592,483,587,402],[1199,402,544,515]],
      labels:[[74,916,505,169],[636,916,506,169],[1194,916,524,169]]
    },
    color: {
      title:'Coloring Books. Pick a picture!', id:'coloring-library-title', row:418, cuts:[0,421,793,1172,1586],
      toys:[[0,418,421,445],[421,418,372,445],[793,418,379,445],[1172,418,414,445]],
      labels:[[42,865,370,94],[431,865,351,94],[802,865,371,94],[1185,865,379,94]]
    }
  };
  function choices(sheet, items) {
    const {title,id,row,cuts,toys,labels} = menu[sheet];
    const color = sheet==='color', width = cuts.at(-1), height = color?992:1120;
    const hero = [0,0,width,row];
    const portrait = color?[365,111,1010,307]:[335,20,1180,445];
    const mascot = color?[407,117,364,290]:[371,96,433,304];
    return `<section class="room room-menu room-${sheet}" aria-labelledby="${id}">
      <h1 class="room-sr" id="${id}">${title}</h1>
      ${toolbar(sheet,sheet==='home'?null:['home','Back to home'])}
      ${color?piece('color-books-heading','color',[427,0,804,110],undefined,1586,992):''}
      <div class="room-hero" style='${place(hero,width,height)}${image(sheet,hero)}${image(sheet,portrait,'--portrait')}'></div>
      <button type="button" class="room-piece room-friend" style="${place(mascot,width,height)}" data-action="${sheet==='levels'?'welcome':'hello'}" aria-label="Hear Glup"></button>
      <nav class="room-choices" aria-label="${title}" style="--row:${percent(row,height)}">
        ${items.map(({name,action,attrs=''},i)=>{
          const rect=[cuts[i],row,cuts[i+1]-cuts[i],height-row];
          const [x,y,w,h]=labels[i];
          return `<button type="button" class="room-choice" data-action="${action}" ${attrs} aria-label="${name}"
            style='--share:${rect[2]};${image(sheet,rect)}'>
            <span class="room-toy" aria-hidden="true" style='--ratio:${toys[i][2]}/${toys[i][3]};${image(sheet,toys[i])}'></span>
            ${piece('room-pill',sheet,labels[i],[x-rect[0],y-row,w,h],rect[2],rect[3])}
          </button>`;
        }).join('')}
      </nav>
    </section>`;
  }
  function home() {
    return choices('home',[{name:'Play',action:'levels'},{name:'Color',action:'coloring-library'},{name:'Stories',action:'stories'}]);
  }
  function levels(grades) {
    return choices('levels',grades.map(g=>({name:g.name,action:'grade',attrs:`data-grade="${g.id}"`})));
  }
  function gallery(drawings) {
    return choices('color',drawings.map(d=>({name:d.title,action:'coloring',attrs:`data-drawing="${d.id}" id="coloring-page-${d.id}"`})));
  }
  // On a narrow screen the character and bubble sit above the bookcase.
  // Clip in source coordinates so the edges stay smooth at any pixel density.
  const portraits = {
    shelf:{
      figure:[95,563,468,560],
      outline:`M158 671 C121 658 127 600 168 595 C214 588 231 635 201 661
        L217 688 Q241 676 272 673 C252 656 231 620 269 609 C267 626 300 623 315 648
        Q322 654 320 671 L330 671 L342 642 C311 619 335 564 375 575
        C419 588 415 650 361 647 L351 676 Q449 710 457 839
        Q467 840 487 821 Q509 804 514 826 L509 841
        C546 831 581 875 523 888 Q493 890 469 908 L438 917 Q409 974 363 996
        L365 1023 C421 1041 427 1101 367 1097 Q310 1099 289 1082
        Q277 1122 207 1113 C163 1110 166 1043 228 1036 L235 1001 Q207 993 174 969
        C126 1042 73 985 149 921 Q114 815 164 741 Q175 724 202 703 L182 670 Q174 673 158 671 Z`,
      bubble:[96,305,368,298],
      rim:'M242 555 C63 530 58 356 229 318 C455 265 575 525 276 555 Q266 584 240 599 Q248 574 242 555Z'
    },
    stories:{
      figure:[13,446,366,539],
      outline:`M89 545 C52 527 70 478 108 481 C146 484 151 520 129 540
        L143 561 Q167 549 192 549 C171 534 177 493 200 486 C195 506 229 493 239 531
        L246 510 C217 480 258 434 291 459 C319 483 292 525 265 518 L252 554
        Q311 578 322 610 C339 601 345 625 331 624 Q334 658 324 663 Q342 690 331 715
        L340 713 L356 724 L353 756 C377 766 371 809 346 817
        Q362 838 352 857 C411 940 329 980 195 979 C47 981 -23 912 58 850
        Q61 821 85 809 Q61 774 109 745 Q75 728 68 675 L63 680 L60 672 L67 665
        Q59 612 125 569 L112 545 Q100 548 89 545 Z`,
      bubble:[31,216,325,263],
      rim:'M159 437 C-8 423 -4 260 141 228 C359 183 453 415 202 437 Q185 463 158 475 Q166 451 159 437 Z'
    }
  };
  function portrait(sheet) {
    const {figure,outline,bubble,rim}=portraits[sheet];
    const [,,dx,dy]=sheets[sheet];
    const crop=([x,y,w,h])=>image(sheet,[x-dx,y-dy,w,h]);
    function mask(name,[x,y,w,h],path){
      return `<clipPath id="${name}" clipPathUnits="objectBoundingBox"><path transform="scale(${1/w} ${1/h}) translate(-${x} -${y})" d="${path}"/></clipPath>`;
    }
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${mask('portrait-glup',figure,outline)}${mask('portrait-bubble',bubble,rim)}</defs></svg>
      <span class="portrait-glup" style='${crop(figure)};aspect-ratio:${figure[2]}/${figure[3]}'></span>
      <span class="portrait-bubble" style='${crop(bubble)};aspect-ratio:${bubble[2]}/${bubble[3]}'></span>`;
  }


  function stories() {
    return `<section class="room room-stories" id="stories-library" aria-labelledby="stories-title" style='${image('stories',[0,0,1585,992])}'>
      <h1 id="stories-title" class="room-sr">Stories</h1>
      ${toolbar('stories',['home','Back to home'])}
      ${piece('book-heading','stories',[639,0,460,102],undefined,1585,992)}
      <div class="book-friend" aria-hidden="true">${portrait('stories')}</div>
      ${['Play-Along','Read-Along'].map((name,i)=>`<section class="book-row" aria-label="${name}" style="--shelf:${i}">
        ${piece('book-sign','stories',i?[693,532,465,85]:[698,115,447,86],undefined,1585,992)}
        ${control('book-prev','prev-books','Previous '+name+' stories','stories',[383,i?719:316,84,91],1585,992)}
        <div class="book-rail" role="group" aria-label="${name} stories"></div>
        ${control('book-next','next-books','Next '+name+' stories','stories',[1447,i?719:316,84,91],1585,992)}
      </section>`).join('')}
    </section>`;
  }

  function title(name, size) {
    const space = name.lastIndexOf(' ');
    const split = space>0 ? space : name.length;
    return `<h1 class="room-title" style="--type:${size}cqw"><span>${name.slice(0,split)}</span>${name.slice(split)}</h1>`;
  }
  function cubby(game, i, grade, completed) {
    const col = i%3, row = Math.floor(i/3);
    const rect = [[451,883,1314][col],[164,474,783][row], [408,398,422][col],[289,288,275][row]];
    const label = [[470,899,1331][col],[385,692,986][row], [381,382,388][col],68];
    const labelPos = place([label[0]-rect[0],label[1]-rect[1],label[2],label[3]],rect[2],rect[3]);
    const done = completed[grade+':'+game.id];
    const name = game.name;
    const math = grade==='grade1' && i<2 || grade==='kinder' && i===0;
    const signs = game.id==='subtract'?['5','−','2']:['2','+','3'];
    return `<button class="room-piece cubby" style='${place(rect)}${image('shelf',rect)}'
        type="button" data-action="start" data-game="${game.id}" aria-label="${name}${done?', played':''}">
        ${math ? `<span class="math-toys" aria-hidden="true">${signs.map(s=>`<b>${s}</b>`).join('')}</span>`:''}
        ${i===5?'<span class="clear-badge"></span>':''}
        <span class="room-piece cubby-pill" style='${labelPos}${image('shelf',label)}'>
          ${grade!=='prek' && game.id!=='size'?`<span class="cubby-label" style="--type:${Math.min(2.17,29/name.length)}cqw;--letters:${name.length}">${name}</span>`:''}
        </span>
        ${done?'<span class="played-tick" aria-hidden="true">✓</span>':''}
      </button>`;
  }
  function shelf(grade, games, completed) {
    const name=grade.name+' Games';
    return `<section class="room room-shelf" aria-label="${name}" style='${image('shelf',[0,0,1790,1120])}'>
      ${toolbar('shelf',['levels','Back to Levels'])}
      ${grade.id==='prek'?`<h1 class="room-sr">${name}</h1>${piece('shelf-heading','shelf',[630,0,760,121])}`:title(name,grade.id==='kinder'?4.17:4.7)}
      <button type="button" class="room-piece shelf-glup" aria-label="Hear Glup say pick a game" data-action="pick-game" style='${place([28,212,384,845])}'>${portrait('shelf')}</button>
      <nav class="cubbies" aria-label="Pick a game">
        ${games.map((game,i)=>cubby(game,i,grade.id,completed)).join('')}
      </nav>
    </section>`;
  }

  // Paint is clipped to the vessel so that highlights, the tabletop and
  // porcelain bases stay in place when the next question changes the colors.
  const potEdges = [0,426,795,1164,1586];
  const potCenters = [239,613,980,1349];
  const paint = {
    Brown:[0], Purple:[1], Orange:[2], Black:[3],
    Red:[2,'hue-rotate(-33deg) saturate(1.5)'],
    Blue:[1,'hue-rotate(-67deg) brightness(1.22)'],
    Green:[2,'hue-rotate(80deg) saturate(1.25)'],
    Yellow:[2,'hue-rotate(25deg) brightness(1.35)'],
    Pink:[1,'hue-rotate(53deg) brightness(1.45) contrast(.77)'],
    White:[2,'grayscale(1) brightness(1.65) contrast(.65) brightness(1.21)']
  };
  function paintPots(options) {
    return options.map((o,i)=>{
      const [source,filter] = paint[o.key];
      const l=potEdges[i], width=potEdges[i+1]-l;
      const photo=[potCenters[source]-177,573,354,393];
      const layer=place([potCenters[i]-177-l,0,354,393],width,419)+image('activity',photo);
      return `<button class="paint-choice" type="button" data-action="answer" data-option="${i}" aria-label="${o.label}"
          style="--share:${width};">
        <span aria-hidden="true" class="room-piece pot" style='${layer}'>
          ${filter?`<span class="paint-tint" style="filter:${filter}"></span>`:''}
        </span>
      </button>`;
    }).join('');
  }
  function activity(grade, game) {
    const original = game.kind==='colors';
    return `<section class="room room-activity" data-game-kind="${game.kind}" data-level="${grade}" aria-label="${game.name}">
      ${toolbar('activity',['games','Back to games'])}
      <div class="activity-hero" style='${image('activity',[0,0,1586,573])}${image('activity',[270,173,1165,400],'--portrait')}'></div>
      <div class="room-lesson">
      ${original?`<h1 class="room-sr">Color Match</h1>${piece('color-heading','activity',[480,2,679,98],undefined,1586,992)}`:title(game.name, Math.min(5.5,77/game.name.length))}
      <div class="room-progress" aria-label="Activity progress">
        <span id="round-label"></span><div id="progress"></div>
      </div>
      <div class="room-prompt" id="question" aria-live="polite"></div>
      ${control('listen-again','listen','Listen again','activity',[829,391,421,89],1586,992)}
      </div>
      <div class="room-table">
        <div class="room-clue" id="question-visual"></div>
        <div id="answers"></div>
      </div>
      <p id="feedback" role="status"></p>
    </section>`;
  }
  const fitPrompt = new ResizeObserver(entries=>{
    for(const {target} of entries) {
      const copy=target.firstElementChild;
      if(!copy||!target.clientHeight)continue;
      copy.style.fontSize='';
      for(let size=96;size>=58 && copy.offsetHeight>target.clientHeight;size-=4){
        copy.style.fontSize=size+'%';
      }
    }
  });
  // Picture clues let a child solve a spelling round even with sound off.
  const picturePaths = {
    sun:'<path stroke="#f99716" stroke-width="5" d="M32 4v6m0 44v6M4 32h6m44 0h6M12 12l5 5m30 30 5 5M12 52l5-5m30-30 5-5"/><circle cx="32" cy="32" r="16" fill="#ffd632" stroke="#ffac12"/>',
    cup:'<path d="M44 21h5c15 0 10 22-5 22" stroke="#05798b" fill="none" stroke-width="6"/><path d="M9 15h38l-3 28q-1 10-16 10T12 43Z" fill="#10b7ca"/><ellipse cx="28" cy="15" rx="19" ry="5" fill="#056781" stroke="#86e6e9"/><path d="M16 25l1 12" stroke="#95f9ef" stroke-width="4"/>',
    hat:'<ellipse cx="32" cy="43" rx="29" ry="9" fill="#953258"/><path fill="#ff7061" d="M11 42l6-23q2-7 9-4l6 2 6-2q7-3 9 4l6 23q-21 8-42 0Z"/><path fill="#ffcd42" d="M14 31q18 7 36 0l2 8q-20 7-40 0Z"/>',
    bed:'<path fill="#b26535" d="M3 14h6v21h46V25h6v28h-6v-7H9v7H3Z"/><rect x="9" y="25" width="20" height="11" rx="5" fill="#fff" stroke="#9ac8dd"/><path fill="#17acbf" d="M24 24h22q9 0 9 9v8H20V28q0-4 4-4Z"/>',
    map:'<path fill="#94d561" stroke="#398868" d="M5 16l18-6 18 6 18-6v38l-18 6-18-6-18 6Z"/><path fill="#fff0af" d="M23 10l18 6v38l-18-6Z"/><path stroke="#18a1cf" stroke-width="4" fill="none" d="M5 37q11-10 19 0t18 0 17-1"/><path stroke="#d12e48" stroke-width="4" d="M40 20l9 9m0-9-9 9"/>'
  };
  function wordPicture(word) {
    const path=picturePaths[word];
    if(path)return `<svg class="spell-picture" role="img" aria-label="${word}" viewBox="0 0 64 64" stroke-linecap="round">${path}</svg>`;
    return `<span class="spell-picture" role="img" aria-label="${word}">${MiniCatalog.animalChoice(word[0].toUpperCase()+word.slice(1)).visual}</span>`;
  }
  function sizeGuide(order) {
    return `<div class="size-guide" role="group" aria-label="Size order">${order.map((units,i)=>
      `<span class="size-step" style="--scale:${units/10}" ${i===0?'aria-current="step"':''}>${i+1}</span>`
    ).join('')}</div>`;
  }
  function markSize(button,step) {
    const marker=document.querySelectorAll('.size-step')[step];
    marker.removeAttribute('aria-current');
    marker.classList.add('filled');
    marker.nextElementSibling?.setAttribute('aria-current','step');
    button.querySelector('.size-base').textContent=step+1;
  }
  function question(q, color, escape) {
    const prompt=document.getElementById('question');
    const copy=document.createElement('span');
    copy.textContent=q.prompt;
    prompt.replaceChildren(copy);
    fitPrompt.disconnect();
    fitPrompt.observe(prompt);
    prompt.classList.toggle('original-prompt',color && q.answer==='Purple');
    const length=q.prompt.length;
    prompt.style.setProperty('--type', (length<13?5.7:length<26?3.72:length<35?3.28:length<47?2.81:length<64?2.27:length<81?2.05:1.83)+'cqw');
    const clue=document.getElementById('question-visual');
    clue.innerHTML=color||q.visual?.includes('sound-cue')?'':q.visual||'';
    if(q.picture)clue.insertAdjacentHTML('afterbegin',wordPicture(q.picture));
    if(q.order)clue.innerHTML=sizeGuide(q.order);
    const answers=document.getElementById('answers');
    answers.style.setProperty('--count',q.options?.length||0);
    if(!q.options)return;
    answers.className=color?'paint-pots':'room-answers';
    answers.innerHTML=color?paintPots(q.options):q.options.map((o,i)=>
      `<button type="button" class="room-answer" data-action="answer" data-option="${i}" aria-label="${escape(o.label)}">
        ${o.visual?`<span class="room-object">${o.visual}</span>`:''}
        ${q.figure?'<span class="size-base" aria-hidden="true"></span>':`<span class="room-answer-text">${escape(o.label)}</span>`}
      </button>`).join('');
    document.getElementById('feedback').textContent='';
  }
  function finish(game) {
    return `<section class="room room-finish">
      ${toolbar('home',['levels','Back to Levels','levels'])}
      <div class="room-hero" style='${image('home',[0,0,1790,398])}${image('home',[335,20,1180,445],'--portrait')}'></div>
      <div class="room-prize">
        <h1>You did it!</h1><p>${game.name} complete.</p>
        <div><button type="button" data-action="start" data-game="${game.id}">Play again</button>
        <button type="button" data-action="games">More games</button></div>
      </div>
    </section>`;
  }
  return {home,levels,shelf,gallery,stories,activity,question,markSize,finish,image};
})();

