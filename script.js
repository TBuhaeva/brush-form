const $=s=>document.querySelector(s);
const cv=$('#art'),bg=$('#bg'),stage=$('#stage');
const cx=cv.getContext('2d'),bx=bg.getContext('2d');
const W=1200,H=900;
const NAMES=['Glazed Ceramic','Stone Brush','Kinetic Metal','Embossing','Volumetric Paste','Foam Brush','Volumetric Foam','Metallic Beads','Sand Brush','Stipple Brush','Porous Brush','Barbed Wire','Rose Thorns','Laurel Wreath','Modeling Clay','Wooden Branches'];
const PRESETS=[['#f5f3ee','#d8cfc0','#111215','#b8c4cc'],['#7b7d82','#a9abae','#4c4d52','#d8d3c8'],['#d8dee6','#ffffff','#5d666f','#c9a86a'],['#d4cfc3','#efe9dc','#8f8a7f','#f5f3ee'],['#97a8b3','#bcd0da','#5f707c','#e8e2d4'],['#e2ebf2','#ffffff','#a9bfce','#dfe8ee'],['#e8eaec','#ffffff','#a8adb3','#dbe4ea'],['#ebeff2','#ffffff','#707882','#d4af37'],['#bca98f','#dcc9ab','#7f6f58','#e8dcc4'],['#44484d','#6a6f76','#1e2023','#bca98f'],['#596b4b','#7c8f6a','#33402c','#a8b59a'],['#a6b0ba','#d3dce4','#5d666f','#888'],['#3d4438','#5f6a55','#1f241d','#8a9a7a'],['#4d6937','#739457','#2c421f','#a8b59a'],['#a39385','#c2b3a4','#6d5e51','#e0d4c4'],['#271f1a','#4a3a2f','#0e0907','#8a6f52']];
let layers=[],sel=null,tool='draw',brush=0,uid=1,undoS=[],redoS=[],drawing=null,moving=null,panning=null;
let view={scale:1,cx:600,cy:450},template='dark';
let P={size:46,relief:0.8,tex:0.55,color:'#f5f3ee',light:45,sm:'none'};
let lights=[{x:320,y:180,col:'#fff3e0'},{x:920,y:720,col:'#a8cbf5'}];
const cur=()=>layers.find(l=>l.id===sel);
function toWorld(q){return{x:view.cx+(q.x-600)/view.scale,y:view.cy+(q.y-450)/view.scale}}
function pt(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,t:e.timeStamp}}
function symPts(p){const a=[p];if(P.sm==='x'||P.sm==='xy')a.push({x:W-p.x,y:p.y,t:p.t});if(P.sm==='xy'){a.push({x:p.x,y:H-p.y,t:p.t});a.push({x:W-p.x,y:H-p.y,t:p.t})}if(P.sm==='rad6'){const dx=p.x-600,dy=p.y-450,r=Math.hypot(dx,dy),b=Math.atan2(dy,dx);for(let k=1;k<6;k++)a.push({x:600+Math.cos(b+k*Math.PI/3)*r,y:450+Math.sin(b+k*Math.PI/3)*r,t:p.t})}return a}
function drawTemplate(){
 if(template==='dark'){bx.fillStyle='#0b0b0e';bx.fillRect(0,0,W,H)}
 if(template==='light'){bx.fillStyle='#ece8e0';bx.fillRect(0,0,W,H);bx.fillStyle='#111';bx.font='italic 52px Georgia';bx.fillText('Material System.',40,830)}
 if(template==='swiss'){bx.fillStyle='#f2efe8';bx.fillRect(0,0,W,H);bx.strokeStyle='#0002';for(let i=0;i<7;i++){bx.beginPath();bx.moveTo(i*200,0);bx.lineTo(i*200,H);bx.stroke()}bx.fillStyle='#e0311b';bx.fillRect(40,40,14,14);bx.fillStyle='#111';bx.font='700 90px Arial';bx.fillText('FORM',40,140);bx.font='14px monospace';bx.fillText('KINETIC MATERIAL STUDIO — 2026',40,175)}
 if(template==='grid'){bx.fillStyle='#0d0f14';bx.fillRect(0,0,W,H);bx.strokeStyle='#ffffff14';for(let i=0;i<=12;i++){bx.beginPath();bx.moveTo(i*100,0);bx.lineTo(i*100,H);bx.stroke();bx.beginPath();bx.moveTo(0,i*100);bx.lineTo(W,i*100);bx.stroke()}}
}
function render(){
 drawTemplate();cx.clearRect(0,0,W,H);
 cx.save();cx.translate(600,450);cx.scale(view.scale,view.scale);cx.translate(-view.cx,-view.cy);
 if(P.sm!=='none'){cx.strokeStyle='#ffffff44';cx.setLineDash([6,6]);cx.beginPath();cx.moveTo(600,0);cx.lineTo(600,H);cx.moveTo(0,450);cx.lineTo(W,450);cx.stroke();cx.setLineDash([])}
 if(tool==='light')lights.forEach((L,i)=>{cx.fillStyle=L.col;cx.beginPath();cx.arc(L.x,L.y,12,0,7);cx.fill();cx.strokeStyle='#fff';cx.stroke()});
 const s=cur();if(s){cx.strokeStyle='#fff';cx.setLineDash([4,4]);cx.lineWidth=1.5/view.scale;cx.beginPath();s.pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.stroke()}
 cx.restore();
 if(window.FORM3D&&window.FORM3D.ready)window.FORM3D.update(layers,lights,0.4,view);
 $('#layers').innerHTML=layers.length?layers.slice().reverse().map(l=>`<div class="layer ${l.id===sel?'sel':''}" data-id="${l.id}"><span>${NAMES[l.brush]}</span><span>#${l.id}</span></div>`).join(''):'<div class="layer">empty</div>';
 document.querySelectorAll('.layer').forEach(el=>el.onclick=()=>{sel=+el.dataset.id;syncPanel();render()});
 $('#status').textContent=sel?'EDITING STROKE #'+sel:layers.length+' strokes · zoom '+Math.round(view.scale*100)+'%';
}
const snap=()=>JSON.stringify({layers,sel,view,template,lights});
function push(){undoS.push(snap());if(undoS.length>50)undoS.shift();redoS=[]}
function restore(s){const o=JSON.parse(s);layers=o.layers;sel=o.sel;view=o.view;template=o.template;lights=o.lights;syncPanel();render()}
$('#undoBtn').onclick=()=>{if(undoS.length){redoS.push(snap());restore(undoS.pop())}};
$('#redoBtn').onclick=()=>{if(redoS.length){undoS.push(snap());restore(redoS.pop())}};
const gal=$('#gal');
NAMES.forEach((n,i)=>{const d=document.createElement('div');d.className='card'+(i?'':' on');d.innerHTML=`<div class="prev"><svg viewBox="0 0 100 38"><path d="M4 24 C30 6 50 32 72 14 S92 18 96 18" fill="none" stroke="${PRESETS[i][0]}" stroke-width="9" stroke-linecap="round"/></svg></div><i>(${String(i+1).padStart(2,'0')})</i><b>${n}</b>`;d.onclick=()=>{brush=i;P.color=PRESETS[i][0];document.querySelectorAll('.card').forEach((c,j)=>c.classList.toggle('on',j===i));$('#curName').textContent=String(i+1).padStart(2,'0')+' — '+n.toUpperCase();$('#palName').textContent=n.toUpperCase();buildPal();if(sel){const l=cur();l.brush=i;l.p.color=P.color;push();render()}else render()};gal.appendChild(d)});
function buildPal(){const p=$('#pal');p.innerHTML='';PRESETS[brush].forEach(c=>{const d=document.createElement('div');d.className='sw'+(c===P.color?' on':'');d.style.background=c;d.onclick=()=>{P.color=c;if(sel)cur().p.color=c;buildPal();render()};p.appendChild(d)})}
function syncPanel(){const l=cur();const s=l?l.p:P;$('#target').textContent=l?'#'+l.id+' SELECTED':'NEW';$('#size').value=s.size;$('#oSize').textContent=s.size;$('#relief').value=s.relief*100;$('#oRelief').textContent=Math.round(s.relief*100);$('#tex').value=s.tex*100;$('#oTex').textContent=Math.round(s.tex*100);buildPal()}
[['size','oSize',v=>P.size=v],['relief','oRelief',v=>P.relief=v/100],['tex','oTex',v=>P.tex=v/100]].forEach(([id,o,fn])=>{$('#'+id).oninput=e=>{const l=cur();const s=l?l.p:P;fn(+e.target.value);$('#'+o).textContent=e.target.value;if(l)render()}});
$('#lightA').oninput=e=>{P.light=+e.target.value;$('#oLight').textContent=e.target.value+'°';lights[0].x=600+Math.cos(P.light*Math.PI/180)*350;lights[0].y=450+Math.sin(P.light*Math.PI/180)*350;render()};
$('#sym').onclick=e=>{const b=e.target.closest('button');if(!b)return;P.sm=b.dataset.s;document.querySelectorAll('#sym button').forEach(x=>x.classList.toggle('on',x===b));render()};
$('#tpl').onclick=e=>{const b=e.target.closest('button');if(!b)return;template=b.dataset.t;document.querySelectorAll('#tpl button').forEach(x=>x.classList.toggle('on',x===b));render()};
function setTool(t){tool=t;document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));cv.style.cursor=t==='pan'?'grab':'crosshair';render()}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);const q=pt(e),w=toWorld(q);
 if(tool==='pan'||e.button===1||e.spaceKey){panning={x:q.x,y:q.y,cx:view.cx,cy:view.cy};return}
 if(tool==='light'){lights[0].x=w.x;lights[0].y=w.y;render();return}
 if(tool==='sel'){let best=null,bd=1e9;layers.forEach(l=>l.pts.forEach(p=>{const d=Math.hypot(p[0]-w.x,p[1]-w.y);if(d<bd){bd=d;best=l}}));sel=bd<l=>0?null:(best&&bd<60?best.id:null);if(sel){const l=cur();moving={l,x:w.x,y:w.y}}syncPanel();render();return}
 push();drawing=symPts(w).map(p=>({id:uid++,type:'stroke',brush,p:{...P},pts:[[p.x,p.y,p.t]],vis:1,ox:0,oy:0}));
 drawing.forEach(d=>layers.push(d));sel=drawing[0].id;render()});
