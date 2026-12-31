// The 3D office for the systems map. Canvas #cv; show(true) = walk inside, show(false) = small model.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
// Metres. x runs along the walkway (0 = dark glass, L = cabin glass); z from the white wall (0) to the windows (W).
const L=13.9,W=6.5,H=2.9,E0=0,FAR=L+4.2,CZ=2.9,PZ=4.1,WF=L-2,BW=L+.05,QX=10.6,GH=2.62,SW=1.1,PI=Math.PI,$=i=>document.getElementById(i);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const cv=$('cv'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.86;R.setClearColor(0,0);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
// nothing in the office moves, so the shadows are drawn once and kept
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,90);
S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(R),.04).texture;

// ---------- painted textures ----------
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rx=1,ry=1,color=true)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=R.capabilities.getMaxAnisotropy();if(color)t.colorSpace=T.SRGBColorSpace;return t};
const N=256,grid=Float32Array.from({length:N*N},rnd),vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),f=x-a,g=y-b,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(i,j)=>grid[(i&255)+(j&255)*N];return(q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v},fbm=(x,y)=>vn(x,y)*.5+vn(x*2.1,y*2.1)*.27+vn(x*4.3,y*4.3)*.15+vn(x*9,y*9)*.08;
// grey marble slabs, 1.6 x 0.8 m, staggered joints
const slab=canvas(2048,1024,(g,w,h)=>{const d=g.createImageData(w/2,h/2);for(let y=0;y<h/2;y++)for(let x=0;x<w/2;x++){const col=y<h/4?0:1,til=Math.floor((x+col*256)/512)%2+col*2,X=x/90+til*37,Y=y/90+til*19,b=fbm(X,Y),r=1-Math.abs(fbm(X*.55+b*1.6,Y*.9+5)-.5)*2,v=Math.pow(r,26)*46*Math.max(0,fbm(X*.4,Y*.4+9)*2-.75),c=148+(b-.5)*34+til*2+v,i=(y*w/2+x)*4;d.data[i]=c+1;d.data[i+1]=c;d.data[i+2]=c-4;d.data[i+3]=255}
 const t=canvas(w/2,h/2,k=>k.putImageData(d,0,0));g.imageSmoothingQuality='high';g.drawImage(t,0,0,w,h);g.fillStyle='#6d6b68';g.fillRect(0,0,w,3);g.fillRect(0,h/2,w,3);g.fillRect(0,0,3,h/2);g.fillRect(w/2,0,3,h/2);g.fillRect(w/4,h/2,3,h/2);g.fillRect(w*.75,h/2,3,h/2)});
const wood=(a,b)=>canvas(1024,512,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.strokeStyle=b;g.globalAlpha=.05+rnd()*.16;g.lineWidth=.6+rnd()*2.4;const y=rnd()*h,k=rnd()*9;g.beginPath();for(let x=0;x<=w;x+=32)g.lineTo(x,y+Math.sin(x/170+k)*7+Math.sin(x/61+k*3)*2);g.stroke()}});
const slat=canvas(512,512,(g,w,h)=>{const s=wood('#b98c5b','#6b4522');g.drawImage(s,0,0,w,h);for(let y=0;y<h;y+=32){const q=g.createLinearGradient(0,y,0,y+32);q.addColorStop(0,'rgba(20,10,4,.85)');q.addColorStop(.24,'rgba(20,10,4,.55)');q.addColorStop(.3,'rgba(255,230,190,.18)');q.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=q;g.fillRect(0,y,w,32)}});
const weave=canvas(256,256,(g,w,h)=>{g.fillStyle='#b7a591';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=2){g.fillStyle=`rgba(${i%4?'60,40,25':'255,245,230'},${.03+rnd()*.05})`;g.fillRect(i,0,1,h);g.fillRect(0,i,w,1)}});
const paint=canvas(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const c=120+rnd()*30+fbm(i%w/9,(i/w|0)/9)*50;d.data.set([c,c,c,255],i*4)}g.putImageData(d,0,0)});
const net=canvas(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#4a4a4a';for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.beginPath();g.ellipse(x*16+(y%2?12:4),y*16+8,4.6,5.4,0,0,7);g.fill()}});
const groove=canvas(1024,2048,(g,w,h)=>{g.fillStyle='#ecebe8';g.fillRect(0,0,w,h);const y=h*.52;for(let i=-34;i<30;i++){const a=w*.52+i*62;g.strokeStyle='#a3a2a0';g.lineWidth=i%4?8:20;g.beginPath();g.moveTo(a-1500,y-1500);g.lineTo(a,y);g.lineTo(a-1500,y+1500);g.stroke()}});
const keys=canvas(512,160,(g,w,h)=>{g.fillStyle='#101113';g.fillRect(0,0,w,h);for(let r=0;r<6;r++)for(let c=0;c<21;c++){g.fillStyle='#24262a';g.fillRect(6+c*24,6+r*25.5,20,21);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(12+c*24,12+r*25.5,5,4)}});
const plan=canvas(1024,600,(g,w,h)=>{g.fillStyle='#f4f6f8';g.fillRect(0,0,w,h);g.fillStyle='#2b3f63';g.fillRect(0,0,w,26);g.fillStyle='#dfe3e8';g.fillRect(0,26,w,62);g.fillRect(0,88,170,h);for(let i=0;i<22;i++){g.fillStyle=['#7d95b8','#b2bccb','#c79a5b'][i%3];g.fillRect(14+i*45,38,26,26)}g.fillStyle='#8b95a3';for(let i=0;i<20;i++)g.fillRect(14,104+i*22,60+rnd()*80,6);g.strokeStyle='#2d3440';for(let k=0;k<4;k++){const x=230+k%2*380,y=125+(k>>1)*225;g.lineWidth=4;g.strokeRect(x,y,320,180);g.lineWidth=2;for(let i=0;i<7;i++){const a=x+rnd()*300,b=y+rnd()*160;g.beginPath();if(i%2){g.moveTo(a,y);g.lineTo(a,y+180)}else{g.moveTo(x,b);g.lineTo(x+320,b)}g.stroke()}g.strokeStyle='#3d6fc4';g.lineWidth=1;g.strokeRect(x-14,y-14,348,208);g.strokeStyle='#2d3440'}});
const model=canvas(1024,600,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#c5d6e6');q.addColorStop(1,'#f3efe8');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='#2b3f63';g.fillRect(0,0,w,26);g.fillStyle='#dfe3e8';g.fillRect(0,26,w,62);g.fillRect(0,88,150,h);for(let f=0;f<9;f++){const y=490-f*40;g.fillStyle='#9aa3ad';g.beginPath();g.moveTo(330,y);g.lineTo(590,y+58);g.lineTo(590,y+26);g.lineTo(330,y-30);g.fill();g.fillStyle='#d5d9dd';g.beginPath();g.moveTo(590,y+58);g.lineTo(850,y);g.lineTo(850,y-30);g.lineTo(590,y+26);g.fill();g.fillStyle='#4e6f92';for(let i=0;i<5;i++){g.fillRect(610+i*46,y+26-i*10,28,18)}}});
const cad=canvas(1024,600,(g,w,h)=>{g.fillStyle='#1d232b';g.fillRect(0,0,w,h);g.fillStyle='#3a424d';g.fillRect(0,0,w,80);for(const[c,n]of[['#3ddc84',26],['#e8e35a',18],['#e05a5a',14],['#58b7e8',22]]){g.strokeStyle=c;g.lineWidth=2;for(let i=0;i<n;i++){const x=120+rnd()*780,y=120+rnd()*420;g.beginPath();g.moveTo(x,y);rnd()>.5?g.lineTo(x+rnd()*200,y):g.lineTo(x,y+rnd()*130);g.stroke()}}});

// soft hidden light on a raised ceiling: bright at the edges, calm in the middle
const cove=canvas(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(x,y,w-1-x,h-1-y)/w,k=Math.exp(-e*11);d.data.set([218+37*k,212+38*k,202+34*k,255],(y*w+x)*4)}g.putImageData(d,0,0)});
const warm=canvas(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=Math.min(x,y,w-1-x,h-1-y)/w,k=Math.exp(-e*9),c=Math.hypot(x/w-.5,y/h-.5),q=Math.exp(-c*c*60)*.8,t=Math.min(1,k+q);d.data.set([206+49*t,190+56*t,166+62*t,255],(y*w+x)*4)}g.putImageData(d,0,0)});
// a building plan as it comes out of the CAD printer
const sheet=canvas(1024,900,(g,w,h)=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,w,h);g.strokeStyle='#23262b';g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.lineWidth=3;g.strokeRect(w-250,h-190,226,166);for(let i=1;i<5;i++){g.beginPath();g.moveTo(w-250,h-190+i*33);g.lineTo(w-24,h-190+i*33);g.stroke()}
 g.lineWidth=9;g.strokeRect(120,110,610,560);g.lineWidth=7;for(const l of[[120,360,430,360],[430,110,430,470],[430,470,730,470],[270,360,270,670],[580,470,580,670]]){g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()}
 g.lineWidth=2;for(let i=0;i<7;i++){const x=120+i*101.6;g.beginPath();g.moveTo(x,70);g.lineTo(x,710);g.stroke();g.beginPath();g.arc(x,56,14,0,7);g.stroke()}for(let i=0;i<9;i++)g.strokeRect(600+i*13,490,13,70);g.strokeStyle='#2c62a8';for(let i=0;i<5;i++)g.strokeRect(790,120+i*90,170,60)});
