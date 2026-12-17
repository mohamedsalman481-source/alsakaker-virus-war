import {TAU,clamp} from './math.js';
import {weaponById} from './data.js';
export class Effects{
 constructor(){this.items=[];this.flashes=[];this.shake=0;this.red=0;this.time=0;this.cache=new Map();}
 clear(){this.items=[];this.flashes=[];this.shake=0;this.red=0;}
 glow(color){if(this.cache.has(color))return this.cache.get(color);const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffffdd');g.addColorStop(.15,color+'b0');g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(0,0,64,64);this.cache.set(color,c);return c;}
 particle(x,y,color,n=10,speed=130,life=.45){for(let i=0;i<n;i++){if(this.items.length>700)break;const a=Math.random()*TAU,v=speed*(.3+Math.random()*.7);this.items.push({kind:i%3?'spark':'ring',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,size:2+Math.random()*4,life:life*(.6+Math.random()*.6),max:life});}}
 event(e,reduced=false){const color=e.color||weaponById(e.weapon||'bubble').color;
 if(e.type==='shot'){this.flashes.push({x:e.x,y:e.y,angle:e.angle,life:.078,max:.078,color,weapon:e.weapon,companion:e.companion,tier:e.tier});return;}
 if(e.type==='beam')this.items.push({...e,kind:'beam',color:'#55eeff',life:.16,max:.16});
 if(e.type==='arc')this.items.push({...e,kind:'arc',color:'#d39aff',life:.17,max:.17,offset:Math.random()*100});
 if(e.type==='hit'||e.type==='armor'){this.particle(e.x,e.y,e.type==='armor'?'#c6f5ff':color,reduced?3:7,160,.23);this.items.push({kind:'ring',x:e.x,y:e.y,vx:0,vy:0,color,size:2,life:.18,max:.18});}
 if(e.type==='pop'){this.particle(e.x,e.y,color,reduced?7:19,e.r*5,.55);this.items.push({kind:'burst',x:e.x,y:e.y,color,size:e.r,life:.33,max:.33});if(e.coins)this.items.push({kind:'text',text:`+${e.coins}`,x:e.x,y:e.y,vx:0,vy:-48,color:'#ffe478',life:.85,max:.85});this.shake=Math.max(this.shake,reduced?0:1.6);}
 if(['node-break','ground-hit','boss-defeated'].includes(e.type)){this.particle(e.x,e.y,color,e.type==='boss-defeated'?75:26,290,.85);this.items.push({kind:'burst',x:e.x,y:e.y,color,size:e.r||90,life:.65,max:.65});this.shake=Math.max(this.shake,reduced?0:e.type==='boss-defeated'?14:5);}
 if(e.type==='damage'){this.red=.25;this.shake=reduced?0:9;this.particle(e.x,e.y,'#ff6c8b',15,260,.4);}
 if(e.type==='dash'){this.particle(e.x,e.y-40,'#adfff3',16,240,.32);this.items.push({kind:'ring',x:e.x,y:e.y-50,color:'#7affec',size:15,life:.3,max:.3,vx:0,vy:0});}
 if(e.type==='pickup'||e.type==='key'||e.type==='combo'){this.items.push({kind:'text',text:e.type==='combo'?`${e.combo} COMBO!`:e.type==='key'?'CORE KEY!':e.kind.toUpperCase()+'!',x:e.x,y:e.y,vx:0,vy:-65,color:'#fff3a1',life:1.1,max:1.1});}
 }
 step(dt){this.time+=dt;this.shake*=Math.exp(-dt*14);this.red=Math.max(0,this.red-dt);for(const i of this.items){i.life-=dt;if(i.vx!==undefined){i.x+=i.vx*dt;i.y+=i.vy*dt;if(i.kind==='spark')i.vy+=dt*160;}}for(const f of this.flashes)f.life-=dt;this.items=this.items.filter(i=>i.life>0);this.flashes=this.flashes.filter(i=>i.life>0);}
 draw(ctx){for(const i of this.items){const a=clamp(i.life/i.max,0,1),p=1-a;ctx.globalAlpha=a;
  if(i.kind==='spark'){ctx.strokeStyle=i.color;ctx.lineWidth=i.size;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(i.x,i.y);ctx.lineTo(i.x-i.vx*.025,i.y-i.vy*.025);ctx.stroke();}
  else if(i.kind==='ring'||i.kind==='burst'){ctx.strokeStyle=i.color;ctx.lineWidth=i.kind==='burst'?4:2;ctx.beginPath();ctx.arc(i.x,i.y,Math.max(1,i.size*(1+p*2.3)),0,TAU);ctx.stroke();if(i.kind==='burst'){ctx.globalCompositeOperation='lighter';ctx.drawImage(this.glow(i.color),i.x-i.size*2,i.y-i.size*2,i.size*4,i.size*4);ctx.globalCompositeOperation='source-over';}}
  else if(i.kind==='text'){ctx.font='900 23px system-ui';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#213249';ctx.strokeText(i.text,i.x,i.y);ctx.fillStyle=i.color;ctx.fillText(i.text,i.x,i.y);}
  else if(i.kind==='beam'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=i.color;ctx.lineWidth=i.width*3*a;ctx.globalAlpha=a*.25;line(ctx,i.x,i.y,i.ex,i.ey);ctx.globalAlpha=a;ctx.lineWidth=i.width;line(ctx,i.x,i.y,i.ex,i.ey);ctx.strokeStyle='white';ctx.lineWidth=Math.max(1,i.width*.36);line(ctx,i.x,i.y,i.ex,i.ey);ctx.restore();}
  else if(i.kind==='arc'){ctx.save();ctx.globalCompositeOperation='lighter';for(let pass=0;pass<2;pass++){ctx.beginPath();ctx.moveTo(...i.points[0]);for(let k=1;k<i.points.length;k++){const f=i.points[k-1],t=i.points[k];for(let j=1;j<=9;j++){const q=j/9,off=j===9?0:Math.sin(j*12+k*7+this.time*70)*13;ctx.lineTo(f[0]+(t[0]-f[0])*q+off,f[1]+(t[1]-f[1])*q+off*.3);}}ctx.strokeStyle=pass?'#fff':i.color;ctx.lineWidth=pass?2:9;ctx.globalAlpha=a*(pass?1:.45);ctx.stroke();}ctx.restore();}
 }ctx.globalAlpha=1;}
 muzzle(ctx,m,weapon,companion=false){const f=this.flashes.findLast(x=>x.companion===companion&&x.weapon===weapon);if(!f)return;const a=f.life/f.max,color=weaponById(weapon).color;ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.angle+Math.PI/2);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.7;ctx.drawImage(this.glow(color),-43,-50,86,86);ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,-9,10+f.tier*2,24*a+7,0,0,TAU);ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.ellipse(0,-5,4,17*a+3,0,0,TAU);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.globalAlpha=a*.8;ctx.beginPath();ctx.ellipse(0,0,8+(1-a)*20,3+(1-a)*7,0,0,TAU);ctx.stroke();ctx.restore();}
}
export function line(c,x,y,ex,ey){c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();}
