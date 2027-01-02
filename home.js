{
// Home: one cloud of points that becomes a brain, a lock, a drone, a chip and a satellite, in step with the words below it.
const $=id=>document.getElementById(id),root=document.documentElement,cv=$('scene'),stage=$('stage');
const tabs=[...document.querySelectorAll('.topics button')];
const STAY=7,BUILD=2.6,R=Math.random,T=Math.PI*2; // seconds each shape stays, and seconds it takes to build
const VIEW=[[1.25,.1],[-.35,.12],[.5,.32],[.6,.72],[-.55,.2]]; // turn and tilt that suit each shape
const FIT=[1,.84,1,.8,.88];                             // size of each shape, so it clears the text
// Colours, part by part. Two colours blend from bottom left to top right. flow: the current that runs through the shape.
const COLOURS={
  brain:{cortex:['#d9577a','#f59ab0'],temple:['#c43d66','#e9738f'],cereb:['#a32c52','#c94c70'],stem:'#e0a58c',flow:'#ffb000'},
  lock:{shackle:['#6d7885','#aab4bf'],case:['#b87a06','#f0b62a'],rim:'#4d3405',flow:'#ff4b2b'},
  drone:{body:['#14161a','#3a3f48'],arm:'#2b2f36',motor:'#14161a',blade:'#14161a',tip:'#ff5230',ring:'#7c8592',lens:'#ff5230',leg:'#14161a',red:'#14161a',green:'#14161a',flow:'#ff5230'},
  chip:{casing:['#04693c','#0b8f55'],gold:['#c98500','#f0b21c'],die:['#1a1d23','#3d4450'],rim:'#0e1014',mark:'#ffffff',flow:'#ff5a1f'},
  satellite:{cell:['#0b2f8f','#1d5fe0'],frame:'#8d97a5',strut:'#6d7885',sbody:['#c07f06','#ffc63a'],mast:'#6d7885',dish:['#7b8694','#b9c1cb'],wave:['#ff3d5a','#ff8a5c'],flow:'#ff8a00'}};
const NAMES=Object.keys(COLOURS),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const FLOW=NAMES.map(n=>rgb(COLOURS[n].flow).map(v=>v/255));
// The colour of one point, packed into one number
function paint(shape,part,x,y,z){
  let c=COLOURS[shape][part];if(typeof c==='string')c=[c,c];
  const t=Math.max(0,Math.min(1,.5+x*.3+y*.5+z*.3+(R()-.5)*.1)),a=rgb(c[0]),b=rgb(c[1]);
  const m=a.map((v,k)=>Math.round(v+(b[k]-v)*t));return m[0]*65536+m[1]*256+m[2];
}
let cur=0,left=STAY,from=5,to=0,g=0,fit=1;           // from, to: shapes (5 is loose points). g: how far the change is

// The words follow the shapes. A click jumps to a shape, and the cycle goes on from there.
function pick(i){
  cur=i;left=STAY;
  tabs.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.style.setProperty('--p',0);});
}
tabs.forEach((b,i)=>b.addEventListener('click',()=>pick(i)));

