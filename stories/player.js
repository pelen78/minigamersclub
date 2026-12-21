'use strict';
window.MiniStory=(()=>{
 const books=[window.BubbleDragonStory,window.MunchyBugStory,window.LittleSeedStory,window.QuietForestStory,window.LostEchoStory,window.MoonlightStory,window.SadCloudStory,window.RedBalloonStory];
 const formatOf=entry=>entry.format||'play-along';
 const formats=['play-along','read-along'];
 const positions=new Map();
 const covers={
  'glup-munchy-bug':[466,204,310,300],
  'glup-little-seed':[799,204,310,300],
  'glup-quiet-forest':[1134,204,310,300],
  'glup-moonlight-wish':[466,609,310,308],
  'glup-sad-cloud':[799,609,310,308],
  'glup-red-balloon':[1134,609,310,308]
 };
 let shelves=[];

 function mountRow(row,format){
  const items=books.filter(book=>formatOf(book)===format);
  const rail=row.querySelector('.book-rail');
  const previous=row.querySelector('.book-prev'), next=row.querySelector('.book-next');
  let first=positions.get(format)||0;
  const wrap=index=>(index%items.length+items.length)%items.length;
  const slots=()=>Math.min(items.length,Number(getComputedStyle(rail).getPropertyValue('--visible'))||3);
  function cover(book){
   const button=document.createElement('button');
   button.type='button';
   button.className='shelf-book';
   button.dataset.action='story';
   button.dataset.story=book.id;
   button.setAttribute('aria-label',book.title);
   const rect=covers[book.id];
   if(rect)button.style.cssText=Playroom.image('stories',rect);
   else if(book.shelfCover){
    const img=document.createElement('img');
    img.alt='';img.src=book.shelfCover;
    button.append(img);
   }else{
    button.classList.add('book-with-title');
    button.textContent=book.title;
   }
   return button;
  }
  function render(step=0){
   const count=slots();
   positions.set(format,first);
   previous.disabled=next.disabled=items.length<2;
   const visible=Array.from({length:count},(_,i)=>cover(items[wrap(first+i)]));
   rail.replaceChildren(...visible);
   rail.setAttribute('aria-label',visible.map(b=>b.getAttribute('aria-label')).join(', '));
   if(step&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const book of visible)book.animate([
     {opacity:.62,transform:`translateX(${step*10}%)`},
     {opacity:1,transform:'translateX(0)'}
    ],{duration:220,easing:'ease-out'});
   }
  }
  function move(direction){
   first=wrap(first+direction);
   render(direction);
  }
  function restore(id){
   const index=items.findIndex(book=>book.id===id);
   if(index<0)return;
   if(wrap(index-first)>=slots()){first=index;render();}
   rail.children[wrap(index-first)]?.focus({preventScroll:true});
  }
  previous.addEventListener('click',()=>move(-1));
  next.addEventListener('click',()=>move(1));
  rail.addEventListener('keydown',event=>{
   const index=items.findIndex(book=>book.id===event.target.dataset.story);
   const target={ArrowLeft:wrap(index-1),ArrowRight:wrap(index+1),Home:0,End:items.length-1}[event.key];
   if(target===undefined||event.altKey||event.ctrlKey||event.metaKey)return;
   event.preventDefault();
   if(wrap(target-first)>=slots()){
    first=event.key==='ArrowRight'||event.key==='End'?wrap(target-slots()+1):target;
    render();
   }
   restore(items[target].id);
  });
  let start;
  rail.addEventListener('pointerdown',event=>{
   if(event.isPrimary&&event.button===0)start={x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  rail.addEventListener('pointercancel',()=>{start=null;});
  rail.addEventListener('pointerup',event=>{
   if(!start||start.id!==event.pointerId)return;
   const dx=event.clientX-start.x, dy=event.clientY-start.y;
   start=null;
   if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)*1.25)move(dx<0?1:-1);
  });
  const resize=new ResizeObserver(()=>{
   if(rail.childElementCount===slots())return;
   const id=rail.contains(document.activeElement)?document.activeElement.dataset.story:null;
   render();
   if(id)restore(id);
  });
  render();
  resize.observe(rail);
  return {restore,close:()=>resize.disconnect()};
 }
 function mount(){
  shelves=Array.from(document.querySelectorAll('#stories-library .book-row'),(row,i)=>mountRow(row,formats[i]));
 }
 function restore(id){shelves.forEach(shelf=>shelf.restore(id));}
 function open(element,home,id,startPage){
  close();
  const book=books.find(entry=>entry.id===id)||books[0];
  const player=formatOf(book)==='read-along'?window.ReadAlongPlayer:window.PlayAlongPlayer;
  player.open(element,home,book,startPage);
 }
 function close(){
  shelves.forEach(shelf=>shelf.close());shelves=[];
  window.ReadAlongPlayer?.close();window.PlayAlongPlayer?.close();
 }
 return {open,close,mount,restore};
})();
