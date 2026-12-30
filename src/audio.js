import {S} from './state.js';
let ctx;
export function beep(f=440,d=.12,type='sine',v=1){ctx??=new AudioContext();const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.2*S.volume*v+.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+d)}
export const bell=()=>{beep(1320,.5);setTimeout(()=>beep(1050,.7),120)};
export const cash=()=>{beep(900,.08,'square');setTimeout(()=>beep(1500,.2,'triangle'),90)};
let rainGain;
export function ambient(){if(rainGain)return;ctx??=new AudioContext();const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const loop=(type,f,v)=>{const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;s.loop=true;fl.type=type;fl.frequency.value=f;g.gain.value=v;s.connect(fl).connect(g).connect(ctx.destination);s.start();return g};
 loop('lowpass',220,.05*S.volume);rainGain=loop('highpass',2500,0);const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=55;g.gain.value=.012*S.volume;o.connect(g).connect(ctx.destination);o.start()}
export const setRain=on=>rainGain&&(rainGain.gain.value=on?.07*S.volume:0);
export function chirp(f,to,d,pan=0){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner(),t=ctx.currentTime;p.pan.value=pan;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.08*S.volume+.0001,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(p).connect(ctx.destination);o.start();o.stop(t+d)}