cv.addEventListener('pointermove',e=>{const q=pt(e),w=toWorld(q);
 if(panning){view.cx=panning.cx-(q.x-panning.x)/view.scale;view.cy=panning.cy-(q.y-panning.y)/view.scale;render();return}
 if(moving){moving.l.ox+=w.x-moving.x;moving.l.oy+=w.y-moving.y;moving.x=w.x;moving.y=w.y;render();return}
 if(tool==='light'){lights[0].x=w.x;lights[0].y=w.y;render();return}
 if(drawing)(e.getCoalescedEvents?e.getCoalescedEvents():[e]).forEach(ev=>{const ww=toWorld(pt(ev));symPts(ww).forEach((p,i)=>drawing[i]&&drawing[i].pts.push([p.x,p.y,p.t]))});render()});
const end=()=>{drawing=null;moving=null;panning=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('wheel',e=>{e.preventDefault();const f=e.deltaY<0?1.12:0.89;view.scale=Math.max(0.35,Math.min(5,view.scale*f));render()},{passive:false});
addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();cv.style.cursor='grab'}if(e.key==='Delete'&&sel){push();layers=layers.filter(l=>l.id!==sel);sel=null;render()}if(e.key==='b')setTool('draw');if(e.key==='v')setTool('sel');if(e.key==='h')setTool('pan');if(e.key==='l')setTool('light');if((e.metaKey||e.ctrlKey)&&e.key==='z')$('#undoBtn').click()});
addEventListener('keyup',e=>{if(e.key===' ')cv.style.cursor='crosshair'});
$('#clearBtn').onclick=()=>{if(!layers.length)return;push();layers=[];sel=null;render()};
$('#saveBtn').onclick=()=>{const a=document.createElement('a');a.download='form-project.json';a.href=URL.createObjectURL(new Blob([snap()],{type:'application/json'}));a.click();localStorage.setItem('form-project',snap())};
$('#openBtn').onclick=()=>$('#fileIn').click();
$('#fileIn').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{push();restore(t);uid=layers.reduce((m,l)=>Math.max(m,l.id),0)+1})};
$('#exportBtn').onclick=()=>{const a=document.createElement('a');a.download='form-export.png';a.href=window.FORM3D.exportCanvas().toDataURL('image/png');a.click()};
buildPal();syncPanel();render();
addEventListener('form3d-ready',render);
const saved=localStorage.getItem('form-project');if(saved){try{restore(saved);uid=layers.reduce((m,l)=>Math.max(m,l.id),0)+1}catch(x){}}
