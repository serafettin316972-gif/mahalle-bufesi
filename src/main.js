import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {scene,solids,targets,build,merge,box,mesh,mat,use,lamp} from './world.js';
import {S,load,save,reset,PRICE,SUPPLY,RENT} from './state.js';
import {makeCustomer,walk} from './customer.js';
import {beep,bell,cash,ambient,setRain,chirp} from './audio.js';
const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;let scale=1;document.body.prepend(R.domElement);
const cam=new THREE.PerspectiveCamera(70,1,.05,80);cam.rotation.order='YXZ';cam.position.set(0,1.65,-.6);cam.rotation.y=Math.PI;scene.add(cam);
scene.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.35;
const sun=new THREE.DirectionalLight('#fff',2.5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun,new THREE.HemisphereLight('#cfe4ff','#6b5a45',.6));
function gfx(){R.setPixelRatio([.6,.85,1][S.quality]*scale);R.shadowMap.enabled=S.quality>0;sun.shadow.mapSize.setScalar(S.quality>1?1024:512);sun.shadow.map?.dispose();sun.shadow.map=null;R.shadowMap.needsUpdate=true;R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=gfx;build();merge();

let hand=null,handMesh=null,reach=0,cust=null,queue=[],next=4,paying=null,toast=null,msgT=0;
const say=t=>{$('msg').textContent=t;$('msg').hidden=false;msgT=6};
// eller
const skin=mat('#d9a582',.6);
const hands=[-1,1].map(s=>{const h=mesh(new THREE.CapsuleGeometry(.045,.3,4,10),skin,s*.27,-.3,-.5,cam);h.rotation.x=-1.3;return h});
const color=i=>i.dish?'#e3c48d':i.name==='çay'?'#8c2f12':i.name==='kahve'?'#3b2213':i.name==='su'?'#8fd0ff':i.name==='kola'?'#5a120c':i.cook>11?'#2b1a0e':i.cook>=6?'#b9712b':'#e8cf97';
function food(i,parent,x,y,z){if(i.name)return mesh(new THREE.CylinderGeometry(.045,.045,.2,14),mat(color(i),.15,.2),x,y,z,parent);
 if(i.dish){const o=mesh(new THREE.CylinderGeometry(.05,.05,.24,12),mat(i.packed?'#f4efe2':color(i),.8),x,y,z,parent);o.rotation.z=1.2;return o}
 const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);box(.2,.035,.16,mat(color(i),.8),0,0,0,false,g);if(i.kasar)box(.21,.012,.17,mat('#f5c542',.5),0,.024,0,false,g);if(i.sucuk)box(.14,.014,.1,mat('#8e2418',.5),0,.037,0,false,g);if(i.kasar)box(.2,.035,.16,mat(color(i),.8),0,.06,0,false,g);if(i.packed)box(.12,.11,.18,mat('#f4efe2',.9),0,.03,0,false,g);return g}