// ---------- materials ----------
const M=(c,r=.6,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.55,...o});
const G=(c,op,o={})=>new T.MeshPhysicalMaterial({color:c,transparent:true,opacity:op,roughness:.04,metalness:0,envMapIntensity:.9,side:2,depthWrite:false,...o});
const bump=tex(paint,8,3,false),scr=(c,i)=>M(0x000000,.3,{emissive:0xffffff,emissiveMap:tex(c),emissiveIntensity:i});
const m={floor:M(0xb9b5ae,.34,{map:tex(slab,(FAR-E0)/3.2,W/1.6),envMapIntensity:.45}),wall:M(0xddd8d0,.92,{bumpMap:bump,bumpScale:.6}),ceil:M(0xf5f2ec,.95,{emissive:0xfff4e6,emissiveIntensity:.13}),skirt:M(0x8b8a88,.5),
top:M(0xe6dfd1,.32),steel:M(0xe2e3e4,.38),part:M(0xd2ab8c,.38),blk:M(0x232427,.42),plastic:M(0x2a2b2e,.5),seat:M(0x26272a,.95),net:M(0x2b2c2f,.8,{alphaMap:tex(net,14,14,false),transparent:true,side:2}),silver:M(0xc3c6ca,.28,{metalness:.85}),
off:M(0x07080a,.14,{envMapIntensity:.8}),plan:scr(plan,.95),model:scr(model,.85),cad:scr(cad,1.1),keys:M(0xffffff,.55,{map:tex(keys)}),lap:M(0x9da1a6,.32,{metalness:.7}),
glass:G(0x16211f,.11,{envMapIntensity:3.2,roughness:.02}),dark:G(0x0b0d0e,.8,{envMapIntensity:1.2}),frost:G(0xc4c3aa,.975,{roughness:.55}),mint:G(0xc3ddd2,.92,{roughness:.12}),
wood:M(0xffffff,.45,{map:tex(wood('#c39a68','#7a5128'))}),slat:M(0xffffff,.7,{map:tex(slat,9,1.9)}),slat2:M(0xffffff,.7,{map:tex(slat,.4,6)}),blind:M(0xffffff,.95,{map:tex(weave,4,4),emissive:0xc9a987,emissiveIntensity:.2}),day:new T.MeshBasicMaterial({color:new T.Color(1.5,1.6,1.75)}),lamp:new T.MeshBasicMaterial({color:new T.Color(4,3.8,3.4)}),
groove:M(0xffffff,.8,{map:tex(groove)}),paper:M(0xf4f2ec,.9),sheet:M(0xffffff,.85,{map:tex(sheet),side:2}),bottle:M(0xa9b0b6,.22,{metalness:.9}),teal:M(0x2f8f83,.35),lilac:M(0x9d86c4,.4),grom:M(0xb9b9b7,.5),red:M(0xa31f1a,.5)};

// ---------- geometry helpers: everything is merged by material, repeated things are instanced ----------
const mat4=(x=0,y=0,z=0,ry=0,rx=0,rz=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));
const rb=(w,h,d,r=.008,s=2)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01)),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),cy=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,s);
const tube=(pts,r,n=24,closed=false,s=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed),n,r,s,closed);
const surf=(nu,nv,f)=>{const g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...f(p.getX(i)+.5,p.getY(i)+.5));g.computeVertexNormals();return g};
const poly=(pts,d)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}).translate(0,0,-d/2)};
class Kit{constructor(){this.b=new Map()}add(mt,g,mx){g=g.index?g.toNonIndexed():g.clone();for(const k in g.attributes)if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);if(mx)g.applyMatrix4(mx);this.b.has(mt)||this.b.set(mt,[]);this.b.get(mt).push(g);return this}
 put(list){for(const[mt,gs]of this.b){const g=mergeGeometries(gs),o=list?new T.InstancedMesh(g,mt,list.length):new T.Mesh(g,mt);if(list){list.forEach((x,i)=>o.setMatrixAt(i,x));o.computeBoundingSphere()}o.castShadow=!mt.transparent||mt==m.net;o.receiveShadow=!mt.isMeshBasicMaterial;o.userData.noAO=!!mt.transparent;S.add(o)}}}
const st=new Kit(),box=(w,h,d,x,y,z,mt,ry=0,r)=>st.add(mt,r?rb(w,h,d,r):bx(w,h,d),mat4(x,y,z,ry));
// one-sided wall: seen from inside, see-through from outside
const wall=(w,h,x,y,z,ry,mt=m.wall)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),mt);p.position.set(x,y,z);p.rotation.y=ry;p.receiveShadow=true;p.userData.noAO=mt==m.day||mt==m.blind;S.add(p)};

