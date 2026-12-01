// @ts-nocheck
import * as React from "react"
import { useEffect, useRef } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

// HALUNE scent film: three bottles, one continuous scroll-driven 3D shot (three.js).
// three.js is loaded at runtime from jsDelivr; if WebGL or the network fails, a notice shows instead.
// Assets live in the public repo rosehyo/aqx-halune-assets.

const BASE = "https://cdn.jsdelivr.net/gh/rosehyo/aqx-halune-assets@main/halune/"
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm"
const RBG_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js/+esm"
const ENV_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm"

const CSS = `
.hlf{--bg:#101010;--amber:#AF9471;--ivory:#DCD5C7;--mist:#F3F0E9;--mute:#b3ab9e;position:relative;width:100%;background:var(--bg);color:var(--ivory);font:300 16px/1.75 'Noto Sans KR',sans-serif;-webkit-font-smoothing:antialiased}
.hlf *{box-sizing:border-box;min-width:0}
.hlf a{color:inherit;text-decoration:none}
.hlf .t{font-family:'Tenor Sans',sans-serif;letter-spacing:.3em;font-size:12px;text-transform:uppercase}
.hlf .s{font-family:'Cormorant Garamond',serif;font-weight:300}
.hlf .ul{display:inline-block;padding:12px 0;border-bottom:1px solid var(--amber)}
.hlf .fstage{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:#101010}
.hlf .fglow{position:absolute;inset:0;background:radial-gradient(48% 62% at var(--gx,70%) 52%,var(--gc,#2b2410) 0%,#101010 74%);transition:background .2s}
.hlf .fgl{position:absolute;inset:0;width:100%;height:100%;display:block}
.hlf .fvig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(80% 80% at 50% 50%,transparent 55%,#0a0a0ad9 100%)}
.hlf .ffall{position:absolute;inset:0;display:none;place-items:center;color:var(--mute)}
.hlf .panels{position:relative;margin-top:-100vh;margin-top:-100svh;z-index:2;pointer-events:none}
.hlf .panel{position:relative;height:175vh}
.hlf .panel .txt{position:sticky;top:30vh;max-width:430px;pointer-events:auto;margin:0 clamp(20px,6vw,110px)}
.hlf .panel.right .txt{margin-left:auto}
.hlf .panel .t{color:var(--amber);margin:0 0 18px}
.hlf .panel h2{margin:0 0 14px;font-size:clamp(48px,6vw,92px);line-height:.98;color:var(--mist);font-style:italic}
.hlf .panel .nt{margin:0 0 22px;font-family:'Tenor Sans',sans-serif;font-size:13px;letter-spacing:.16em;color:var(--mute)}
.hlf .panel .ds{margin:0;font-size:17px;color:var(--ivory);max-width:380px}
.hlf .panel .txt>*{opacity:0;letter-spacing:.06em;filter:blur(6px);transition:opacity 1.2s,filter 1.2s,letter-spacing 1.6s cubic-bezier(.2,.7,.1,1)}
.hlf .panel .txt .t,.hlf .panel .txt .nt{letter-spacing:.42em}
.hlf .panel.on .txt>*{opacity:1;filter:none;letter-spacing:0}
.hlf .panel.on .txt .t{letter-spacing:.3em}.hlf .panel.on .txt .nt{letter-spacing:.16em}
.hlf .panel.on .txt>*:nth-child(2){transition-delay:.12s}.hlf .panel.on .txt>*:nth-child(3){transition-delay:.24s}.hlf .panel.on .txt>*:nth-child(4){transition-delay:.36s}
.hlf .panel.final{height:300vh}
.hlf .fin{position:sticky;top:0;height:100vh;height:100svh;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-align:center;padding:0 20px clamp(48px,10vh,110px);pointer-events:none}
.hlf .fin .t{color:var(--amber);margin:0 0 22px;opacity:var(--fo,0)}
.hlf .fin h2{position:relative;margin:0 0 30px;font-size:clamp(40px,5.6vw,88px);line-height:1;font-style:italic;font-weight:300;opacity:var(--fo,0)}
.hlf .fin h2 .dimT{color:#2a241e}
.hlf .fin h2 .litT{position:absolute;inset:0;color:var(--mist);-webkit-mask-image:linear-gradient(100deg,#000 calc(var(--fl,0)*160% - 60%),transparent calc(var(--fl,0)*160% - 35%));mask-image:linear-gradient(100deg,#000 calc(var(--fl,0)*160% - 60%),transparent calc(var(--fl,0)*160% - 35%))}
.hlf .fin .ul{pointer-events:auto;opacity:var(--fc,0)}
.hlf.still .stillrow{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;gap:6%;padding-bottom:300px}
.hlf.still .stillrow img{height:440px;width:auto}
.hlf.still .fin{position:absolute;inset:0;height:auto;--fo:1;--fl:1;--fc:1}
@media(max-width:760px){
.hlf .panel{height:150vh}
.hlf .panel .txt,.hlf .panel.right .txt{top:54svh;margin:0;padding:0 22px;max-width:none;text-shadow:0 2px 18px #101010,0 0 4px #101010}
.hlf .panel h2{font-size:42px}
.hlf .panel.final{height:240vh}
.hlf .fin h2{font-size:34px}}
@media(prefers-reduced-motion:reduce){.hlf .panel .txt>*{opacity:1;filter:none}}
`

