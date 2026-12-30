import * as THREE from 'three';
import {scene,mesh,mat,use} from './world.js';
import {PRICE} from './state.js';
const pick=a=>a[Math.random()*a.length|0];
const HELLO=['Usta, bir {} alabilir miyim?','Kolay gelsin, bir {} alacağım.','Abi bana bir {} versene.','Hayırlı işler, {} rica edeyim.'];
export function makeCustomer(act){
 const g=new THREE.Group(),skin=mat(pick(['#e7b694','#c68d68','#f0c6a5']),.6),shirt=mat(pick(['#335c81','#8c3b3b','#4f6b45','#6b4f7a','#d2a03c']),.85),dark=mat(pick(['#222','#4a2d18','#8a8a8a']),.9);
 const cap=(r,l,m,x,y,z,p=g)=>mesh(new THREE.CapsuleGeometry(r,l,6,12),m,x,y,z,p);
 const limb=(x,y,m,r,l,end,em)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);cap(r,l/2-r,m,0,-l/4,0,p);const low=new THREE.Group();low.position.y=-l/2;p.add(low);cap(r*.85,l/2-r,m,0,-l/4,0,low);mesh(end,em,0,-l/2-.03,end.type==='BoxGeometry'?.05:0,low);p.low=low;return p};
 const legs=[-.12,.12].map(x=>limb(x,.85,mat(pick(['#2b2f3a','#4a4035','#31507a'])),.085,.78,new THREE.BoxGeometry(.13,.08,.24),dark));
 const arms=[-.32,.32].map(x=>limb(x,1.38,shirt,.06,.6,new THREE.SphereGeometry(.05,10,8),skin));
 cap(.22,.35,shirt,0,1.15,0);
 const head=mesh(new THREE.SphereGeometry(.17,20,16),skin,0,1.65,0);
 mesh(new THREE.SphereGeometry(.18,20,10,0,7,0,pick([1.1,1.5,1.8])),dark,0,.015,-.01,head);
 for(const x of [-.06,.06])mesh(new THREE.SphereGeometry(.02),mat('#181818',.2),x,.01,.158,head);
 mesh(new THREE.SphereGeometry(.028),skin,0,-.035,.17,head);
 cap(.055,.08,skin,0,1.48,0);
 const mouth=mesh(new THREE.BoxGeometry(.065,.012,.01),mat('#7a2e2a'),0,-.075,.155,head);
 for(const x of [-.06,.06])mesh(new THREE.BoxGeometry(.06,.012,.012),dark,x,.05,.162,head);
 const style=Math.random();if(style<.25)mesh(new THREE.SphereGeometry(.08,12,10),dark,0,.14,-.11,head);else if(style<.45){mesh(new THREE.CylinderGeometry(.175,.185,.07,16),shirt,0,.13,0,head);mesh(new THREE.BoxGeometry(.18,.02,.12),shirt,0,.11,.19,head)}
 g.scale.setScalar(.92+Math.random()*.16);g.position.set(-9,0,5);scene.add(g);
 const want=pick(Object.keys(PRICE));
 const c={g,legs,arms,head,mouth,talk:0,want,state:'gel',wait:80+Math.random()*50,line:pick(HELLO).replace('{}',want),path:[[.0,5],[-.2,3.6],[-.6,2]],speed:1.1+Math.random()*.5,t:0};
 g.traverse(o=>{if(o.isMesh)use(o,'Müşteri: '+want+' (ver)',()=>act(c))});
 return c}
export function walk(c,dt){const p=c.path[0];c.t+=dt;
 let move=0;
 if(p){const dx=p[0]-c.g.position.x,dz=p[1]-c.g.position.z,d=Math.hypot(dx,dz);if(d<.08)c.path.shift();else{move=1;const s=Math.min(d,c.speed*dt);c.g.position.x+=dx/d*s;c.g.position.z+=dz/d*s;c.g.rotation.y=Math.atan2(dx,dz)}}
 else if(c.state!=='git')c.g.rotation.y=Math.PI;
 const a=move*Math.sin(c.t*7)*.6;c.legs[0].rotation.x=a;c.legs[1].rotation.x=-a;c.arms[0].rotation.x=-a*.7;c.arms[1].rotation.x=a*.7;c.head.rotation.y=move?0:Math.sin(c.t*.8)*.25;
 c.legs.forEach((l,i)=>l.low.rotation.x=move*Math.max(0,Math.sin(c.t*7+(i?0:Math.PI)+1.6))*.9);
 c.talk=Math.max(0,c.talk-dt);c.mouth.scale.y=c.talk?1+Math.abs(Math.sin(c.t*14))*3:1;
 c.arms.forEach(a=>a.low.rotation.x=-.2-move*.3);if(c.talk&&!move){c.arms[1].rotation.x=-.6;c.arms[1].low.rotation.x=-1.2+Math.sin(c.t*6)*.3}
 c.g.position.y=move?Math.abs(Math.sin(c.t*7))*.03:Math.sin(c.t*2)*.004}