// ---------- shell ----------
const floor=new T.Mesh(new T.PlaneGeometry(FAR-E0,W),m.floor);floor.rotation.x=-PI/2;floor.position.set((FAR+E0)/2,0,W/2);floor.receiveShadow=true;S.add(floor);
box(FAR-E0,.12,W,(FAR+E0)/2,-.065,W/2,m.skirt);
const mid=(FAR+E0)/2,len=FAR-E0;wall(len,H,mid,H/2,0,0);wall(len,H,mid,H/2,W,PI);wall(W,H,FAR,H/2,W/2,-PI/2);
box(len,.1,.015,mid,.05,.008,m.skirt);
wall(len,.1,mid,.05,W-.012,PI,m.skirt);
for(const[x,w,y]of[[4.1,3,1.42],[7.45,1.65,1.42],[11.24,1.14,1.4],[12.36,.72,1.4],[13.35,.72,1.4]]){wall(w,2.4,x,y,W-.03,PI,m.blind);for(const s of[-1,1])wall(.045,2.47,x+s*(w/2+.022),y,W-.02,PI,m.day);for(const k of[-1,1])wall(w+.09,.04,x,y+k*1.22,W-.02,PI,m.day)}
wall(.75,H,6.2,H/2,W-.38,PI);wall(.38,H,5.825,H/2,W-.19,-PI/2);wall(.38,H,6.575,H/2,W-.19,PI/2);wall(.77,.1,6.2,.05,W-.39,PI,m.skirt);
wall(1.4,H,9.9,H/2,W-.2,PI,m.groove);wall(.2,H,9.2,H/2,W-.1,-PI/2);wall(.2,H,10.6,H/2,W-.1,PI/2);wall(1.4,.1,9.9,.05,W-.21,PI,m.skirt);
st.add(m.blk,cy(.13,.1,.3,24),mat4(10.78,.15,W-.18));box(.5,.78,.42,8.93,.39,W-.23,m.steel,0,.006);
for(const x of[1.05,3.05,5.65,8.25,10.85,12.95]){box(.2,.09,.012,x,1.12,.008,m.steel,0,.004);for(const d of[-.06,-.02,.02,.06])box(.03,.05,.006,x+d,1.12,.016,m.grom,0,.002)}
box(.1,.1,.03,.55,1.45,.02,m.red,0,.005);
// ceiling, shown only from inside
const ceil=new T.Group();S.add(ceil);{const add=(g,mt,x,y,z,rx=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.rotation.x=rx;o.receiveShadow=true;ceil.add(o)};
add(new T.PlaneGeometry(len,W),m.ceil,mid,H,W/2,PI/2);// wood strip only along the office windows; it stops before the waiting room
const WE=QX-.04,PE=W-1.78,PH=.16;add(bx(WE-E0,.05,1.5),m.slat,(WE+E0)/2,H-.03,W-.75);
// lowered white panels with narrow wood strips between them, and a white beam along the wood
const slab=(x1,x2)=>add(bx(x2-x1,PH,PE),m.ceil,(x1+x2)/2,H-PH/2,PE/2),strips=[[.04,.8],[3.4,3.8],[5.45,5.85],[8.9,9.3]];
slab(.8,3.4);slab(3.8,5.45);slab(5.85,8.9);
// lower white beams on both sides of the ceiling part beside the dark glass
for(const x of[.88,3.31])add(bx(.17,.25,PE),m.ceil,x,H-.125,PE/2);
slab(9.3,QX);for(const[a,b]of strips)add(bx(b-a,.05,PE),m.slat2,(a+b)/2,H-.03,PE/2);
add(bx(QX-E0,.24,.2),m.ceil,(QX+E0)/2,H-.12,PE+.1);
// over row A: white beams make one warm lit tray and one plain tray, then a flat strip with lights before the waiting room
const glow=new T.MeshBasicMaterial({map:tex(cove)});const T1=11.15,T2=12.75,T3=13.82,Z1=.5,Z2=3.4,B=.24,beamX=(x,z1,z2,w=.12)=>add(bx(w,B,z2-z1),m.ceil,x,H-B/2,(z1+z2)/2),beamZ=(z,x1,x2,w=.12)=>add(bx(x2-x1,B,w),m.ceil,(x1+x2)/2,H-B/2,z);
add(bx(L-QX,PH,Z1),m.ceil,(L+QX)/2,H-PH/2,Z1/2);add(bx(L-QX,PH,PZ-Z2),m.ceil,(L+QX)/2,H-PH/2,(PZ+Z2)/2);add(bx(T1-QX-.12,.1,Z2-Z1),m.ceil,(QX+T1-.12)/2,H-.05,(Z1+Z2)/2);
beamX(QX,0,Z2+.06);beamX(T1-.06,Z1,Z2);beamX(T2,Z1,Z2);beamX(T3,Z1,Z2);beamZ(Z1,QX,L);beamZ(Z2,QX,L);
add(new T.PlaneGeometry(T2-T1-.06,Z2-Z1),new T.MeshBasicMaterial({map:tex(warm)}),(T1+T2-.06)/2,H-.004,(Z1+Z2)/2,PI/2);add(cy(.09,.09,.03,28),m.lamp,(T1+T2)/2,H-.02,(Z1+Z2)/2);
{const g=new T.MeshBasicMaterial({color:0xf3e3c4}),d=Z2-Z1-.13,w=T2-T1-.07;for(const x of[T1+.004,T2-.064])add(bx(.004,.13,d),g,x,H-.07,(Z1+Z2)/2);for(const z of[Z1+.064,Z2-.064])add(bx(w,.13,.004),g,(T1+T2-.06)/2,H-.07,z)}
add(bx(.1,.03,.1),m.red,11.35,H-PH-.015,3.62);
// waiting room: one white ceiling from its back wall, over the sliding glass, to the wood strip
{const x1=QX+.12,x2=BW,z1=PZ+.06,z2=W,h=.12,a1=11.55,a2=12.95,c1=4.85,c2=5.8,y=H-h/2,sl=(p,q,u,v)=>add(bx(q-p,h,v-u),m.ceil,(p+q)/2,y,(u+v)/2);
 sl(x1,a1,z1,z2);sl(a2,x2,z1,z2);sl(a1,a2,z1,c1);sl(a1,a2,c2,z2);
 add(bx(FAR-QX+.06,H-GH,.12),m.ceil,(FAR+QX-.06)/2,(H+GH)/2,PZ);add(bx(.12,H-GH,W-PZ),m.ceil,QX+.06,(H+GH)/2,(W+PZ)/2);add(bx(.09,.2,W-PZ-.06),m.ceil,QX+.165,H-.1,(W+PZ)/2);
 const sh=new T.MeshBasicMaterial({color:0xb4b1ab}),sh2=new T.MeshBasicMaterial({color:0xc9c6c0});for(const z of[c1+.003,c2-.003])add(bx(a2-a1,h,.005),sh,(a1+a2)/2,y,z);for(const x of[a1+.003,a2-.003])add(bx(.005,h,c2-c1),sh2,x,y,(c1+c2)/2);add(new T.PlaneGeometry(a2-a1,c2-c1),glow,(a1+a2)/2,H-.003,(c1+c2)/2,PI/2);
 const e=.2,Y1=H-h-.002;for(const z of[c1-e,c2+e])add(bx(a2-a1+e*2,.006,.014),m.grom,(a1+a2)/2,Y1,z);for(const x of[a1-e,a2+e])add(bx(.014,.006,c2-c1+e*2),m.grom,x,Y1,(c1+c2)/2);
 for(const[x,z]of[[13.45,6.15],[13.45,4.45],[11.15,6.15],[12.2,4.45]]){add(cy(.065,.065,.01,28),m.lamp,x,Y1-.003,z);add(new T.TorusGeometry(.07,.008,8,28),m.steel,x,Y1-.003,z,PI/2)}
 add(cy(.03,.03,.012,20),m.steel,11.1,Y1-.005,4.5);add(cy(.01,.01,.05,12),m.silver,11.1,Y1-.03,4.5)}
// round lights on the panels, small lights, smoke alarms
const Y=H-PH,disc=(x,z)=>{add(cy(.13,.135,.045,36),m.steel,x,Y-.022,z);add(cy(.112,.112,.008,36),m.lamp,x,Y-.047,z)},spot=(x,z)=>{add(cy(.055,.055,.012,24),m.lamp,x,Y-.004,z);add(new T.TorusGeometry(.06,.008,8,28),m.steel,x,Y-.004,z,PI/2)},alarm=(x,z)=>{add(cy(.05,.055,.02,20),m.steel,x,Y-.01,z);add(cy(.03,.04,.025,20),m.teal,x,Y-.032,z)};
for(const z of[.75,2.35,3.95]){disc(9.62,z);disc(4.62,z)}for(const x of[1.4,2.85,6.4,8.55])for(const z of[.7,4])spot(x,z);for(const[x,z]of[[7.3,3.3],[2.6,3.55],[1.5,1.2]])alarm(x,z);for(const x of[11.95,13.3])spot(x,3.74);
// four-way ceiling AC
for(const[x,z]of[[7.5,2.35],[2.1,2.35]]){add(bx(.95,.02,.95),m.steel,x,Y-.01,z);add(rb(.84,.04,.84,.018,3),m.ceil,x,Y-.035,z);for(const s of[-1,1]){add(bx(.56,.006,.055),m.blk,x,Y-.056,z+s*.345);add(bx(.055,.006,.56),m.blk,x+s*.345,Y-.056,z);add(bx(.54,.004,.03),m.steel,x,Y-.06,z+s*.35);add(bx(.03,.004,.54),m.steel,x+s*.35,Y-.06,z)}add(bx(.5,.006,.5),m.grom,x,Y-.056,z);for(let i=-6;i<7;i++)add(bx(.48,.004,.006),m.steel,x,Y-.061,z+i*.037)}
add(cy(.03,.03,.05),m.steel,9.12,H-.3,W-.06);add(new T.SphereGeometry(.04,16,12),m.blk,9.12,H-.34,W-.08);
for(const x of[2.7,8.1,13.2]){add(cy(.05,.055,.05),m.steel,x,H-.17,.35);add(new T.SphereGeometry(.035,16,12),m.blk,x,H-.21,.37)}
for(const[z1,z2]of[[.02,CZ-.05]]){const x1=L+.04,x2=FAR-.01,b=.5,cz=(z1+z2)/2,cx=(x1+x2)/2,w=x2-x1,d=z2-z1,h=.17,ring=(i,t,h,y,mt)=>{const W2=w-i*2,D=d-i*2;for(const s of[-1,1]){add(bx(W2,h,t),mt,cx,y,cz+s*(D/2-t/2));add(bx(t,h,D-t*2),mt,cx+s*(W2/2-t/2),y,cz)}};
 ring(0,b,h,H-h/2,m.ceil);ring(b-.07,.07,.05,H-h-.02,m.ceil);add(new T.PlaneGeometry(w-b*2,d-b*2),glow,cx,H-.004,cz,PI/2);
 ring(b+.32,.05,.035,H-.022,m.ceil);ring(b+.5,.012,.012,H-.012,m.steel);
 for(const s of[-1,1])for(const k of[-1,1]){add(cy(.07,.07,.01,28),m.lamp,cx+s*(w/2-1),H-h-.003,cz+k*(d/2-b/2+.02));add(new T.TorusGeometry(.075,.008,8,28),m.steel,cx+s*(w/2-1),H-h-.003,cz+k*(d/2-b/2+.02),PI/2)}}
 // join all pieces of one material, so the ceiling is quick to draw
 const by=new Map();for(const o of[...ceil.children]){o.updateMatrix();const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);by.has(o.material)||by.set(o.material,[]);by.get(o.material).push(g);ceil.remove(o)}
 for(const[mt,gs]of by){const o=new T.Mesh(mergeGeometries(gs),mt);o.receiveShadow=!mt.isMeshBasicMaterial;ceil.add(o)}}

