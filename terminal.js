{
// Terminal-style finder. It reads the pages themselves, so new content is searchable without extra work.
const $=id=>document.getElementById(id),box=$('term'),input=$('q'),out=$('out'),say=$('say');
const clean=s=>s.replace(/\s+/g,' ').trim(),low=s=>s.toLowerCase();

// Text of an element with a space between its parts
const words=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode.data);return a.join(' ');};

// Everything worth finding on one page, always in the same order
function collect(doc,page){
  const list=[],all=(sel,f)=>doc.querySelectorAll(sel).forEach(f);
  const add=(kind,el,title,more='')=>{if(el&&title)list.push({kind,el,page,n:list.length,title:clean(title),body:clean(more||words(el)).replace(clean(title),'').trim()});};
  all('.jobs li',e=>add('experience',e,e.querySelector('h3').textContent+', '+e.querySelector('.org').textContent));
  all('.project',e=>add('projects',e,e.querySelector('h2,h3').textContent));
  all('#lab [role=tab]',e=>add('lab',e,e.textContent,e.textContent+' live demo tool '+({'tab-code':'C code security weakness CWE buffer overflow','tab-doc':'RAG text question passages','tab-signal':'EEG brain waves alpha beta theta delta'})[e.id]));
  all('.cve',e=>add('awards',e,e.querySelector('h2').textContent,e.textContent+' vulnerability security router'));
  all('.awards li',e=>add('awards',e,e.querySelector('b').textContent));
  all('.papers li',e=>add('papers',e,e.querySelector('.t').textContent,e.textContent+(/UAV/.test(e.textContent)?' drone':'')));
  all('.profiles a',e=>add('links',e,e.textContent,e.textContent+' research profile'));
  all('.bg [data-kind]',h=>{for(let n=h.nextElementSibling;n&&n.tagName==='DL';n=n.nextElementSibling)n.querySelectorAll('dt').forEach(d=>add(h.dataset.kind,d,d.textContent,d.nextElementSibling.textContent));});
  all('.certs li',e=>add('certifications',e,e.querySelector('.t').textContent,e.textContent+' certificate'));
  all('.credly a',e=>add('certifications',e,e.textContent));
  all('.vol li',e=>add('volunteering',e,e.querySelector('h3').textContent));
  all('.mail',e=>add('contact',e,'Email',e.textContent+' hire contact'));
  all('.contact-links a',e=>add('contact',e,e.textContent,e.textContent+' profile contact'));
  return list;
}
const pages=['/','/experience/','/projects/','/research/','/background/','/contact/'];
const here=location.pathname.replace(/index\.html$/,'');
let items=[],kinds=new Set(),loading=null,missing=0;
// The other pages are read the first time the window opens
function index(){
  return loading||(loading=Promise.all(pages.map(async p=>{
    if(p===here)return collect(document,p);
    try{const r=await fetch(p);if(!r.ok)throw 0;return collect(new DOMParser().parseFromString(await r.text(),'text/html'),p);}catch{missing++;return[];}
  })).then(a=>{items=a.flat();kinds=new Set(items.map(i=>i.kind));if(missing){loading=null;missing=0;}if(box.open)render();}));
}

const alias={demo:'lab',tools:'lab',project:'projects',work:'experience',jobs:'experience',job:'experience',paper:'papers',publications:'papers',research:'papers',award:'awards',recognition:'awards',skill:'skills',certification:'certifications',certificates:'certifications',certs:'certifications',volunteer:'volunteering',leadership:'volunteering',extra:'volunteering',email:'contact',hire:'contact'};
let hits=[],at=0;

