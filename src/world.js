import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const scene=new THREE.Scene(), solids=[], targets=[];
function tex(base,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);draw(g);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t}
const noise=g=>{for(let i=0;i<5000;i++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},0,.05)`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}};
const grid=(n)=>g=>{noise(g);g.strokeStyle='#0004';g.lineWidth=3;for(let i=0;i<=256;i+=256/n){g.strokeRect(i,0,0,256);g.strokeRect(0,i,256,0)}};
export const mat=(color,roughness=.7,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
const wood=mat('#fff',.55,0,{map:tex('#8a5a32',g=>{for(let i=0;i<90;i++){g.fillStyle='#3b200f33';g.fillRect(0,Math.random()*256,256,1+Math.random()*3)}})});
const steel=mat('#c5cbd0',.25,.9);
export function mesh(geo,m,x,y,z,parent=scene){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
export function box(w,h,d,m,x,y,z,solid,parent){const o=mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);if(solid)solids.push([x-w/2,x+w/2,z-d/2,z+d/2]);return o}
export function use(o,label,act){o.userData={label,act};targets.push(o);return o}
export function sign(text,w,h,x,y,z,bg='#a8231d',ry=0){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,c.height);g.fillStyle='#fff4d6';g.font=`bold ${Math.min(c.height*.6,60)}px Georgia`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,c.height/2,490);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const o=mesh(new THREE.PlaneGeometry(w,h),mat('#fff',.6,0,{map:t}),x,y,z);o.rotation.y=ry;return o}
export const lamp=new THREE.PointLight('#ffd9a0',8,9);
export function build(){
 // büfe: x -3..3, z -3..3, ön cephe z=3
 box(6,.1,6,mat('#fff',.3,0,{map:tex('#c9bda8',grid(4),3,3)}),0,-.05,0);
 const wall=mat('#fff',.9,0,{map:tex('#e4d3ad',noise,2,1)});
 box(.2,3,6,wall,-3,1.5,0,true);box(.2,3,6,wall,3,1.5,0,true);box(6,3,.2,wall,0,1.5,-3,true);
 box(1.8,1,.2,wall,-2,.5,3,true);box(2.6,1,.2,wall,1.7,.5,3,true);box(6,.5,.2,wall,0,2.75,3);box(6,.1,6,wall,0,3.05,0);
 const glass=new THREE.MeshPhysicalMaterial({transparent:true,opacity:.15,roughness:.03,metalness:.2});
 for(const [w,x] of [[1.8,-2],[2.6,1.7]]){box(w,1.5,.03,glass,x,1.75,3).castShadow=false;box(w,.07,.12,steel,x,1.03,3)}
 sign('MAHALLE BÜFESİ',5,.6,0,2.8,3.12);
 lamp.position.set(0,2.6,0);scene.add(lamp);
 // tezgâhlar
 box(3.4,.95,.7,wood,-1,.48,1,true);box(3.5,.06,.8,steel,-1,.98,1);
 box(.7,.9,3,wood,-2.55,.45,-1.1,true);box(.75,.05,3.05,steel,-2.55,.93,-1.1);
 // raflar ve paketli ürünler
 for(let r=0;r<4;r++){box(3,.05,.4,wood,-1.2,.6+r*.55,-2.72);for(let i=0;i<14;i++)box(.14,.25,.14,mat(`hsl(${(i+r)%5*72},65%,45%)`,.35),-2.55+i*.2,.76+r*.55,-2.72)}
 sign('Fiyat: Tost 60 ₺  Sucuklu 85 ₺  Su 10 ₺  Kola 35 ₺',2.6,.3,-1.2,2.75,-2.88,'#14352e');
 // sokak
 box(40,.1,7,mat('#fff',.95,0,{map:tex('#8d8a84',grid(8),20,4)}),0,-.11,6.5);
 box(40,.1,8,mat('#fff',.85,0,{map:tex('#34363a',noise,10,2)}),0,-.2,14);
 const glow=mat('#9fc3d6',.1,.6);
 for(let i=-3;i<=3;i++){const x=i*5.6,h=7+(i*i)%4;box(5.2,h,3,mat(['#d8a177','#b9c4a8','#e3d2a6','#c98f86'][(i+8)%4],.9),x,h/2,20);
  for(let y=3.4;y<h;y+=2)for(const dx of [-1.4,1.4]){box(1,1.2,.05,glow,x+dx,y,18.48);box(1.5,.1,.6,wall,x+dx,y-.7,18.2);box(1.5,.5,.04,mat('#222',.5,.7),x+dx,y-.4,17.9)}
  sign(['MARKET','BERBER','FIRIN','ECZANE','ÇAY OCAĞI','MANAV','TERZİ'][i+3],3.5,.6,x,2,18.45,'#1d4e73',Math.PI)}
 for(const x of [-9,7]){box(.18,6,.18,mat('#555',.6,.5),x,3,9.6);mesh(new THREE.SphereGeometry(.2),mat('#fff',.4,0,{emissive:'#ffcf7a'}),x,6,9.6)}
 for(const y of [5.4,5.7])box(30,.015,.015,mat('#111'),0,y,9.6);
 for(const [x,c] of [[-6,'#b32d2d'],[5,'#2d5b8f']]){const p=mat(c,.2,.6);box(3,.6,1.4,p,x,.45,11);box(1.6,.6,1.3,glow,x-.2,1,11);for(const dx of [-1,1])for(const dz of [-.7,.7])mesh(new THREE.CylinderGeometry(.32,.32,.2,16),mat('#111'),x+dx,.2,11+dz).rotation.x=Math.PI/2}
}
// aynı malzemeli sabit nesneleri tek çizim çağrısında birleştir
export function merge(){const by=new Map();for(const o of [...scene.children]){const m=o.material;if(!o.isMesh||m.transparent)continue;const k=[m.color.getHex(),m.roughness,m.metalness,m.map?.uuid,m.emissive.getHex()].join();if(!by.has(k))by.set(k,{m,g:[]});o.updateMatrix();by.get(k).g.push(o.geometry.clone().applyMatrix4(o.matrix));scene.remove(o)}
 for(const {m,g} of by.values()){const o=new THREE.Mesh(mergeGeometries(g),m);o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;scene.add(o)}}