const SCENTS = [
    { n: "01 — AUBE", h: "The First Light", nt: "Bergamot · Citrus · Neroli", ds: "새벽 공기처럼 맑게 시작되는 첫인상. 빛이 껍질 위로 번지는 순간을 담았습니다.", side: "left" },
    { n: "02 — IRIS", h: "The Quiet Bloom", nt: "Iris · Musk · Violet leaf", ds: "꽃잎이 천천히 열리는 오후의 고요. 부드러운 파우더 결이 피부에 오래 머뭅니다.", side: "right" },
    { n: "03 — NOIR", h: "What Remains", nt: "Cedarwood · Smoke · Amber", ds: "모든 것이 지나간 뒤에 남는 깊은 밤. 나무와 연기가 오래도록 남습니다.", side: "left" },
]

function run(el, THREE, RoundedBoxGeometry, RoomEnvironment, cleanups, isAlive) {
let raf = 0
cleanups.push(() => cancelAnimationFrame(raf))
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv=el.querySelector('.fgl'),stage=el.querySelector('.fstage'),film=el,glow=el.querySelector('.fglow');
const panels=[...el.querySelectorAll('.panel[data-i]')],final=el.querySelector('.panel.final'),finEl=final.querySelector('.fin');
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){el.querySelector('.ffall').style.display='grid'}
if(renderer){cleanups.push(()=>{renderer.dispose()});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
scene.fog=new THREE.Fog(0x0f0e0d,8.6,17);
const cam=new THREE.PerspectiveCamera(32,1,.1,100);cam.position.set(0,0,8.4);
const key=new THREE.DirectionalLight(0xffd7a8,2.2);scene.add(key);
const rim=new THREE.DirectionalLight(0xffffff,1.4);rim.position.set(4,1,-3);scene.add(rim);
const top=new THREE.DirectionalLight(0xffffff,0);top.position.set(0,6,2);scene.add(top);
const amb=new THREE.AmbientLight(0xffffff,.15);scene.add(amb);
const TL=new THREE.TextureLoader();
const tex=(src)=>{const t=TL.load(BASE+src);t.colorSpace=THREE.SRGBColorSpace;return t};
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sine=t=>(1-Math.cos(Math.PI*cl(t)))/2;
const qIn=t=>cl(t)**2.2, qOut=t=>1-(1-cl(t))**3;
const smooth=t=>{t=cl(t);return t*t*t*(t*(t*6-15)+10)};
const mix=(a,b,t)=>a+(b-a)*t;

/* ---------- bottles ---------- */
const W=1.32,H=1.5,D=.62;
const capT=tex('cap.jpg');
const baseGeo=new RoundedBoxGeometry(W-.06,.3,D-.06,4,.08);
const stripT=canvasTex(32,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.2,'rgba(255,248,236,.9)');gr.addColorStop(.8,'rgba(255,248,236,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)});
const glassGeo=new RoundedBoxGeometry(W,H,D,6,.12),liqGeo=new RoundedBoxGeometry(W-.2,H-.52,D-.16,4,.07),capGeo=new RoundedBoxGeometry(.6,.6,.6,3,.03);
const haloT=canvasTex(256,256,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,255,255,.5)');gr.addColorStop(.45,'rgba(255,255,255,.12)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)});
function makeBottle(name,liq,haloCol){
 const root=new THREE.Group(),tilt=new THREE.Group(),spin=new THREE.Group();root.add(tilt);tilt.add(spin);scene.add(root);
 /* glass: a clear outer skin, a faint inner wall for thickness, and a heavy solid base */
 const glass=new THREE.Mesh(glassGeo,new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.015,transparent:true,opacity:.14,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.8,depthWrite:false,fog:false}));glass.renderOrder=3;spin.add(glass);
 const inner=new THREE.Mesh(glassGeo,new THREE.MeshPhysicalMaterial({color:0xfff1dc,roughness:.05,transparent:true,opacity:.1,side:THREE.BackSide,envMapIntensity:1.6,depthWrite:false,fog:false}));inner.scale.set(.9,.93,.8);inner.renderOrder=2;spin.add(inner);
 const base=new THREE.Mesh(baseGeo,new THREE.MeshPhysicalMaterial({color:new THREE.Color(liq).lerp(new THREE.Color(0xfff4e4),.55),roughness:.03,transparent:true,opacity:.2,clearcoat:1,envMapIntensity:2.4,depthWrite:false,fog:false}));base.position.y=-H/2+.16;base.renderOrder=2;spin.add(base);
 /* liquid: lighter near the surface, deeper toward the base, a bright meniscus line on top */
 const lg=liqGeo.clone(),pos=lg.attributes.position,cols=[],cTop=new THREE.Color(liq).lerp(new THREE.Color(0xfff0d0),.1),cBot=new THREE.Color(liq).multiplyScalar(.38);
 for(let k=0;k<pos.count;k++){const t=cl((pos.getY(k)+(H-.5)/2)/(H-.5));const c=cBot.clone().lerp(cTop,Math.pow(t,1.4));cols.push(c.r,c.g,c.b)}
 lg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
 const liquid=new THREE.Mesh(lg,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.08,transparent:true,opacity:.9,clearcoat:.8,clearcoatRoughness:.05,envMapIntensity:1.1,emissive:new THREE.Color(liq).multiplyScalar(.12),fog:false}));liquid.position.y=.13;liquid.renderOrder=1;spin.add(liquid);
 const men=new THREE.Mesh(new THREE.PlaneGeometry(W-.24,D-.2),new THREE.MeshBasicMaterial({color:cTop.clone().lerp(new THREE.Color(0xffffff),.5),transparent:true,opacity:.55,depthWrite:false,fog:false}));men.rotation.x=-Math.PI/2;men.position.y=.13+(H-.5)/2+.003;spin.add(men);
 /* two soft studio strip reflections running down the front edges */
 [-.46,.5].forEach((x,n)=>{const st=new THREE.Mesh(new THREE.PlaneGeometry(n?.05:.09,H*.86),new THREE.MeshBasicMaterial({map:stripT,transparent:true,opacity:n?.45:.7,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));st.position.set(x*W,0,D/2+.004);st.renderOrder=5;spin.add(st)});
 const lc=document.createElement('canvas');lc.width=1024;lc.height=512;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;
 const draw=()=>{const g=lc.getContext('2d');g.clearRect(0,0,1024,512);g.shadowColor='rgba(30,14,0,.6)';g.shadowBlur=14;g.fillStyle='#f4ead8';g.textAlign='center';g.font='400 118px "Tenor Sans", sans-serif';g.letterSpacing='10px';g.fillText('HALUNE',512,250);g.font='400 44px "Tenor Sans", sans-serif';g.letterSpacing='14px';g.fillText(name,512,400);lt.needsUpdate=true};
 draw();document.fonts.ready.then(()=>isAlive.v&&draw());
 const lab=new THREE.Mesh(new THREE.PlaneGeometry(W*.86,W*.43),new THREE.MeshBasicMaterial({map:lt,transparent:true,depthWrite:false,fog:false}));lab.position.set(0,.05,D/2+.002);lab.renderOrder=4;spin.add(lab);
 const cap=new THREE.Mesh(capGeo,new THREE.MeshStandardMaterial({map:capT,roughness:.95,bumpMap:capT,bumpScale:.045,fog:false}));cap.position.y=H/2+.31;spin.add(cap);
 spin.position.y=-.3;
 const halo=new THREE.Mesh(new THREE.PlaneGeometry(4.2,4.2),new THREE.MeshBasicMaterial({map:haloT,color:haloCol,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:0}));halo.position.set(0,-.2,-1.6);root.add(halo);
 root.position.set(0,-8,0);
 return {root,tilt,spin,halo,pos:new THREE.Vector3(0,-8,0),vel:new THREE.Vector3()};
}
/* each scent has its own character: lean, turn curve, light, current */
const S=[
 {name:'AUBE',liq:0xc77a1e,halo:0xffc27a,side:1,lean:-.31,turn:t=>sine((t-.18)/.5),gc:'#2b2410',
  light:{key:0xffd29a,ki:2.6,kp:[-4,1.2,4],rim:1.0,top:0,amb:.16}},
 {name:'IRIS',liq:0xa892cf,halo:0xd8c8ff,side:-1,lean:.26,turn:t=>smooth((t-.1)/.78),gc:'#211a2c',
  light:{key:0xf2e8ff,ki:1.4,kp:[0,5,3],rim:.7,top:1.4,amb:.3}},
 {name:'NOIR',liq:0x3a1a0b,halo:0xff9a4a,side:1,lean:-.38,turn:t=>{t=cl((t-.16)/.66);return t<.35?qIn(t/.35)*.22:.22+.78*qOut((t-.35)/.65)},gc:'#24140b',
  light:{key:0xffb070,ki:.9,kp:[3,1,-1],rim:3.2,top:0,amb:.08}}];