function search(raw){
  let q=low(clean(raw)).replace(/^(find|grep|ls|cd|cat|open|search|sudo)(\s+|$)/,'');
  if(!q)return{q,list:[]};
  const k=alias[q]||q;
  if(kinds.has(k)){const l=items.filter(i=>i.kind===k);return{q:'',list:l};}
  const words=q.split(' ').map(w=>w.length>4?w.replace(/s$/,''):w);
  const list=items.map(i=>{
    const t=low(i.title),b=low(i.kind+' '+i.title+' '+i.body);let n=0;
    for(const w of words){if(!b.includes(w))return null;n+=t.startsWith(w)?6:t.includes(w)?4:new RegExp('(^|[^a-z0-9])'+w.replace(/[^a-z0-9]/g,'\\$&')).test(b)?2:.5;}
    return{i,n};
  }).filter(Boolean).sort((a,b)=>b.n-a.n).map(x=>x.i);
  return{q:words.join(' '),list};
}
// Builds text nodes with the matching words marked; never inserts typed text as HTML
function marked(node,text,words){
  let i=0;const l=low(text);
  while(i<text.length){
    let best=-1,len=0;for(const w of words){const k=l.indexOf(w,i);if(k>=0&&(best<0||k<best)){best=k;len=w.length;}}
    if(best<0||!len)break;
    node.append(text.slice(i,best));const m=document.createElement('mark');m.textContent=text.slice(best,best+len);node.append(m);i=best+len;
  }
  node.append(text.slice(i));
}
function snippet(item,words){const b=item.body,k=Math.min(...words.map(w=>low(b).indexOf(w)).filter(n=>n>=0),b.length);const s=k===b.length||k<50?0:b.indexOf(' ',k-40)+1;return(s?'… ':'')+b.slice(s,s+130);}

function render(){
  const v=low(clean(input.value));out.replaceChildren();hits=[];at=0;
  if(!items.length){say.textContent='Loading…';return;}
  if(!v){say.textContent=`${items.length} things to find. Type a word, use the arrow keys, then press Enter.`;return;}
  if(v==='help'){say.textContent='Type any word to search the whole site.\nSections: experience, projects, lab, papers, awards, skills, certifications, education, languages, volunteering, contact\nEnter opens a result. Esc closes. Press / to open this again.';return;}
  if(v==='exit'||v==='clear'){say.textContent='Press Enter.';return;}
  const{q,list}=search(v),words=q.split(' ').filter(Boolean);
  hits=list;
  say.textContent=list.length?`${list.length} ${list.length===1?'result':'results'}`:`Nothing found for "${clean(input.value)}". Try drone, python or awards.`;
  list.forEach((item,n)=>{
    const li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('span'),s=document.createElement('small');
    b.type='button';marked(t,item.title,words);s.append(item.kind+': ');marked(s,snippet(item,words),words);
    b.append(t,s);b.addEventListener('click',()=>go(item));b.addEventListener('pointermove',()=>pick(n,false));li.append(b);out.append(li);
  });
  pick(0);
}
function pick(n,scroll=true){
  if(!hits.length)return;at=(n+hits.length)%hits.length;
  [...out.children].forEach((li,i)=>{li.firstChild.classList.toggle('on',i===at);});
  if(scroll)out.children[at].scrollIntoView({block:'nearest'});
}
function go(item){
  if(item.page!==here){try{sessionStorage.setItem('found',item.page+'|'+item.n);}catch{}location.href=item.page;return;}
  box.close();show(item.el);
}
function show(el){
  const d=el.querySelector('details');if(d)d.open=true;
  if(el.matches('[role=tab]'))el.click();
  el.classList.add('in');
  if(!el.matches('a,button'))el.setAttribute('tabindex','-1');el.focus({preventScroll:true});
  el.scrollIntoView({block:d?'start':'center'});
  document.querySelectorAll('.found').forEach(e=>e.classList.remove('found'));el.classList.add('found');setTimeout(()=>el.classList.remove('found'),2600);
}
// Arriving from a result that was picked on another page
try{const[p,n]=(sessionStorage.getItem('found')||'').split('|');sessionStorage.removeItem('found');if(p===here){const i=collect(document,p)[+n];if(i)requestAnimationFrame(()=>show(i.el));}}catch{}
function open(){if(box.open)return;box.showModal();input.value='';render();input.focus();index();}

$('find').addEventListener('click',open);$('shut').addEventListener('click',()=>box.close());
box.addEventListener('click',e=>{if(e.target===box)box.close();});
input.addEventListener('input',render);
input.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();pick(at+1);}
  else if(e.key==='ArrowUp'){e.preventDefault();pick(at-1);}
  else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const v=low(clean(input.value));if(v==='exit')box.close();else if(v==='clear'){input.value='';render();}else if(hits.length)go(hits[at]);}
});
document.querySelectorAll('.keys button').forEach(b=>b.addEventListener('click',()=>{input.value=b.textContent;render();input.focus();}));
addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){e.preventDefault();open();}
  else if(low(e.key)==='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();open();}
});
}
