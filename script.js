{
// Colours and small helpers
const INK='#eaf3ea',SOFT='#a9c4bf',DIM='#4d7a7b',LINE='#1d474c',CORAL='#ff7350',DEEP='#031619';
const FONT='Archivo, Arial, sans-serif',MONO='ui-monospace, Menlo, Consolas, monospace';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;

function text(c,s,x,y,o={}){
  c.font=`${o.w||500} ${o.size||14}px ${o.mono?MONO:FONT}`;
  c.textAlign=o.align||'left';c.textBaseline='middle';c.fillStyle=o.color||INK;c.fillText(s,x,y);
}
function drone(c,x,y,s,t,color=INK,shade='#8fb0ab',lens=CORAL){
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
  c.fillStyle='#0b3a40';c.beginPath();c.arc(0,12,6.5,0,TAU);c.fill();
  c.fillStyle=lens;c.beginPath();c.arc(0,13,3.2,0,TAU);c.fill();
  c.restore();
}

// Hero: Manhattan at night, tinted. The searchlight shows the photo's own colours and hidden labels.
// The drawn hills are the fallback if the photo does not load.
const sky=new Image(),day=new Image(),noon=new Image();
const light=()=>document.documentElement.dataset.mode==='light';
const ready=()=>light()?noon.naturalWidth:sky.naturalWidth&&day.naturalWidth;
function hero(){
  let base,scan,W,H,wide,g,dx,dy;
  const hill=(k,x)=>{const u=x/520;
    return [()=>H*.60-Math.sin(u*1.9+1)*H*.055-Math.sin(u*4.7)*H*.022,
            ()=>H*.71-Math.sin(u*2.4+3.4)*H*.05-Math.sin(u*6.1+1)*H*.012,
            ()=>H*.85-Math.sin(u*1.7+5)*H*.04-Math.sin(u*5+2)*H*.01][k]();};
  const shape=(c,k)=>{c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+8;x+=8)c.lineTo(x,hill(k,x));c.lineTo(W,H);c.closePath();};
  const layer=(d)=>{const e=document.createElement('canvas');e.width=W*d;e.height=H*d;const c=e.getContext('2d');c.scale(d,d);return[e,c];};
  return{
    size(w,h,d){
      W=w;H=h;wide=w>900;let c;const r=rng(7);
      [base,c]=layer(d);
      g=c.createLinearGradient(0,0,0,H*.75);g.addColorStop(0,'#062429');g.addColorStop(1,'#176263');
      c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<W/9;i++){c.globalAlpha=.2+r()*.6;c.fillStyle=INK;const s=r()<.1?1.7:.9;c.beginPath();c.arc(r()*W,r()*H*.5,s,0,TAU);c.fill();}
      c.globalAlpha=1;
      const mx=W*(wide?.9:.86),my=H*(wide?.14:.48),mr=wide?38:22;
      c.fillStyle='#f3ead2';c.beginPath();c.arc(mx,my,mr,0,TAU);c.fill();
      c.fillStyle='#ddd2b5';for(const[a,b,q]of[[-.3,-.2,.2],[.25,.3,.26],[.35,-.35,.12]]){c.beginPath();c.arc(mx+a*mr,my+b*mr,q*mr,0,TAU);c.fill();}
      const cols=[['#15565a','#10474c'],['#0d3f45','#0a3339'],['#062429','#04191d']];
      for(let k=0;k<3;k++){
        if(k===1){ // town between the far and middle hills
          for(let x=W*(wide?.42:.05);x<W;){const bw=14+r()*24,bh=24+r()*H*.1,y=hill(1,x)+16;
            c.fillStyle='#0a343a';c.fillRect(x,y-bh,bw,bh+20);c.fillStyle='#104850';c.fillRect(x,y-bh,3,bh+20);
            for(let q=y-bh+6;q<y-12;q+=8)for(let z=x+6;z<x+bw-4;z+=7)if(r()<.36){c.fillStyle=r()<.2?'#ffb199':'#e9d9a4';c.fillRect(z,q,3,4);}
            x+=bw+(r()<.25?22:3);}
        }
        g=c.createLinearGradient(0,H*(.52+k*.12),0,H);g.addColorStop(0,cols[k][0]);g.addColorStop(1,cols[k][1]);
        shape(c,k);c.fillStyle=g;c.fill();
      }
      for(let i=0;i<W/16;i++){const x=r()*W,y=hill(2,x)+4,s=10+r()*20;c.fillStyle='#04191d';c.beginPath();c.moveTo(x-s*.32,y+4);c.quadraticCurveTo(x-s*.1,y-s*.5,x,y-s);c.quadraticCurveTo(x+s*.1,y-s*.5,x+s*.32,y+4);c.fill();}

      [scan,c]=layer(d);
      c.fillStyle='#0f4d50';c.fillRect(0,0,W,H);
      c.lineWidth=1;
      for(let k=0;k<3;k++)for(let j=0;j<9;j++){c.strokeStyle=j?'#5fa39c88':INK;c.beginPath();for(let x=0;x<=W;x+=8){const y=hill(k,x)+j*13;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}
      const topics=wide?[['GraphRAG',.50,.62],['Firmware',.60,.82],['RF signals',.68,.60],['AI agents',.77,.74],['CVE-2025-6982',.86,.88],['Brain waves',.93,.63]]
                       :[['GraphRAG',.2,.8],['Firmware',.5,.79],['Brain waves',.8,.8],['CVE-2025-6982',.3,.9],['RF signals',.78,.91]];
      if(ready()){
        const ih=wide?W*1.08*.6125:Math.max(H*.72,W*.8),iw=ih/.6125,ix=wide?0:Math.min(0,W*.72-iw*.52),iy=H*(wide?.14:.45);
        const b2=base.getContext('2d'),r2=rng(7);
        if(light()){ // day: blue sky, sun, soft clouds; the scanner layer is red
          g=b2.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8ccfe8');g.addColorStop(.7,'#eef8f6');b2.fillStyle=g;b2.fillRect(0,0,W,H);
          const X=W*(wide?.9:.84),Y=H*(wide?.15:.47),R=wide?44:28;
          g=b2.createRadialGradient(X,Y,R*.5,X,Y,R*5);g.addColorStop(0,'#fff6c8ee');g.addColorStop(1,'#fff6c800');b2.fillStyle=g;b2.fillRect(X-R*5,Y-R*5,R*10,R*10);
          b2.fillStyle='#ffd23f';b2.beginPath();b2.arc(X,Y,R,0,TAU);b2.fill();
          b2.fillStyle='#ffffffb8';for(const[a,b,z]of wide?[[.63,.1,1],[.8,.33,.8],[.36,.52,.7]]:[[.3,.52,.55],[.95,.41,.5]]){b2.beginPath();for(const[u,v,w]of[[-52,6,24],[-20,-8,34],[20,-2,29],[52,8,20]]){b2.moveTo(a*W+(u+w)*z,b*H+v*z);b2.arc(a*W+u*z,b*H+v*z,w*z,0,TAU);}b2.fill();}
          b2.drawImage(noon,ix,iy,iw,ih);
          c.fillStyle='#ffd8d2';c.fillRect(0,0,W,H);c.drawImage(noon,ix,iy,iw,ih);
          c.globalCompositeOperation='color';c.fillStyle='#e01b24';c.fillRect(0,0,W,H);
          c.globalCompositeOperation='multiply';c.fillStyle='#ff9c92';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over';
          c.fillStyle='#7a0c1438';for(let y=0;y<H;y+=5)c.fillRect(0,y,W,1.5);
        }else{
        g=b2.createLinearGradient(0,0,0,H);g.addColorStop(0,'#04191e');g.addColorStop(.75,'#1b666a');b2.fillStyle=g;b2.fillRect(0,0,W,H);
        for(let i=0;i<W/10;i++){b2.globalAlpha=.2+r2()*.6;b2.fillStyle=INK;b2.beginPath();b2.arc(r2()*W,r2()*H*.55,r2()<.1?1.7:.9,0,TAU);b2.fill();}
        b2.globalAlpha=1;
        if(wide)for(const[x,y,q,col]of[[0,0,1,'#f3ead2'],[-.3,-.2,.2,'#ddd2b5'],[.25,.3,.26,'#ddd2b5'],[.35,-.35,.12,'#ddd2b5']]){b2.fillStyle=col;b2.beginPath();b2.arc(W*.9+x*36,H*.13+y*36,q*36,0,TAU);b2.fill();}
        b2.drawImage(sky,ix,iy,iw,ih);
        c.fillStyle='#fbd9a0';c.fillRect(0,0,W,H);c.drawImage(day,ix,iy,iw,ih);
        }
      }
      for(const[s,a,b]of topics){
        c.font=`700 ${wide?18:15}px ${FONT}`;const tw=c.measureText(s).width,x=clamp(W*a,tw/2+18,W-tw/2-18),y=H*b;
        c.fillStyle=light()?'#a80f18':CORAL;c.beginPath();c.roundRect(x-tw/2-12,y-17,tw+24,34,6);c.fill();
        if(light()){c.strokeStyle='#fff';c.lineWidth=2;const l=x-tw/2-20,r=x+tw/2+20,u=y-25,d2=y+25;c.beginPath();for(const[X,Y,a,b2]of[[l,u,1,1],[r,u,-1,1],[l,d2,1,-1],[r,d2,-1,-1]]){c.moveTo(X+a*10,Y);c.lineTo(X,Y);c.lineTo(X,Y+b2*10);}c.stroke();}
        text(c,s,x,y+1,{align:'center',size:wide?18:15,w:700,color:light()?'#fff':'#240a04'});
      }
    },
    draw(c,t,p,still){
      const lo=wide?.5:.14,hi=wide?.94:.86;
      let tx=lerp(lo,hi,.5+.5*Math.sin(t*.19+.9))*W,ty=H*(wide?.34+.17*Math.sin(t*.31):.6+.09*Math.sin(t*.34));
      if(p.on){ // follow the pointer in both directions, but stay clear of the name and links
        ty=clamp(p.y,H*(wide?.1:.5),H*.76);
        tx=clamp(p.x,wide?lerp(W*.55,W*.07,clamp((ty/H-.5)/.1,0,1)):W*.12,W*.94);
      }
      const f=still?1:.06;dx=dx==null||still?tx:lerp(dx,tx,f);dy=dy==null||still?ty:lerp(dy,ty,f);
      if(dx>W)dx=tx;
      c.drawImage(base,0,0,W,H);
      const y0=dy+16,half=Math.max(wide?95:62,(wide?170:105)*(H-dy)/(H*(wide?.62:.42)));
      c.save();c.beginPath();c.moveTo(dx-5,y0);c.lineTo(dx-half,H);c.lineTo(dx+half,H);c.lineTo(dx+5,y0);c.closePath();c.clip();
      const top=ready()?0:hill(0,dx)-60;c.save();c.beginPath();c.rect(0,top,W,H);c.clip();c.globalAlpha=.94;c.drawImage(scan,0,0,W,H);c.restore();
      const b=c.createLinearGradient(0,y0,0,H);const bc=light()?'#ff3b30':'#fff3d8';b.addColorStop(0,bc+'cc');b.addColorStop(.35,bc+'33');b.addColorStop(1,bc+'00');
      c.fillStyle=b;c.fillRect(0,0,W,H);c.restore();
      light()?drone(c,dx,dy,wide?1.25:.85,t,'#0b2f35','#4d7a7b','#ff3b30'):drone(c,dx,dy,wide?1.25:.85,t);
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
      c.fillStyle='#0f4d50';c.fillRect(0,y-36,W,72);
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
        c.fillStyle=on?CORAL:'#0f4d50';c.beginPath();c.roundRect(sx,y-27,sw,54,10);c.fill();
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
      c.fillStyle='#0b343a';c.beginPath();c.arc(cx,cy,R,0,TAU);c.fill();
      c.strokeStyle='#2f6a6c';c.lineWidth=1;for(const f of[.33,.66,1]){c.beginPath();c.arc(cx,cy,R*f,0,TAU);c.stroke();}
      c.beginPath();c.moveTo(cx-R,cy);c.lineTo(cx+R,cy);c.moveTo(cx,cy-R);c.lineTo(cx,cy+R);c.stroke();
      for(let i=0;i<26;i++){c.fillStyle=`rgba(169,196,191,${.26*(1-i/26)})`;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,R,a-(i+1)*.035,a-i*.035);c.fill();}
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
      c.save();c.beginPath();c.rect(0,0,X,H);c.clip();side(cpp,'#0f4d50',INK,'C++');c.restore();
      c.save();c.beginPath();c.rect(X,0,W,H);c.clip();side(rs,INK,DEEP,'Rust',1);c.restore();
      c.fillStyle=CORAL;c.fillRect(X-2,0,4,H);c.beginPath();c.arc(X,H/2,17,0,TAU);c.fill();
      c.strokeStyle='#240a04';c.lineWidth=2.5;c.beginPath();c.moveTo(X-4,H/2-5);c.lineTo(X-9,H/2);c.lineTo(X-4,H/2+5);c.moveTo(X+4,H/2-5);c.lineTo(X+9,H/2);c.lineTo(X+4,H/2+5);c.stroke();
      c.fillStyle='#1d474c';c.fillRect(0,H-40,W,40);text(c,'Test: both versions return the same result',W/2,H-19,{align:'center',size:Math.min(15,W/24)});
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
sky.onload=day.onload=noon.onload=()=>{if(ready())size(all.find(o=>o.hero));};
// Only the pictures for the current mode are downloaded
function load(){if(light())noon.src||(noon.src='city-noon.webp');else{sky.src||(sky.src='city-night.webp');day.src||(day.src='city-day.webp');}}
load();
document.fonts?.ready.then(()=>all.forEach(size));

document.getElementById('year').textContent=Math.max(2027,new Date().getFullYear());
const btn=document.getElementById('motion');
function show(){btn.querySelector('span').textContent=moving?'Motion on':'Motion off';btn.setAttribute('aria-pressed',moving);document.documentElement.classList.toggle('still',!moving);}
btn.addEventListener('click',()=>{moving=!moving;try{localStorage.setItem('motion',moving?'on':'off');}catch{}show();run();});
show();run();

// Light and dark mode. Automatic by local time until the visitor picks one; picking the automatic one again returns to automatic.
const modeBtn=document.getElementById('mode'),auto=()=>{const h=new Date().getHours();return h>=6&&h<18?'light':'dark';};
let picked=null;try{picked=localStorage.getItem('mode');}catch{}
function setMode(m){
  const root=document.documentElement,change=root.dataset.mode!==m;root.dataset.mode=m;
  modeBtn.querySelector('span').textContent=m==='light'?'Dark mode':'Light mode';
  if(change){load();size(all.find(o=>o.hero));}
}
modeBtn.addEventListener('click',()=>{
  const m=light()?'dark':'light';picked=m===auto()?null:m;
  try{picked?localStorage.setItem('mode',picked):localStorage.removeItem('mode');}catch{}
  setMode(m);
});
setMode(picked||auto());
setInterval(()=>{if(!picked)setMode(auto());},60000);
}