// ---------- framed glass ----------
const glass=(x1,z1,x2,z2,mt,n)=>{const l=Math.hypot(x2-x1,z2-z1),b=mat4((x1+x2)/2,0,(z1+z2)/2,-Math.atan2(z2-z1,x2-x1)),a=(mt,g,x,y,z=0)=>st.add(mt,g,b.clone().multiply(mat4(x,y,z)));const p=new T.Mesh(new T.PlaneGeometry(l,H-.1),mt);p.applyMatrix4(b.clone().multiply(mat4(0,H/2,0)));p.userData.noAO=true;p.renderOrder=2;S.add(p);
 a(m.blk,rb(l,.07,.06,.004),0,.035);a(m.blk,rb(l,.07,.06,.004),0,H-.035);for(let i=0;i<=n;i++)a(m.blk,i%n?rb(.012,H,.03,.003):rb(.055,H,.06,.004),-l/2+l*i/n,H/2)};
const handle=(x,z)=>{st.add(m.blk,cy(.016,.016,.85),mat4(x,1.2,z));for(const y of[.88,1.52])st.add(m.blk,cy(.009,.009,.05),mat4(x+.025,y,z,0,0,PI/2))};
glass(.03,0,.03,W,m.dark,6);wall(W,H,.012,H/2,W/2,PI/2,M(0x0a0b0c,.5));handle(.1,5.32);handle(.1,5.46);glass(L,0,L,CZ,m.glass,3);glass(L,CZ,L+.9,CZ,m.glass,1);
// a clear or frosted pane; along = 'x' or 'z'
const pane=(w,h,x,y,z,along,mt)=>{const p=new T.Mesh(along=='x'?bx(w,h,.012):bx(.012,h,w),mt);p.position.set(x,y,z);p.renderOrder=2;S.add(p)};
// end of the small passage: frosted door in a black frame, then white wall
{const a=CZ+.045,b=PZ-.045,d=a+.66,x=L+.93;pane(.58,2.24,x,1.15,(a+d)/2,'z',m.frost);for(const z of[a+.02,d-.02])box(.07,2.36,.04,x,1.18,z,m.blk);box(.07,.05,.66,x,2.335,(a+d)/2,m.blk);box(.07,H-2.36,.66,x,(H+2.36)/2,(a+d)/2,m.wall);box(.07,H,b-d,x,H/2,(b+d)/2,m.wall);box(.012,.1,b-d,x-.04,.05,(b+d)/2,m.skirt);
 handle(x-.06,a+.12);for(const z of[a+.12,d-.13])box(.045,.08,.17,x,.06,z,m.blk,0,.004);box(.12,.24,b-a,L+.06,H-.12,(a+b)/2,m.ceil)}
// solid walls beside the passage; the waiting room glass starts where its back wall ends
box(FAR-L-.93,H,.09,(FAR+L+.93)/2,H/2,CZ,m.wall);box(FAR-L,H,.12,(FAR+L)/2,H/2,PZ,m.wall);box(.1,H,W-PZ,BW,H/2,(W+PZ)/2,m.wall);box(.012,.1,W-PZ-.06,BW-.056,.05,(W+PZ+.06)/2,m.skirt);box(.93,.1,.012,L+.465,.05,PZ-.05,m.skirt);
// manager cabin door: the side glass, hinged at the corner, handle at the far end
{const long=z=>{st.add(m.blk,cy(.016,.016,.85),mat4(L+.76,1.2,z));for(const y of[.88,1.52])st.add(m.blk,cy(.009,.009,.06),mat4(L+.76,y,(z+CZ)/2,0,PI/2))};long(CZ-.06);long(CZ+.06);
 for(const y of[.115,H-.12])box(.2,.09,.045,L+.14,y,CZ,m.blk,0,.004);box(.12,.09,.045,L+.76,.115,CZ,m.blk,0,.004);box(.24,.05,.06,L+.16,H-.2,CZ-.045,m.steel,0,.004)}
// waiting room: long glass in a thin black frame on the office side, frameless sliding glass on the walkway side
{const bar=(w,h,d,x,y,z)=>box(w,h,d,x,y,z,m.blk,0,.003),x2=L-.018,mx=(WF+x2)/2;
 for(const[a,b]of[[WF,mx],[mx,x2]])pane(b-a-.02,GH-.06,(a+b)/2,GH/2,PZ,'x',m.glass);
 bar(x2-WF,.045,.045,mx,GH-.022,PZ);bar(x2-WF,.045,.045,mx,.022,PZ);bar(.04,GH,.045,x2,GH/2,PZ);bar(.04,GH,.045,WF,GH/2,PZ);bar(.014,GH,.03,mx,GH/2,PZ);
 // top track from the corner to the window wall; one fixed panel, one panel slid open behind it, open on the right side
 const zw=W-.02,len=zw-PZ;bar(.07,.06,len,WF,GH-.03,(PZ+zw)/2);pane(1.12,GH-.07,WF+.012,GH/2-.02,PZ+.58,'z',m.glass);pane(1.12,GH-.1,WF-.03,GH/2-.03,PZ+.8,'z',m.glass);
 const edge=M(0x9fc4bf,.2,{transparent:true,opacity:.75});for(const[x,z]of[[WF+.012,PZ+1.14],[WF-.03,PZ+.24],[WF-.03,PZ+1.36]])box(.013,GH-.1,.008,x,GH/2-.03,z,edge);
 for(const z of[PZ+.42,PZ+1.18])bar(.03,.11,.07,WF-.045,GH-.1,z);for(const x of[WF-.05,WF-.01])st.add(m.blk,cy(.035,.035,.025,24),mat4(x,1.02,PZ+1.29,0,0,PI/2));
 bar(.05,.05,.09,WF+.012,.025,PZ+.95);bar(.05,.03,.09,WF-.03,.015,PZ+1.4)}
