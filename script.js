{
// Colours and small helpers
const INK='#f5f5f7',SOFT='#a1a1a6',DIM='#6e6e73',LINE='#333336',CORAL='#ff7350',DEEP='#1d1d1f';
const FONT='Inter, Arial, sans-serif',MONO='ui-monospace, Menlo, Consolas, monospace';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;

function text(c,s,x,y,o={}){
  c.font=`${o.w||500} ${o.size||14}px ${o.mono?MONO:FONT}`;
  c.textAlign=o.align||'left';c.textBaseline='middle';c.fillStyle=o.color||INK;c.fillText(s,x,y);
}
function drone(c,x,y,s,t,color=INK,shade='#a1a1a6',lens=CORAL){
  c.save();c.translate(x,y);c.scale(s,s);
  c.strokeStyle=color;c.lineCap='round';c.lineWidth=5;
  c.beginPath();c.moveTo(-46,-10);c.lineTo(-14,0);c.lineTo(14,0);c.lineTo(46,-10);c.stroke();
  c.lineWidth=2.5;c.beginPath();c.moveTo(-14,8);c.lineTo(-22,24);c.moveTo(14,8);c.lineTo(22,24);c.moveTo(-29,24);c.lineTo(-15,24);c.moveTo(15,24);c.lineTo(29,24);c.stroke();
  c.fillStyle=color;c.beginPath();c.roundRect(-22,-9,44,19,9);c.fill();
  c.fillStyle=shade;c.beginPath();c.roundRect(-20,2,40,8,5);c.fill();
  for(const m of[-46,46]){
    c.fillStyle=color;c.fillRect(m-4,-20,8,13);
    c.fillStyle=color+'55';c.beginPath();c.ellipse(m,-21,27,2.6,0,0,TAU);c.fill();
    c.strokeStyle=color;c.lineWidth=2;const r=26*Math.cos(t*38+m);c.beginPath();c.moveTo(m-r,-21);c.lineTo(m+r,-21);c.stroke();
  }
  c.fillStyle='#1d1d1f';c.beginPath();c.arc(0,12,6.5,0,TAU);c.fill();
  c.fillStyle=lens;c.beginPath();c.arc(0,13,3.2,0,TAU);c.fill();
  c.restore();
}

// Home: a real photo, drawn whole and untouched. The searchlight shows a brighter version with hidden labels.
// top: how far down the photo starts (the sky above it is continued). x: the part kept in view on a narrow screen.
const scenes={
  dark:{src:'/home-dark.webp',top:0,x:.5,shade:.72,dim:.16},
  light:{src:'/home-light.webp',top:.2,x:.48}
};
const light=()=>document.documentElement.dataset.mode==='light';
const photos={};
function hero(){
  let base,scan,W,H,wide,dx,dy;
  const layer=d=>{const e=document.createElement('canvas');e.width=Math.round(W*d);e.height=Math.round(H*d);const c=e.getContext('2d');c.scale(d,d);c.imageSmoothingQuality='high';return[e,c];};
  return{
    size(w,h,d){
      W=w;H=h;wide=w>900;
      const L=light(),s=scenes[L?'light':'dark'],im=photos[s.src],ok=im&&im.naturalWidth;let a,c,g;
      [base,a]=layer(d);[scan,c]=layer(d);
      for(const k of[a,c]){k.fillStyle=L?'#eef1f5':'#050507';k.fillRect(0,0,W,H);}
      if(ok){
        const y=H*(wide?s.top:Math.max(s.top,s.small??.3)),z=Math.max(W/im.naturalWidth,(H-y)/im.naturalHeight),iw=im.naturalWidth*z,ih=im.naturalHeight*z,x=clamp(W/2-iw*s.x,W-iw,0);
        const row=document.createElement('canvas');row.width=12;row.height=1;const rc=row.getContext('2d');rc.imageSmoothingQuality='high';rc.drawImage(im,0,0,im.naturalWidth,im.naturalHeight*.02,0,0,12,1);
        for(const k of[a,c]){
          k.drawImage(im,x,y,iw,ih);
          if(y>0){ // continue the sky upwards, and blend it into the photo
            const[sky,q]=layer(1);q.drawImage(row,.5,0,11,1,x,0,iw,H);q.globalCompositeOperation='destination-in';g=q.createLinearGradient(0,y,0,y+H*.14);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');q.fillStyle=g;q.fillRect(0,0,W,H);
            k.drawImage(sky,0,0,W,H);
          }
        }
        if(!L){g=a.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(0,0,0,${s.shade})`);g.addColorStop(.75,`rgba(0,0,0,${s.dim})`);a.fillStyle=g;a.fillRect(0,0,W,H);}
      }else if(!s.src){ // no photo: a fine grid of dots
        for(const[k,col]of[[a,L?'#c9c9ce':'#2c2c2e'],[c,L?'#ff7350':'#ff9a80']]){k.fillStyle=col;for(let y=14;y<H;y+=28)for(let x=14;x<W;x+=28){k.beginPath();k.arc(x,y,1.3,0,TAU);k.fill();}}
      }
      if(ok){ // the light from the drone
        c.globalCompositeOperation=L?'multiply':'screen';g=c.createLinearGradient(0,0,0,H);
        g.addColorStop(0,L?'#ffc9ba':'#2a1c14');g.addColorStop(1,L?'#ffb3a0':'#4a2f20');c.fillStyle=g;c.fillRect(0,0,W,H);
        if(!L){c.globalCompositeOperation='color-dodge';c.fillStyle='#4a423c';c.fillRect(0,0,W,H);}
        c.globalCompositeOperation='source-over';
      }
      const topics=wide?[['GraphRAG',.50,.62],['Firmware',.60,.82],['RF signals',.68,.60],['AI agents',.77,.74],['CVE-2025-6982',.86,.88],['Brain waves',.93,.63]]
                       :[['GraphRAG',.2,.8],['Firmware',.5,.79],['Brain waves',.8,.8],['CVE-2025-6982',.3,.9],['RF signals',.78,.91]];
      for(const[t,u,v]of topics){
        c.font=`600 ${wide?18:15}px ${FONT}`;const tw=c.measureText(t).width,x=clamp(W*u,tw/2+18,W-tw/2-18),y=H*v;
        c.fillStyle=CORAL;c.beginPath();c.roundRect(x-tw/2-14,y-18,tw+28,36,18);c.fill();
        text(c,t,x,y+1,{align:'center',size:wide?18:15,w:600,color:'#240a04'});
      }
    },
    draw(c,t,p,still){
      const lo=wide?.5:.14,hi=wide?.94:.86;
      let tx=lerp(lo,hi,.5+.5*Math.sin(t*.19+.9))*W,ty=H*(wide?.34+.17*Math.sin(t*.31):.6+.05*Math.sin(t*.34));
      if(p.on){ // follow the pointer in both directions, but stay clear of the name and links
        ty=clamp(p.y,H*(wide?.1:.56),H*.76);
        tx=clamp(p.x,wide?lerp(W*.58,W*.07,clamp((ty/H-.56)/.1,0,1)):W*.12,W*.94);
      }
      const f=still?1:.06;dx=dx==null||still?tx:lerp(dx,tx,f);dy=dy==null||still?ty:lerp(dy,ty,f);
      if(dx>W)dx=tx;
      c.drawImage(base,0,0,W,H);
      const y0=dy+16,half=Math.max(wide?95:62,(wide?170:105)*(H-dy)/(H*(wide?.62:.42)));
      c.save();c.beginPath();c.moveTo(dx-5,y0);c.lineTo(dx-half,H);c.lineTo(dx+half,H);c.lineTo(dx+5,y0);c.closePath();c.clip();
      c.drawImage(scan,0,0,W,H);
      const b=c.createLinearGradient(0,y0,0,H),k=light()?'#ff7350':'#fff3e6';b.addColorStop(0,k+'b0');b.addColorStop(.4,k+'2b');b.addColorStop(1,k+'00');
      c.fillStyle=b;c.fillRect(0,0,W,H);c.restore();
      light()?drone(c,dx,dy,wide?1.25:.85,t,'#1d1d1f','#6e6e73'):drone(c,dx,dy,wide?1.25:.85,t);
    }
  };
}

const views={
  // Hex dump with a scanning band that names the weak spots
  firmware(){
    const r=rng(42),rows=Array.from({length:40},()=>Array.from({length:24},()=>(r()*256|0).toString(16).padStart(2,'0')));
    const bugs=[{at:.2,from:2,s:'strcpy(buf, input)',n:'Buffer overflow, CWE-120'},{at:.5,from:5,s:'free(p); p->len',n:'Use after free, CWE-416'},{at:.8,from:1,s:'system(cmd)',n:'Command injection, CWE-78'}];
    return{draw(c,t,p,W,H){
      const rh=22,n=Math.floor((H-16)/rh),cw=27,m=Math.min(24,Math.floor((W-32)/cw)),y=p.on?p.y:H*(.5+.42*Math.sin(t*.55));
      c.fillStyle='#2c2c2e';c.fillRect(0,y-36,W,72);
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const Y=20+i*rh,near=Math.abs(Y-y)<36;text(c,rows[i%40][j],16+j*cw,Y,{mono:1,size:13,color:near?INK:DIM});}
      for(const b of bugs){
        const Y=20+Math.round(b.at*(n-1))*rh,hit=Math.abs(Y-y)<46,x=12+Math.min(b.from,Math.max(0,m-10))*cw,w=Math.min(270,W-x-12);
        if(hit){c.fillStyle=CORAL;c.beginPath();c.roundRect(x,Y-23,w,46,6);c.fill();text(c,b.s,x+12,Y-9,{mono:1,size:14,w:700,color:'#240a04'});text(c,b.n,x+12,Y+11,{size:14,w:600,color:'#240a04'});}
        else{c.strokeStyle=CORAL;c.lineWidth=1.5;c.strokeRect(x,Y-11,cw*4-2,22);}
      }
      c.fillStyle=CORAL;c.fillRect(0,y-36,W,1.5);c.fillRect(0,y+35,W,1.5);
    }};
  },
  // One question, four sources, one citation
  rag(){
    const q=[['When does the','pump need service?',0],['Which part','is cracked?',1],['What did the','engineer promise?',2],['When was the','valve closed?',3]];
    const src=[['PDF','page 12'],['Image','pump photo'],['Audio','02:14'],['Video','07:31']];
    return{draw(c,t,p,W,H){
      const k=p.on?clamp(Math.floor(p.y/H*4),0,3):Math.floor(t/3.2)%4,[a,b,hit]=q[k];
      const bw=Math.min(210,W*.43),sw=Math.min(190,W*.36),sx=W-sw-20,gap=H/4,cy=H/2;
      for(let i=0;i<4;i++){
        const y=gap*(i+.5),on=i===hit,x0=20+bw,x1=sx,m=(x0+x1)/2;
        c.strokeStyle=on?CORAL:DIM;c.lineWidth=on?3:1.5;c.beginPath();c.moveTo(x0,cy);c.bezierCurveTo(m,cy,m,y,x1,y);c.stroke();
        const u=(t*.7+i*.23)%1,v=1-u,X=v*v*v*x0+3*v*v*u*m+3*v*u*u*m+u*u*u*x1,Y=v*v*v*cy+3*v*v*u*cy+3*v*u*u*y+u*u*u*y;
        c.fillStyle=on?CORAL:SOFT;c.beginPath();c.arc(X,Y,on?5:3,0,TAU);c.fill();
        c.fillStyle=on?CORAL:'#2c2c2e';c.beginPath();c.roundRect(sx,y-27,sw,54,10);c.fill();
        const ic=on?'#240a04':INK,ix=sx+25;c.strokeStyle=ic;c.fillStyle=ic;c.lineWidth=2;
        if(i===0){c.strokeRect(ix-8,y-11,16,22);for(const z of[-5,0,5])c.fillRect(ix-4,y+z-1,8,1.6);}
        if(i===1){c.strokeRect(ix-11,y-9,22,18);c.beginPath();c.moveTo(ix-9,y+7);c.lineTo(ix-2,y-2);c.lineTo(ix+3,y+3);c.lineTo(ix+6,y);c.lineTo(ix+10,y+7);c.fill();}
        if(i===2)[6,14,22,12,18,8].forEach((h,z)=>c.fillRect(ix-11+z*4,y-h/2,2.4,h));
        if(i===3){c.strokeRect(ix-11,y-9,22,18);c.beginPath();c.moveTo(ix-3,y-5);c.lineTo(ix+5,y);c.lineTo(ix-3,y+5);c.fill();}
        text(c,src[i][0],sx+46,y-9,{size:15,w:700,color:ic});text(c,src[i][1],sx+46,y+10,{size:13,color:on?'#240a04':SOFT});
      }
      c.fillStyle=INK;c.beginPath();c.roundRect(20,cy-42,bw,84,14);c.fill();
      const s=W<430?13:16;text(c,a,34,cy-11,{size:s,w:700,color:DEEP});text(c,b,34,cy+11,{size:s,w:700,color:DEEP});
    }};
  },
  // Radar sweep; the pointer steers one drone and leaves a flight path
  radar(){
    const path=[],others=[[.55,.9],[.78,3.6],[.36,5.1]];let last=0;
    return{draw(c,t,p,W,H){
      const cx=W/2,cy=H*.54,R=Math.min(W*.47,H*.46),a=t*1.1%TAU;
      c.fillStyle='#1c1c1e';c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
      c.strokeStyle='#48484a';c.lineWidth=1;for(const f of[.33,.66,1]){c.beginPath();c.arc(cx,cy,R*f,0,TAU);c.stroke();}
      c.beginPath();c.moveTo(cx-R,cy);c.lineTo(cx+R,cy);c.moveTo(cx,cy-R);c.lineTo(cx,cy+R);c.stroke();
      for(let i=0;i<26;i++){c.fillStyle=`rgba(200,200,205,${.26*(1-i/26)})`;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a-(i+1)*.035,a-i*.035);c.fill();}
      c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);c.stroke();
      for(const[r,th]of others){const q=th+t*.04,x=cx+Math.cos(q)*r*R,y=cy+Math.sin(q)*r*R,d=((a-q)%TAU+TAU)%TAU;c.globalAlpha=clamp(1-d/TAU,.25,1);c.fillStyle=INK;c.beginPath();c.arc(x,y,5,0,TAU);c.fill();c.globalAlpha=1;}
      const at=z=>[cx+Math.cos(z*.4)*R*.62,cy+Math.sin(z*.8)*R*.42];
      let[x,y]=p.on?[p.x,p.y]:at(t);const l=Math.hypot(x-cx,y-cy);if(l>R*.9){x=cx+(x-cx)/l*R*.9;y=cy+(y-cy)/l*R*.9;}
      if(!path.length)for(let i=50;i>0;i--)path.push(at(t-i*.06));
      if(Math.abs(t-last)>.05||p.on){path.push([x,y]);last=t;if(path.length>70)path.shift();}
      c.strokeStyle=CORAL;c.setLineDash([3,6]);c.lineWidth=2.5;c.beginPath();path.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.setLineDash([]);
      drone(c,x,y,.5,t);c.strokeStyle=CORAL;c.lineWidth=2;c.strokeRect(x-42,y-24,84,46);
      const up=y-50>8;c.fillStyle=CORAL;c.fillRect(x-43,up?y-46:y+22,58,22);text(c,'Drone',x-35,up?y-34:y+34,{size:14,w:700,color:'#240a04'});
    }};
  },
  // Same function in two languages behind one divider
  rust(){
    const cpp=['int sum(const int* v,','        size_t n) {','  int total = 0;','  for (size_t i = 0;','       i < n; i++) {','    total += v[i];','  }','  return total;','}'];
    const rs=['fn sum(v: &[i32])','        -> i32 {','  let mut total = 0;','  for x in v {','    total += x;','  }','  total','}'];
    return{draw(c,t,p,W,H){
      const X=p.on?clamp(p.x,24,W-24):W*(.5+.32*Math.sin(t*.6)),size=Math.min(17,W/25),lh=Math.min(29,(H-110)/9);
      const side=(l,bg,col,name,align)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);l.forEach((s,i)=>text(c,s,28,66+i*lh,{mono:1,size,color:col}));text(c,name,align?W-28:28,28,{size:17,w:700,color:col,align:align?'right':'left'});};
      c.save();c.beginPath();c.rect(0,0,X,H);c.clip();side(cpp,'#2c2c2e',INK,'C++');c.restore();
      c.save();c.beginPath();c.rect(X,0,W,H);c.clip();side(rs,INK,DEEP,'Rust',1);c.restore();
      c.fillStyle=CORAL;c.fillRect(X-2,0,4,H);c.beginPath();c.arc(X,H/2,17,0,TAU);c.fill();
      c.strokeStyle='#240a04';c.lineWidth=2.5;c.beginPath();c.moveTo(X-4,H/2-5);c.lineTo(X-9,H/2);c.lineTo(X-4,H/2+5);c.moveTo(X+4,H/2-5);c.lineTo(X+9,H/2);c.lineTo(X+4,H/2+5);c.stroke();
      c.fillStyle='#333336';c.fillRect(0,H-40,W,40);text(c,'Test: both versions return the same result',W/2,H-19,{align:'center',size:Math.min(15,W/24)});
    }};
  },
  // Four EEG bands whose strength follows the mental state
  eeg(){
    const bands=[['Beta',21,.12,1],['Alpha',10,1,.18],['Theta',6,.75,.4],['Delta',2.5,.5,.35]];let f=.3;
    return{draw(c,t,p,W,H,still){
      const to=p.on?clamp(p.x/W,0,1):.5+.45*Math.sin(t*.45);f=still?to:lerp(f,to,.08);
      const h=(H-64)/4;
      bands.forEach(([n,hz,a,b],k)=>{
        const y=20+h*(k+.5),amp=lerp(a,b,f)*h*.42,hot=k===(f>.5?0:1);
        c.strokeStyle=LINE;c.lineWidth=1;c.beginPath();c.moveTo(74,y);c.lineTo(W,y);c.stroke();
        c.strokeStyle=hot?CORAL:SOFT;c.lineWidth=hot?2.6:1.7;c.beginPath();
        for(let x=74;x<=W;x+=2){const s=x/150+t*.8,e=.65+.35*Math.sin(s*2.1+k*2)*Math.sin(s*.9+k);const v=Math.sin(s*hz*1.5)*.75+Math.sin(s*hz*2.17+k)*.25;x===74?c.moveTo(x,y-v*e*amp):c.lineTo(x,y-v*e*amp);}
        c.stroke();text(c,n,20,y,{size:15,w:hot?700:500,color:hot?CORAL:SOFT});
      });
      const y=H-24,x0=96,x1=W-88;text(c,'Relaxed',20,y,{size:15,w:f<.5?700:500,color:f<.5?INK:SOFT});text(c,'Focused',W-20,y,{size:15,align:'right',w:f>=.5?700:500,color:f>=.5?INK:SOFT});
      c.strokeStyle=DIM;c.lineWidth=3;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke();c.fillStyle=CORAL;c.beginPath();c.arc(lerp(x0,x1,f),y,8,0,TAU);c.fill();
    }};
  }
};

// One loop draws only what is on screen
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let moving=!calm.matches,time=2,prev=0,raf=0;
try{const s=localStorage.getItem('motion');if(s)moving=s==='on';}catch{}
const all=[...document.querySelectorAll('canvas:not([data-lab])')].map(el=>{
  const o={el,c:el.getContext('2d'),v:el.id==='scene'?hero():views[el.dataset.v](),p:{x:0,y:0,on:false},seen:false,W:0,H:0,hero:el.id==='scene'};
  const target=o.hero?el.parentElement:el;
  const move=e=>{const b=el.getBoundingClientRect();o.p.x=e.clientX-b.left;o.p.y=e.clientY-b.top;o.p.on=true;if(!moving)paint(o);};
  target.addEventListener('pointermove',move);target.addEventListener('pointerdown',move);
  target.addEventListener('pointerleave',()=>{o.p.on=false;if(!moving)paint(o);});
  target.addEventListener('pointercancel',()=>{o.p.on=false;});
  return o;
});
function paint(o){
  if(!o.W)return;const d=o.d;o.c.setTransform(d,0,0,d,0,0);o.c.clearRect(0,0,o.W,o.H);
  o.hero?o.v.draw(o.c,time,o.p,!moving):o.v.draw(o.c,time,o.p,o.W,o.H,!moving);
}
function size(o){
  const W=o.el.clientWidth,H=o.el.clientHeight;if(!W||!H)return;
  o.W=W;o.H=H;o.d=Math.min(2,devicePixelRatio||1);o.el.width=W*o.d;o.el.height=H*o.d;
  if(o.v.size)o.v.size(W,H,o.d);paint(o);
}
function loop(now){
  time+=Math.min(.05,(now-prev)/1000);prev=now;
  for(const o of all)if(o.seen)paint(o);
  raf=moving&&!document.hidden?requestAnimationFrame(loop):0;
}
function run(){if(!raf&&moving&&!document.hidden){prev=performance.now();raf=requestAnimationFrame(loop);}}
const ro=new ResizeObserver(es=>{for(const e of es)size(all.find(o=>o.el===e.target));});
const io=new IntersectionObserver(es=>{for(const e of es)all.find(o=>o.el===e.target).seen=e.isIntersecting;});
for(const o of all){ro.observe(o.el);io.observe(o.el);}
document.addEventListener('visibilitychange',run);
const scene=all.find(o=>o.hero);
// Only the photo for the current mode is downloaded
function load(){
  if(!scene)return;const src=scenes[light()?'light':'dark'].src;if(!src||photos[src])return;
  const im=photos[src]=new Image();im.onload=()=>size(scene);im.src=src;
}
load();
document.fonts?.ready.then(()=>all.forEach(size));

document.getElementById('year').textContent=Math.max(2027,new Date().getFullYear());
const btn=document.getElementById('motion');
function show(){btn.title=moving?'Pause animation':'Play animation';btn.setAttribute('aria-label',btn.title);document.documentElement.classList.toggle('still',!moving);}
btn.addEventListener('click',()=>{moving=!moving;try{localStorage.setItem('motion',moving?'on':'off');}catch{}show();run();});
show();run();

// Light and dark mode. Automatic by local time until the visitor picks one; picking the automatic one again returns to automatic.
const modeBtn=document.getElementById('mode'),auto=()=>{const h=new Date().getHours();return h>=6&&h<18?'light':'dark';};
let picked=null;try{picked=localStorage.getItem('mode');}catch{}
function setMode(m){
  const root=document.documentElement,change=root.dataset.mode!==m;root.dataset.mode=m;
  modeBtn.title=m==='light'?'Dark mode':'Light mode';modeBtn.setAttribute('aria-label','Switch to '+modeBtn.title.toLowerCase());
  if(change&&scene){load();size(scene);}
}
modeBtn.addEventListener('click',()=>{
  const m=light()?'dark':'light';picked=m===auto()?null:m;
  try{picked?localStorage.setItem('mode',picked):localStorage.removeItem('mode');}catch{}
  setMode(m);
});
setMode(picked||auto());
setInterval(()=>{if(!picked)setMode(auto());},60000);

// Menu on small screens
const menu=document.getElementById('menu'),nav=document.getElementById('nav');
function toggle(on){menu.setAttribute('aria-expanded',on);menu.setAttribute('aria-label',on?'Close menu':'Open menu');document.documentElement.classList.toggle('menu',on);}
menu.addEventListener('click',()=>toggle(menu.getAttribute('aria-expanded')!=='true'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('menu')){toggle(false);menu.focus();}});
matchMedia('(min-width: 861px)').addEventListener('change',()=>toggle(false));
addEventListener('pageshow',()=>toggle(false));

// Content below the fold rises into place once, as it is scrolled to
if(moving&&'IntersectionObserver'in window){
  const up=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');up.unobserve(e.target);}},{rootMargin:'0px 0px -8% 0px'});
  for(const el of document.querySelectorAll('[data-rise]'))if(el.getBoundingClientRect().top>innerHeight*.92){el.classList.add('rise');up.observe(el);}
}

// A link such as /projects/#omnirag opens that project's details
function reveal(){let el=null;try{el=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{}const d=el&&el.querySelector('details');if(d)d.open=true;}
addEventListener('hashchange',reveal);reveal();

// Fetch the next page as soon as a link is pointed at, so it opens at once
if(HTMLScriptElement.supports?.('speculationrules')){const s=document.createElement('script');s.type='speculationrules';s.textContent=JSON.stringify({prefetch:[{where:{href_matches:'/*'},eagerness:'moderate'}]});document.head.append(s);}
}