// ---- Shapes. Each function returns one random point, then its place on a path that current flows along (-9: no current).
const ball=(x,y,z,a,b,c)=>{const u=R()*T,v=Math.acos(2*R()-1);return[x+a*Math.sin(v)*Math.cos(u),y+b*Math.cos(v),z+c*Math.sin(v)*Math.sin(u)];};
function brain(){
  const s=R()<.5?-1:1,part=R();
  if(part<.1){for(;;){const p=ball(s*.2,-.4,-.56,.25,.19,.27);if(Math.abs(Math.sin(p[1]*62))>.45||R()<.06)return[...p,p[2]*.6,'cereb'];}} // cerebellum
  if(part<.13){const a=R()*T,k=R();return[.085*Math.cos(a)*(1.2-k*.4),-.38-k*.42,-.3-k*.1+.085*Math.sin(a),-k*.5-.2,'stem'];}          // stem
  const temple=part<.3;
  for(;;){
    const p=temple?ball(s*.36,-.27,.14,.24,.21,.48):ball(0,.1,0,.6,.56,.9);
    if(!temple){p[0]=s*(Math.abs(p[0])+.03);if(p[1]<-.16)p[1]=-.16-(p[1]+.16)*.15;if(p[2]>.5)p[1]-=(p[2]-.5)*.22;}
    const[x,y,z]=p,f=Math.sin(z*8.5+Math.sin(y*9+x*3)*1.5+Math.sin(z*4-y*6)*1.4)+.55*Math.sin(y*13+Math.sin(z*11)*1.6+x*6);
    if(Math.abs(f)<.2||R()<.035){const k=1-.02*Math.abs(f);return[x*k,y*k,z*k,z*.55+.16*Math.sin(y*7+s)+(temple?.35:0)+s*.13,temple?'temple':'cortex'];} // points follow the folds
  }
}
function lockPoint(){
  if(R()<.3){const a=R()*T,b=.1;if(R()<.62){const q=R()*Math.PI;return[Math.cos(q)*(.42+b*Math.cos(a)),.5+Math.sin(q)*(.42+b*Math.cos(a)),b*Math.sin(a),'shackle'];}return[(R()<.5?-1:1)*.42+b*Math.cos(a),.1+R()*.4,b*Math.sin(a),'shackle'];}
  for(;;){
    const f=R(),p=[(R()*2-1)*.72,(R()*2-1)*.55,(R()*2-1)*.24];
    if(f<.72){p[2]=(f<.5?1:-1)*.24;if(Math.hypot(p[0],p[1]-.08)<.14||(Math.abs(p[0])<.05&&p[1]<.08&&p[1]>-.24))continue;}
    else if(f<.86)p[0]=Math.sign(p[0])*.72;else p[1]=Math.sign(p[1])*.55;
    if(Math.hypot(Math.max(0,Math.abs(p[0])-.56),Math.max(0,Math.abs(p[1])-.39))>.17)continue;
    const rim=f<.72&&(Math.hypot(p[0],p[1]-.08)<.185||(Math.abs(p[0])<.095&&p[1]<.08&&p[1]>-.285));p[1]-=.42;return[...p,rim?'rim':'case'];
  }
}
const lock=()=>{const p=lockPoint();return[p[0],p[1],p[2],-p[1]*.42,p[3]];};
// Rotor points also carry the centre and radius of their circle, so the blades can spin
function dronePoint(){
  const s=R(),a=R()*T,x=R()<.5?-1:1,z=R()<.5?-1:1;
  if(s<.26)return[...ball(0,0,0,.34,.13,.5),0,0,0,0,'body'];
  if(s<.42){const k=R(),r=.045*(1-k*.3);return[x*(.2+k*.62)+r*Math.cos(a)*.5,.02+k*.07+r*Math.sin(a),z*(.24+k*.5)+r*Math.cos(a)*.5,0,0,0,0,'arm'];}
  if(s<.5)return[x*.82+.07*Math.cos(a),.06+R()*.14,z*.74+.07*Math.sin(a),0,0,0,0,R()<.45?(x<0?'red':'green'):'motor'];
  if(s<.84){const k=.42*Math.sqrt(R());return[(R()<.5?0:Math.PI)+(R()-.5)*.34,.22,x*z,x*.82,z*.74,k,1,k>.32?'tip':'blade'];}
  if(s<.92)return[x*.82+.43*Math.cos(a),.22,z*.74+.43*Math.sin(a),0,0,0,0,'ring'];
  if(s<.96)return[...ball(0,-.17,.34,.1,.1,.1),0,0,0,0,'lens'];
  const k=R();return[x*.26,k<.5?-.1-k*.5:-.35,k<.5?z*.2:(R()-.5)*.8,0,0,0,0,'leg'];
}
const drone=()=>{const p=dronePoint(),d=Math.hypot(p[0],p[2]);return[...p.slice(0,7),p[6]?-9:d*.7+(p[0]>0?.25:0)+(p[2]>0?.5:0),p[7]];};
function chip(){
  const s=R(),q=R()*4|0,turn=(x,y,z)=>q===0?[x,y,z]:q===1?[-z,y,x]:q===2?[-x,y,-z]:[z,y,-x],n=(R()*11|0)-5,pos=n*.118,wire=q*.37+n*.283,on=(p,x,c)=>[...p,wire-x*.9+9,c];
  if(s<.27){ // legs on all four sides
    const k=R(),w=(R()-.5)*.05;return on(k<.4?turn(.74+k*.3,.02,pos+w):k<.65?turn(.86+(k-.4)*.16,.02-(k-.4)*.72,pos+w):turn(.9+(k-.65)*.42,-.16,pos+w),.74+k*.4,'gold');
  }
  if(s<.38){ // edge of the package
    const y=R()<.5?(R()<.5?.1:-.06):-.06+R()*.16;return[...turn(.74,y,(R()*2-1)*.74),-9,'casing'];
  }
  if(s<.63){ // tracks from the core to the legs: straight, diagonal, straight
    const a=.3+.045*Math.abs(n%2),start=n*.05,b=.44+Math.abs(pos-start)*.5,x=.3+R()*.44,k=Math.max(0,Math.min(1,(x-a)/(b-a)));return on(turn(x,.1,start+(pos-start)*k+(R()-.5)*.008),x,'gold');
  }
  if(s<.84){ // raised core with a fine grid
    if(R()<.3)return[...turn(.29,.1+R()*.07,(R()*2-1)*.29),-9,'rim'];
    const g=.0725,u=(Math.round(R()*8)-4)*g,v=(R()*2-1)*.29;const c=9-Math.hypot(u,v)*1.6;const o=R()<.5,X=o?u:v,Z=o?v:u;return[X,.17,Z,c,'die'];
  }
  if(s<.855){const a=R()*T,r=.045*Math.sqrt(R());return[-.6+r*Math.cos(a),.1,.6+r*Math.sin(a),-9,'mark'];} // pin 1 mark
  return[(R()*2-1)*.74,.095,(R()*2-1)*.74,-9,'casing'];
}

