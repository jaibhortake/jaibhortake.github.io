{
// Live lab: three small tools. Everything runs in the browser and nothing is sent anywhere.
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};

// ---- Tabs
const tabs=[...document.querySelectorAll('#lab [role=tab]')];
function choose(tab){
  tabs.forEach(t=>{const on=t===tab;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$(t.getAttribute('aria-controls')).hidden=!on;});
  if(tab.id==='tab-signal')signal();
  if(tab.id==='tab-code')marks();
}
tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>choose(t));t.addEventListener('focus',()=>choose(t));
  t.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tabs[(i+d+tabs.length)%tabs.length].focus();}});
});
// A link such as /lab/#tab-doc opens that tool
const wanted=()=>{const t=tabs.find(t=>'#'+t.id===location.hash);if(t)choose(t);};addEventListener('hashchange',wanted);

// ---- 1. Code checker
const samples={
router:`#include <stdio.h>
#include <string.h>

#define ADMIN_PASSWORD "admin123"

int login(char *user, char *pass) {
    char name[16];
    strcpy(name, user);
    printf(name);
    return strcmp(pass, ADMIN_PASSWORD) == 0;
}

void ping(char *host) {
    char cmd[64];
    sprintf(cmd, "ping -c 1 %s", host);
    system(cmd);
}
`,
memory:`#include <stdlib.h>
#include <string.h>

struct packet { int len; char *data; };

void handle(struct packet *p) {
    char buf[128];
    memcpy(buf, p->data, p->len);

    char *copy = malloc(64);
    if (p->len == 0) {
        free(copy);
    }
    copy[0] = buf[0];
    free(copy);
}
`,
safe:`#include <stdio.h>
#include <string.h>

int greet(const char *user) {
    char name[16];
    snprintf(name, sizeof(name), "%s", user);
    printf("%s\\n", name);
    return 0;
}
`};

