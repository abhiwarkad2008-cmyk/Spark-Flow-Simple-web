// 3D tower: realistic materials, unlimited rotation, floor inspection
(function(){
const box=$('#box');let R;
try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{$('#info').textContent='3D view is not supported on this device.';return}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;box.prepend(R.domElement);
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.1,200),g=new THREE.Group(),tw=new THREE.Group();sc.add(g);g.add(tw);
// sky used for glass reflections
const c=document.createElement('canvas');c.width=512;c.height=256;const x2=c.getContext('2d'),gr=x2.createLinearGradient(0,0,0,256);
[[0,'#4f86d9'],[.48,'#e8f2ff'],[.52,'#8c9aa8'],[1,'#3d4650']].forEach(a=>gr.addColorStop(...a));x2.fillStyle=gr;x2.fillRect(0,0,512,256);
x2.fillStyle='#6d7f9c';for(let i=0;i<40;i++)x2.fillRect(i*13,128-(i*37%34),9,i*37%34);
const tex=new THREE.CanvasTexture(c);tex.mapping=THREE.EquirectangularReflectionMapping;tex.encoding=THREE.sRGBEncoding;
sc.environment=new THREE.PMREMGenerator(R).fromEquirectangular(tex).texture;
const hemi=new THREE.HemisphereLight(0xffffff,0x66758f,.5),sun=new THREE.DirectionalLight(0xfff2dd,1.5);sun.position.set(12,22,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;
Object.assign(sun.shadow.camera,{left:-18,right:18,top:22,bottom:-18});sc.add(hemi,sun);
const M=(h,o={})=>{const m=new THREE.MeshStandardMaterial({roughness:.65,...o});m.color.set(h).convertSRGBToLinear();return m};
const white=M(0xf1eee8),stone=M(0xb8a58c),frame=M(0x2b3850,{metalness:.7,roughness:.35}),green=M(0x3f7d45,{roughness:.9}),wood=M(0x9a6b43),fabric=M(0x3f6fc4),bed=M(0xffffff),tile=M(0xd9cbb4,{roughness:.35});
const glass=M(0x6f9fd0,{metalness:.85,roughness:.08,transparent:true,opacity:.85}),lit=glass.clone(),rail=M(0xbfe0f5,{metalness:.5,roughness:.05,transparent:true,opacity:.4});
const geos={},B=(w,h,d)=>geos[[w,h,d]]||=new THREE.BoxGeometry(w,h,d);
const add=(geo,m,x,y,z,p=tw)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const bush=new THREE.IcosahedronGeometry(.13,1),floors=[];
for(let i=0;i<16;i++){
const f=new THREE.Group(),shell=new THREE.Group(),inside=new THREE.Group();f.position.y=1.2+i*.7;f.add(shell,inside);tw.add(f);inside.visible=false;
const w=i>13?3.2:4.2,a=(geo,m,x,y,z,p=f)=>{const o=add(geo,m,x,y,z,p);o.userData.n=i+1;return o};
a(B(w+.3,.1,3.3),white,0,-.3,0);a(B(w,.03,3),tile,0,-.23,0);a(B(.6,.5,.8),stone,0,0,0);
for(const s of[-1,1]){
for(let k=0;k<4;k++){const px=-w/2+w/8+k*w/4;a(B(w/4-.04,.56,.04),(i*7+k+s)%5?glass:lit,px,.02,s*1.5,shell)}
a(B(.04,.56,2.96),glass,s*w/2,.02,0,shell);
for(let k=0;k<=4;k++)a(B(.06,.62,.09),frame,-w/2+k*w/4,.02,s*1.52,shell);
for(const z of[-.75,0,.75])a(B(.07,.62,.05),frame,s*(w/2+.01),.02,z,shell);
a(B(.22,.62,.5),stone,s*w/2,.02,s*1.25,shell);
if(i<14)for(const d of[-1,1]){const bx=d*1.15,bz=s*1.86;a(B(1.3,.08,.65),white,bx,-.3,bz);a(B(1.3,.23,.02),rail,bx,-.14,bz+s*.31);a(B(1.32,.025,.05),frame,bx,-.01,bz+s*.31);
a(B(.25,.1,.2),wood,bx+d*.45,-.21,bz);a(bush,green,bx+d*.45,-.08,bz)}
// demo layout: two homes per floor
const q=(bw,bh,bd,m,x,z)=>a(B(bw,bh,bd),m,s*x,-.22+bh/2,z,inside);
q(.04,.35,1.9,white,.75,-.55);q(1,.35,.04,white,1.5,.1);
q(.65,.14,.85,wood,1.55,-.8);q(.6,.08,.6,bed,1.55,-.72);q(.6,.11,.18,fabric,1.55,-1.12);
q(.8,.16,.3,fabric,1.4,.45);q(.8,.3,.1,fabric,1.4,.3);q(.4,.1,.3,wood,1.4,.92);q(.7,.28,.05,frame,1.4,1.35);
q(.2,.24,1,stone,.48,.75);q(.4,.17,.4,wood,.55,-.95);a(bush,green,s*1.85,-.1,1.2,inside);
}
floors.push({f,shell,inside,y:f.position.y})}
const roof=new THREE.Group();tw.add(roof);add(B(3.4,.12,3.3),white,0,12.1,0,roof);add(B(1.6,.6,1.4),stone,0,12.45,0,roof);add(B(1.2,.04,.8),M(0x35b6e8,{metalness:.6,roughness:.1}),-.7,12.19,1,roof);
for(const x of[-1.4,1.4])for(const z of[-1.3,1.3])add(bush,green,x,12.28,z,roof).scale.setScalar(1.6);
add(B(6.2,.7,5),stone,0,.35,0);add(B(6.4,.1,5.2),white,0,.75,0);add(B(1.6,.55,.1),glass,0,.3,2.52);add(B(2.2,.08,.8),frame,0,.65,2.85);
add(B(10,.2,9),M(0xb9bfc9),0,-.1,0,g);
// Surroundings
const cyl=(r,h,n=48)=>new THREE.CylinderGeometry(r,r,h,n);
const road=M(0x55627d),lawn=M(0x9fceaa),water=M(0x35b6e8,{metalness:.5,roughness:.1}),lamp=M(0xfff3cf),win=M(0x5d8fe0,{metalness:.4});
add(cyl(15,.4),M(0xd5deee),0,-.55,0,g);add(cyl(9.6,.1),road,0,-.32,0,g);add(cyl(7.6,.14),lawn,0,-.28,0,g);
add(B(1.4,.06,4),white,0,-.18,6,g);add(B(2.6,.12,1.7),water,4.4,-.16,4.3,g);add(B(2.6,.12,1.7),water,-4.4,-.16,4.3,g);
const at=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
for(let i=0;i<32;i++){const[x,z]=at(i/32*6.283,8.6);add(B(.6,.02,.08),white,x,-.25,z,g).rotation.y=i/32*6.283}
for(let i=0;i<22;i++){const[x,z]=at((i+.5)/22*6.283,7);if(i==0||i==21)continue;add(cyl(.07,.6,6),frame,x,.05,z,g);add(new THREE.ConeGeometry(.4,1,8),green,x,.8,z,g)}
for(let i=0;i<10;i++){const[x,z]=at(i/10*6.283+.3,10);add(cyl(.05,1.3,6),frame,x,.3,z,g);add(new THREE.SphereGeometry(.16,8,6),lamp,x,1,z,g)}
for(let i=0;i<16;i++){const a=i/16*6.283,[x,z]=at(a,12.4),h=1.3+(i*7%5)*.55,b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=a;g.add(b);
add(B(2,h,1.7),i%2?white:M(0xaec2ec),0,h/2-.35,0,b);for(let y=.3;y<h-.5;y+=.55)add(B(2.04,.22,1.74),win,0,y,0,b)}
const cars=[0x1456ff,0xffffff,0xffb020,0x0b2f73,0xe2574c].map((c,i)=>{const k=new THREE.Group();g.add(k);add(B(.9,.25,.45),M(c),0,0,0,k);add(B(.45,.22,.4),glass,-.05,.22,0,k);k.userData.a=i*1.26;return k});
const clouds=[[-9,13,-6],[8,15,-9],[11,11,3]].map(([x,y,z])=>{const c=new THREE.Group();c.position.set(x,y,z);sc.add(c);[-.7,0,.7].forEach((d,i)=>add(new THREE.SphereGeometry(i==1?.8:.55,10,8),white,d,0,0,c).castShadow=false);return c});
const H=[['AI Lead Intelligence','Scores and sorts new enquiries.',2.3,10.5],['Automated Follow-ups','Sends timely messages and reminders.',-2.3,8.4],['Smart CRM','Keeps every lead and owner in one place.',2.3,6.3],['Property Engagement','Lets buyers explore the project online.',-2.3,4.2],['Sales Intelligence','Shows which sources lead to site visits.',2.3,2]];
const hot=H.map(h=>{const b=document.createElement('button');b.className='hot';b.setAttribute('aria-label',h[0]);b.onclick=()=>$('#info').innerHTML=`<b>${h[0]}:</b> ${h[1]}`;$('#hots').append(b);return b});
const bar=document.createElement('div');bar.innerHTML=`<button id="down">Floor down</button><select id="fl" aria-label="Choose floor" style="width:auto;padding:4px;margin:6px 4px 0 0"><option value="0">Full tower</option>${floors.map((_,i)=>`<option value="${i+1}">Floor ${i+1}</option>`).join('')}</select><button id="up">Floor up</button><button id="top">Top view</button>`;$('#info').after(bar);
let sel=0,rot=.6,tilt=.3,dist=34,drag=null,moved=0,px=0,py=0,eve=false,spin=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const calm=!spin,sb=$('#spin'),label=()=>{sb.textContent=spin?'Pause 360°':'Play 360°';sb.setAttribute('aria-pressed',spin)};
function pick(n){focus=null;plan=false;const gs=$('#go');if(gs)gs.value='';sel=Math.max(0,Math.min(16,n));$('#fl').value=sel;
floors.forEach((o,i)=>{o.f.visible=!sel||i<sel;const open=i==sel-1;o.shell.visible=!open;o.inside.visible=open});roof.visible=!sel;
dist=sel?14:34;tilt=sel?.85:.3;if(sel){spin=false;label()}
$('#info').textContent=sel?`Floor ${sel}: demo layout with living, bedroom and kitchen areas. Drag to inspect.`:'Click a floor to look inside.'}
$('#fl').onchange=e=>pick(+e.target.value);$('#up').onclick=()=>pick(sel+1);$('#down').onclick=()=>pick(sel?sel-1:16);
$('#top').onclick=()=>{tilt=1.5;spin=false;label()};
$('#reset').onclick=()=>{pick(0);rot=.6};sb.onclick=()=>{spin=!spin;label()};label();
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>dist=Math.max(6,Math.min(46,dist+ +b.dataset.z)));
// Main gate, compound and amenities
const tag=(k,fn)=>{const n=g.children.length;fn();g.children.slice(n).forEach(o=>o.traverse(m=>m.userData.place=k))};
for(let i=3;i<46;i++){const a=i/48*6.283;add(B(.98,.45,.1),stone,Math.sin(a)*7.45,0,Math.cos(a)*7.45,g).rotation.y=a}
const leaves=[];tag('gate',()=>{
for(const s of[-1,1]){add(B(.35,1.5,.35),stone,s*1.35,.5,7.35,g);add(B(.45,.12,.45),white,s*1.35,1.3,7.35,g);
const l=new THREE.Group();l.position.set(s*1.18,0,7.35);g.add(l);for(let i=0;i<8;i++)add(B(.04,.9,.04),frame,-s*i*.165,.3,0,l);for(const y of[-.05,.65])add(B(1.18,.05,.05),frame,-s*.58,y,0,l);leaves.push([l,s])}
add(B(3.1,.4,.25),white,0,1.55,7.35,g);
const n=document.createElement('canvas');n.width=512;n.height=64;const q=n.getContext('2d');q.fillStyle='#0b2f73';q.fillRect(0,0,512,64);q.fillStyle='#fff';q.font='bold 40px sans-serif';q.textAlign='center';q.fillText('SPARKFLOW TOWER',256,46);
const t=new THREE.CanvasTexture(n);t.encoding=THREE.sRGBEncoding;add(new THREE.PlaneGeometry(2.8,.35),new THREE.MeshBasicMaterial({map:t}),0,1.55,7.49,g)});
tag('cabin',()=>{add(B(.8,.8,.8),white,2.3,.2,6.4,g);add(B(.82,.3,.82),glass,2.3,.3,6.4,g);add(B(1,.1,1),frame,2.3,.65,6.4,g)});
tag('parking',()=>{add(B(3,.05,2.2),road,-4,-.18,-3.8,g);[0x1456ff,0xe2574c,0xffffff,0x2b3850].forEach((c,i)=>{const x=-5.05+i*.7;add(B(.45,.25,.9),M(c),x,0,-3.8,g);add(B(.4,.2,.45),glass,x,.2,-3.85,g)})});
tag('play',()=>{add(B(2.6,.05,2.2),M(0xe8a860),4,-.18,-3.8,g);for(const x of[3.3,4.3])add(B(.08,1,.08),frame,x,.3,-3.8,g);add(B(1.1,.08,.08),frame,3.8,.8,-3.8,g);add(B(.3,.05,.2),fabric,3.8,.1,-3.8,g);add(B(.4,.06,1.2),fabric,4.8,.15,-3.8,g).rotation.x=.5});
tag('pool',()=>{for(const x of[-4.4,4.4])add(B(2.8,.08,1.9),white,x,-.2,4.3,g)});
g.children.forEach(o=>{if(o.material===water)o.userData.place='pool'});
roof.traverse(o=>o.userData.place='roof');
const P={gate:['Main gate','Entry arch with swing gates. It opens when you inspect it.',0,.6,7.35,9,.22],cabin:['Security cabin','Visitor check-in beside the gate.',2.3,.3,6.4,7,.35],
lobby:['Entrance lobby','Glazed entry with a canopy at the tower base.',0,.6,2.8,9,.2],pool:['Swimming pool','Two pools in the front garden.',4.4,0,4.3,8,.8],
play:['Play area','Swing and slide in an open court.',4,0,-3.8,8,.6],parking:['Parking','Surface parking behind the tower.',-4,0,-3.8,8,.7],roof:['Roof terrace','Terrace with planters and a plunge pool.',0,12.2,0,10,.9]};
let focus=null,plan=false;
function go(k){pick(0);if(!k)return;focus=P[k];const[n,t,x,,z,di,ti]=focus,a=(x||z)?-Math.atan2(x,z):0;rot=a+Math.round((rot-a)/6.283)*6.283;dist=di;tilt=ti;spin=false;label();$('#go').value=k;$('#info').innerHTML=`<b>${n}:</b> ${t}`}
function planView(){if(!sel)pick(1);plan=true;tilt=1.55;dist=13;rot=Math.round(rot/6.283)*6.283;$('#info').textContent=`Floor ${sel} plan (demo layout): two homes around a lift lobby.`}
const more=document.createElement('div');more.innerHTML=`<select id="go" aria-label="Inspect a place" style="width:auto;padding:4px;margin:6px 4px 0 0"><option value="">Inspect a place</option>${Object.entries(P).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select><button id="plan">Floor plan</button><button id="full">Full screen</button>`;bar.after(more);
$('#go').onchange=e=>go(e.target.value);$('#plan').onclick=planView;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():box.requestFullscreen?.();
const rooms=[['Bedroom',1.5,-.75],['Living',1.5,.7],['Kitchen',.6,.75],['Balcony',1.15,1.85]].flatMap(([n,x,z])=>[-1,1].map(m=>[n,m*x,z])).concat([['Lift',0,0]]).map(r=>{const e=document.createElement('span');e.className='tag';e.textContent=r[0];e.hidden=true;$('#hots').append(e);return[e,r[1],r[2]]});
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
const el=R.domElement,ray=new THREE.Raycaster(),mouse=new THREE.Vector2();el.tabIndex=0;el.setAttribute('aria-label','3D tower. Arrow keys rotate, Page Up and Down change floor.');
el.onkeydown=e=>{const k={ArrowLeft:()=>rot-=.2,ArrowRight:()=>rot+=.2,ArrowUp:()=>tilt=Math.min(1.5,tilt+.1),ArrowDown:()=>tilt=Math.max(.05,tilt-.1),PageUp:()=>pick(sel+1),PageDown:()=>pick(sel-1)}[e.key];if(k){e.preventDefault();k()}};
el.onpointerdown=e=>{drag=[e.clientX,e.clientY];moved=0;el.setPointerCapture(e.pointerId)};
el.onpointercancel=()=>drag=null;
el.onpointermove=e=>{const r=el.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=(e.clientY-r.top)/r.height-.5;
if(drag){plan=false;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];moved+=Math.abs(dx)+Math.abs(dy);rot+=dx*.012;tilt=Math.max(.05,Math.min(1.5,tilt+dy*.008));drag=[e.clientX,e.clientY]}};
el.onpointerup=e=>{drag=null;if(moved>6)return;const r=el.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mouse,cam);
const hit=ray.intersectObjects(g.children,true).find(h=>shown(h.object));if(!hit)return;const u=hit.object.userData;if(u.n)pick(u.n);else if(u.place)go(u.place)};
el.onpointerleave=()=>px=py=0;
$('#day').onclick=e=>{eve=!eve;box.classList.toggle('eve',eve);e.target.textContent=eve?'Day view':'Evening view';hemi.intensity=eve?.18:.5;sun.intensity=eve?.35:1.5;R.toneMappingExposure=eve?.8:1;sun.color.set(eve?0xff9a60:0xfff2dd);
lit.emissive.set(eve?0xffb648:0);lamp.emissive.set(eve?0xffd36b:0);win.emissive.set(eve?0x8a6a2a:0)};
function size(){const w=box.clientWidth,h=box.clientHeight;if(!w)return;R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(box);size();pick(0);
const v=new THREE.Vector3(),look=new THREE.Vector3(0,4,0),want=new THREE.Vector3();let start=null,last=0,cd=34,ct=.3;
(function loop(now=0){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;if($('#hero').hidden)return;
start??=now;tw.scale.y=calm?1:Math.max(.01,1-Math.pow(1-Math.min((now-start)/1800,1),3));
if(spin&&!drag)rot+=dt*.25;
g.rotation.y+=(rot+(calm||sel?0:px*.3)-g.rotation.y)*.1;
cars.forEach((k,i)=>{if(!calm)k.userData.a+=dt*.35;const a=k.userData.a,r=i%2?9.05:8.15;k.position.set(Math.sin(a)*r,-.08,Math.cos(a)*r);k.rotation.y=a});
if(!calm)clouds.forEach(c=>{c.position.x+=dt*.4;if(c.position.x>16)c.position.x=-16});
cd+=(dist-cd)*.08;ct+=(tilt-ct)*.1;if(focus)want.set(focus[2],focus[3],focus[4]).applyAxisAngle(g.up,g.rotation.y);else want.set(0,sel?floors[sel-1].y-.6:4,0);leaves.forEach(([l,m])=>l.rotation.y+=((focus===P.gate?-m*1.5:0)-l.rotation.y)*.05);look.lerp(want,.08);
const d=cd*Math.max(1,.9/cam.aspect),t=ct+(calm||sel?0:-py*.1);
cam.position.set(0,look.y+Math.sin(t)*d,Math.cos(t)*d);cam.lookAt(look);clouds.forEach(c=>c.visible=!sel&&!focus&&ct<.8);R.render(sc,cam);
rooms.forEach(([e,x,z])=>{e.hidden=!(plan&&sel);if(e.hidden)return;v.set(x,floors[sel-1].y,z).applyMatrix4(g.matrixWorld).project(cam);e.style.left=(v.x+1)/2*box.clientWidth+'px';e.style.top=(1-v.y)/2*box.clientHeight+'px'});
H.forEach((h,i)=>{v.set(h[2],h[3],1.7).applyMatrix4(g.matrixWorld);const front=v.z>0;v.project(cam);hot[i].hidden=!front||!!sel||!!focus;hot[i].style.left=(v.x+1)/2*box.clientWidth+'px';hot[i].style.top=(1-v.y)/2*box.clientHeight+'px'})})();
})();