// ---------- chair: mesh back, T arms, five-star base (sitter faces -z) ----------
const chair=new Kit();{const w=v=>.185+.055*Math.sin(Math.min(1,v*1.25)*PI/2)-.03*Math.pow(Math.max(0,v-.8)/.2,2),z=(x,v)=>.235+.17*v*v-.09*v+.05*Math.sin(v*PI)*-.4-.55*(.05-x*x),Y=v=>.58+v*.56;
const o=[];for(let i=0;i<=8;i++)o.push([-w(i/8),Y(i/8),z(w(i/8),i/8)]);for(let i=1;i<4;i++){const x=-w(1)+i/4*2*w(1);o.push([x,Y(1)+.025*Math.sin(i/4*PI),z(x,1)])}for(let i=8;i>=0;i--)o.push([w(i/8),Y(i/8),z(w(i/8),i/8)]);for(let i=1;i<4;i++){const x=w(0)-i/4*2*w(0);o.push([x,Y(0)-.02*Math.sin(i/4*PI),z(x,0)])}
chair.add(m.plastic,tube(o,.017,56,true,7)).add(m.net,surf(8,12,(u,v)=>{const x=(u*2-1)*w(v);return[x,Y(v)+(v>.95?.02*Math.sin(u*PI):0),z(x,v)]}));
chair.add(m.plastic,tube([[-w(.36),Y(.36),z(w(.36),.36)+.01],[0,Y(.3),z(0,.3)+.035],[w(.36),Y(.36),z(w(.36),.36)+.01]],.016,20));
chair.add(m.silver,tube([[-.17,.64,.26],[-.12,.585,.285],[0,.565,.29],[.12,.585,.285],[.17,.64,.26]],.019,24)).add(m.silver,cy(.03,.03,.022,24),mat4(0,.735,.292,0,PI/2)).add(m.plastic,cy(.016,.016,.03,16),mat4(0,.735,.302,0,PI/2));
chair.add(m.plastic,tube([[0,.4,.02],[0,.4,.2],[0,.47,.29],[0,.6,.29],[0,.74,.27]],.024,24));
chair.add(m.seat,surf(12,12,(u,v)=>{const x=u*2-1,y=v*2-1,k=Math.pow(Math.max(Math.abs(x),Math.abs(y)),6);return[x*.255*(1-.06*y*y),.515-.045*k-.02*Math.max(0,y)**3+.01*x*x,-y*.245-.01]})).add(m.seat,rb(.49,.07,.47,.034,4),mat4(0,.465,-.01)).add(m.plastic,rb(.24,.05,.26,.012),mat4(0,.41,0));
for(const s of[-1,1]){chair.add(m.plastic,rb(.075,.028,.25,.013,3),mat4(s*.29,.69,-.02)).add(m.plastic,rb(.022,.24,.055,.008),mat4(s*.29,.57,0)).add(m.plastic,rb(.12,.022,.055,.008),mat4(s*.24,.445,0))}
chair.add(m.blk,cy(.028,.028,.16),mat4(0,.33,0)).add(m.silver,cy(.016,.016,.1),mat4(0,.24,0)).add(m.plastic,cy(.04,.055,.09),mat4(0,.155,0));
for(let i=0;i<5;i++){const a=i*PI*.4+.3,c=Math.cos(a),s=Math.sin(a);chair.add(m.plastic,tube([[c*.03,.165,s*.03],[c*.16,.14,s*.16],[c*.29,.095,s*.29]],.019,5,false,6));for(const d of[-.017,.017])chair.add(m.blk,cy(.027,.027,.019,12),mat4(c*.3-s*d,.028,s*.3+c*d,-a,PI/2));chair.add(m.plastic,rb(.04,.03,.045,.012,1),mat4(c*.3,.06,s*.3,-a))}}
// ---------- monitor, keyboard, tower, laptop ----------
const shell=new Kit().add(m.blk,rb(.535,.32,.018,.006),mat4(0,.3,0)).add(m.plastic,rb(.4,.21,.03,.014),mat4(0,.29,-.018)).add(m.plastic,rb(.05,.2,.02,.006),mat4(0,.12,-.035)).add(m.plastic,rb(.23,.012,.17,.005),mat4(0,.006,-.01)).add(m.silver,bx(.03,.004,.002),mat4(0,.147,.0095));
const panel=mt=>new Kit().add(mt,new T.PlaneGeometry(.515,.29),mat4(0,.304,.0096));
const kb=new Kit().add(m.plastic,rb(.44,.018,.14,.006),mat4(0,.009,0)).add(m.keys,new T.PlaneGeometry(.425,.125),mat4(0,.0186,0,0,-PI/2)).add(m.plastic,new T.SphereGeometry(.05,18,12).scale(.62,.36,1),mat4(.3,.012,0));
const cpu=new Kit().add(m.blk,rb(.175,.4,.4,.006),mat4(0,.21,0)).add(m.plastic,rb(.165,.39,.012,.004),mat4(0,.21,.205)).add(m.silver,cy(.009,.009,.004,18),mat4(.05,.37,.213,0,PI/2));for(let i=0;i<7;i++)cpu.add(m.blk,bx(.13,.006,.004),mat4(0,.1+i*.02,.212));cpu.add(m.off,bx(.14,.035,.004),mat4(0,.33,.212));
const lap=new Kit().add(m.lap,rb(.34,.014,.235,.005),mat4(0,.008,0)).add(m.keys,new T.PlaneGeometry(.29,.1),mat4(0,.0156,-.035,0,-PI/2)).add(m.grom,new T.PlaneGeometry(.1,.06),mat4(0,.0156,.068,0,-PI/2)).add(m.lap,rb(.34,.225,.007,.003),mat4(0,.115,-.15,0,-.3)).add(m.off,new T.PlaneGeometry(.32,.2),mat4(0,.117,-.1455,0,-.3));
const bottle=c=>new Kit().add(c,new T.LatheGeometry([[0,0],[.034,0],[.036,.01],[.036,.17],[.03,.2],[.02,.215],[.02,.235],[0,.235]].map(p=>new T.Vector2(...p)),24)).add(m.blk,cy(.022,.022,.03),mat4(0,.24,0));

// ---------- desks ----------
// M dual monitors, O dual monitors switched off (not used or not working), L laptop, R laptop on the left and one system, P CAD printer (across two seats), - empty.
// Seats 1.. are on the cabin side, the second half on the dark glass side; both count from the walkway to the white wall.
const rows={A:[...'---MRM'],B:[...'OMMM-MMM'],C:[...'OOOMOOOO'],D:[...'LLP-MOMM'],E:[...'MMMO-M--']},X={A:12.15,B:9.55,C:6.95,D:4.35,E:1.75};
const src={A:[1,2],B:[2,3],C:[3,4],D:[4,5],E:[5,6]},P={chair:[],shell:[],off:[],plan:[],model:[],cad:[],kb:[],cpu:[],lap:[],b1:[],b2:[],b3:[],dot:[],leg:[]},pick=[],seats=[];
const legs=new Kit();for(const s of[-1,1])legs.add(m.steel,poly([[s*.55,.71],[s*.625,.71],[s*.66,.02],[s*.6,.02]],.05)).add(m.blk,cy(.02,.024,.02),mat4(s*.63,.01,0));legs.add(m.steel,rb(1.2,.04,.05,.004),mat4(0,.69,0));
for(const r in rows){const n=rows[r].length/2,BL=n*SW,x=X[r];
 box(1.3,.026,BL,x,.737,BL/2+.01,m.top,0,.006);
 for(let k=0;k<=n;k++)P.leg.push(mat4(x,0,Math.min(BL-.05,Math.max(.05,k*SW))));
 st.add(m.steel,poly([[-.53,.68],[.53,.68],[.575,.17],[-.575,.17]],.018),mat4(x,0,BL-.05));
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)P.dot.push(mat4(x-.45+i*.18,.25+j*.12,BL-.038));
 for(let k=0;k<n;k++){const a=SW/2-.012,q=new T.Shape();q.moveTo(-a,0);q.lineTo(a,0);q.lineTo(a,.33);q.quadraticCurveTo(a,.37,a-.04,.37);q.lineTo(-a+.04,.37);q.quadraticCurveTo(-a,.37,-a,.33);st.add(m.part,new T.ExtrudeGeometry(q,{depth:.016,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2}),mat4(x-.008,.75,SW*(k+.5),PI/2))}
 rows[r].forEach((t,i)=>{const s=i<n?1:-1,k=i%n,B=mat4(x,0,BL-SW*(k+.5),s*PI/2),at=(...a)=>B.clone().multiply(mat4(...a)),j=()=>(rnd()-.5);
  st.add(m.grom,cy(.04,.04,.004,28),at(.42,.752,.1));
  if(t=='M'||t=='O'){[-1,1].forEach(d=>{const q=at(d*.272,.75,.19+j()*.03,-d*(.13+rnd()*.1));P.shell.push(q);const u=rnd();P[t=='O'||u<.15?'off':u<.45?'plan':u<.75?'model':'cad'].push(q)});P.kb.push(at(j()*.08-.03,.75,.47+j()*.03,j()*.08));P.cpu.push(at(.36+j()*.06,0,.28));
   for(let c=0;c<2;c++){const a=.1+rnd()*.35,g=tube([[a,.72,.06],[a+j()*.2,.4+rnd()*.15,.1+rnd()*.1],[a+j()*.3,.25+rnd()*.2,.08],[.36,.3,.08]],.0035,20,false,5);st.add(m.blk,g,B)}}
  if(t=='R'){const q=at(.2,.75,.2,-.08);P.shell.push(q);P.model.push(q);P.kb.push(at(.16,.75,.48));P.cpu.push(at(.38,0,.28));P.lap.push(at(-.33,.75,.4,.22));
   st.add(m.blk,tube([[.2,.72,.06],[.28,.45,.14],[.33,.28,.08],[.38,.3,.08]],.0035,20,false,5),B);st.add(m.blk,tube([[-.17,.757,.34],[-.08,.757,.24],[.1,.757,.12],[.42,.755,.1]],.003,20,false,5),B)}
  if(t=='L'){P.lap.push(at(j()*.1,.75,.4,j()*.2));st.add(m.blk,tube([[.17,.757,.36],[.27,.757,.3],[.33,.757,.18],[.42,.755,.1]],.003,20,false,5),B)}
  // CAD printer (plotter): wide body on two feet, paper roll at the back, control screen, a drawing coming out at the front
  if(t=='P'){const p=(g,mt,x=0,y=0,z=0,rx=0,rz=0)=>st.add(mt,g,at(SW/2+x,.75+y,.27+z,0,rx,rz));
   for(const a of[-.56,.56]){p(rb(.07,.12,.42,.01),m.plastic,a,.06);p(rb(.15,.33,.42,.03,3),m.plastic,a+(a<0?-.03:.03),.28)}
   p(rb(1.1,.2,.36,.02,3),m.steel,0,.22,-.01);p(rb(1.12,.05,.3,.02,3),m.plastic,0,.425,-.04);p(rb(1.08,.09,.1,.03,3),m.blk,0,.36,.12,.25);p(bx(1.04,.022,.012),m.off,0,.3,.172);p(bx(1.02,.012,.05),m.silver,0,.285,.19);
   p(cy(.055,.055,.98,28),m.paper,0,.43,-.2,0,PI/2);p(cy(.022,.022,1.12,16),m.blk,0,.43,-.2,0,PI/2);for(const a of[-.52,.52])p(cy(.075,.075,.02,28),m.plastic,a,.43,-.2,0,PI/2);
   p(rb(.17,.012,.12,.004),m.blk,.55,.47,.09,.45);p(bx(.13,.003,.08),m.plan,.55,.4775,.094,.45);
   const c=[[.297,.16],[.292,.23],[.262,.29],[.2,.35],[.12,.395],[.03,.415],[-.08,.42],[-.2,.42],[-.32,.418]],f=v=>{const k=Math.min(7.999,v*8),n=Math.floor(k),u=k-n;return[c[n][0]+(c[n+1][0]-c[n][0])*u,c[n][1]+(c[n+1][1]-c[n][1])*u]};
   p(surf(1,32,(u,v)=>{const q=f(1-v);return[(u-.5)*.84,q[0],q[1]]}),m.sheet)}
  if(t=='L'||t=='M'||t=='O'){const u=rnd();if(u<.18)P.b1.push(at(-.46,.75,.42));else if(u<.28)P.b2.push(at(-.45,.75,.4));else if(u<.36)P.b3.push(at(-.46,.75,.38));if(rnd()<.3)st.add(m.paper,bx(.21,.006+rnd()*.02,.29),at(-.42,.76,.5,j()*.5))}
  const sit=!(r=='C'&&i>=n)&&t!='P'&&!(r=='D'&&i==3);if(sit)P.chair.push(at(j()*.16,0,.86+rnd()*.12,j()*.9));
  const id=r+(i+1);seats.push({id,r,t,sit,x,z:BL-SW*(k+.5),s});const hit=new T.Mesh(bx(SW-.05,.003,.64),new T.MeshBasicMaterial({color:0x0b8296,transparent:true,opacity:0,depthWrite:false}));hit.applyMatrix4(at(0,.753,.33));hit.visible=false;hit.userData={id,t,p:src[r][s>0?0:1],sit,noAO:true};S.add(hit);pick.push(hit);
 });
}
new Kit().add(m.steel,new T.SphereGeometry(.013,12,8).scale(1,1,.5)).put(P.dot);legs.put(P.leg);