const satellite=()=>{const p=satellitePoint();p[1]+=.13;return p;};
function satellitePoint(){
  const s=R(),x=R()<.5?-1:1,a=R()*T;
  if(s<.42){ // solar panels: a grid of cells, with power flowing to the body
    const u=R(),v=R()*2-1,f=R();let px=.34+u*.7,py=v*.25,part=f<.55?'frame':'cell';
    if(f<.3)px=.34+Math.round(u*7)*.1;else if(f<.55)py=Math.round(v*2)*.125;
    return[x*px,.14+py,.015*(R()-.5),9-px*.9,part];
  }
  if(s<.46){const k=R();return[x*(.17+k*.17),.14+.018*Math.cos(a),.018*Math.sin(a),9-(.17+k*.17)*.9,'strut'];}
  if(s<.62){ // body, with brighter edges
    const p=[R()*2-1,R()*2-1,R()*2-1],f=R()*3|0;p[f]=Math.sign(p[f]);if(R()<.45){const q=(f+1)%3;p[q]=Math.sign(p[q]);}
    return[p[0]*.17,.14+p[1]*.24,p[2]*.17,-9,'sbody'];
  }
  if(s<.65){const k=R();return[.09+.008*Math.cos(a),.38+k*.24,.008*Math.sin(a),-9,'mast'];} // mast
  // Dish and the waves it sends, both along one axis that points down and forward
  const AY=-.72,AZ=.694,put=(r,h,c,part)=>[r*Math.cos(a),-.16+h*AY+r*Math.sin(a)*AZ,.14+h*AZ-r*Math.sin(a)*AY,c,part];
  if(s<.83){const r=R()<.25?.3:.3*Math.sqrt(R());return put(r,r*r*1.5,-9,'dish');}
  if(s<.855)return put(.012,R()*.24,0,'strut');
  const d=.42+(R()*4|0)*.14,t=R()<.45?.42:.42*Math.sqrt(R());return put(d*Math.sin(t),d*Math.cos(t),d*.9,'wave');
}