function hold(i){if(handMesh)cam.remove(handMesh);hand=i;handMesh=i?food(i,cam,.24,-.22,-.55):null;reach=1}
const take=(k,i)=>{if(hand)return say('Elin dolu. Q ile bırak.');if(S.stock[k]<1)return say(k+' bitti. T ile sipariş ver.');S.stock[k]--;hold(i);beep(300)};
// istasyonlar
const steel=mat('#b8c0c6',.3,.85);
use(box(.45,.16,.4,mat('#a8763e',.8),-2.55,1.04,.0),'Ekmek al',()=>take('ekmek',{bread:1,cook:0}));
const add=(k,label)=>()=>{if(!hand?.bread||hand.dish||hand.cook||hand[k])return say('Önce elinde pişmemiş ekmek olmalı.');if(S.stock[k]<1)return say(label+' bitti.');S.stock[k]--;hold({...hand,[k]:true})};
use(box(.3,.1,.3,mat('#f5c542',.5),-2.55,1.01,-.55),'Kaşar ekle',add('kasar','Kaşar'));
use(box(.3,.1,.3,mat('#8e2418',.5),-2.55,1.01,-1),'Sucuk ekle',add('sucuk','Sucuk'));
box(.55,.1,.5,steel,-2.55,1,-1.75);const lid=new THREE.Group();lid.position.set(-2.8,1.12,-1.75);scene.add(lid);
const plate=box(.5,.07,.46,mat('#30343a',.35,.8),.25,.04,0,false,lid);
const press=()=>{if(toast){const i=toast.item;if(hand)return say('Elin dolu.');scene.remove(toast.mesh);toast=null;hold(i);say(i.cook<6?'Az pişmiş.':i.cook>11?'Yanmış!':'Kıvamında.')}else if(hand?.kasar&&!hand.packed){const i=hand;hold(null);toast={item:i,mesh:food(i,scene,-2.55,1.07,-1.75)}}else say('Kaşarlı ekmek koy.')};
use(plate,'Tost makinesi (koy / çıkar)',press);
use(box(.55,.04,.4,mat('#c99a63',.6),-.9,1.03,1),'Kes ve paketle',()=>{if(hand?.dish){if(!hand.need.includes('yesillik')||hand.dish==='lavaş')return say('İçi eksik.');hold({...hand,packed:true});return}if(!hand?.bread||!hand.cook)return say('Pişmiş tost gerekli.');hold({...hand,packed:true});beep(180,.2,'sawtooth',.4)});
const use1=k=>{if(S.stock[k]<1){say(k+' bitti. T ile sipariş ver.');return false}S.stock[k]--;reach=1;beep(350);return true};
const station=(label,c,x,z,act)=>use(box(.28,.14,.28,mat(c,.6),x,1.08,z),label,act);
station('Lavaş al','#e8d2a0',-2.05,1,()=>take('lavas',{dish:'lavaş',need:[]}));
const fill=(k,d)=>()=>{if(!hand?.dish||hand.packed||hand.need.includes(k))return say('Elinde açık lavaş olmalı.');if(d&&hand.dish!=='lavaş'&&hand.dish!==d)return say('İkisi aynı dürüme olmaz.');if(use1(k)){hand.need.push(k);if(d)hand.dish=d}};
station('Döner koy','#7a3b1c',-1.65,1,fill('doner','döner dürüm'));
station('Çiğköfte koy','#a3321c',-1.3,1,fill('cigkofte','çiğköfte dürüm'));
station('Yeşillik ve sos ekle','#4f8a2e',.65,1,fill('yesillik'));
const brew={çay:0,kahve:0};
const machine=(k,stock,label,c,z)=>station(label,c,-2.55,z,()=>{if(brew[k]>5){if(hand)return say('Elin dolu.');brew[k]=0;hold({name:k})}else if(!brew[k]&&use1(stock)){brew[k]=.01;say(k+' hazırlanıyor, 5 saniye.')}});
machine('çay','cay','Çay makinesi: demle / al','#b9bec4',.3);machine('kahve','kahve','Kahve makinesi: yap / al','#2a2a2e',-2.3);
// depo
for(const y of [.4,1,1.6]){box(.45,.04,1.3,steel,2.65,y,-.4);for(const z of [-.8,-.4,0])box(.35,.3,.3,mat('#a98255',.9),2.65,y+.17,z)}
solids.push([2.4,2.9,-1.1,.3]);
function depot(){const l=Object.entries(S.depot).filter(e=>e[1]>0);menu(l.length?'Depodan dükkâna taşı':'Depo boş. T ile sipariş ver.',l.map(([k,n])=>[`${k}: ${n} adet`,()=>{S.stock[k]+=n;S.depot[k]=0;reach=1;beep(200,.2);save();depot()}]))}
use(box(.04,.25,.6,mat('#e8b84a'),2.4,1.3,-.4),'Depo rafı',depot);
// buzdolabı
box(1,2.1,.6,mat('#c0282c',.3,.4),2.3,1.05,-2.65,true);box(.9,1.8,.02,mat('#e8f4ff',.4,0,{emissive:'#456'}),2.3,1.1,-2.34);
const hinge=new THREE.Group();hinge.position.set(2.77,1.1,-2.2);scene.add(hinge);let fridge=false;
use(box(.94,1.85,.04,new THREE.MeshStandardMaterial({transparent:true,opacity:.2,roughness:.05}),-.47,0,0,false,hinge),'Buzdolabını aç / kapat',()=>{fridge=!fridge;beep(120,.2)});
for(const [n,y] of [['su',1.45],['kola',.85]])for(let k=0;k<4;k++)use(food({name:n},scene,2+k*.2,y,-2.28),n+' al',()=>fridge?take(n,{name:n}):say('Önce buzdolabını aç.'));
// kasa
use(box(.45,.3,.35,mat('#25282d',.3,.6),.25,1.16,1),'Kasa',()=>{if(!paying)return say('Ödeme bekleyen yok.');const t=S.price[paying.want],note=Math.ceil((t+1)/50)*50,ch=note-t;
 if(paying.card===undefined)paying.card=Math.random()<.5;
 const opts=paying.card?[['Kartı okut',()=>finish(t)]]:[ch,ch+5,ch-5].filter(v=>v>=0).sort((a,b)=>a-b).map(v=>[v+' ₺ para üstü ver',()=>v===ch?finish(t):say('Para üstü yanlış, tekrar say.')]);
 menu(`Tutar ${t} ₺. ${paying.card?'Kartla ödeme.':'Alınan: '+note+' ₺'}`,opts)});