// ---------- cabin and waiting room ----------
{const cx=L+2.05,cz=1.35;box(2.4,.018,1.05,cx,.751,cz,m.mint,0,.008);for(const a of[-.7,.7])box(.09,.72,.75,cx+a,.37,cz,m.wood,0,.004);box(1.4,.45,.04,cx,.48,cz,m.wood);
P.chair.push(mat4(cx+1.6,0,cz,PI/2),mat4(cx-.45,0,.42,PI-.12),mat4(cx-.45,0,2.3,.15));
wall(1.15,1.95,FAR-.03,1.55,1.3,-PI/2,m.blind);for(const s of[-1,1])box(.07,2.1,.07,FAR-.03,1.55,1.3+s*.62,m.blk);for(const y of[.53,2.57])box(.07,.07,1.31,FAR-.03,y,1.3,m.blk);wall(.03,1.95,FAR-.04,1.55,.72,-PI/2,m.day);
box(1.25,.72,.045,L+2.7,1.55,CZ-.09,m.blk,0,.006);box(1.2,.67,.004,L+2.7,1.55,CZ-.114,m.off);
for(let i=0;i<5;i++)st.add(m.paper,cy(.022,.022,.6),mat4(cx+.3+i*.05,.785+(i%2)*.035,1.3+i*.03,1.2+i*.15,0,PI/2));box(.3,.02,.42,cx+.75,.77,1.5,m.paper,.3);P.b1.push(mat4(cx-.8,.76,1.55));
box(.24,.29,.92,FAR-.13,2.45,2.35,m.steel,0,.04);box(.24,.29,.92,BW-.17,2.3,5.15,m.steel,0,.04);box(.01,.02,.8,BW-.295,2.19,5.15,m.blk);
P.chair.push(mat4(12.95,0,4.62,-PI/2+.15),mat4(12.92,0,5.3,-PI/2-.06),mat4(12.95,0,5.97,-PI/2-.2));box(.55,.026,2.05,BW-.33,.737,5.32,m.top,0,.006);for(const z of[4.33,6.31])box(.5,.72,.03,BW-.33,.36,z,m.steel);
}
chair.put(P.chair);shell.put(P.shell);for(const k of['off','plan','model','cad'])if(P[k].length)panel(m[k]).put(P[k]);kb.put(P.kb);cpu.put(P.cpu);lap.put(P.lap);
[[m.bottle,P.b1],[m.teal,P.b2],[m.lilac,P.b3]].forEach(([c,l])=>l.length&&bottle(c).put(l));st.put();