// ---- Drawing
const gl=cv.getContext('webgl',{antialias:true,alpha:true});
let W=0,H=0,D=1,ox=0,oy=0,sc=.5,yaw=VIEW[0][0],tilt=VIEW[0][1],time=0,prev=0,u={},px=0,py=0,ready=false,seen=true;
const N=innerWidth<760?26000:56000;
function start(){
  const VS=`attribute vec4 a,b,d,e,s,f,i;attribute vec2 r;uniform float t,as,px,sc,from,to,g;uniform vec2 rot,off;varying float z,h,glow,pulsed;varying vec3 tint;
vec3 loose(){return 1.5*vec3(sin(r.x*91.+t*.3),.8*sin(r.x*57.+t*.4),cos(r.x*133.+t*.3));}
vec3 at(float n){if(n<.5)return a.xyz;if(n<1.5)return b.xyz;if(n<2.5){if(s.w>.5){float q=d.x+t*9.*d.z;return vec3(s.x+cos(q)*s.z,d.y,s.y+sin(q)*s.z);}return d.xyz;}if(n<3.5)return e.xyz;if(n<4.5)return i.xyz;return loose();}
vec3 paint(float n){float c=n<.5?a.w:n<1.5?b.w:n<2.5?d.w:n<3.5?e.w:r.y;return vec3(floor(c/65536.),floor(mod(c,65536.)/256.),mod(c,256.))/255.;}
void main(){vec3 p0=at(from),p1=at(to);
// The new shape is built from the bottom up, behind a bright edge
float order=.72*clamp((p1.y+1.)*.5,0.,1.)+.28*r.x,k0=clamp((g*1.45-order)/.45,0.,1.),m=k0*k0*(3.-2.*k0),mid=sin(m*3.14159);
vec3 p=mix(p0,p1,m);tint=mix(paint(from>4.5?to:from),paint(to),m);float turn=mid*(1.1+r.x);p.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p.xz*(1.+mid*.55);p.y+=mid*.25*sin(r.x*43.);
p+=.004*vec3(sin(t*2.+r.x*40.),cos(t*1.7+r.x*70.),0.);
// Current: short bright pulses that run along the paths of the shape
bool chip=to>2.5&&to<3.5;float c=to<.5?f.x:to<1.5?f.y:to<2.5?f.z:to<3.5?f.w:i.w,speed=to<1.5?(to<.5?.34:.2):.5,w=fract(c-t*speed*(chip?-1.:1.));if(chip)w=1.-w;
float pulse=c<-5.?0.:smoothstep(.2,0.,w)*step(.001,w);if(to>.5&&to<1.5)pulse=c<-5.?0.:smoothstep(.07,0.,abs(w-.5));
pulsed=pulse*smoothstep(.92,1.,m);glow=max(pulsed,mid*.9);
float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);
p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
z=p.z;h=r.x;float k=3.4/(3.4-p.z);gl_Position=vec4((p.x*k*sc)/as+off.x,p.y*k*sc+off.y,0.,1.);gl_PointSize=px*k*((r.x>.97?1.9:1.15)+glow*(1.+1.6*step(.9,r.x)));}`;
  const FS=`precision mediump float;varying float z,h,glow,pulsed;varying vec3 tint;uniform vec3 hot,core;uniform float dark;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float l=smoothstep(-.7,.75,z);vec3 k=mix(mix(tint,vec3(1.),.3*(1.-l)),(tint+max(0.,.46-dot(tint,vec3(.3,.6,.1))))*(.45+.65*l),dark);k=mix(k,mix(hot,core,smoothstep(.55,1.,glow)),min(1.,mix(pulsed,glow,dark)*1.5));
float v=max(mix(.55+.45*l,.1+.9*l,dark),glow*(.35+.65*l))*smoothstep(.5,.28,d);gl_FragColor=vec4(k*v,v*mix(1.,1.-.75*glow,dark));}`;
  const pr=gl.createProgram();
  for(const[type,src]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(pr,o);}
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return false;gl.useProgram(pr);
  const size=30,data=new Float32Array(N*size);
  for(let i=0;i<N;i++){const a=brain(),b=lock(),d=drone(),e=chip(),sat=satellite();const c=(n,p,part)=>paint(n,part,p[0],p[1],p[2]),dx=d[6]?[d[3]+Math.cos(d[0])*d[5],d[1],d[4]+Math.sin(d[0])*d[5]]:d;
    data.set([...a.slice(0,3),c('brain',a,a[4]),...b.slice(0,3),c('lock',b,b[4]),...d.slice(0,3),c('drone',dx,d[8]),...e.slice(0,3),c('chip',[e[0],e[1],-e[2]],e[4]),...d.slice(3,7),R(),c('satellite',sat,sat[4]),a[3],b[3],d[7],e[3],...sat.slice(0,4)],i*size);}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  for(const[n,c,at]of[['a',4,0],['b',4,4],['d',4,8],['e',4,12],['s',4,16],['r',2,20],['f',4,22],['i',4,26]]){const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,size*4,at*4);}
  for(const n of['t','as','px','sc','from','to','g','dark','rot','off','hot','core'])u[n]=gl.getUniformLocation(pr,n);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  return true;
}
function measure(){
  const c=cv.getBoundingClientRect(),s=stage.getBoundingClientRect();W=c.width;H=c.height;if(!W||!ready)return;
  D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;gl.viewport(0,0,cv.width,cv.height);
  ox=((s.left+s.width/2-c.left)/W)*2-1;oy=1-((s.top+s.height/2-c.top)/H)*2;
  sc=Math.min(s.height/H*.98,s.width/H*.72);draw();
}
function draw(){
  if(!ready||!W)return;
  const L=root.dataset.mode==='light';
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1f(u.t,time);gl.uniform1f(u.as,W/H);gl.uniform1f(u.px,D*(W<760?1.25:1.65)*(L?1.12:.85));gl.uniform1f(u.sc,sc*fit);
  gl.uniform1f(u.from,from);gl.uniform1f(u.to,to);gl.uniform1f(u.g,g);gl.uniform1f(u.dark,L?0:1);gl.uniform2f(u.rot,yaw+Math.sin(time*.45)*.42+px*.7,tilt+py*.45);gl.uniform2f(u.off,ox,oy);
  gl.uniform3fv(u.hot,FLOW[to]);gl.uniform3fv(u.core,L?FLOW[to]:FLOW[to].map(v=>v+(1-v)*.65));
  gl.drawArrays(gl.POINTS,0,N);
}
let tx=0,ty=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;}});
document.addEventListener('pointerleave',()=>{tx=ty=0;});
function frame(now){
  requestAnimationFrame(frame);const real=Math.min(1,(now-prev)/1000),dt=Math.min(.05,real);prev=now;if(!seen)return;
  time+=dt;left-=real;if(left<=0)pick((cur+1)%5);
  tabs[cur].style.setProperty('--p',Math.max(0,Math.min(1,1-left/STAY)));
  g=Math.min(1,g+Math.min(.15,real)/BUILD*(cur===to?1:3)); // hurry if another shape is waiting
  if(g===1&&cur!==to){from=to;to=cur;g=0;}
  const f=1-Math.exp(-dt*2.4);yaw+=(VIEW[to][0]-yaw)*f;tilt+=(VIEW[to][1]-tilt)*f;fit+=(FIT[to]-fit)*f;px+=(tx-px)*f;py+=(ty-py)*f;
  draw();
}
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;}).observe(cv); // rest while the lab is on screen
pick(0);
if(gl){ready=start();cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;});cv.addEventListener('webglcontextrestored',()=>{ready=start();measure();});}
new ResizeObserver(measure).observe(stage);new ResizeObserver(measure).observe(cv);
new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['data-mode']});
document.fonts?.ready.then(measure);
requestAnimationFrame(frame);
}
