const COLORS={bubble:420,triple:240,beam:700,arc:1000,frost:760,seeker:880};
export class AudioEngine{
 constructor(settings){this.settings=settings;this.ctx=null;this.music=null;this.track='';this.voices=new Map();this.last={};this.active=0;this.duck=1;this.paused=false;this.voiceTimer=0;}
 async unlock(){try{if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();const c=this.ctx;this.bus=c.createGain();this.bus.gain.value=.22;this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-17;this.comp.knee.value=10;this.comp.ratio.value=5;this.comp.attack.value=.003;this.comp.release.value=.16;this.bus.connect(this.comp).connect(c.destination);this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}await this.ctx.resume();if(this.music&&this.settings.music&&!this.paused)this.music.play().catch(()=>{});}catch{}}
 setTrack(id){if(this.track===id){this.apply();return;}const old=this.music;this.track=id;this.music=new Audio(`audio/${id}.mp3`);this.music.loop=true;this.music.volume=0;this.music.preload='auto';if(old){let n=0;const f=setInterval(()=>{old.volume=Math.max(0,old.volume-.025);if(++n>12||old.volume<=0){old.pause();old.src='';clearInterval(f);}},35);}this.apply();}
 apply(){if(this.music){if(this.settings.music&&!this.paused){this.music.play().catch(()=>{});}else this.music.pause();}if(this.bus)this.bus.gain.setTargetAtTime(this.settings.sound?.22:0,this.ctx.currentTime,.03);}
 tick(dt){this.duck=Math.min(1,this.duck+dt*.65);if(this.music)this.music.volume+=(.34*this.duck-this.music.volume)*Math.min(1,dt*4);}
 pause(v){this.paused=v;this.apply();if(v)for(const a of this.voices.values())a.pause();}
 say(id){if(!this.settings.voice||this.paused)return;const now=performance.now();if(now-this.voiceTimer<1800)return;this.voiceTimer=now;for(const a of this.voices.values())a.pause();let a=this.voices.get(id);if(!a){a=new Audio(`audio/voice/${id}.mp3`);this.voices.set(id,a);}a.volume=.8;a.currentTime=0;a.play().catch(()=>{});this.duck=.25;}
 tone(freq,end,duration=.1,vol=.3,wave='sine',delay=0){if(!this.ctx||!this.settings.sound||this.active>22||this.paused)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();this.active++;o.type=wave;o.frequency.setValueAtTime(Math.max(20,freq),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(this.bus);o.start(t);o.stop(t+duration+.01);o.onended=()=>{this.active--;o.disconnect();g.disconnect();};}
 hiss(duration=.06,vol=.12,freq=2000){if(!this.ctx||!this.settings.sound||this.active>22||this.paused)return;const c=this.ctx,t=c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();this.active++;s.buffer=this.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f).connect(g).connect(this.bus);s.start(t,Math.random()*.5,duration);s.onended=()=>{this.active--;s.disconnect();f.disconnect();g.disconnect();};}
 effect(e){const now=performance.now(),k=e.type==='shot'?'shot-'+e.weapon:e.type;if(now-(this.last[k]||0)<(e.type==='hit'?75:e.type==='shot'?65:30))return;this.last[k]=now;
  if(e.type==='shot'){const v=e.companion?.09:.21,w=e.weapon;if(w==='bubble'){this.tone(330,720,.09,v);this.tone(125,70,.065,v*.42);}if(w==='triple'){this.tone(280,160,.115,v,'triangle');this.tone(420,260,.10,v*.5,'sine',.012);this.hiss(.026,v*.6,2300);}if(w==='beam'){this.tone(700,100,.085,v,'triangle');this.hiss(.11,v*.5,3000);}if(w==='arc'){this.hiss(.075,v,1800);this.tone(1250,660,.085,v*.35);}if(w==='frost'){this.hiss(.095,v*.7,3400);this.tone(760,980,.04,v*.25);}if(w==='seeker'){this.tone(880,1320,.09,v*.45);this.tone(150,80,.12,v,'triangle');}}
  if(e.type==='hit')this.tone(470+Math.random()*160,210,.055,.085);
  if(e.type==='armor')this.tone(1500,630,.065,.09,'triangle');
  if(e.type==='pop'){this.tone(240,70,.15,.24);this.hiss(.085,.1,1400);}
  if(e.type==='dash'){this.hiss(.15,.23,2200);this.tone(200,600,.13,.17);}
  if(['pickup','key'].includes(e.type)){[523,659,784].forEach((f,i)=>this.tone(f,f*1.03,.17,.23,'sine',i*.065));}
  if(e.type==='damage'){this.hiss(.2,.35,700);this.tone(160,65,.24,.42,'triangle');}
  if(e.type==='node-break'||e.type==='ground-hit'){this.tone(160,45,.28,.35);this.hiss(.19,.23,1000);}
  if(e.type==='team'){this.say('sister-power');[392,494,587,784].forEach((f,i)=>this.tone(f,f,.3,.3,'triangle',i*.06));}
  if(e.type==='boss-intro'){this.say('boss-incoming');this.setTrack('boss');this.tone(140,55,.8,.28,'triangle');}
  if(e.type==='victory'){this.say('mission-complete');[523,659,784,1046].forEach((f,i)=>this.tone(f,f,.45,.3,'triangle',i*.13));}
  if(e.type==='defeat'){this.tone(330,110,.5,.4,'triangle');}
  if(e.type==='swap')this.tone(520,920,.1,.14);
 }
}
