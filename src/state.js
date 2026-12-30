const KEY='mahalle-bufesi';
const fresh=()=>({money:500,day:1,time:8,rep:50,sales:0,cost:0,sens:1,quality:1,volume:.5,stock:{ekmek:12,kasar:10,sucuk:8,su:12,kola:9}});
export let S=fresh();
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d)S={...fresh(),...d};return !!d}catch{return false}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){console.warn(e)}}
export function reset(){S=fresh();save()}
export const PRICE={'kaşarlı tost':60,'sucuklu tost':85,su:10,kola:35};
export const SUPPLY={ekmek:[10,50],kasar:[10,120],sucuk:[8,160],su:[12,48],kola:[9,135]};
export const RENT=150;