// ---------- light ----------
// light.bin holds the light at every 10 cm of the office, worked out once from the lamps, windows and all bounces:
// colour (3) and main direction (3), as gzip. Without it the office uses simple lights.
const GI=await fetch(new URL('./light.bin?v=dac5287f',import.meta.url)).then(r=>{if(!r.ok)throw 0;return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(b=>{const n=[181,29,65],c=n[0]*n[1]*n[2],a=new Uint8Array(b);if(a.length!=c*6)throw 0;
 return[0,3].map(o=>{const d=new Uint8Array(c*4);for(let i=0;i<c;i++){for(let k=0;k<3;k++)d[i*4+k]=a[i+(o+k)*c];d[i*4+3]=255}const t=new T.Data3DTexture(d,...n);t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})}).catch(()=>null);
const uni={giA:{value:GI?.[0]},giB:{value:GI?.[1]},giK:{value:.8},eye0:{value:new T.Vector3(7.6,1.45,3.6)},b0:{value:new T.Vector3(E0,0,0)},b1:{value:new T.Vector3(FAR,H-.1,W)}};
const PARS=`
varying vec3 vW;uniform highp sampler3D giA,giB;uniform float giK;uniform vec3 eye0,b0,b1;
vec3 giAt(vec3 p,vec3 n){vec3 q=(p+n*.075-.0)/vec3(18.1,2.9,6.5);vec3 a=texture(giA,q).rgb,d=(texture(giB,q).rgb-.5)*4.;return a*a*4.*giK*max(.04,1.+dot(d,n));}
`;
const lit=s=>{Object.assign(s.uniforms,uni);
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
 // reflections start from the place itself, not from far away
 const env=T.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = inverseTransformDirection( reflectVec, viewMatrix );vec3 bt=max((b1-vW)/reflectVec,(b0-vW)/reflectVec);reflectVec=normalize(vW+reflectVec*max(0.,min(bt.x,min(bt.y,bt.z)))-eye0);');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+PARS).replace('#include <envmap_physical_pars_fragment>',env)
 .replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
 {vec3 gn=inverseTransformDirection(geometryNormal,viewMatrix),gv=inverseTransformDirection(geometryViewDir,viewMatrix);irradiance=giAt(vW,gn)*PI;iblIrradiance=vec3(0.);
 #ifdef USE_ENVMAP
 radiance*=clamp(dot(giAt(vW,reflect(-gv,gn)),vec3(.333))*1.5,.03,1.25);
 #endif
 }`)};
const sun=new T.DirectionalLight(0xfff7ee,GI?.75:1.45);sun.position.set(...(GI?[10.5,13,6.2]:[5,13,12]));sun.target.position.set(8,0,GI?3:2.5);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.012;sun.shadow.radius=6;Object.assign(sun.shadow.camera,{left:-11,right:11,top:7,bottom:-7,near:2,far:22});S.add(sun,sun.target);
if(GI)S.traverse(o=>{if(o.material?.isMeshStandardMaterial)o.material.onBeforeCompile=lit});
else{S.add(new T.HemisphereLight(0xf6f8ff,0xb8aea2,.8));for(const x of[2.5,7,11.5]){const s=new T.SpotLight(0xffe2bd,9,7,.75,.9,1.6);s.position.set(x,H-.2,1.3);s.target.position.set(x,1,0);S.add(s,s.target)}}
// polished floor reflection, only when standing inside
const mirror=new Reflector(new T.PlaneGeometry(FAR-E0,W),{textureWidth:720,textureHeight:540,multisample:0,shader:{name:'floor',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec4 u;varying vec3 w;void main(){vec2 p=u.xy/u.w;vec3 c=vec3(0.);float t=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float k=exp(-float(i*i+j*j)*.32);c+=k*min(texture2D(tDiffuse,p+vec2(float(i)*.0032,float(j)*.0064)).rgb,vec3(2.));t+=k;}float f=pow(1.-abs(normalize(cameraPosition-w).y),3.);gl_FragColor=vec4(c/t,.05+.4*f);}'}});
mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.rotation.x=-PI/2;mirror.position.set(mid,.003,W/2);mirror.userData.noAO=true;S.add(mirror);
// shiny things reflect this office: a picture all around from the middle of the room, taken twice so reflections also have reflections
if(GI){mirror.visible=false;const c=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),k=new T.CubeCamera(.05,40,c),g=new T.PMREMGenerator(R);k.position.copy(uni.eye0.value);S.add(k);for(let i=0;i<2;i++){k.update(R,S);const old=S.environment;S.environment=g.fromCubemap(c.texture).texture;old.dispose()}S.remove(k);c.dispose();g.dispose();mirror.visible=true}

// ---------- picture ----------
const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));
// soft glow around lamps, only inside
const bloom=new UnrealBloomPass(new T.Vector2(256,256),.1,.5,1.15);{const z=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>z(w/2,h/2)}comp.addPass(bloom);
const out=new OutputPass();{const f=out.material.fragmentShader,i=f.lastIndexOf('}');out.material.fragmentShader=f.slice(0,i)+'float dn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;gl_FragColor.rgb+=dn/255.;\n}'}comp.addPass(out);

// ---------- where you can walk: 10 cm grid, blocked by desks, tables and walls (chairs are passed over) ----------
const Q=.1,GX=Math.ceil(FAR/Q),GZ=Math.ceil(W/Q),free=new Uint8Array(GX*GZ),PAD=.22;
{const no=[[-1,-1,.12,W+1],[-1,-1,FAR+1,.1],[-1,W-.12,FAR+1,W+1],[FAR-.1,-1,FAR+1,W+1],[5.82,W-.4,6.58,W],[8.65,W-.46,9.2,W],[9.2,W-.22,10.95,W],
 // cabin front, its side door, passage end, waiting room front and side with the sliding door open
 [L-.04,0,L+.04,CZ],[L+.92,CZ-.02,FAR,CZ+.02],[WF,PZ-.05,FAR,PZ+.05],[L+.86,CZ,FAR,PZ],[WF-.05,PZ,WF+.03,PZ+1.42],[BW-.05,PZ,FAR,W],
 [L+.85,.82,L+3.25,1.88],[13.4,PZ,BW,W]];
 for(const k in rows)no.push([X[k]-.65,0,X[k]+.65,rows[k].length/2*SW+.02]);
 for(let j=0;j<GZ;j++)for(let i=0;i<GX;i++){const x=(i+.5)*Q,z=(j+.5)*Q;free[j*GX+i]=no.some(([a,b,c,d])=>x>a-PAD&&x<c+PAD&&z>b-PAD&&z<d+PAD)?0:1}}
const open=(x,z)=>{const i=Math.floor(x/Q),j=Math.floor(z/Q);return i>=0&&j>=0&&i<GX&&j<GZ&&free[j*GX+i]};
const near=(x,z)=>{let b=-1,bd=1e9;for(let n=0;n<free.length;n++)if(free[n]){const d=((n%GX+.5)*Q-x)**2+(((n/GX|0)+.5)*Q-z)**2;if(d<bd){bd=d;b=n}}return b};
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.04);for(let i=0;i<=n;i++)if(!open(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true};
function route(x,z,tx,tz){const s=near(x,z),e=near(tx,tz),D=new Float32Array(free.length).fill(1e9),from=new Int32Array(free.length).fill(-1),B=[[s]];D[s]=0;
 // distances in steps of 5 (straight) and 7 (diagonal), so simple buckets keep the order
 for(let d=0;d<B.length;d++)for(const n of B[d]||[]){if(D[n]!=d)continue;if(n==e){d=B.length;break}const i=n%GX,j=n/GX|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const u=i+a,v=j+b,q=v*GX+u;if(u<0||v<0||u>=GX||v>=GZ||!free[q]||(a&&b&&(!free[j*GX+u]||!free[v*GX+i])))continue;const c=d+(a&&b?7:5);if(c<D[q]){D[q]=c;from[q]=n;(B[c]||=[]).push(q)}}}
 if(e!=s&&from[e]<0)return null;const at=n=>[(n%GX+.5)*Q,((n/GX|0)+.5)*Q],w=[];for(let n=e;n>=0;n=from[n])w.unshift(at(n));
 const o=[w[0]];for(let i=0;i<w.length-1;){let k=w.length-1;while(k>i+1&&!clear(w[i],w[k]))k--;o.push(w[k]);i=k}o[0]=[x,z];return o}

// ---------- walking and looking ----------
const EYE=1.5,me={x:.75,z:5.4,yaw:0,pitch:-.12},still=matchMedia('(prefers-reduced-motion:reduce)');let raf=0,walk=null,turn=null,want=null,ease=0,last=0,fov=60;const held=new Set();
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),lim=a=>Math.max(-1.2,Math.min(1.2,a));
const ask=()=>{raf||=requestAnimationFrame(frame)},hide=()=>$('hint').className='gone';
// picture size: up to this many pixels; a slow computer gets fewer, changed only while standing still
let budget=1.4e6,times=[],W0=0,H0=0,P0=0;
function pace(ms){times.push(ms);if(times.length<30)return;const m=times.sort((a,b)=>a-b)[15];times=[];if(m>30&&budget>5e5)slower=true}
let slower=false;
function frame(t){raf=0;const gap=last?t-last:0,dt=Math.min(.1,gap?gap/1000:.016);last=t;if(gap&&gap<200)pace(gap);
 if(held.size){const f=(held.has('ArrowUp')?1:0)-(held.has('ArrowDown')?1:0),s=(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0);me.yaw+=s*dt*1.7;const x=me.x+Math.cos(me.yaw)*f*dt*2.2,z=me.z+Math.sin(me.yaw)*f*dt*2.2;if(open(x,me.z))me.x=x;if(open(me.x,z))me.z=z}
 if(want){const k=1-Math.exp(-dt*20),a=want.yaw-me.yaw,b=want.pitch-me.pitch;me.yaw+=a*k;me.pitch+=b*k;if(!pts.size&&Math.abs(a)+Math.abs(b)<.0006)want=null}
 if(walk){walk.t=Math.min(1,walk.t+dt/walk.time);const e=walk.t*walk.t*(3-2*walk.t);let d=e*walk.len,i=1;const p=walk.p;while(i<p.length-1&&d>walk.l[i]){d-=walk.l[i];i++}const f=walk.l[i]?Math.min(1,d/walk.l[i]):1;me.x=p[i-1][0]+(p[i][0]-p[i-1][0])*f;me.z=p[i-1][1]+(p[i][1]-p[i-1][1])*f;
  if(!walk.look){const left=walk.len*(1-e);if(walk.see&&left<1)turn=aim(walk.see);else if(left>.25)turn={yaw:Math.atan2(p[i][1]-me.z,p[i][0]-me.x),pitch:-.12}}
  if(walk.t>=1)walk=null}
 if(turn){ease=Math.min(4.5,ease+dt*11);const k=1-Math.exp(-dt*ease),a=wrap(turn.yaw-me.yaw),b=turn.pitch-me.pitch;me.yaw+=a*k;me.pitch+=b*k;if(!walk&&Math.abs(a)+Math.abs(b)<.002)turn=null}else ease=0;
 drawNow();
 if(walk||turn||held.size||(want&&Math.abs(want.yaw-me.yaw)+Math.abs(want.pitch-me.pitch)>.0006))ask();else{last=0;if(slower&&!pts.size){slower=false;budget*=.7;size()}}}
function drawNow(){if(!big)orbit();else{cam.position.set(me.x,EYE,me.z);cam.lookAt(me.x+Math.cos(me.yaw)*Math.cos(me.pitch),EYE+Math.sin(me.pitch),me.z+Math.sin(me.yaw)*Math.cos(me.pitch))}comp.render()}
const aim=q=>{const x=q.x-me.x,z=q.z-me.z,d=Math.hypot(x,z);return d<.05?{yaw:me.yaw,pitch:-.12}:{yaw:Math.atan2(z,x),pitch:Math.max(-.36,Math.min(-.1,Math.atan2(q.y-EYE,d)))}};
function goTo(x,z,see){want=null;const p=route(me.x,me.z,x,z);if(!p)return;const l=p.map((q,i)=>i?Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),len=l.reduce((a,b)=>a+b);
 if(still.matches){[me.x,me.z]=p[p.length-1];walk=null;turn=null;if(see)Object.assign(me,aim(see));return ask()}
 if(len<.12){walk=null;if(see)turn=aim(see);return ask()}
 walk={p,l,len,see,t:0,time:Math.max(.8,Math.min(6,len/2.3+.5)),look:false};ask()}
const rc=new T.Raycaster(),solid=[];S.traverse(o=>{if(o.isMesh&&o!=mirror&&!pick.includes(o)&&(!o.material.transparent||o.material==m.frost||o.material==m.mint))solid.push(o)});
function touch(cx,cy){const bb=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((cx-bb.left)/bb.width*2-1,1-(cy-bb.top)/bb.height*2),cam);const h=rc.intersectObjects(solid,false)[0];if(!h)return;const q=h.point,sq=h.object==floor?null:seatAt(q);if(sq)return seat(sq.id);on.pick?.(null);mark(null);
 // step back a little from the thing touched, so it is in view; the floor is walked to exactly
 if(h.object==floor)return goTo(q.x,q.z);const d=Math.hypot(q.x-me.x,q.z-me.z)||1,b=q.y<H-.35?Math.min(q.x>L+1.5?3:1.2,d*.6):0;goTo(q.x-(q.x-me.x)/d*b,q.z-(q.z-me.z)/d*b,q.y<H-.35?q:null)}
// ---------- seats: touch anything on a desk, or its chair or computer, to go there and pick it ----------
export const on={pick:null};
const mark=id=>pick.forEach(p=>{p.visible=p.userData.id==id;p.material.opacity=.45});
const seatAt=q=>q.y<1.4&&seats.find(k=>{const d=q.x-k.x,s=Math.abs(d)<.03?Math.sign(me.x-k.x):Math.sign(d);return s==k.s&&Math.abs(d)<1.25&&Math.abs(q.z-k.z)<SW/2+.01});
export const seatList=()=>seats.map(k=>k.id);
export function seat(id){const k=seats.find(q=>q.id==id);if(!k)return;mark(id);const z=k.z-(id=='D3'?SW/2:id=='D4'?-SW/2:0);goTo(k.x+k.s*1.45,z,{x:k.x+k.s*.2,y:.95,z});on.pick?.(id)}
const zoom=f=>{fov=Math.max(30,Math.min(82,f));cam.fov=fov;cam.updateProjectionMatrix();ask()};
const pts=new Map();let moved=false,gap=0;
cv.addEventListener('pointerdown',e=>{if(e.button)return;cv.setPointerCapture(e.pointerId);if(!pts.size)moved=false;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY});if(pts.size>1){moved=true;gap=0}});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(pts.size>1){p.x=e.clientX;p.y=e.clientY;const[a,b]=[...pts.values()],g=Math.hypot(a.x-b.x,a.y-b.y);if(gap)zoom(fov*gap/g);gap=g;return}
 if(!moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<(e.pointerType=='touch'?10:5))return;if(!moved){moved=true;cv.className='drag';hide()}
 p.x=e.clientX;p.y=e.clientY;const k=cam.fov*PI/180/cv.clientHeight*1.15;want||={yaw:me.yaw,pitch:me.pitch};want.yaw-=dx*k;want.pitch=lim(want.pitch+dy*k);turn=null;if(walk)walk.look=true;ask()});
const up=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);cv.className='';if(e.type=='pointerup'&&!moved&&!pts.size){hide();touch(e.clientX,e.clientY)}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(fov+e.deltaY*.03)},{passive:false});
cv.addEventListener('keydown',e=>{if(!/^Arrow/.test(e.key))return;e.preventDefault();hide();walk=turn=want=null;held.add(e.key);ask()});
cv.addEventListener('keyup',e=>held.delete(e.key));cv.addEventListener('blur',()=>held.clear());
cv.addEventListener('webglcontextrestored',()=>{R.shadowMap.needsUpdate=true;ask()});
// a new size is drawn at once, so the picture never blinks
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const p=Math.min(devicePixelRatio,2,Math.max(.8,Math.sqrt(budget/(w*h))));
 if(w!=W0||h!=H0||p!=P0){W0=w;H0=h;P0=p;R.setPixelRatio(p);R.setSize(w,h,false);comp.setPixelRatio(p);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}drawNow()}
// ---------- small model (seen from above, no ceiling) or full walk-through ----------
// eye.f goes from 0 (whole office) to 1 (close to one desk); frac = part of the width not under the side panels
let big=false,az=.86,frac=1,goal={x:mid,z:W/2,f:0},gl=0,gt=0;const eye={...goal};
export function room(v){if(frac!=v){frac=v;if(!big)ask()}}
export function focus(id){const k=seats.find(q=>q.id==id);goal=k?{x:k.x+k.s*.35,z:k.z,f:1}:{x:mid,z:W/2,f:0};if(big||matchMedia('(prefers-reduced-motion:reduce)').matches){Object.assign(eye,goal);if(!big)ask()}else if(!gl){gt=0;gl=requestAnimationFrame(glide)}}
function glide(t){gl=0;const a=1-Math.exp(-(gt?Math.min(60,t-gt):16)/170);gt=t;let d=0;for(const k of['x','z','f']){d=Math.max(d,Math.abs(goal[k]-eye[k]));eye[k]+=(goal[k]-eye[k])*a}if(d<.004||big)Object.assign(eye,goal);else gl=requestAnimationFrame(glide);if(!big)drawNow()}
function orbit(){const e=.86,t=new T.Vector3(mid,.5,W/2);cam.fov=26;cam.updateProjectionMatrix();
 const d=new T.Vector3(Math.sin(az)*Math.cos(e),Math.sin(e),Math.cos(az)*Math.cos(e));cam.position.copy(t).addScaledVector(d,30);cam.lookAt(t);cam.updateMatrixWorld();
 // move in or out until all corners of the office just fit
 let k=0;const v=new T.Vector3(),ty=Math.tan(cam.fov*PI/360),tx=ty*cam.aspect*frac;for(const x of[E0,FAR])for(const y of[0,H])for(const z of[0,W]){v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);k=Math.max(k,30+v.z+Math.max(Math.abs(v.x)/tx,Math.abs(v.y)/ty)*1.04)}
 t.set(eye.x,.5+.3*eye.f,eye.z);cam.position.copy(t).addScaledVector(d,k+(Math.min(k,12)-k)*eye.f)}
export function spin(a){az+=a;ask()}
export function show(v){big=v;mark(null);ceil.visible=mirror.visible=bloom.enabled=v;uni.giK.value=v?.82:1.2;sun.intensity=GI?v?.42:.85:1.45;walk=turn=want=null;held.clear();last=0;if(v){fov=cv.clientWidth<cv.clientHeight?70:60;cam.fov=fov;cam.updateProjectionMatrix()}size()}
// draw the inside once now, so opening the full 3D does not stutter
show(true);show(false);new ResizeObserver(()=>{if(cv.clientWidth!=W0||cv.clientHeight!=H0)size()}).observe(cv);
