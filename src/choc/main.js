import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const W=720,H=1280, N=10, S=0.5;
const r=new THREE.WebGLRenderer({canvas:document.getElementById('cv'),antialias:true,preserveDrawingBuffer:true});
r.setSize(W,H,false); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.15;
const sc=new THREE.Scene();
// warm gradient backdrop
const bg=document.createElement('canvas');bg.width=4;bg.height=256;const g=bg.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3a1d12');gr.addColorStop(.55,'#7a4326');gr.addColorStop(1,'#c9854a');g.fillStyle=gr;g.fillRect(0,0,4,256);
const bt=new THREE.CanvasTexture(bg);bt.colorSpace=THREE.SRGBColorSpace;sc.background=bt;
const cam=new THREE.PerspectiveCamera(34,W/H,.1,100);
sc.add(new THREE.HemisphereLight(0xffe2c0,0x4a2a18,1.1));
const sun=new THREE.DirectionalLight(0xfff0dd,3.2);sun.position.set(-6,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:40});sun.shadow.bias=-.0006;sc.add(sun);
const rim=new THREE.PointLight(0xffb060,60,30);rim.position.set(5,4,-5);sc.add(rim);
// wood board texture
const wc=document.createElement('canvas');wc.width=512;wc.height=512;const w=wc.getContext('2d');w.fillStyle='#d9a566';w.fillRect(0,0,512,512);
let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=0;i<260;i++){w.strokeStyle=`rgba(${120+rn()*40|0},${70+rn()*30|0},30,${.05+rn()*.12})`;w.lineWidth=1+rn()*3;const y=rn()*512;w.beginPath();w.moveTo(0,y);w.bezierCurveTo(170,y+rn()*14-7,340,y+rn()*14-7,512,y+rn()*10-5);w.stroke();}
const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
const board=new THREE.Mesh(new RoundedBoxGeometry(11,.4,11,3,.12),new THREE.MeshStandardMaterial({map:wt,roughness:.6}));board.position.y=-.2;board.receiveShadow=true;sc.add(board);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x5b3321,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.41;floor.receiveShadow=true;sc.add(floor);
// cubes
const geo=new RoundedBoxGeometry(S,S,S,3,.05);
const mat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.28,metalness:0,clearcoat:.7,clearcoatRoughness:.25});
const im=new THREE.InstancedMesh(geo,mat,N*N*N);im.castShadow=true;im.receiveShadow=true;sc.add(im);
const col=new THREE.Color();
for(let i=0;i<N*N*N;i++){const v=.85+rn()*.3;col.setRGB(.30*v,.15*v,.07*v);im.setColorAt(i,col);}
// knife
const knife=new THREE.Group();
const blade=new THREE.Mesh(new THREE.BoxGeometry(.05,3.2,6),new THREE.MeshStandardMaterial({color:0xf4f6f8,metalness:.6,roughness:.25,emissive:0x555a60}));blade.castShadow=true;knife.add(blade);
const handle=new THREE.Mesh(new RoundedBoxGeometry(.3,.7,2.4,2,.08),new THREE.MeshStandardMaterial({color:0x3b2a20,roughness:.6}));handle.position.set(0,1.7,-2.2);handle.castShadow=true;knife.add(handle);
sc.add(knife);
// stroke schedule: 27 strokes (9 X, 9 Z, 9 Y)
const T0=.5,T1=13.2;let raw=[],acc=0;for(let k=0;k<27;k++){const d=.62*Math.exp(-k/8)+.17;raw.push(d);acc+=d;}
const sc_=(T1-T0)/acc;const st=[];let tt=T0;for(let k=0;k<27;k++){st.push({t:tt,d:raw[k]*sc_,axis:Math.floor(k/9),c:k%9});tt+=raw[k]*sc_;}
const ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const GAP=.16;
const cnt=document.getElementById('n'),t1=document.getElementById('t1'),t2=document.getElementById('t2'),endEl=document.getElementById('end');
const M=new THREE.Matrix4();
window.ev=[];
window.setFrame=(t)=>{
  // per-cut gap progress
  const gp=[[],[],[]];for(const q of st){gp[q.axis][q.c]=ez((t-(q.t+q.d*.55))/.22);}
  const sumA=gp.map(a=>a.reduce((x,y)=>x+y,0));
  const off=(a,i)=>{let o=0;for(let c=0;c<i;c++)o+=gp[a][c];return (o-.5*sumA[a])*GAP;};
  // payoff wave
  const wa=ez((t-13.8)/.8)*(1-ez((t-20.3)/1.6));
  const close=ez((t-20.6)/1.6);
  let k=0;
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++){
    const f=1-close;
    const px=(x-4.5)*S+off(0,x)*f, pz=(z-4.5)*S+off(1,z)*f, py=(y+.5)*S+(off(2,y)+sumA[2]*.5*GAP)*f;
    const d=Math.hypot(x-4.5,z-4.5);
    const bump=wa*Math.max(0,Math.sin(d*.9-(t-13.8)*7))*.55*(1-.06*y);
    const spin=wa*.25*Math.sin(d*.9-(t-13.8)*7);
    const sk=1-.05*Math.min(1,(sumA[0]+sumA[1]+sumA[2])/3)*f;M.makeScale(sk,sk,sk);M.setPosition(px,py+bump,pz);im.setMatrixAt(k++,M);
  }
  im.instanceMatrix.needsUpdate=true;
  // knife pose
  let kn=false;
  for(const q of st){const u=(t-q.t)/q.d;if(u>=0&&u<1.15){kn=true;
    const pos=(q.c-3.5)*S*1.0+ (q.c-4)*0;
    const planeU=(q.c+1-5)*S+off(q.axis,q.c)+0; // plane between slice c and c+1 (approx)
    const dip=Math.sin(Math.min(1,u/1)*Math.PI);
    if(q.axis===0){knife.rotation.set(0,0,0);knife.position.set(planeU+ (off(0,q.c+1)-off(0,q.c))*.5*0,3.2-dip*2.9+.0,0);} 
    else if(q.axis===1){knife.rotation.set(0,Math.PI/2,0);knife.position.set(0,3.2-dip*2.9,planeU);}
    else{knife.rotation.set(Math.PI/2,0,Math.PI/2);knife.rotation.order='YXZ';
      // horizontal blade sliding in along x at height plane
      const h=(q.c+1)*S+ (off(2,q.c)+sumA[2]*.5*GAP);
      knife.rotation.set(0,Math.PI/2,Math.PI/2);knife.position.set(0,h,0);const slide=Math.sin(Math.min(1,u)*Math.PI);knife.position.x=(1-slide)*-9;knife.rotation.set(0,0,Math.PI/2);knife.rotation.order='XYZ';
      knife.rotation.y=0;knife.position.set((1-slide)*-9,h,0);
    }
  }}
  knife.visible=kn;
  // cubes count & overlay
  let ax=0,az=0,ay=0;for(const q of st){if(t>=q.t+q.d*.5){if(q.axis===0)ax++;else if(q.axis===1)az++;else ay++;}}
  const cubes=(ax+1)*(az+1)*(ay+1);cnt.textContent=cubes.toLocaleString('en-US');
  // hook pop
  const pop=ez(t/.25);t1.style.transform=`scale(${.6+.4*pop})`;t1.style.opacity=pop;t2.style.opacity=ez((t-.1)/.25);
  const fade=1-ez((t-3)/.6);t1.style.opacity=Math.min(pop,1)*(t<3?1:Math.max(.0,fade)+0);t2.style.opacity=(t<3?ez((t-.1)/.25):Math.max(0,fade));
  const fin=ez((t-21.6)/.5);endEl.style.opacity=fin;endEl.style.transform=`scale(${.8+.2*fin})`;
  // camera orbit
  const ang=.75+t*.055+wa*.0, rad=25-ez(t/14)*1.5;
  cam.position.set(Math.sin(ang)*rad,14+wa*1.5,Math.cos(ang)*rad);cam.lookAt(0,1.6,0);
  r.render(sc,cam);
};
window.strokes=st;window.ready=true;
