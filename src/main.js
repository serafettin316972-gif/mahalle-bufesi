import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {scene,solids,targets,build,box,mesh,mat,use,lamp} from './world.js';
import {S,load,save,reset,PRICE,SUPPLY,RENT} from './state.js';
import {makeCustomer,walk} from './customer.js';
import {beep,bell,cash} from './audio.js';
const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(R.domElement);
const cam=new THREE.PerspectiveCamera(70,1,.05,80);cam.rotation.order='YXZ';cam.position.set(0,1.65,-.6);cam.rotation.y=Math.PI;scene.add(cam);
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
const sun=new THREE.DirectionalLight('#fff',2.5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun,new THREE.HemisphereLight('#cfe4ff','#6b5a45',.6));
function gfx(){R.setPixelRatio([.7,1,Math.min(devicePixelRatio,1.5)][S.quality]);R.shadowMap.enabled=S.quality>0;sun.shadow.mapSize.setScalar(S.quality>1?2048:1024);sun.shadow.map?.dispose();sun.shadow.map=null;R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=gfx;build();

let hand=null,handMesh=null,reach=0,cust=null,next=4,paying=null,toast=null,msgT=0;
const say=t=>{$('msg').textContent=t;$('msg').hidden=false;msgT=6};
// eller
const skin=mat('#d9a582',.6);
const hands=[-1,1].map(s=>{const h=mesh(new THREE.CapsuleGeometry(.045,.3,4,10),skin,s*.27,-.3,-.5,cam);h.rotation.x=-1.3;return h});
const color=i=>i.name==='su'?'#8fd0ff':i.name==='kola'?'#5a120c':i.cook>11?'#2b1a0e':i.cook>=6?'#b9712b':'#e8cf97';
function food(i,parent,x,y,z){if(i.name)return mesh(new THREE.CylinderGeometry(.045,.045,.2,14),mat(color(i),.15,.2),x,y,z,parent);
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(.2,.035,.16,mat(color(i),.8),0,0,0,false,g);if(i.kasar)box(.21,.012,.17,mat('#f5c542',.5),0,.024,0,false,g);if(i.sucuk)box(.14,.014,.1,mat('#8e2418',.5),0,.037,0,false,g);if(i.kasar)box(.2,.035,.16,mat(color(i),.8),0,.06,0,false,g);if(i.packed)box(.12,.11,.18,mat('#f4efe2',.9),0,.03,0,false,g);return g}
function hold(i){if(handMesh)cam.remove(handMesh);hand=i;handMesh=i?food(i,cam,.24,-.22,-.55):null;reach=1}
const take=(k,i)=>{if(hand)return say('Elin dolu. Q ile bırak.');if(S.stock[k]<1)return say(k+' bitti. T ile sipariş ver.');S.stock[k]--;hold(i);beep(300)};
// istasyonlar
const steel=mat('#b8c0c6',.3,.85);
use(box(.45,.16,.4,mat('#a8763e',.8),-2.55,1.04,.0),'Ekmek al',()=>take('ekmek',{bread:1,cook:0}));
const add=(k,label)=>()=>{if(!hand?.bread||hand.cook||hand[k])return say('Önce elinde pişmemiş ekmek olmalı.');if(S.stock[k]<1)return say(label+' bitti.');S.stock[k]--;hold({...hand,[k]:true})};
use(box(.3,.1,.3,mat('#f5c542',.5),-2.55,1.01,-.55),'Kaşar ekle',add('kasar','Kaşar'));
use(box(.3,.1,.3,mat('#8e2418',.5),-2.55,1.01,-1),'Sucuk ekle',add('sucuk','Sucuk'));
box(.55,.1,.5,steel,-2.55,1,-1.75);const lid=new THREE.Group();lid.position.set(-2.8,1.12,-1.75);scene.add(lid);
const plate=box(.5,.07,.46,mat('#30343a',.35,.8),.25,.04,0,false,lid);
const press=()=>{if(toast){const i=toast.item;if(hand)return say('Elin dolu.');scene.remove(toast.mesh);toast=null;hold(i);say(i.cook<6?'Az pişmiş.':i.cook>11?'Yanmış!':'Kıvamında.')}else if(hand?.kasar&&!hand.packed){const i=hand;hold(null);toast={item:i,mesh:food(i,scene,-2.55,1.07,-1.75)}}else say('Kaşarlı ekmek koy.')};
use(plate,'Tost makinesi (koy / çıkar)',press);
use(box(.55,.04,.4,mat('#c99a63',.6),-.9,1.03,1),'Kes ve paketle',()=>{if(!hand?.bread||!hand.cook)return say('Pişmiş tost gerekli.');hold({...hand,packed:true});beep(180,.2,'sawtooth',.4)});
// buzdolabı
box(1,2.1,.6,mat('#c0282c',.3,.4),2.3,1.05,-2.65,true);box(.9,1.8,.02,mat('#e8f4ff',.4,0,{emissive:'#456'}),2.3,1.1,-2.34);
const hinge=new THREE.Group();hinge.position.set(2.77,1.1,-2.2);scene.add(hinge);let fridge=false;
use(box(.94,1.85,.04,new THREE.MeshPhysicalMaterial({transparent:true,opacity:.2,roughness:.05}),-.47,0,0,false,hinge),'Buzdolabını aç / kapat',()=>{fridge=!fridge;beep(120,.2)});
for(const [n,y] of [['su',1.45],['kola',.85]])for(let k=0;k<4;k++)use(food({name:n},scene,2+k*.2,y,-2.28),n+' al',()=>fridge?take(n,{name:n}):say('Önce buzdolabını aç.'));
// kasa
use(box(.45,.3,.35,mat('#25282d',.3,.6),.25,1.16,1),'Kasa',()=>{if(!paying)return say('Ödeme bekleyen yok.');const t=PRICE[paying.want],note=Math.ceil((t+1)/50)*50,ch=note-t;
 if(paying.card===undefined)paying.card=Math.random()<.5;
 const opts=paying.card?[['Kartı okut',()=>finish(t)]]:[ch,ch+5,ch-5].filter(v=>v>=0).sort((a,b)=>a-b).map(v=>[v+' ₺ para üstü ver',()=>v===ch?finish(t):say('Para üstü yanlış, tekrar say.')]);
 menu(`Tutar ${t} ₺. ${paying.card?'Kartla ödeme.':'Alınan: '+note+' ₺'}`,opts)});
function finish(t){S.money+=t;S.sales+=t;cash();leave(paying);paying=null;close();save()}
function leave(c){c.state='git';c.path=[[-.2,3.6],[0,5],[12,5]]}
function give(c){if(c.state!=='bekle')return;const ok=hand&&(c.want===hand.name||(hand.packed&&c.want===(hand.sucuk?'sucuklu tost':'kaşarlı tost')));if(!ok)return say('"Ben '+c.want+' istemiştim."');
 const good=hand.name||(hand.cook>=6&&hand.cook<=11);S.rep=Math.max(0,Math.min(100,S.rep+(good?3:-5)));say(good?'"Eline sağlık usta!"':'"Abi bu tost olmamış sanki."');hold(null);c.state='ode';paying=c}
// kapı ve teslimat
const door=new THREE.Group();door.position.set(-1.1,0,3);scene.add(door);box(1.5,2.4,.05,new THREE.MeshPhysicalMaterial({transparent:true,opacity:.25,roughness:.05}),.75,1.2,0,false,door);
function order(k){const [n,p]=SUPPLY[k];if(S.money<p)return say('Para yetmiyor.');S.money-=p;S.cost+=p;close();say('Sipariş yolda.');
 S.pending=[...(S.pending||[]),k];save();deliver(k)}
function deliver(k){setTimeout(()=>{const b=box(.4,.35,.4,mat('#a98255',.9),2.4,.18,.3+Math.random()*.8);use(b,k+' kolisini rafa yerleştir',()=>{S.stock[k]+=SUPPLY[k][0];S.pending.splice(S.pending.indexOf(k),1);scene.remove(b);targets.splice(targets.indexOf(b),1);reach=1;save()});bell()},8000)}
// menüler
let paused=true;
function menu(title,opts){paused=true;document.exitPointerLock();const m=$('menu');m.hidden=false;m.replaceChildren(Object.assign(document.createElement('h3'),{textContent:title}),...[...opts,['Oyuna dön',close]].map(([t,f])=>Object.assign(document.createElement('button'),{textContent:t,onclick:f})))}
function close(){$('menu').hidden=true;paused=false;R.domElement.requestPointerLock()}
const Q=['Düşük','Orta','Yüksek'];
function pause(){menu('Mahalle Büfesi',[['Yeni oyun',()=>menu('Kayıt silinsin mi?',[['Evet, sil',()=>{reset();location.reload()}]])],
 ['Grafik: '+Q[S.quality],()=>{S.quality=(S.quality+1)%3;gfx();save();pause()}],
 ['Ses: %'+Math.round(S.volume*100),()=>{S.volume=S.volume>=1?0:S.volume+.25;save();pause()}],
 ['Fare hassasiyeti: '+S.sens,()=>{S.sens=S.sens>=2?.5:S.sens+.25;save();pause()}],
 ['Tam ekran',()=>document.documentElement.requestFullscreen()],
 ['Kontroller',()=>menu('WASD yürü, Shift koş, E veya sol tık etkileşim, Q elindekini at, T tedarik, ESC menü',[['Geri',pause]])]])}
const keys={};let target=null;
onkeydown=e=>{keys[e.code]=1;if(paused)return;if(e.code==='KeyE')target?.act();if(e.code==='KeyQ'&&hand)hold(null);if(e.code==='KeyT')menu('Toptancı',Object.entries(SUPPLY).map(([k,[n,p]])=>[`${n} ${k}: ${p} ₺ (stok ${S.stock[k]})`,()=>order(k)]))};
onkeyup=e=>keys[e.code]=0;
onmousedown=e=>{if(!paused&&e.button===0)target?.act()};
onmousemove=e=>{if(paused)return;cam.rotation.y-=e.movementX*.0022*S.sens;cam.rotation.x=Math.max(-1.3,Math.min(1.3,cam.rotation.x-e.movementY*.0022*S.sens))};
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&!paused)pause()};
const free=(x,z)=>!solids.some(([a,b,c,d])=>x>a-.25&&x<b+.25&&z>c-.25&&z<d+.25)&&Math.abs(x)<12&&z>-3&&z<9;
load();gfx();pause();(S.pending||[]).forEach(deliver);
const ray=new THREE.Raycaster(),clock=new THREE.Clock();let fps=60,saveT=0;ray.far=2.6;
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05);fps+=(1/Math.max(dt,.001)-fps)*.05;
 if(!paused){const f=!!keys.KeyW-!!keys.KeyS,r=!!keys.KeyD-!!keys.KeyA,sp=(keys.ShiftLeft?3.6:2.1)*dt/(Math.hypot(f,r)||1),y=cam.rotation.y,p=cam.position;
  const nx=p.x+(-Math.sin(y)*f+Math.cos(y)*r)*sp,nz=p.z+(-Math.cos(y)*f-Math.sin(y)*r)*sp;if(free(nx,p.z))p.x=nx;if(free(p.x,nz))p.z=nz;
  S.time+=dt/45;if(S.time>=22){const profit=S.sales-S.cost-RENT;S.money-=RENT;menu(`Gün ${S.day} raporu: ciro ${S.sales} ₺, tedarik ${S.cost} ₺, kira ve faturalar ${RENT} ₺, net ${profit} ₺`,[]);S.day++;S.time=8;S.sales=S.cost=0;save()}
  if(!cust&&(next-=dt)<0){cust=makeCustomer(give);bell()}
  if(cust){walk(cust,dt);if(cust.state==='gel'&&!cust.path.length){cust.state='bekle';say('"'+cust.line+'"')}
   if(cust.state==='bekle'&&(cust.wait-=dt)<0){S.rep=Math.max(0,S.rep-5);say('"Çok beklettin, sonra uğrarım."');leave(cust)}
   if(cust.state==='git'&&!cust.path.length){cust.g.traverse(o=>{const i=targets.indexOf(o);if(i>=0)targets.splice(i,1)});scene.remove(cust.g);cust=null;next=14-S.rep/10}}
  if(toast){toast.item.cook+=dt;const c=color(toast.item);toast.mesh.traverse(o=>{if(o.geometry?.parameters.height===.035)o.material.color.set(c)})}
  if((saveT+=dt)>5){save();saveT=0}if((msgT-=dt)<0)$('msg').hidden=true}
 lid.rotation.z+=((toast?0:1.2)-lid.rotation.z)*dt*6;hinge.rotation.y+=((fridge?1.8:0)-hinge.rotation.y)*dt*5;
 const near=cust&&Math.hypot(cust.g.position.x+.35,cust.g.position.z-3)<1.6;door.rotation.y+=((near?-1.6:0)-door.rotation.y)*dt*5;
 reach=Math.max(0,reach-dt*3);const bob=(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)&&!paused?Math.sin(clock.elapsedTime*9)*.012:0;
 hands.forEach((h,i)=>h.position.set((i?1:-1)*.27,-.33+bob,-.45-(i?Math.sin(reach*Math.PI)*.18:0)));
 const d=(S.time-6)/16*Math.PI;sun.position.set(Math.cos(d)*12,Math.max(2,Math.sin(d)*14),10);sun.intensity=.2+Math.max(0,Math.sin(d))*2.5;sun.color.setHSL(.09,.8,.65+Math.max(0,Math.sin(d))*.3);
 scene.background=(scene.background||new THREE.Color()).setHSL(.57,.5,.08+Math.max(0,Math.sin(d))*.65);lamp.intensity=S.time>18?10:3;
 ray.setFromCamera({x:0,y:0},cam);const hit=ray.intersectObjects(targets,false)[0];target=hit?.object.userData;
 $('tip').hidden=!target||paused;if(target)$('tip').textContent='E: '+target.label+(toast&&hit.object===plate?` (${toast.item.cook|0} sn, ideal 6-11)`:'');
 $('hud').textContent=`${S.money} ₺ | Gün ${S.day} | ${String(S.time|0).padStart(2,'0')}:${String(S.time%1*60|0).padStart(2,'0')} | İtibar ${S.rep} | ${fps|0} FPS${cust?.state==='bekle'?' | Sipariş: '+cust.want:''}${paying?' | Kasada ödeme al':''}`;
 R.render(scene,cam)});
