import {S} from './state.js';
let ctx;
export function beep(f=440,d=.12,type='sine',v=1){ctx??=new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.2*S.volume*v+.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+d)}
export const bell=()=>{beep(1320,.5);setTimeout(()=>beep(1050,.7),120)};
export const cash=()=>{beep(900,.08,'square');setTimeout(()=>beep(1500,.2,'triangle'),90)};