const bottles=S.map(s=>makeBottle(s.name,s.liq,s.halo));

/* a long stone slab the three bottles settle onto in the finale */
const stoneT=tex('stone.jpg');stoneT.wrapS=THREE.RepeatWrapping;
const slab=new THREE.Mesh(new RoundedBoxGeometry(8.6,.32,1.6,3,.04),new THREE.MeshStandardMaterial({map:stoneT,roughness:.8,color:0x4a423b,fog:false}));
slab.position.set(0,-1.62,-.1);slab.scale.set(.001,1,1);scene.add(slab);
const sweepT=canvasTex(256,512,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,h/2);gr.addColorStop(0,'rgba(255,230,190,.9)');gr.addColorStop(.6,'rgba(255,220,170,.2)');gr.addColorStop(1,'rgba(255,220,170,0)');g.setTransform(w/h,0,0,1,w/2*(1-w/h),0);g.fillStyle=gr;g.fillRect(0,0,h,h)});
const sweep=new THREE.Mesh(new THREE.PlaneGeometry(1.6,4.2),new THREE.MeshBasicMaterial({map:sweepT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false}));sweep.position.z=.7;scene.add(sweep);
const wide=new THREE.Mesh(new THREE.PlaneGeometry(12,5),new THREE.MeshBasicMaterial({map:haloT,color:0xffc890,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,fog:false}));wide.position.set(0,-.3,-2.2);scene.add(wide);

