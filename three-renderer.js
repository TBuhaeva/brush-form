import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const W=1200,H=900;
const cv=document.getElementById('threeView');
const renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),0.04).texture;
const camera=new THREE.OrthographicCamera(0,W,0,-H,0.1,3000);camera.position.set(0,0,800);camera.lookAt(0,0,0);
scene.add(new THREE.AmbientLight(0xffffff,0.35));
const key=new THREE.DirectionalLight(0xfff3e0,2);key.position.set(400,-250,600);key.castShadow=true;scene.add(key);
const rim=new THREE.DirectionalLight(0xffffff,1);rim.position.set(-300,300,-200);scene.add(rim);
const dyn=new THREE.Group();scene.add(dyn);
function noiseTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const grain=noiseTex();
function mat(b,color,relief,tex){
 const col=new THREE.Color(color);
 if(b===0)return new THREE.MeshPhysicalMaterial({color:col,roughness:0.08,clearcoat:1,clearcoatRoughness:0.05,envMapIntensity:1.2});
 if(b===2||b===7)return new THREE.MeshStandardMaterial({color:col,roughness:0.06,metalness:1,envMapIntensity:1.6});
 if(b===1)return new THREE.MeshStandardMaterial({color:col,roughness:0.98,bumpMap:grain,bumpScale:0.3+relief*0.5});
 if(b===3)return new THREE.MeshStandardMaterial({color:col,roughness:0.4,bumpMap:grain,bumpScale:0.15});
 if(b===5)return new THREE.MeshPhysicalMaterial({color:col,roughness:0.2,transmission:0.4,transparent:true,opacity:0.92,envMapIntensity:1});
 if(b===8||b===9)return new THREE.MeshStandardMaterial({color:col,roughness:1,bumpMap:grain,bumpScale:0.4+tex*0.5});
 if(b===10)return new THREE.MeshStandardMaterial({color:col,roughness:0.85,bumpMap:grain,bumpScale:0.45});
 if(b===11)return new THREE.MeshStandardMaterial({color:col,roughness:0.25,metalness:0.9,envMapIntensity:1.2});
 if(b===13)return new THREE.MeshStandardMaterial({color:col,roughness:0.4,side:THREE.DoubleSide});
 if(b===15)return new THREE.MeshStandardMaterial({color:col,roughness:0.9,bumpMap:grain,bumpScale:0.5});
 return new THREE.MeshStandardMaterial({color:col,roughness:0.55,bumpMap:grain,bumpScale:0.2+relief*0.3});
}
function curve(pts){const v=[];let p=null;for(const q of pts){const x=q[0],y=-q[1];if(!p||Math.hypot(x-p.x,y-p.y)>2){const a=new THREE.Vector3(x,y,0);v.push(a);p=a}}if(v.length<2)return null;return new THREE.CatmullRomCurve3(v,false,'centripetal',0.2)}
function build(L){
 const g=new THREE.Group();const c=curve(L.pts);if(!c)return g;
 const r=Math.max(1,L.p.size*0.5),m=mat(L.brush,L.p.color,L.p.relief,L.p.tex),len=c.getLength();
 const tube=(rad,seg=64)=>{const t=new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(16,Math.min(300,len/4)),rad,12,false),m);t.castShadow=t.receiveShadow=true;return t};
 const caps=()=>{const s=new THREE.SphereGeometry(r,14,14);[0,1].forEach(t=>{const x=new THREE.Mesh(s,m);x.position.copy(c.getPointAt(t));x.castShadow=true;g.add(x)})};
 if([0,2,4,14].includes(L.brush)){g.add(tube(r));caps()}
 else if(L.brush===3){const t=tube(r*0.9);t.scale.z=0.35;g.add(t)}
 else if(L.brush===7){const n=Math.max(1,Math.floor(len/(r*1.7)));const s=new THREE.SphereGeometry(r*0.85,16,16);for(let i=0;i<=n;i++){const b=new THREE.Mesh(s,m);b.position.copy(c.getPointAt(i/n));b.castShadow=true;g.add(b)}}
 else if(L.brush===6){const n=Math.max(2,Math.floor(len/(r*0.9)));for(let i=0;i<=n;i++){const rr=r*(0.7+Math.sin(i*1.4)*0.3);const b=new THREE.Mesh(new THREE.SphereGeometry(rr,14,14),m);b.position.copy(c.getPointAt(i/n));b.castShadow=true;g.add(b)}}
 else if(L.brush===5){const n=Math.max(3,Math.floor(len/(r*0.7)));for(let i=0;i<=n;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(r*(0.3+((i*7)%5)*0.12),10,10),m);const p=c.getPointAt(i/n);b.position.set(p.x+Math.sin(i*2.3)*r*0.4,p.y+Math.cos(i*1.9)*r*0.4,0);g.add(b)}}
 else if(L.brush===11){g.add(tube(r*0.14));const n=Math.floor(len/(r*2.6));const sp=new THREE.ConeGeometry(r*0.2,r*1.5,6);for(let i=1;i<n;i++){const t=i/n,p=c.getPointAt(t),tg=c.getTangentAt(t);[-1,1].forEach(s=>{const x=new THREE.Mesh(sp,m);x.position.copy(p);x.quaternion.setFromEuler(new THREE.Euler(0,0,Math.atan2(tg.y,tg.x)+s*1.1));g.add(x)})}}
 else if(L.brush===12){g.add(tube(r*0.26));const n=Math.floor(len/(r*2.2));const sp=new THREE.ConeGeometry(r*0.32,r*1.3,7);for(let i=1;i<n;i++){const t=i/n,p=c.getPointAt(t),tg=c.getTangentAt(t),s=i%2?1:-1;const x=new THREE.Mesh(sp,m);x.position.copy(p);x.quaternion.setFromEuler(new THREE.Euler(0,0,Math.atan2(tg.y,tg.x)+s*1.4));g.add(x)}}
 else if(L.brush===13){g.add(tube(r*0.13));const sh=new THREE.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(r*0.6,r*0.6,r*1.5,0);sh.quadraticCurveTo(r*0.6,-r*0.6,0,0);const lg=new THREE.ShapeGeometry(sh);const n=Math.floor(len/(r*1.5));for(let i=1;i<n;i++){const t=i/n,p=c.getPointAt(t),tg=c.getTangentAt(t),a=Math.atan2(tg.y,tg.x);[-0.7,0.7].forEach(o=>{const x=new THREE.Mesh(lg,m);x.position.copy(p);x.rotation.z=a+o;g.add(x)})}}
 else if(L.brush===15){g.add(tube(r*0.34));const n=Math.floor(len/(r*3.2));for(let i=1;i<n;i++){const t=i/n,p=c.getPointAt(t),tg=c.getTangentAt(t),a=Math.atan2(tg.y,tg.x)+(i%2?1:-1)*1.1;const e=new THREE.Vector3(p.x+Math.cos(a)*r*2,p.y+Math.sin(a)*r*2,0);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p,e),4,r*0.11,5,false),m))}}
 else{g.add(tube(r));caps()}
 return g;
}
const cache=new Map();
function dispose(o){o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material)n.material.dispose()})}
window.FORM3D={ready:true,update(layers,lights,amb,view){
 camera.zoom=view.scale;camera.position.set(view.cx,-view.cy,800);camera.lookAt(view.cx,-view.cy,0);camera.updateProjectionMatrix();
 while(dyn.children.length)dyn.remove(dyn.children[0]);lights.forEach(L=>{const p=new THREE.PointLight(L.col||0xffffff,1.5,1200);p.position.set(view.cx+(L.x-600)/view.scale,-(view.cy+(L.y-450)/view.scale),300);dyn.add(p)});
 const ids=new Set();
 layers.forEach(L=>{if(!L.vis)return;ids.add(L.id);const sig=[L.id,L.brush,L.p.size,L.p.color,L.p.relief,L.p.tex,L.pts.length,L.ox,L.oy].join('_');const e=cache.get(L.id);
  if(!e||e.sig!==sig){if(e){scene.remove(e.mesh);dispose(e.mesh)}const mesh=build(L);mesh.position.set(L.ox||0,-(L.oy||0),0);scene.add(mesh);cache.set(L.id,{sig,mesh})}else e.mesh.position.set(L.ox||0,-(L.oy||0),0)});
 for(const[id,e]of cache){if(!ids.has(id)){scene.remove(e.mesh);dispose(e.mesh);cache.delete(id)}}
 renderer.render(scene,camera);
},exportCanvas(){return renderer.domElement}};
window.dispatchEvent(new Event('form3d-ready'));