const dirt=[];function soil(){if(dirt.length>4)return;const o=mesh(new THREE.CircleGeometry(.18,10),mat('#4a3825',1),Math.random()*2-1,.012,Math.random()*.8-.6);o.rotation.x=-Math.PI/2;use(o,'Yeri sil',()=>{scene.remove(o);dirt.splice(dirt.indexOf(o),1);targets.splice(targets.indexOf(o),1);reach=1;beep(220,.3,'triangle')});dirt.push(o)}
const drops=new Float32Array(900);for(let i=0;i<900;i+=3){drops[i]=Math.random()*24-12;drops[i+1]=Math.random()*7;drops[i+2]=3.5+Math.random()*13}
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(drops,3));const rain=new THREE.Points(rg,new THREE.PointsMaterial({color:'#bcd4ea',size:.04}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
function shop(){menu('Fiyatlar ve yükseltmeler',[...Object.keys(PRICE).map(k=>[`${k}: ${S.price[k]} ₺ (+5, sınırda başa döner)`,()=>{S.price[k]=S.price[k]>=PRICE[k]*1.6?PRICE[k]-5:S.price[k]+5;save();shop()}]),
 ...[['toaster','Hızlı tost makinesi',600],['sign','Işıklı tabela (daha çok müşteri)',800]].filter(u=>!S.up[u[0]]).map(([k,n,p])=>[`${n}: ${p} ₺`,()=>{if(S.money<p)return say('Para yetmiyor.');S.money-=p;S.up[k]=1;save();shop()}])])}
function finish(t){soil();S.money+=t;S.sales+=t;cash();leave(paying);paying=null;close();save()}
function leave(c){c.state='git';c.path=[[-.2,2.5],[-.2,3.6],[0,5],[12,5]]}
function give(c){if(c.state!=='bekle')return;const ok=hand&&(c.want===hand.name||(hand.packed&&c.want===(hand.dish||(hand.sucuk?'sucuklu tost':'kaşarlı tost'))));if(!ok)return say('"Ben '+c.want+' istemiştim."');
 const good=!dirt.length&&(hand.name||hand.dish||(hand.cook>=6&&hand.cook<=11));S.rep=Math.max(0,Math.min(100,S.rep+(good?3:-5)));say(good?'"Eline sağlık usta!"':'"Abi bu tost olmamış sanki."');hold(null);c.state='ode';paying=c}
// kapı ve teslimat
const door=new THREE.Group();door.position.set(-1.1,0,3);scene.add(door);box(1.5,2.4,.05,new THREE.MeshStandardMaterial({transparent:true,opacity:.25,roughness:.05}),.75,1.2,0,false,door);
function order(k){const [n,p]=SUPPLY[k];if(S.money<p)return say('Para yetmiyor.');S.money-=p;S.cost+=p;close();say('Sipariş yolda.');
 S.pending=[...(S.pending||[]),k];save();deliver(k)}
function deliver(k){setTimeout(()=>{const b=box(.4,.35,.4,mat('#a98255',.9),2.4,.18,.3+Math.random()*.8);use(b,k+' kolisini depoya koy',()=>{S.depot[k]=(S.depot[k]||0)+SUPPLY[k][0];say('Depoya kondu. Depo rafından dükkâna taşı.');S.pending.splice(S.pending.indexOf(k),1);scene.remove(b);targets.splice(targets.indexOf(b),1);reach=1;save()});bell()},8000)}
// menüler
let paused=true;
function menu(title,opts){paused=true;document.exitPointerLock();const m=$('menu');m.hidden=false;m.replaceChildren(Object.assign(document.createElement('h3'),{textContent:title}),...[...opts,['Oyuna dön',close]].map(([t,f])=>Object.assign(document.createElement('button'),{textContent:t,onclick:f})))}
function close(){ambient();$('menu').hidden=true;paused=false;R.domElement.requestPointerLock()}
const Q=['Düşük','Orta','Yüksek'];
function pause(){menu('Mahalle Büfesi',[['Yeni oyun',()=>menu('Kayıt silinsin mi?',[['Evet, sil',()=>{reset();location.reload()}]])],
 ['Grafik: '+Q[S.quality],()=>{S.quality=(S.quality+1)%3;gfx();save();pause()}],
 ['Ses: %'+Math.round(S.volume*100),()=>{S.volume=S.volume>=1?0:S.volume+.25;save();pause()}],
 ['Fare hassasiyeti: '+S.sens,()=>{S.sens=S.sens>=2?.5:S.sens+.25;save();pause()}],
 ['FPS sınırı: '+(S.cap?30:60),()=>{S.cap=!S.cap;save();pause()}],
 ['Tam ekran',()=>document.documentElement.requestFullscreen()],
 ['Kontroller',()=>menu('WASD yürü, Shift koş, E veya sol tık etkileşim, Q elindekini at, T tedarik, B fiyat ve yükseltme, ESC menü',[['Geri',pause]])]])}
const keys={};let target=null;
onkeydown=e=>{keys[e.code]=1;if(paused)return;if(e.code==='KeyE')target?.act();if(e.code==='KeyQ'&&hand)hold(null);if(e.code==='KeyB')shop();if(e.code==='KeyT')menu('Toptancı',Object.entries(SUPPLY).map(([k,[n,p]])=>[`${n} ${k}: ${p} ₺ (stok ${S.stock[k]})`,()=>order(k)]))};
onkeyup=e=>keys[e.code]=0;
onmousedown=e=>{if(!paused&&e.button===0)target?.act()};
onmousemove=e=>{if(paused)return;cam.rotation.y-=e.movementX*.0022*S.sens;cam.rotation.x=Math.max(-1.3,Math.min(1.3,cam.rotation.x-e.movementY*.0022*S.sens))};
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&!paused)pause()};
const free=(x,z)=>!solids.some(([a,b,c,d])=>x>a-.25&&x<b+.25&&z>c-.25&&z<d+.25)&&Math.abs(x)<12&&z>-3&&z<9;
load();gfx();pause();(S.pending||[]).forEach(deliver);
const ray=new THREE.Raycaster(),clock=new THREE.Clock();let fps=60,saveT=0;ray.far=2.6;
const cat=new THREE.Group(),fur=mat('#c9752c',.95);cat.position.set(2,0,4.6);scene.add(cat);
mesh(new THREE.CapsuleGeometry(.11,.25,4,10),fur,0,.2,0,cat).rotation.z=Math.PI/2;mesh(new THREE.SphereGeometry(.11,12,10),fur,.26,.3,0,cat);
for(const z of [-.06,.06])mesh(new THREE.ConeGeometry(.04,.09,6),fur,.27,.42,z,cat);const tail=mesh(new THREE.CylinderGeometry(.02,.03,.35,6),fur,-.27,.36,0,cat);
const car=new THREE.Group();car.position.set(-30,0,15);scene.add(car);box(3,.6,1.4,mat('#d9d9d4',.25,.6),0,.5,0,false,car);box(1.5,.55,1.3,mat('#33495c',.1,.7),-.2,1.05,0,false,car);
for(const x of [-1,1])for(const z of [-.7,.7])mesh(new THREE.CylinderGeometry(.32,.32,.2,12),mat('#111'),x,.3,z,car).rotation.x=Math.PI/2;
let step=0,bird=5,meow=12;const pan=x=>Math.max(-1,Math.min(1,((x-cam.position.x)*Math.cos(cam.rotation.y))/5));
let last=0,shadowT=0,perfT=0;
R.setAnimationLoop(now=>{if(S.cap&&now-last<32)return;last=now;const dt=Math.min(clock.getDelta(),.05);
 if((shadowT+=dt)>.5){R.shadowMap.needsUpdate=true;shadowT=0}
 if(!paused&&(perfT+=dt)>3){perfT=0;const n=fps<(S.cap?25:40)?Math.max(.6,scale-.15):fps>(S.cap?29:55)?Math.min(1,scale+.1):scale;if(n!==scale){scale=n;gfx()}}fps+=(1/Math.max(dt,.001)-fps)*.05;
 if(!paused){const f=!!keys.KeyW-!!keys.KeyS,r=!!keys.KeyD-!!keys.KeyA,sp=(keys.ShiftLeft?3.6:2.1)*dt/(Math.hypot(f,r)||1),y=cam.rotation.y,p=cam.position;
  const nx=p.x+(-Math.sin(y)*f+Math.cos(y)*r)*sp,nz=p.z+(-Math.cos(y)*f-Math.sin(y)*r)*sp;if(free(nx,p.z))p.x=nx;if(free(p.x,nz))p.z=nz;
  S.time+=dt/45;if(S.time>=22){let waste=0;for(const k of ['ekmek','yesillik','doner','cigkofte','lavas']){const n=Math.floor(S.stock[k]*.25);S.stock[k]-=n;waste+=n}const profit=S.sales-S.cost-RENT;S.money-=RENT;menu(`Gün ${S.day} raporu: ciro ${S.sales} ₺, tedarik ${S.cost} ₺, kira ve faturalar ${RENT} ₺, net ${profit} ₺. Bayatlayan (fire): ${waste} porsiyon`,[]);S.day++;rain.visible=Math.random()<.35;S.time=8;S.sales=S.cost=0;save()}
  if(queue.length<3&&(next-=dt)<0){const c=makeCustomer(give);queue.push(c);bell();next=(S.up.sign?10:18)-S.rep/15+(rain.visible?6:0)}
  for(const k in brew)if(brew[k])brew[k]+=dt;
  let n=0;for(const c of [...queue]){walk(c,dt);
   if(c.state!=='git'&&c.state!=='ode'){const x=-.6+n*.75;if(!c.path.length&&Math.abs(c.g.position.x-x)>.15)c.path=[[x,2.1]];
    if(c.state==='gel'&&!c.path.length){c.state='bekle';if(S.price[c.want]>PRICE[c.want]*1.4){say('"Bu fiyata almam usta."');leave(c)}else {c.talk=3;say('"'+c.line+'"')}}
    if(c.state==='bekle'&&(c.wait-=dt)<0){S.rep=Math.max(0,S.rep-5);say('"Çok beklettin, sonra uğrarım."');leave(c)}}
   if(c.state!=='git')n++;
   else if(!c.path.length){c.g.traverse(o=>{const i=targets.indexOf(o);if(i>=0)targets.splice(i,1)});scene.remove(c.g);queue.splice(queue.indexOf(c),1)}}
  cust=queue.find(c=>c.state==='bekle')||null;
  if(toast){toast.item.cook+=dt*(S.up.toaster?1.4:1);const c=color(toast.item);toast.mesh.traverse(o=>{if(o.geometry?.parameters.height===.035)o.material.color.set(c)})}
  if((saveT+=dt)>5){save();saveT=0}if((msgT-=dt)<0)$('msg').hidden=true}
 if(!paused){const t=clock.elapsedTime;car.position.x+=dt*7;if(car.position.x>35){car.position.x=-45;chirp(90,60,2,-.8)}
  cat.position.x=Math.sin(t*.15)*5;cat.rotation.y=Math.cos(t*.15)>0?0:Math.PI;tail.rotation.z=.8+Math.sin(t*3)*.3;
  if((bird-=dt)<0){bird=4+Math.random()*9;if(!rain.visible&&S.time<19)for(let i=0;i<3;i++)setTimeout(()=>chirp(2600,3800,.09,.6),i*130)}
  if((meow-=dt)<0){meow=15+Math.random()*20;chirp(750,420,.6,pan(cat.position.x))}
  if((keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)&&(step-=dt)<0){step=keys.ShiftLeft?.3:.48;beep(70,.07,'triangle',.7)}}
 setRain(rain.visible&&!paused);
 if(rain.visible){for(let i=1;i<900;i+=3)drops[i]=(drops[i]-dt*8+7)%7;rg.attributes.position.needsUpdate=true}
 lid.rotation.z+=((toast?0:1.2)-lid.rotation.z)*dt*6;hinge.rotation.y+=((fridge?1.8:0)-hinge.rotation.y)*dt*5;
 const near=queue.some(c=>Math.hypot(c.g.position.x+.35,c.g.position.z-3)<1.6);door.rotation.y+=((near?-1.6:0)-door.rotation.y)*dt*5;
 reach=Math.max(0,reach-dt*3);const bob=(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)&&!paused?Math.sin(clock.elapsedTime*9)*.012:0;
 hands.forEach((h,i)=>h.position.set((i?1:-1)*.27,-.33+bob,-.45-(i?Math.sin(reach*Math.PI)*.18:0)));
 const d=(S.time-6)/16*Math.PI;sun.position.set(Math.cos(d)*12,Math.max(2,Math.sin(d)*14),10);sun.intensity=(rain.visible?.4:1)*.2+Math.max(0,Math.sin(d))*2.5;sun.color.setHSL(.09,.8,.65+Math.max(0,Math.sin(d))*.3);
 scene.background=(scene.background||new THREE.Color()).setHSL(.57,.5,.08+Math.max(0,Math.sin(d))*.65);lamp.intensity=S.time>18?10:3;
 ray.setFromCamera({x:0,y:0},cam);const hit=ray.intersectObjects(targets,false)[0];target=hit?.object.userData;
 $('tip').hidden=!target||paused;if(target)$('tip').textContent='E: '+target.label+(toast&&hit.object===plate?` (${toast.item.cook|0} sn, ideal 6-11)`:'');
 $('hud').textContent=`${S.money} ₺ | Gün ${S.day} | ${String(S.time|0).padStart(2,'0')}:${String(S.time%1*60|0).padStart(2,'0')} | İtibar ${S.rep} | ${fps|0} FPS${cust?.state==='bekle'?' | Sipariş: '+cust.want:''}${paying?' | Kasada ödeme al':''}`;
 R.render(scene,cam)});