/* ---------- note materials (placeholders drawn in code) ---------- */
const citrus=canvasTex(256,256,(g,w)=>{const r=w/2-6;g.translate(w/2,w/2);g.fillStyle='#cfd36a';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.fillStyle='#f6f2c9';g.beginPath();g.arc(0,0,r-10,0,7);g.fill();for(let i=0;i<10;i++){g.save();g.rotate(i/10*Math.PI*2);const gr=g.createLinearGradient(0,0,0,r-16);gr.addColorStop(0,'#fff8d0');gr.addColorStop(1,'#e2d24f');g.fillStyle=gr;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(22,(r-16)*.6,6,r-18);g.quadraticCurveTo(0,r-14,-6,r-18);g.quadraticCurveTo(-22,(r-16)*.6,0,4);g.fill();g.restore()}});
const petal=canvasTex(256,384,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#e9defa');gr.addColorStop(.5,'#a891d0');gr.addColorStop(1,'#5b4486');g.fillStyle=gr;g.beginPath();g.moveTo(w/2,h-8);g.bezierCurveTo(-30,h*.6,20,10,w/2,8);g.bezierCurveTo(w-20,10,w+30,h*.6,w/2,h-8);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(w/2,h-10);g.quadraticCurveTo(w/2+i*22,h*.5,w/2+i*28,30);g.stroke()}g.fillStyle='rgba(255,214,120,.8)';g.beginPath();g.ellipse(w/2,h*.72,10,40,0,0,7);g.fill()});
const smoke=canvasTex(256,256,(g,w)=>{for(let i=0;i<40;i++){const x=w/2+(Math.random()-.5)*w*.5,y=w/2+(Math.random()-.5)*w*.5,r=w*(.1+Math.random()*.25);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(200,160,120,.05)');gr.addColorStop(1,'rgba(200,160,120,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}});
const woodT=tex('wood.jpg');
const leaf=canvasTex(128,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#4c6b2a');gr.addColorStop(1,'#1f3312');g.fillStyle=gr;g.beginPath();g.moveTo(w/2,h-4);g.bezierCurveTo(-10,h*.5,w*.3,6,w/2,4);g.bezierCurveTo(w*.7,6,w+10,h*.5,w/2,h-4);g.fill()});
/* real photographed materials, keyed onto transparency */
const SPR=[['top0_0','top0_1','top0_2','top0_3','top0_4','top1_0','top1_1','top1_2'],
 ['mid0_0','mid0_1','mid0_2','mid0_3','mid0_4','mid1_0','mid1_1','mid1_2','mid1_3','mid1_4'],
 ['base0_0','base0_1','base0_2','base0_3','base0_4','base1_0','base1_1','base1_2','base1_3','base1_4']];
const sprTex=SPR.map(l=>l.map(n=>{const t=tex('n/'+n+'.webp');t.anisotropy=4;return t}));
const sprite=(gi,i,bend)=>{const t=sprTex[gi][i%sprTex[gi].length];const geo=new THREE.PlaneGeometry(.72,.72,bend?6:1,bend?6:1);
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.32,transparent:true,alphaTest:.04,side:2,roughness:.55,metalness:0}));
 t.onUpdate=null;const fit=()=>{const im=t.image;if(!im||!im.width)return requestAnimationFrame(fit);const ar=im.width/im.height;m.scale.x=1;m.userData.ar=ar};fit();
 if(bend){const p=geo.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k);p.setZ(k,Math.sin(y*5)*.03+x*x*.5)}geo.computeVertexNormals()}
 return m};
