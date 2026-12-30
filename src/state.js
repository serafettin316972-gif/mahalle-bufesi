const KEY='mahalle-bufesi';
export const PRICE={'kaşarlı tost':60,'sucuklu tost':85,su:10,kola:35,'döner dürüm':120,'çiğköfte dürüm':70,çay:15,kahve:40};
const fresh=()=>({money:500,day:1,time:8,rep:50,sales:0,cost:0,sens:1,quality:1,volume:.5,stock:{ekmek:12,kasar:10,sucuk:8,su:12,kola:9,lavas:10,doner:8,cigkofte:8,yesillik:16,cay:20,kahve:12},depot:{},price:{...PRICE},up:{}});
export let S=fresh();
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d){const n=fresh();S={...n,...d,stock:{...n.stock,...d.stock},price:{...n.price,...d.price},depot:{...d.depot}}}return !!d}catch{return false}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){console.warn(e)}}
export function reset(){S=fresh();save()}
export const SUPPLY={ekmek:[10,50],kasar:[10,120],sucuk:[8,160],su:[12,48],kola:[9,135],lavas:[10,60],doner:[8,320],cigkofte:[8,160],yesillik:[16,60],cay:[20,60],kahve:[12,120]};
export const RENT=150;
