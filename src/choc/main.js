import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const W=720,H=1280,N=10,S=.5,GAP=.16;
const r=new THREE.WebGLRenderer({canvas:document.getElementById('cv'),antialias:true,preserveDrawingBuffer:true});
r.setSize(W,H,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
const sc=new THREE.Scene();
const bg=document.createElement('canvas');bg.width=4;bg.height=256;const g=bg.getContext('2d');const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3a1d12');gr.addColorStop(.55,'#7a4326');gr.addColorStop(1,'#c9854a');g.fillStyle=gr;g.fillRect(0,0,4,256);
const bt=new THREE.CanvasTexture(bg);bt.colorSpace=THREE.SRGBColorSpace;sc.background=bt;
const cam=new THREE.PerspectiveCamera(34,W/H,.1,100);
sc.add(new THREE.HemisphereLight(0xffe2c0,0x4a2a18,1.1));
const sun=new THREE.DirectionalLight(0xfff0dd,3.2);sun.position.set(-6,12,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.bias=-.0006;sc.add(sun);
const rim=new THREE.PointLight(0xffb060,60,30);rim.position.set(5,4,-5);sc.add(rim);
const wc=document.createElement('canvas');wc.width=512;wc.height=512;const w=wc.getContext('2d');w.fillStyle='#d9a566';w.fillRect(0,0,512,512);
let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;
for(let i=0;i<260;i++){w.strokeStyle=`rgba(${120+rn()*40|0},${70+rn()*30|0},30,${.05+rn()*.12})`;w.lineWidth=1+rn()*3;const y=rn()*512;w.beginPath();w.moveTo(0,y);w.bezierCurveTo(170,y+rn()*14-7,340,y+rn()*14-7,512,y+rn()*10-5);w.stroke();}
const wt=new THREE.CanvasTexture(wc);wt.colorSpace=THREE.SRGBColorSpace;wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
const board=new THREE.Mesh(new RoundedBoxGeometry(12,.4,12,3,.12),new THREE.MeshStandardMaterial({map:wt,roughness:.6}));board.position.y=-.2;board.receiveShadow=true;sc.add(board);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x5b3321,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=-.41;floor.receiveShadow=true;sc.add(floor);
const geo=new RoundedBoxGeometry(S,S,S,3,.05);
const mat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.28,clearcoat:.7,clearcoatRoughness:.25});
const im=new THREE.InstancedMesh(geo,mat,N*N*N);im.castShadow=true;im.receiveShadow=true;sc.add(im);
const base=[];const col=new THREE.Color();
for(let i=0;i<N*N*N;i++){const v=.85+rn()*.3;base.push(v);col.setRGB(.30*v,.15*v,.07*v);im.setColorAt(i,col);}
// chef knife: blade profile in XY (x=length, y=height), thickness along z
const sh=new THREE.Shape();sh.moveTo(-4.5,0);sh.lineTo(3.6,0);sh.quadraticCurveTo(4.7,0,4.7,1.2);sh.lineTo(4.7,1.6);sh.quadraticCurveTo(4.2,5,-4.5,7);sh.lineTo(-4.5,0);
const bg2=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});bg2.translate(0,0,-.015);
const blade=new THREE.Mesh(bg2,new THREE.MeshStandardMaterial({color:0xf4f6f8,metalness:.6,roughness:.22,emissive:0x50555c}));blade.castShadow=true;
const handle=new THREE.Mesh(new RoundedBoxGeometry(3,.85,.5,3,.12),new THREE.MeshStandardMaterial({color:0x2e1f18,roughness:.5}));handle.position.set(-6,6.2,0);handle.castShadow=true;
const knife=new THREE.Group();knife.add(blade,handle);sc.add(knife);
// schedule
const order=[];for(let c=0;c<9;c++)order.push([0,c]);[1,3,5,7].forEach(c=>order.push([1,c]));order.push([2,5]);[1,3,7].forEach(c=>order.push([2,c]));[0,2,4,6,8].forEach(c=>order.push([1,c]));[0,2,4,6,8].forEach(c=>order.push([2,c]));
const MS={8:['10','PIECES'],13:['100','NICE!'],16:['250','KEEP GOING'],26:['1,000','CUBES!']};
const st=[];let tt=1.3;order.forEach(([a,c],k)=>{const d=.55*Math.exp(-k/11)+.2;st.push({t:tt,d,axis:a,c,k,ms:MS[k]?k:-1});tt+=d+(MS[k]&&k!==26?.8:0);});
const cutEnd=tt,TW=cutEnd+.9,DUR=TW+9.8;
st.forEach(q=>{q.count=0});
const ez=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const sfun=u=>u<.4?(u/.4)**2:1-ez((u-.4)/.6);
const $=id=>document.getElementById(id);
const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3(),E=new THREE.Euler();
const sum=a=>a.reduce((x,y)=>x+y,0);
function state(t,teaser){
  const gp=[Array(9).fill(0),Array(9).fill(0),Array(9).fill(0)];
  for(const q of st)gp[q.axis][q.c]=teaser?1:ez((t-(q.t+.38*q.d))/.17);
  return gp;
}
window.setFrame=(t)=>{
  const teaser=t<.5;const tu=teaser?TW+1.6+t*1.5:t;
  const gp=state(t,teaser);const sA=gp.map(sum);
  const off=(a,i)=>{let o=0;for(let c=0;c<i;c++)o+=gp[a][c];return (o-.5*sum(gp[a]))*GAP};
  const tw=tu-TW;
  const wv1=ez(tw/.5)*(1-ez((tw-3.2)/.3)), wv2=ez((tw-3.2)/.3)*(1-ez((tw-6.6)/.4));
  const close=teaser?0:ez((tu-(TW+6.9))/1.6);
  const drop=teaser?0:1-ez((t-.5)/.35); // block bounce-in after teaser
  const f=1-close;let k=0;
  const px=[],py=[],pz=[];
  for(let i=0;i<N;i++){px.push((i-4.5)*S+off(0,i)*f);pz.push((i-4.5)*S+off(1,i)*f);py.push((i+.5)*S+(off(2,i)+sA[2]*.5*GAP)*f)}
  // jiggle from recent cuts
  let jig=0;for(const q of st){const dt=t-(q.t+.4*q.d);if(dt>0&&dt<.5)jig=Math.max(jig,Math.exp(-dt*7))}
  const bounceIn=t>=.5?Math.max(0,Math.exp(-(t-.5)*7)*Math.sin((t-.5)*28))*.35:0;
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)for(let z=0;z<N;z++){
    const d=Math.hypot(x-4.5,z-4.5);
    let bump=0,spin=0,sq=1;
    if(wv1>0){const ph=d*.9-tw*7;const v=Math.max(0,Math.sin(ph));bump+=wv1*v*.6;spin+=wv1*v*2.2;sq+=wv1*v*.15}
    if(wv2>0){const ph=(x+z)*.7-(tw-3.2)*8;const v=Math.max(0,Math.sin(ph));bump+=wv2*v*.7;spin-=wv2*v*3.0;sq+=wv2*v*.12}
    bump+=jig*.05*Math.sin(x*.9+z*.9+t*40);
    const yb=(teaser?0:bounceIn*(1+y*.05))+drop*(.9+.0);
    P.set(px[x],py[y]+bump+drop*1.2*0+bounceIn*0,pz[z]);
    if(t>=.5&&t<.9){P.y+=Math.max(0,Math.exp(-(t-.5)*9)*Math.sin((t-.5)*30))*.25*((x+z)%3==0?1:.5)}
    E.set(0,spin,0);Q.setFromEuler(E);const sk=.95*sq;Sv.set(.95*(2-sq)*.95/ .95,sk,.95*(2-sq)*.95/ .95).multiplyScalar(1);
    M.compose(P,Q,Sv);im.setMatrixAt(k,M);
    if(wv1+wv2>0){const br=base[k]*(1+.55*Math.min(1,bump*1.4));col.setRGB(.30*br,.15*br,.07*br);im.setColorAt(k,col)}
    k++;
  }
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
  // knife
  let kn=false,shake=0;
  for(const q of st){const u=(t-q.t)/q.d;if(u>=-.05&&u<1.05){const uu=Math.min(1,Math.max(0,u));kn=true;const s_=sfun(uu);
    const a=q.axis,c=q.c;
    const planeOf=(arr)=>(arr[c]+arr[c+1])/2;
    shake=Math.max(shake,Math.exp(-Math.abs(t-(q.t+.4*q.d))*12));
    if(a===0){knife.rotation.set(0,Math.PI/2,0);knife.position.set(planeOf(px),8.5*(1-s_)-.05,0)}
    else if(a===1){knife.rotation.set(0,0,0);knife.position.set(0,8.5*(1-s_)-.05,planeOf(pz))}
    else{knife.rotation.set(Math.PI/2,0,0);knife.position.set(0,planeOf(py),14-18.5*s_)}
  }}
  knife.visible=kn;knife.scale.setScalar(.88);
  // counts
  let ax=0,az=0,ay=0;for(const q of st){if(t>=q.t+.4*q.d){if(q.axis===0)ax++;else if(q.axis===1)az++;else ay++}}
  const cubes=teaser?1000:(ax+1)*(az+1)*(ay+1);
  if($('n').textContent!==cubes.toLocaleString('en-US')){$('n').textContent=cubes.toLocaleString('en-US')}
  let nb=0;for(const q of st){const dt=t-(q.t+.4*q.d);if(dt>0&&dt<.15)nb=1-dt/.15}
  $('c1').style.transform=`scale(${1+.12*nb})`;
  // hook
  const a1=teaser?1:ez(t/.2),fade=1-ez((t-2.6)/.5);
  $('t1').style.opacity=teaser?0:a1*fade;$('t1').style.transform=`scale(${.5+.5*ez((t-.5)/.2)+0})`;
  $('t2').style.opacity=teaser?0:ez((t-.6)/.2)*fade;$('t2').style.transform=`scale(${.6+.4*ez((t-.6)/.2)})`;
  $('t3').style.opacity=teaser?0:ez((t-1.1)/.2)*fade;
  // teaser text
  if(teaser){$('t1').style.opacity=1;$('t1').textContent='1 CHOCOLATE';$('t2').style.opacity=1;$('t2').textContent='1,000 CUBES?'}else{$('t1').textContent='1 CHOCOLATE';$('t2').textContent='1,000 CUBES?'}
  $('t1').style.transform=teaser?'scale(1)':`scale(${.5+.5*ez((t-.5)/.2)})`;
  // milestones
  let msOp=0,msSc=1,punch=0;
  for(const q of st){if(q.ms>=0){const dt=t-(q.t+.4*q.d);if(dt>=0&&dt<1.4){const [n,l]=MS[q.ms];$('msn').textContent=n;$('msl').textContent=l;msOp=ez(dt/.08)*(1-ez((dt-1.0)/.4));msSc=1+.6*Math.exp(-dt*9)+.0;punch=Math.exp(-dt*8)}}}
  $('ms').style.opacity=msOp;$('ms').style.transform=`scale(${msSc})`;
  // flash at teaser cut
  $('flash').style.opacity=t>=.45&&t<.7?Math.max(0,1-(t-.45)/.25)*.55:0;
  const fin=ez((tu-(TW+8.2))/.5);$('end').style.opacity=teaser?0:fin;$('end').style.transform=`scale(${.8+.2*fin})`;
  // camera
  const ang=.75+tu*.05,rad=25-ez(tu/14)*1.5-punch*1.2;
  cam.position.set(Math.sin(ang)*rad+Math.sin(t*90)*.05*shake,14+(wv1+wv2)*1.2+Math.cos(t*77)*.05*shake,Math.cos(ang)*rad);
  cam.lookAt(0,1.7,0);r.render(sc,cam);
};
window.info={st,cutEnd,TW,DUR,ms:Object.keys(MS).map(k=>({t:st[k].t+.4*st[k].d,k:+k}))};window.ready=true;