const groups=[
 {n:16,mk:i=>sprite(0,i,false)},
 {n:18,mk:i=>sprite(1,i,true)},
 {n:16,mk:i=>i%3===2?new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({map:smoke,depthWrite:false,blending:THREE.AdditiveBlending})):sprite(2,i,false)}];
const items=[];
groups.forEach((G,gi)=>{for(let i=0;i<G.n;i++){const m=G.mk(i);scene.add(m);
 const r=Math.random(),tier=r<.15?0:r<.72?1:2;
 const smk=m.material.blending===THREE.AdditiveBlending;
 const mass=gi===2?(smk?.3:2.2):gi===0?.9:.5;
 if(tier===0&&!smk){m.material=m.material.clone();m.material.color=new THREE.Color(0x3a332d);m.material.emissiveIntensity=.06}else if(!smk)m.material.color.multiplyScalar(.85);
 m.material.transparent=true;m.visible=false;
 items.push({m,g:gi,tier,mass,smk,th:Math.random()*Math.PI*2,lag:i/G.n*.12+Math.random()*.04,dir:Math.random()<.5?-1:1,
  ox:(Math.random()-.5)*1.4,oy:(Math.random()-.5)*1.2,
  dz:tier===0?2.8+Math.random()*1.4:tier===1?(Math.random()-.5)*1.8:-2.2-Math.random()*1.8,
  sc:(gi===2?1.35:1.5)*(tier===2?.85:1)+Math.random()*.5,
  pos:new THREE.Vector3(0,-8,0),vel:new THREE.Vector3(),rot:new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6),av:new THREE.Vector3(),
  flut:gi===1?1:gi===0?.4:.08,skip:Math.random()<.32})}});

/* three ways of moving through air */
function path(it,u,b,T,side){
 if(it.g===0){/* AUBE: a bright upward spray that fans away from the bottle */
  const e=sine(u);return [b.x+side*(it.ox*2.1*e+.5*Math.sin(e*3.2+it.th))+side*.3*e, -2.8+e*5.8+it.oy*.7, it.dz*Math.sin(e*Math.PI)+.6*Math.sin(e*4+it.th)];}
 if(it.g===1){/* IRIS: petals drifting down in a wide, lazy S */
  const e=sine(u);const sx=Math.sin(e*Math.PI*1.6+it.th*.4)*2.1;return [b.x-side*.4+sx+it.ox*.6, 4.6-e*9.2+it.oy, it.dz*Math.sin(e*Math.PI)*.9+Math.cos(e*Math.PI*1.6+it.th)*1.1];}
 /* NOIR: heavy pieces orbit low around the base; smoke climbs slowly */
 if(it.smk){const e=u;return [b.x+it.ox*1.4+Math.sin(T*.2+it.th)*.4,-2.8+e*6.2,-1.2+it.dz*.2]}
 const e=sine(u);const a=it.th+e*Math.PI*1.25*it.dir;return [b.x+Math.cos(a)*(1.6+Math.abs(it.ox)),-1.4+Math.sin(a*1.5)*.35+it.oy*.4+e*.5,Math.sin(a)*1.7+it.dz*.25];
}