// Comments and text in quotes become spaces, so positions stay the same
function blank(s){return s.replace(/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?/g,m=>/^["']/.test(m)?m[0]+m.slice(1,-1).replace(/[^\n]/g,' ')+(m.length>1?m[0]:''):m.replace(/[^\n]/g,' '));}
function args(raw,code,open){
  const out=[];let d=0,from=open+1;
  for(let i=open;i<code.length;i++){
    const ch=code[i];
    if('([{'.includes(ch))d++;
    else if(')]}'.includes(ch)){if(!--d){out.push(raw.slice(from,i).trim());return{list:out,end:i+1};}}
    else if(ch===','&&d===1){out.push(raw.slice(from,i).trim());from=i+1;}
    else if(ch===';'&&d===1)break;
  }
  return null;
}
const literal=s=>/^(?:[A-Za-z_]\w*\s+)?"/.test(s||'')||/^[A-Z][A-Z0-9_]*$/.test(s||'');
const secretName=n=>n.replace(/([a-z])([A-Z])/g,'$1_$2').toLowerCase().split('_').some(w=>/^(password|passwd|pass|pwd|secret|key|apikey|token)$/.test(w));

// Follows the code after free(x) and looks for x being used or freed again
function afterFree(code,name,start){
  const out=[];let abs=0;for(let i=0;i<start;i++)abs+=code[i]==='{'?1:code[i]==='}'?-1:0;
  let depth=0,low=0,jump=false,sawIf=false;const re=/[{};]|\b[A-Za-z_]\w*/g;re.lastIndex=start;let m;
  while((m=re.exec(code))){
    const w=m[0],before=code.slice(Math.max(0,m.index-60),m.index),after=code.slice(re.lastIndex,re.lastIndex+60);
    if(w==='{')depth++;
    else if(w==='}'){depth--;if(abs+depth<=0)return out;if(depth<low){low=depth;sawIf=false;}}
    else if(w===';'){if(jump&&depth<=low)return out;}
    else if(w==='if'&&depth===low)sawIf=true;
    else if(w==='else'&&depth===low&&!sawIf){ // the other branch did not run free()
      let i=re.lastIndex,d=0;
      for(;i<code.length;i++){if(code[i]==='{')d++;else if(code[i]==='}'){if(!--d){i++;break;}}else if(code[i]===';'&&!d){i++;break;}}
      re.lastIndex=i;
    }
    else if(/^(return|goto|break|continue|exit|abort)$/.test(w)&&depth<=low)jump=true;
    else if(w===name){
      if(/(\.|->)\s*$/.test(before)||/sizeof\s*\(?\s*$/.test(before))continue;
      if(/\bfree\s*\(\s*$/.test(before)){out.push({at:m.index,twice:true});return out;}
      if(/^\s*=[^=]/.test(after)&&!/(^|[^\w\s])\s*\*\s*$/.test(before))return out;
      if(/^\s*[!=]=/.test(after)||/[!=]=\s*$/.test(before)||/&\s*$/.test(before))continue;
      if(!out.length)out.push({at:m.index,twice:false});
    }
  }
  return out;
}

function scan(raw){
  const code=blank(raw),found=[],starts=[0];
  for(let i=0;i<raw.length;i++)if(raw[i]==='\n')starts.push(i+1);
  const line=i=>{let a=0,b=starts.length;while(b-a>1){const k=(a+b)>>1;starts[k]<=i?a=k:b=k;}return a+1;},seen=new Set();
  const add=(i,cwe,name,why,fix)=>{const l=line(i);if(seen.has(l+':'+cwe))return;seen.add(l+':'+cwe);found.push({line:l,cwe,name,why,fix});};
  const re=/\b([A-Za-z_]\w*)\s*\(/g;let m;
  while((m=re.exec(code))){
    const f=m[1],i=m.index,prev=code.slice(Math.max(0,i-40),i).trimEnd(),word=(prev.match(/\w+$/)||[''])[0];
    if(/(\.|->)$/.test(prev)||/(^|[;{}\n])\s*(?:(?!return\b)\w+\s+)*(?!return\b)\w+\s*\*+$/.test(prev)||(word&&!/^(return|else|do|case)$/.test(word)&&!/^\s*#/.test(prev.split('\n').pop())))continue;
    const call=args(raw,code,re.lastIndex-1);if(!call)continue;const a=call.list;
    if(f==='gets')add(i,242,'Dangerous function','gets() cannot limit how much it reads, so long input always overflows the buffer.','Use fgets() with the size of the buffer.');
    if(/^(strcpy|strcat)$/.test(f)&&!literal(a[1]))add(i,120,'Buffer overflow',`${f}() copies until the text ends, even when the buffer is too small.`,'Check the length first, or use snprintf() with the size of the buffer.');
    if(/^v?sprintf$/.test(f)&&(!literal(a[1])||/%[-\d.]*s/.test(a[1])))add(i,120,'Buffer overflow',`${f}() does not know the size of the buffer it writes to.`,'Use snprintf() with sizeof the buffer.');
    const s=f==='scanf'?0:/^[sf]scanf$/.test(f)?1:-1;
    if(s>=0&&/%(s|\[)/.test(a[s]||''))add(i,120,'Buffer overflow','%s reads a word of any length into a fixed buffer.','Give a maximum width, such as %15s for a 16-byte buffer.');
    if(/^(memcpy|memmove)$/.test(f)&&a[2]&&!/sizeof/.test(a[2])&&!/^(0x[\da-f]+|\d+|[A-Z][A-Z0-9_]*)$/i.test(a[2].replace(/^[a-z]\w*$/,'?')))add(i,120,'Unchecked copy size',`The copy size "${a[2].slice(0,40)}" is a variable. If it comes from input, it can be larger than the buffer.`,'Compare it with the size of the destination before copying.');
    if(/^(system|popen)$/.test(f)&&!literal(a[0]))add(i,78,'Command injection','The command is built while the program runs. Input such as "; reboot" could add a second command.','Avoid the shell: use execve() with a fixed program and separate arguments.');
    const p={printf:0,fprintf:1,syslog:1,sprintf:1,snprintf:2}[f];
    if(p!=null&&a[p]&&!literal(a[p]))add(i,134,'Format string','The text to print is also used as the format. Input containing %n or %x can read or change memory.',`Pass a fixed format, such as ${f}(${p?'..., ':''}"%s", ...).`);
    if(/^(DES_|MD5|RC4|SHA1)/.test(f))add(i,327,'Weak cryptography',`${f.match(/^[A-Z]+\d?/)[0]} is no longer considered secure.`,'Use AES-GCM to encrypt, or SHA-256 to hash. Use a password hash such as Argon2 for passwords.');
    if(f==='rand')add(i,338,'Predictable random number','rand() can be guessed, so it is unsafe for keys, tokens or session IDs.','Use getrandom() or another secure source.');
    if(f==='strcmp'&&a.length===2){const k=a.findIndex(x=>/^"[^"]+"/.test(x));if(k>=0&&secretName((a[1-k].match(/\w+$/)||[''])[0]))add(i,798,'Hard-coded secret','The secret is inside the program, so anyone with the firmware can read it.','Store a salted hash that is unique to each device.');}
    if(f==='free'&&/^[A-Za-z_]\w*$/.test(a[0]||'')){
      for(const u of afterFree(code,a[0],call.end))u.twice?add(u.at,415,'Double free',`"${a[0]}" may already be freed on line ${line(i)}. Freeing it again can corrupt memory.`,`Set ${a[0]} = NULL right after the first free().`)
        :add(u.at,416,'Use after free',`"${a[0]}" may already be freed on line ${line(i)}, and is used again here.`,`Stop using ${a[0]} after free(), or return early.`);
    }
  }
  const sec=/\b([A-Za-z_]\w*)\s*(?:\[[^\]]*\])?\s*(?:=\s*)?(?=")/g;
  while((m=sec.exec(code))){
    const def=/#\s*define\s*$/.test(code.slice(Math.max(0,m.index-60),m.index));
    if((def||m[0].includes('='))&&secretName(m[1])&&/^"[^"\n]+"/.test(raw.slice(sec.lastIndex)))add(m.index,798,'Hard-coded secret','The secret is inside the program, so anyone with the firmware can read it.','Give each device its own secret and keep it outside the code.');
  }
  return found.sort((a,b)=>a.line-b.line);
}

const src=$('src'),gut=$('gut');let finds=[];
function marks(){
  const bad=new Set(finds.map(f=>f.line)),n=src.value.split('\n').length;
  gut.replaceChildren(...Array.from({length:n},(_,i)=>make('div',bad.has(i+1)?'bad':'',i+1)));
  gut.style.transform=`translateY(${-src.scrollTop}px)`;
}
function check(){
  finds=scan(src.value);marks();
  const n=finds.length;
  $('code-say').textContent=!src.value.trim()?'Paste some C code to check it.':n?`${n} possible ${n===1?'weakness':'weaknesses'} found${n>60?', showing the first 60':''}`:'No known risky patterns found. That does not prove the code is safe.';
  $('finds').replaceChildren(...finds.slice(0,60).map(f=>{
    const li=make('li'),top=make('p','ftop'),b=make('button','',`Line ${f.line}`),a=make('a','',`CWE-${f.cwe}`);
    b.type='button';b.addEventListener('click',()=>{
      const l=src.value.split('\n'),from=l.slice(0,f.line-1).join('\n').length+(f.line>1?1:0);
      src.focus({preventScroll:true});src.setSelectionRange(from,from+l[f.line-1].length);src.scrollTop=Math.max(0,(f.line-5)*24);
    });
    a.href=`https://cwe.mitre.org/data/definitions/${f.cwe}.html`;
    top.append(b,make('b','',f.name),a);li.append(top,make('p','',f.why),make('p','fix','Fix: '+f.fix));return li;
  }));
}
src.addEventListener('input',check);src.addEventListener('scroll',()=>{gut.style.transform=`translateY(${-src.scrollTop}px)`;});
document.querySelectorAll('[data-sample]').forEach(b=>b.addEventListener('click',()=>{src.value=samples[b.dataset.sample];src.scrollTop=0;src.scrollLeft=0;check();}));
src.value=samples.router;check();

// ---- 2. Document search (BM25, a standard way to rank text by matching words)
const doc=$('doc'),ques=$('ques');
doc.value=`Service schedule. The water pump needs a full service every 2,000 running hours or once a year, whichever comes first. Replace the shaft seal and both bearings during each full service.

Lubrication. Check the oil level every week. Use ISO VG 68 oil only, and change it every 500 hours. Mixing different oils can damage the bearings.

Noise and vibration. A grinding noise usually means that a bearing is worn. A rattling noise can mean air in the inlet pipe. Stop the pump if the vibration is above 7 mm/s.

Leaks. A few drops of water from the shaft seal are normal in the first hour. If the leak continues, tighten the gland nuts by a quarter turn. Replace the seal if it still leaks.

Electrical safety. Switch off and lock the main supply before opening the motor cover. Wait five minutes for the capacitors to discharge.

Winter storage. Drain all water from the casing if the temperature can fall below 4 °C. Turn the shaft by hand once a month to protect the bearings.`;
const stop=new Set('a an and any are as at be been but by can could did do does doing for from had has have how i if in into is it its me my of on or our should so some than that the their them then there these they this to up us was we were what when where which who whom whose why will with would you your'.split(' '));
const stem=w=>{if(w.length<4)return w;const s=w.replace(/(?:ing|ed|es|s|e)$/,'');return(s.length<3?w:s).replace(/([b-df-hj-np-tv-z])\1$/,'$1');};
const token=s=>s.toLowerCase().normalize('NFC').match(/[\p{L}\p{N}]+/gu)||[];
function passages(t){
  const out=[];
  for(const p of t.split(/\n\s*\n/)){
    let buf='';
    for(const s of p.replace(/\s+/g,' ').trim().split(/(?<=[.!?])\s+/)){if(buf&&token(buf+' '+s).length>55){out.push(buf);buf=s;}else buf+=(buf?' ':'')+s;}
    if(buf)out.push(buf);
  }
  return out;
}
function rank(text,q){
  const all=passages(text).map(t=>({t,w:token(t).map(stem)})),terms=new Map();
  for(const w of token(q))if(!stop.has(w))terms.set(stem(w),w);
  const avg=all.reduce((n,p)=>n+p.w.length,0)/(all.length||1),df={};
  for(const k of terms.keys())df[k]=all.filter(p=>p.w.includes(k)).length;
  const list=all.map((p,i)=>{
    let score=0;const hit=[];
    for(const k of terms.keys()){const f=p.w.filter(w=>w===k).length;if(!f)continue;hit.push(k);score+=Math.log(1+(all.length-df[k]+.5)/(df[k]+.5))*f*2.2/(f+1.2*(.25+.75*p.w.length/avg));}
    return{...p,i,score,hit};
  }).filter(p=>p.score>0).sort((a,b)=>b.score-a.score);
  return{list,terms,total:all.length};
}
function find(){
  const{list,terms,total}=rank(doc.value,ques.value),out=$('hits'),say=$('doc-say');out.replaceChildren();
  if(!total){say.textContent='Paste some text to search.';return;}
  if(!terms.size){say.textContent=token(ques.value).length?'Add a more specific word to your question.':'Ask a question about the text.';return;}
  if(!list.length){say.textContent=`None of the ${total} passages match. A good search system says so instead of guessing.`;return;}
  const best=list[0],weak=best.hit.length*2<terms.size;
  say.textContent=weak?`Weak match: the best passage has only ${best.hit.length} of your ${terms.size} key words.`:`Searched ${total} ${total===1?'passage':'passages'}. ${list.length===1?'One matches.':list.length+' match.'}`;
  list.slice(0,3).forEach((p,n)=>{
    const li=make('li'),q=make('blockquote'),bar=make('span','meter'),fill=make('i');
    fill.style.width=Math.round(p.score/best.score*100)+'%';bar.append(fill);bar.setAttribute('aria-hidden','true');
    for(const part of p.t.split(/([\p{L}\p{N}]+)/u))q.append(part&&p.hit.includes(stem(part.toLowerCase()))?make('mark','',part):part);
    li.append(make('p','ftop',`${n?'Also relevant':'Best match'}, passage ${p.i+1}`),bar,q,make('p','fix','Matched: '+p.hit.map(k=>terms.get(k)).join(', ')));out.append(li);
  });
}
doc.addEventListener('input',find);ques.addEventListener('input',find);
document.querySelectorAll('[data-ask]').forEach(b=>b.addEventListener('click',()=>{ques.value=b.textContent;find();}));
find();

// ---- 3. Signal viewer: mixes a signal, then separates it again with a Fourier transform
const N=512,RATE=128,bands=[['Delta',1,4,'delta'],['Theta',4,8,'theta'],['Alpha',8,13,'alpha'],['Beta',13,30,'beta']];
const parts={delta:[[1.6,.3],[2.7,1.9]],theta:[[5.1,.8],[6.6,2.6]],alpha:[[9.4,0],[10.6,1.3]],beta:[[16.3,.5],[21.2,2.2],[26.1,4]]};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const hiss=Array.from({length:N},()=>(rnd()+rnd()+rnd()+rnd()-2)*1.7);
const wave=k=>Array.from({length:N},(_,i)=>parts[k].reduce((s,[f,p])=>s+Math.sin(2*Math.PI*f*i/RATE+p),0)/Math.sqrt(parts[k].length));
const pure=Object.fromEntries(Object.keys(parts).map(k=>[k,wave(k)]));
const COS=Array.from({length:N},(_,i)=>Math.cos(2*Math.PI*i/N)),SIN=Array.from({length:N},(_,i)=>Math.sin(2*Math.PI*i/N));
const moods={relaxed:[20,25,85,15,20],focused:[10,20,20,80,20],drowsy:[45,85,25,10,20]};
const ids=['delta','theta','alpha','beta','noise'],cv=$('sig');
function signal(){
  const g=ids.map(k=>+$(k).value/100);ids.forEach((k,i)=>{$(k+'-v').textContent=Math.round(g[i]*100);});
  const mix=Array.from({length:N},(_,i)=>g[0]*pure.delta[i]+g[1]*pure.theta[i]+g[2]*pure.alpha[i]+g[3]*pure.beta[i]+g[4]*(hiss[i]*.8+.7*Math.sin(2*Math.PI*50*i/RATE)));
  const got=bands.map(([,lo,hi])=>{
    const out=new Array(N).fill(0);let power=0;
    for(let k=Math.round(lo*N/RATE);k<hi*N/RATE;k++){
      let a=0,b=0;for(let i=0;i<N;i++){const j=k*i%N;a+=mix[i]*COS[j];b+=mix[i]*SIN[j];}
      a*=2/N;b*=2/N;power+=(a*a+b*b)/2;for(let i=0;i<N;i++){const j=k*i%N;out[i]+=a*COS[j]+b*SIN[j];}
    }
    return{out,power};
  });
  const sum=got.reduce((s,b)=>s+b.power,0),pc=got.map(b=>sum>1e-4?Math.round(b.power/sum*100):0),top=pc.indexOf(Math.max(...pc));
  $('sig-say').textContent=sum>1e-4?`${bands[top][0]} is strongest, with ${pc[top]}% of the power in these four bands.`:'No signal. Move a slider to add a wave.';
  const W=cv.clientWidth,H=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!W)return;
  cv.width=W*d;cv.height=H*d;const c=cv.getContext('2d');c.scale(d,d);
  const rows=[['Mixed',mix,null],...bands.map((b,i)=>[b[0],got[i].out,pc[i]])],tall=H*.3,h=(H-tall)/4,x0=64,x1=W-54;
  const line=(y,a,amp,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();for(let i=0;i<N;i++){const x=x0+(x1-x0)*i/(N-1);i?c.lineTo(x,y-a[i]*amp):c.moveTo(x,y-a[i]*amp);}c.stroke();};
  const peak=Math.max(1.2,...mix.map(Math.abs));
  rows.forEach(([name,a,p],r)=>{
    const y=r?tall+h*(r-.5):tall/2,hot=r-1===top&&sum>1e-4,room=(r?h:tall)*.42;
    if(r===1){c.strokeStyle='#424245';c.lineWidth=1;c.beginPath();c.moveTo(0,tall);c.lineTo(W,tall);c.stroke();}
    line(y,a,room/(r?Math.max(1.45,...a.map(Math.abs)):peak),r?(hot?'#ff7350':'#a1a1a6'):'#f5f5f7',hot?2.2:1.5);
    c.font=`${hot?700:500} 14px Inter,Arial,sans-serif`;c.textBaseline='middle';c.fillStyle=hot?'#ff7350':r?'#a1a1a6':'#f5f5f7';
    c.textAlign='left';c.fillText(name,12,y);if(p!=null){c.textAlign='right';c.fillText(p+'%',W-12,y);}
  });
}
ids.forEach(k=>$(k).addEventListener('input',signal));
document.querySelectorAll('[data-mood]').forEach(b=>b.addEventListener('click',()=>{moods[b.dataset.mood].forEach((v,i)=>{$(ids[i]).value=v;});signal();}));
new ResizeObserver(()=>{if(cv.clientWidth)signal();}).observe(cv);
wanted();
}