function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();cleanups.push(()=>window.removeEventListener('resize',resize));
const pin=el=>{const r=el.getBoundingClientRect();return cl(-r.top/(r.height-innerHeight))};
const pass=el=>{const r=el.getBoundingClientRect();return cl((innerHeight-r.top)/(r.height+innerHeight))};
const lps=[0,0,0],sm=[0,0,0];let fs=0,lt=0;const clock=new THREE.Clock();
const keyCol=new THREE.Color(),tmpC=new THREE.Color(),kp=new THREE.Vector3();

function frame(){
 const T=clock.getElapsedTime();const dt=Math.min(.05,Math.max(.001,T-lt));lt=T;
 const fr=film.getBoundingClientRect();
 if(fr.bottom<-50||fr.top>innerHeight+50){(isAlive.v&&(raf=requestAnimationFrame(frame)));return}
 const k1=1-Math.exp(-dt*4.5);
 panels.forEach((p,i)=>{lps[i]=pass(p);sm[i]+=(lps[i]-sm[i])*k1;p.classList.toggle('on',lps[i]>.32&&lps[i]<.76)});
 const fp=RM?1:pin(final);fs+=(fp-fs)*k1;
 const small=innerWidth<760;
 const X=small?0:1.75,Y=small?1.95:0;

 /* which scent leads right now: weights blend light and glow from one to the next */
 const wts=sm.map(v=>cl(1-Math.abs(v-.5)/.4));const fin=sine(fs/.32);
 let ws=wts.reduce((a,b)=>a+b,0)||1;
 keyCol.setRGB(0,0,0);kp.set(0,0,0);let ki=0,rimI=0,topI=0,ambI=0;
 S.forEach((s,i)=>{const w=wts[i]/ws;tmpC.setHex(s.light.key).multiplyScalar(w);keyCol.add(tmpC);ki+=s.light.ki*w;rimI+=s.light.rim*w;topI+=s.light.top*w;ambI+=s.light.amb*w;kp.x+=s.light.kp[0]*w;kp.y+=s.light.kp[1]*w;kp.z+=s.light.kp[2]*w});
 if(ws<.01){keyCol.setHex(0xffd7a8);ki=2;kp.set(-3,4,4);rimI=1.2;ambI=.15}
 /* finale lighting: one warm key for the whole line-up */
 keyCol.lerp(tmpC.setHex(0xffd6a6),fin);ki=mix(ki,2.4,fin);rimI=mix(rimI,1.6,fin);topI=mix(topI,.4,fin);ambI=mix(ambI,.18,fin);kp.lerp(new THREE.Vector3(-2.5,4,5),fin);
 key.color.copy(keyCol);key.intensity=ki;key.position.copy(kp);rim.intensity=rimI;top.intensity=topI;amb.intensity=ambI;
 const lead=wts.indexOf(Math.max(...wts));
 if(fin>.02){glow.style.setProperty('--gc','#2a1d10');glow.style.setProperty('--gx','50%')}
 else{glow.style.setProperty('--gc',S[lead].gc);glow.style.setProperty('--gx',small?'50%':(S[lead].side>0?'70%':'30%'))}

 /* camera: close for the solos, a slow pull back, then a slight push-in while the line-up holds */
 const zSolo=small?13.5:8.4,zRow=small?20:11.8;
 const push=smooth((fs-.45)/.55);
 cam.position.z=mix(zSolo,zRow,fin)-push*(small?1.6:1.1);
 cam.position.x=Math.sin(T*.12)*.2*(1-fin);cam.position.y=.15-Math.sin(T*.09)*.12*(1-fin)+fin*.1;cam.lookAt(0,-.1-.25*fin,0);

 /* bottles */
 const rowX=small?1.45:2.3;
 bottles.forEach((b,i)=>{
  const s=S[i],lp=sm[i];
  let tx,ty,leanA,turn,kk=8,dd=1;
  if(fs<.02){
   const enter=qOut(cl((lp-.1)/.26)),exit=sine((lp-.74)/.26);
   tx=s.side*X;ty=Y+(-8+8*enter)+9*exit;if(lp<=.1)ty=-8;
   leanA=sine((lp-.26)/.14)*(1-sine((lp-.66)/.1));
   turn=s.turn(lp);
  }else{
   /* finale: each bottle descends from above, a beat apart, and settles without bounce */
   const d=sine((fs-i*.06)/.26);
   tx=(i-1)*rowX;ty=mix(9,0,d);leanA=0;turn=1;kk=5;
  }
  const c=2*Math.sqrt(kk)*dd;
  b.vel.x+=((tx-b.pos.x)*kk-b.vel.x*c)*dt;b.vel.y+=((ty-b.pos.y)*kk-b.vel.y*c)*dt;
  b.pos.addScaledVector(b.vel,dt);
  b.root.position.copy(b.pos);
  b.tilt.rotation.z=s.lean*leanA;
  b.tilt.rotation.x=.05*leanA;
  b.spin.rotation.y=turn*Math.PI*2;
  b.tilt.position.y=Math.sin(T*(i===2?.45:.7)+i)*(i===2?.02:.035)*(1-fin);
  b.halo.material.opacity=fs>.02?.55*fin:(lp>0&&lp<1?.95:0)*cl(1-Math.abs(b.pos.y-Y)/6);
  b.root.visible=b.pos.y>-7.6&&b.pos.y<8.8;
 });

 /* finale: slab, a single sweep of light across all three, one wide glow, then the line */
 const slabIn=sine((fs-.24)/.18);
 slab.scale.x=Math.max(.001,slabIn);slab.material.opacity=1;slab.visible=slabIn>.002;
 const sw=cl((fs-.38)/.2);sweep.material.opacity=Math.sin(sw*Math.PI)*.55;sweep.position.x=mix(-5,5,sine(sw));sweep.position.y=-.3;
 wide.material.opacity=sine((fs-.42)/.2)*.5;
 finEl.style.setProperty('--fo',cl((fs-.46)/.1));
 finEl.style.setProperty('--fl',sine((fs-.5)/.22));
 finEl.style.setProperty('--fc',cl((fs-.72)/.1));

 /* note materials */
 items.forEach(it=>{
  if(small&&it.skip){it.m.visible=false;return}
  const B=bottles[it.g],s=S[it.g],lp=sm[it.g];
  const u=cl((lp-.14-it.lag)/(it.g===1?.62:it.g===2?.6:.6));
  const pth=path(it,u,{x:s.side*X},T,s.side);
  const air=.3*(1+it.flut);
  const tx=pth[0]+Math.sin(T*.6+it.th)*air*.4,ty=pth[1]+Y+Math.sin(T*.9+it.th*2)*air*.25+(B.pos.y-Y)*.3;let tz=pth[2]+Math.cos(T*.5+it.th)*air*.3;
  if(it.tier===1&&Math.abs(tx-s.side*X)<1.25&&ty>Y-2&&ty<Y+1.5)tz=Math.min(tz,-.9);
  const k=6/it.mass,c=2*Math.sqrt(k)*.75;
  it.vel.x+=((tx-it.pos.x)*k-it.vel.x*c)*dt;it.vel.y+=((ty-it.pos.y)*k-it.vel.y*c)*dt;it.vel.z+=((tz-it.pos.z)*k-it.vel.z*c)*dt;
  it.pos.addScaledVector(it.vel,dt);it.m.position.copy(it.pos);
  const sp=it.vel.length();
  it.av.x+=((Math.sin(T*2.2*it.flut+it.th)*2.4*it.flut+sp*.4*it.dir)-it.av.x)*dt*1.5/it.mass;
  it.av.y+=((sp*.6*it.dir+.15*it.dir)-it.av.y)*dt*1.5/it.mass;
  it.av.z+=((Math.cos(T*1.7*it.flut+it.th)*1.6*it.flut)-it.av.z)*dt*1.5/it.mass;
  it.rot.x+=it.av.x*dt;it.rot.y+=it.av.y*dt;it.rot.z+=it.av.z*dt;it.m.rotation.copy(it.rot);
  const ar=it.m.userData.ar||1;it.m.scale.set(it.sc*Math.min(1,ar)*(ar>1?1:1),it.sc*Math.min(1,1/ar),1);if(ar>1)it.m.scale.set(it.sc,it.sc/ar,1);else it.m.scale.set(it.sc*ar,it.sc,1);if(it.smk)it.m.scale.setScalar(it.sc);
  const live=u>0&&u<1&&fs<.02;
  if(live&&!it.m.visible){it.pos.set(tx,it.g===1?7:-7,tz);it.vel.set(0,0,0)}
  it.m.visible=(live||(it.m.visible&&Math.abs(it.pos.y)<7.5&&u>0&&fs<.06))&&lp<.82;
  const op=(it.tier===0?.6:1)*(1-cl((lp-.7)/.1));
  if(it.smk){it.m.lookAt(cam.position);it.m.material.opacity=.38*op*Math.sin(u*Math.PI)}else it.m.material.opacity=op;
 });
 renderer.render(scene,cam);
 (isAlive.v&&(raf=requestAnimationFrame(frame)));
}
(isAlive.v&&(raf=requestAnimationFrame(frame)));
}
return () => raf
}

interface Props {
    finLabel: string
    finLine: string
    finCta: string
    finLink: string
    style?: React.CSSProperties
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function HaluneFilm(props: Props) {
    const { finLabel, finLine, finCta, finLink, style } = props
    const root = useRef(null)
    const still = RenderTarget.current() === RenderTarget.canvas

    useEffect(() => {
        const el = root.current
        if (!el || still) return
        let dead = false
        const cleanups = []
        const fail = () => { const f = el.querySelector(".ffall"); if (f) f.style.display = "grid" }
        Promise.all([import(/* @vite-ignore */ THREE_URL), import(/* @vite-ignore */ RBG_URL), import(/* @vite-ignore */ ENV_URL)])
            .then(([T, R, E]) => {
                if (dead) return
                const alive = { v: true }
                cleanups.push(() => { alive.v = false })
                try { run(el, T, R.RoundedBoxGeometry, E.RoomEnvironment, cleanups, alive) } catch (e) { console.error(e); fail() }
            })
            .catch((e) => { console.error(e); fail() })
        return () => { dead = true; cleanups.forEach((c) => c()) }
    }, [still])

    return (
        <section ref={root} className={"hlf" + (still ? " still" : "")} aria-label="세 가지 향" style={{ ...style, ...(still ? { height: 900 } : {}) }}>
            <style>{CSS}</style>
            <div className="fstage" style={still ? { position: "absolute", inset: 0, height: "auto" } : undefined}>
                <div className="fglow" style={still ? { ["--gx"]: "50%", ["--gc"]: "#2a1d10" } : undefined} />
                <canvas className="fgl" aria-hidden="true" />
                <div className="fvig" />
                <div className="ffall">이 기기에서는 3D를 표시할 수 없습니다.</div>
                {still && (
                    <div className="stillrow">
                        <img src={BASE + "b-aube.webp"} alt="" />
                        <img src={BASE + "b-iris.webp"} alt="" />
                        <img src={BASE + "b-noir.webp"} alt="" />
                    </div>
                )}
            </div>
            {still ? (
                <div className="fin">
                    <p className="t">{finLabel}</p>
                    <h2 className="s"><span className="dimT">{finLine}</span><span className="litT" aria-hidden="true">{finLine}</span></h2>
                    <a href={finLink} className="ul t">{finCta}</a>
                </div>
            ) : (
                <div className="panels">
                    {SCENTS.map((s, i) => (
                        <article key={i} className={"panel " + s.side} data-i={i}>
                            <div className="txt">
                                <p className="t">{s.n}</p>
                                <h2 className="s">{s.h}</h2>
                                <p className="nt">{s.nt}</p>
                                <p className="ds">{s.ds}</p>
                            </div>
                        </article>
                    ))}
                    <article className="panel final">
                        <div className="fin">
                            <p className="t">{finLabel}</p>
                            <h2 className="s"><span className="dimT">{finLine}</span><span className="litT" aria-hidden="true">{finLine}</span></h2>
                            <a href={finLink} className="ul t">{finCta}</a>
                        </div>
                    </article>
                </div>
            )}
        </section>
    )
}

HaluneFilm.defaultProps = {
    finLabel: "04 — The collection",
    finLine: "One form. Three hours of light.",
    finCta: "See the collection",
    finLink: "#collection",
}

addPropertyControls(HaluneFilm, {
    finLabel: { type: ControlType.String, title: "Final label" },
    finLine: { type: ControlType.String, title: "Final line" },
    finCta: { type: ControlType.String, title: "Final CTA" },
    finLink: { type: ControlType.String, title: "CTA Link" },
})
