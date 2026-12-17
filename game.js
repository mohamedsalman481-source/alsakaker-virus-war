import {STAGES,ENEMIES,BOSS_TYPES,weaponById,stageByLevel} from './data.js';
import {clamp,lerp,random,distance,segmentDistance,angleToward,muzzlePose} from './math.js';

export class Game{
 constructor(options={}){
  this.W=options.W||1800;this.H=options.H||1000;this.portrait=this.W/this.H<1.05;
  this.stage=stageByLevel(options.level||1);this.training=!!options.training;this.expert=options.difficulty==='expert';
  this.hero=options.hero||'layla';this.outfit=options.outfit||'original';this.loadout=(options.loadout||['bubble','triple']).slice(0,2);if(!this.loadout.length)this.loadout=['bubble'];
  this.tiers={bubble:1,triple:1,beam:1,arc:1,frost:1,seeker:1,...options.tiers};this.slot=0;this.autoFire=options.autoFire!==false;
  this.rng=random(this.stage.seed+(this.expert?7721:0));this.uid=1;this.mode='playing';this.elapsed=0;this.spawnClock=1.5;this.wave=-1;this.keys=0;this.keyDone=[false,false,false];this.keyNext=0;this.carrierFlags=[false,false,false];
  this.enemies=[];this.bullets=[];this.hazards=[];this.dangers=[];this.pickups=[];this.events=[];this.boss=null;
  this.coins=0;this.score=0;this.kills=0;this.combo=0;this.comboBest=0;this.comboClock=0;this.charge=45;this.teamTime=0;this.teamClock=0;this.shootClock=.3;this.swapClock=0;this.hitStop=0;this.checkpointDone=false;this.supplyClock=0;
  this.stats={dashes:0,teams:0,shields:0,swarms:0,cloakers:0,anchors:0,mimics:0,shots:0,hits:0,damage:0,leaks:0,weapons:new Set()};
  this.player={x:this.W*.5,y:this.H*.89,vx:0,walk:0,facing:1,aim:-Math.PI/2,recoil:0,recoilV:0,hp:5,maxHp:5,invulnerable:1.2,dash:0,dashCooldown:0,dashDir:1,speed:this.W*.78,shield:0,chilled:0,rapid:0};
  if(options.resume)this.restore(options.resume);
  if(this.training){this.elapsed=0;this.player.hp=5;this.charge=100;this.spawnClock=.2;}
 }
 get ground(){return this.H*.89;}
 get weapon(){return weaponById(this.loadout[this.slot]||'bubble');}
 get tier(){return clamp(this.tiers[this.weapon.id]||1,1,3);}
 get ratio(){return clamp(this.elapsed/this.stage.duration,0,1);}
 get difficulty(){return (1+(this.stage.level-1)*.034)*(this.expert?1.2:1);}
 get enemyLimit(){return (this.portrait?13:24)+(this.expert?2:0);}
 emit(type,detail={}){this.events.push({type,...detail});if(this.events.length>450)this.events.splice(0,150);}
 drain(){const e=this.events;this.events=[];return e;}
 next(){return this.rng.next();}
 choose(a){return a[Math.floor(this.next()*a.length)];}
 restore(s){
  if(s.level!==this.stage.level||!Number.isFinite(s.elapsed))return;
  this.elapsed=clamp(s.elapsed,0,this.stage.duration);this.coins=clamp(s.coins||0,0,100000);this.score=clamp(s.score||0,0,1e8);this.kills=clamp(s.kills||0,0,10000);this.charge=clamp(s.charge||60,0,100);this.keys=clamp(s.keys||0,0,3);this.keyDone=[0,1,2].map(i=>!!s.keyDone?.[i]);this.carrierFlags=[...this.keyDone];
  this.checkpointDone=!!s.bossStart||this.elapsed>=this.stage.checkpoint;this.player.hp=clamp(s.hp||5,3,5);if(s.rng)this.rng.state=s.rng;
  if(s.stats){for(const k of Object.keys(this.stats))if(k!=='weapons'&&Number.isFinite(s.stats[k]))this.stats[k]=clamp(s.stats[k],0,1e6);this.stats.weapons=new Set((s.stats.weapons||[]).filter(v=>typeof v==='string'));}
  this.comboBest=s.comboBest||0;this.spawnClock=1.5;
  if(s.bossStart){this.elapsed=this.stage.bossAt;this.spawnBoss(false);this.player.invulnerable=2;this.charge=100;}
 }
 snapshot(bossStart=false){return {version:1,level:this.stage.level,elapsed:this.elapsed,coins:this.coins,score:this.score,kills:this.kills,charge:this.charge,hp:Math.max(3,this.player.hp),keys:this.keys,keyDone:[...this.keyDone],rng:this.rng.state,comboBest:this.comboBest,bossStart,stats:{...this.stats,weapons:[...this.stats.weapons]}};}
 resize(W,H){
  const rx=W/this.W,ry=H/this.H;this.W=W;this.H=H;this.portrait=W/H<1.05;
  for(const e of [...this.enemies,...this.bullets,...this.hazards,...this.pickups,...this.dangers]){e.x*=rx;e.y*=ry;if(e.px!==undefined)e.px*=rx;if(e.py!==undefined)e.py*=ry;if(e.vx)e.vx*=rx;if(e.vy)e.vy*=ry;if(e.baseX!==undefined)e.baseX*=rx;if(e.targetX!==undefined)e.targetX*=rx;}
  this.player.x*=rx;this.player.y=this.ground;this.player.speed=W*.78;
  if(this.boss){this.boss.x*=rx;this.boss.y*=ry;this.updateBossNodes();}
 }
 dash(dir=0){
  const p=this.player;if(this.mode!=='playing'||p.dashCooldown>0)return false;
  p.dashDir=dir||Math.sign(p.vx)||p.facing||1;p.dash=.24;p.dashCooldown=3.5;p.invulnerable=Math.max(p.invulnerable,.3);this.stats.dashes++;this.emit('dash',{x:p.x,y:p.y,dir:p.dashDir});return true;
 }
 team(){if(this.mode!=='playing'||this.charge<100||this.teamTime>0)return false;this.charge=0;this.teamTime=8;this.teamClock=0;this.stats.teams++;this.emit('team',{x:this.player.x,y:this.player.y});return true;}
 swap(){if(this.swapClock>0||this.loadout.length<2)return false;this.slot=(this.slot+1)%this.loadout.length;this.swapClock=.4;this.shootClock=Math.min(this.shootClock,.08);this.emit('swap',{weapon:this.weapon.id});return true;}
 setTrainingWeapon(id){if(!this.training||!['bubble','triple','beam','arc','frost','seeker'].includes(id))return;this.loadout=[id];this.slot=0;this.shootClock=.1;this.player.recoil=0;this.emit('swap',{weapon:id});}
 step(dt,input={}){
  if(this.mode!=='playing')return;dt=clamp(dt,0,.05);const p=this.player;
  if(this.hitStop>0){this.hitStop-=dt;return;}
  this.elapsed+=dt;this.swapClock=Math.max(0,this.swapClock-dt);this.comboClock-=dt;if(this.comboClock<=0)this.combo=0;
  for(const k of ['invulnerable','dashCooldown','shield','chilled','rapid'])p[k]=Math.max(0,p[k]-dt);
  this.teamTime=Math.max(0,this.teamTime-dt);
  let dir=clamp(input.dir||0,-1,1),target=input.targetX;
  if(Number.isFinite(target)){const dx=clamp(target,28,this.W-28)-p.x;dir=clamp(dx/(p.speed*.09),-1,1);}
  if(p.dash>0){p.dash=Math.max(0,p.dash-dt);p.vx=p.dashDir*this.W*1.05;}else p.vx=lerp(p.vx,dir*p.speed,1-Math.exp(-dt*20));
  p.x=clamp(p.x+p.vx*dt,26,this.W-26);p.y=this.ground;if(Math.abs(p.vx)>p.speed*.08)p.facing=Math.sign(p.vx);p.walk+=dt*(2+Math.abs(p.vx)/p.speed*16);
  p.recoilV+=(-p.recoil*135-p.recoilV*17)*dt;p.recoil=clamp(p.recoil+p.recoilV*dt,-1,13);
  const aim=this.aimTarget();let desired=-Math.PI/2;if(aim){const dx=aim.x-p.x,dy=aim.y-(p.y-90);desired=-Math.PI/2+clamp(Math.atan2(dx,-dy),-.22,.22);}p.aim=lerp(p.aim,desired,1-Math.exp(-dt*18));
  this.shootClock-=dt;if((this.autoFire||input.fire)&&this.shootClock<=0){this.fire();this.shootClock+=this.weapon.interval*(1-(this.tier-1)*.085)*(p.chilled>0?1.26:1)*(p.rapid>0?.69:1);}
  if(this.teamTime>0){this.teamClock-=dt;if(this.teamClock<=0){this.teamClock=.135;this.fireCompanion();}}
  if(this.training){this.charge=100;if(this.enemies.length<9){this.spawnClock-=dt;if(this.spawnClock<=0){this.spawnClock=.65;this.spawnEnemy(this.choose(['drifter','splitter','shield','spitter','anchor','swarm']),{training:true});}}}
  else this.director(dt);
  for(const e of this.enemies)this.updateEnemy(e,dt);
  if(this.boss)this.updateBoss(dt);
  for(const b of this.bullets)this.updateBullet(b,dt);
  for(const h of this.hazards)this.updateHazard(h,dt);
  for(const d of this.dangers)this.updateDanger(d,dt);
  for(const q of this.pickups)this.updatePickup(q,dt);
  this.enemies=this.enemies.filter(e=>!e.dead);this.bullets=this.bullets.filter(e=>!e.dead);this.hazards=this.hazards.filter(e=>!e.dead);this.dangers=this.dangers.filter(e=>!e.dead);this.pickups=this.pickups.filter(e=>!e.dead);
  if(this.training){p.hp=5;return;}
  if(this.mode==='playing'&&!this.stage.boss&&this.elapsed>=this.stage.duration&&this.stage.level!==18&&this.enemies.length===0)this.win();
  if(this.mode==='playing'&&this.stage.level===18&&this.elapsed>=this.stage.duration&&this.keys===3&&this.enemies.length===0)this.win();
 }
 aimTarget(){const p=this.player;let best=null,score=1e9;for(const t of this.targets()){if(t.y>p.y-75)continue;const dx=Math.abs(t.x-p.x);if(dx>this.W*.17)continue;const s=dx+(p.y-t.y)*.045;if(s<score){score=s;best=t;}}return best;}
 targets(){
  const out=this.enemies.filter(e=>!e.dead&&e.age>0).map(e=>({id:e.id,x:e.x,y:e.y,r:e.r,enemy:e}));
  if(this.boss&&!this.boss.dead){const b=this.boss;for(const n of b.nodes)if(n.hp>0)out.push({id:n.id,x:n.x,y:n.y,r:n.r,node:n,boss:b});if(b.exposed>0&&!b.nodes.some(n=>n.hp>0))out.push({id:b.id,x:b.cx,y:b.cy,r:b.coreR,boss:b,core:true});}
  return out;
 }
 fire(){
  const w=this.weapon,tier=this.tier,p=this.player,m=muzzlePose(p,this.H);this.stats.shots++;this.stats.weapons.add(w.id);p.recoilV+=w.recoil*7.5;
  this.emit('shot',{weapon:w.id,tier,x:m.x,y:m.y,angle:m.angle,companion:false,recoil:w.recoil});
  const mul=1+(tier-1)*.17;
  if(w.id==='beam'){
   const ex=m.x+Math.cos(m.angle)*this.H,ey=m.y+Math.sin(m.angle)*this.H;
   const hits=this.targets().filter(t=>segmentDistance(t.x,t.y,m.x,m.y,ex,ey)<t.r+8+tier*2).sort((a,b)=>distance(a,m)-distance(b,m)).slice(0,2+tier);
   for(const hit of hits)this.hitTarget(hit,w.damage*mul,'beam');
   this.emit('beam',{x:m.x,y:m.y,ex,ey,width:7+tier*2,tier,weapon:'beam'});return;
  }
  if(w.id==='arc'){
   const all=this.targets(),within=all.filter(t=>t.y<m.y&&distance(t,m)<this.H*.84).sort((a,b)=>(Math.abs(a.x-m.x)*1.25+distance(a,m))-(Math.abs(b.x-m.x)*1.25+distance(b,m)));
   if(within.length){let from=m,to=within[0],used=new Set(),points=[[m.x,m.y]];for(let i=0;i<2+tier;i++){if(!to)break;used.add(to.id);points.push([to.x,to.y]);this.hitTarget(to,w.damage*mul*Math.pow(.83,i),'arc');from=to;to=all.filter(t=>!used.has(t.id)&&distance(t,from)<Math.max(190,this.W*.155)*(1+(tier-1)*.13)).sort((a,b)=>distance(a,from)-distance(b,from))[0];}this.emit('arc',{points,tier});return;}
  }
  let angles=[0],damage=w.damage*mul;
  if(w.id==='triple')angles=tier===3?[-.26,-.13,0,.13,.26]:[-.16,0,.16];
  if(w.id==='frost')angles=Array.from({length:5+(tier>1?2:0)},(_,i)=>(i-(tier>1?3:2))*.072);
  if(w.id==='seeker')angles=tier===3?[-.19,0,.19]:[-.12,.12];
  if(w.id==='bubble'&&tier===3)angles=[-.035,.035];
  for(const off of angles)this.addBullet(m.x,m.y,m.angle+off,w.id,damage,w.speed,{tier,slow:w.id==='frost'?2.15+(tier-1)*.35:0});
 }
 fireCompanion(){const p=this.player,m=muzzlePose(p,this.H),side=p.x>this.W*.6?-1:1;m.x=clamp(m.x+side*85,40,this.W-40);m.y+=4;const type=this.hero==='layla'?'triple':'bubble';for(const off of [-.05,.05])this.addBullet(m.x,m.y,m.angle+off,type,10.5,1250,{tier:2,companion:true});this.emit('shot',{weapon:type,tier:2,x:m.x,y:m.y,angle:m.angle,companion:true,recoil:3});}
 addBullet(x,y,angle,type,damage,speed,extra={}){if(this.bullets.length>=280)return;this.bullets.push({id:this.uid++,x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,angle,type,damage,speed,r:type==='seeker'?7:type==='frost'?4:6,life:2.4,age:0,...extra});}
 hitTarget(target,damage,type){if(target.enemy)this.damageEnemy(target.enemy,damage,type);else if(target.node)this.damageNode(target.boss,target.node,damage,type);else if(target.core)this.damageCore(target.boss,damage,type);}
 updateBullet(b,dt){
  if(b.dead)return;b.life-=dt;b.age+=dt;b.px=b.x;b.py=b.y;
  if(b.type==='seeker'){
   const ts=this.targets().filter(t=>t.y<this.ground-60);let target=ts.find(t=>t.id===b.target);
   if(!target||b.age>.8&&target.y>b.y+120){target=ts.sort((a,c)=>distance(a,b)-distance(c,b))[0];b.target=target?.id;}
   if(target){b.angle=angleToward(b.angle,Math.atan2(target.y-b.y,target.x-b.x),dt*(4.4+b.tier*.8));b.speed=Math.min(1280,b.speed+dt*240);b.vx=Math.cos(b.angle)*b.speed;b.vy=Math.sin(b.angle)*b.speed;}
  }
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  const targets=this.targets();let hit=null,dist=1e9;
  for(const t of targets)if(segmentDistance(t.x,t.y,b.px,b.py,b.x,b.y)<t.r+b.r){const d=distance(t,{x:b.px,y:b.py});if(d<dist){dist=d;hit=t;}}
  if(hit){this.hitTarget(hit,b.damage,b.type);if(b.slow&&hit.enemy){hit.enemy.slow=Math.max(hit.enemy.slow||0,b.slow);hit.enemy.slowAmount=.53;}b.dead=true;}
  if(!b.dead&&this.boss&&!this.boss.dead){const boss=this.boss;if(boss.nodes.some(n=>n.hp>0)&&distance(b,{x:boss.cx,y:boss.cy})<boss.coreR){b.dead=true;this.emit('armor',{x:b.x,y:b.y,color:boss.color});}}
  if(b.life<=0||b.y<-60||b.x<-90||b.x>this.W+90||b.y>this.H+50)b.dead=true;
 }
 director(dt){
  const s=this.stage;
  if(s.boss&&!this.boss&&this.elapsed>=s.bossAt){this.enemies=[];this.hazards=[];this.dangers=[];this.player.hp=Math.min(5,this.player.hp+2);this.player.invulnerable=2.5;this.charge=100;this.checkpointDone=true;const snap=this.snapshot(true);this.emit('checkpoint',{snapshot:snap,boss:true});this.spawnBoss();return;}
  if(!s.boss&&!this.checkpointDone&&this.elapsed>=s.checkpoint){this.checkpointDone=true;this.player.hp=Math.min(5,this.player.hp+1);this.emit('checkpoint',{snapshot:this.snapshot(),boss:false});}
  const wi=Math.floor(this.elapsed/22);
  if(wi!==this.wave&&!this.boss){this.wave=wi;this.emit('wave',{wave:wi+1,rush:this.ratio>.85});}
  if(this.boss)return;
  if(s.level===18){for(let k=0;k<3;k++)if(!this.keyDone[k]&&!this.carrierFlags[k]&&this.elapsed>[45,105,165][k]&&this.elapsed>this.keyNext){this.carrierFlags[k]=true;this.spawnEnemy('anchor',{key:k,elite:true});break;}}
  if(this.elapsed>=s.duration)return;
  this.spawnClock-=dt;if(this.spawnClock>0)return;
  const world=Math.floor((s.level-1)/4),rush=this.ratio>.85,phase=(this.elapsed%22)/22;
  const gap=(s.level<4?1.23:s.level<9?1.03:.89)/(1+world*.13)/(rush?1.23:1)*(this.expert?.83:1)*(phase>.84?1.6:1);
  this.spawnClock=gap*(.83+this.next()*.34);
  if(this.enemies.length>=this.enemyLimit)return;
  let types=Object.keys(ENEMIES).filter(k=>k!=='child'&&ENEMIES[k].start<=s.level);
  const fresh=types.filter(k=>ENEMIES[k].start===s.level);
  let type=this.next()<.35&&fresh.length?this.choose(fresh):this.choose(types);
  if(s.level===7&&this.next()<.48)type='swarm';if(s.level===11&&this.next()<.4)type='cloaker';if(s.level===14&&this.next()<.42)type='anchor';if(s.level===15&&this.next()<.38)type='mimic';if(s.level===17&&this.next()<.36)type='bomber';
  const pattern=wi%4;
  let nx=pattern===0?(this.uid%9+.5)/9:pattern===1?.5+Math.sin(this.uid*1.9)*.4:pattern===2?(this.uid%2?.2:.8)+(this.next()-.5)*.12:.08+this.next()*.84;
  this.spawnEnemy(type,{nx});
  if(s.level>5&&this.next()<.23&&this.enemies.length<this.enemyLimit-1)this.spawnEnemy(type,{nx:1-nx,delay:.45});
 }
 spawnEnemy(type,extra={}){
  const data=ENEMIES[type]||ENEMIES.drifter,baseR=clamp(this.W*.018,24,37),r=baseR*data.r*(extra.elite?1.35:1);
  let x=clamp((extra.nx??(.07+this.next()*.86))*this.W,r+12,this.W-r-12),y=this.H*.12-r;
  if(extra.x!==undefined)x=extra.x;if(extra.y!==undefined)y=extra.y;
  const time=13.4/this.difficulty/data.fall/(this.ratio>.85?1.2:1),speed=(this.ground-this.H*.12)/time;
  const hp=data.hp*(1+(this.stage.level-1)*.025)*(extra.elite?1.8:1);
  const e={id:'e'+this.uid++,type,x,y,baseX:x,vx:(this.next()-.5)*this.W*.032,vy:speed,r,hp,maxHp:hp,age:-(extra.delay||0),seed:this.next()*99,slow:0,flash:0,shoot:1.2+this.next()*2,stolen:0,...extra};
  if(type==='darter'){e.age=-.85-(extra.delay||0);e.targetX=clamp(x+(this.next()<.5?-1:1)*this.W*.24,r,this.W-r);e.vx=(e.targetX-x)/Math.max(3,time);this.emit('warning',{x:e.targetX,y:this.ground,time:.85,kind:'dive'});}
  if(this.training||extra.training){e.y=this.H*(.24+(this.uid%3)*.14);e.baseX=e.x;e.vy=0;e.hp*=2;e.maxHp=e.hp;e.age=0;e.training=true;}
  this.enemies.push(e);return e;
 }
 updateEnemy(e,dt){
  if(e.dead)return;e.age+=dt;e.flash=Math.max(0,e.flash-dt);e.slow=Math.max(0,e.slow-dt);if(e.age<0)return;let slow=e.slow>0?e.slowAmount||.55:1;
  if(e.training){e.x=clamp(e.baseX+Math.sin(this.elapsed*.7+e.seed)*this.W*.025,e.r,this.W-e.r);return;}
  if(e.type==='darter')e.x+=e.vx*dt*slow;
  else if(e.type==='leech'){e.x+=clamp(this.player.x-e.x,-this.W*.1,this.W*.1)*dt*.65;if(e.y>this.ground-this.H*.16&&e.stolen<14){const take=Math.min(14-e.stolen,dt*10,this.charge);this.charge-=take;e.stolen+=take;}}
  else{const wind=this.stage.level===10?Math.sin(this.elapsed*.65)*this.W*.032:0;e.x+=((e.vx+wind)*.4+Math.sin(e.age*1.8+e.seed)*this.W*.008)*dt*slow;}
  e.x=clamp(e.x,e.r+5,this.W-e.r-5);
  if(e.type==='spitter'||e.type==='frost'){
   e.shoot-=dt;if(e.y>this.H*.29&&e.y<this.H*.62&&e.shoot<=0){e.shoot=3.2;const angle=Math.atan2(this.player.y-75-e.y,this.player.x-e.x);for(const off of (e.type==='spitter'?[-.14,0,.14]:[-.08,.08]))this.addHazard(e.x,e.y,angle+off,this.H*.235,e.type==='frost'?'ice':'spit',9);this.emit('enemy-shot',{x:e.x,y:e.y});}
  }
  const pause=(e.type==='spitter'||e.type==='frost')&&e.y>this.H*.30&&e.y<this.H*.34?.38:1;
  const cloak=e.type==='cloaker'&&e.y>this.H*.6?1.4:1;e.y+=e.vy*slow*pause*cloak*dt;
  if(e.type==='bomber'&&!e.warned&&e.y>this.ground-this.H*.22){e.warned=true;this.addDanger(e.x,Math.max(65,this.W*.055),1.45,'bomb');}
  if(distance(e,{x:this.player.x,y:this.player.y-45})<e.r+18&&this.player.dash<=0){e.dead=true;this.hurt('virus',e.x,e.y);this.emit('pop',{x:e.x,y:e.y,color:ENEMIES[e.type].color,r:e.r});if(e.key!==undefined){this.carrierFlags[e.key]=false;this.keyNext=this.elapsed+7;}}
  if(e.y-e.r>this.ground+15){e.dead=true;if(e.key!==undefined){this.carrierFlags[e.key]=false;this.keyNext=this.elapsed+7;}this.stats.leaks++;this.hurt('leak',e.x,this.ground);this.emit('leak',{x:e.x,y:this.ground});}
 }
 damageEnemy(e,damage,type){
  if(e.dead||e.age<0)return;let armor=false;
  if(e.type==='shield'&&Math.sin(e.age*2.4)<.2&&type!=='beam'){damage*=.32;armor=true;}
  if(e.type==='anchor'&&Math.sin(e.age*2)<.35&&!['beam','seeker'].includes(type)){damage*=.3;armor=true;}
  if(e.type==='swarm'&&type==='arc')damage*=1.35;
  e.hp-=damage;e.flash=.075;this.stats.hits++;this.emit(armor?'armor':'hit',{x:e.x,y:e.y,color:ENEMIES[e.type].color,weapon:type,r:e.r});
  if(e.hp<=0)this.killEnemy(e,type);
 }
 killEnemy(e,weapon){
  if(e.dead)return;e.dead=true;this.kills++;this.combo++;this.comboClock=4.6;this.comboBest=Math.max(this.comboBest,this.combo);this.score+=Math.round((35+this.stage.level*2)*(1+Math.min(2,this.combo/25))*(e.elite?2:1));
  const reward=ENEMIES[e.type].coins+(e.elite?10:0);this.coins+=reward;this.charge=clamp(this.charge+2.8+(e.stolen||0),0,100);
  const stat={shield:'shields',swarm:'swarms',cloaker:'cloakers',anchor:'anchors',mimic:'mimics'}[e.type];if(stat)this.stats[stat]++;
  this.emit('pop',{x:e.x,y:e.y,color:ENEMIES[e.type].color,r:e.r,elite:e.elite,coins:reward,weapon});
  if(this.combo%15===0)this.emit('combo',{combo:this.combo,x:e.x,y:e.y});
  if(e.type==='splitter'&&!this.training){for(let i=-1;i<=1;i+=2)if(this.enemies.filter(e=>!e.dead).length<this.enemyLimit)this.spawnEnemy('child',{x:e.x+i*e.r*.65,y:e.y,delay:.12,vx:i*this.W*.035});}
  if(e.key!==undefined&&!this.keyDone[e.key]){this.keyDone[e.key]=true;this.keys=this.keyDone.filter(Boolean).length;this.emit('key',{x:e.x,y:e.y,count:this.keys});}
  if(this.kills%12===0&&this.player.hp<5)this.spawnPickup('heart',e.x,e.y);
  else if(this.kills%24===0)this.spawnPickup('shield',e.x,e.y);
  else if(this.kills%19===0)this.spawnPickup('rapid',e.x,e.y);
 }
 addHazard(x,y,angle,speed,type='spit',r=9){if(this.hazards.length>85)return;this.hazards.push({id:this.uid++,x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:r*(this.portrait?.83:1),type,age:0,life:8});}
 updateHazard(h,dt){if(h.dead)return;h.px=h.x;h.py=h.y;h.x+=h.vx*dt;h.y+=h.vy*dt;h.age+=dt;h.life-=dt;if(distance(h,{x:this.player.x,y:this.player.y-48})<h.r+(this.portrait?14:17)){h.dead=true;if(h.type==='ice')this.player.chilled=2.2;this.hurt('shot',h.x,h.y);}if(h.y>this.ground+20||h.x<-80||h.x>this.W+80||h.y<-120||h.life<=0)h.dead=true;}
 addDanger(x,r,time,kind){x=clamp(x,r*.6,this.W-r*.6);this.dangers.push({id:this.uid++,x,y:this.ground,r,time,maxTime:time,kind,active:0});this.emit('warning',{x,y:this.ground,time,kind,r});}
 updateDanger(d,dt){if(d.dead)return;d.time-=dt;if(d.time<=0){if(!d.fired){d.fired=true;d.active=.3;this.emit('ground-hit',{x:d.x,y:d.y,r:d.r,kind:d.kind});if(Math.abs(this.player.x-d.x)<d.r&&this.player.dash<=0)this.hurt('slam',d.x,d.y);}d.active-=dt;if(d.active<=0)d.dead=true;}}
 spawnPickup(type,x,y){if(this.pickups.length>=16)return;this.pickups.push({id:this.uid++,type,x,y,age:0,vy:this.H*.15});}
 updatePickup(q,dt){q.age+=dt;q.y=Math.min(this.ground-33,q.y+q.vy*dt);const dx=this.player.x-q.x,dy=this.player.y-54-q.y;if(Math.hypot(dx,dy)<Math.max(150,this.W*.11)){q.x+=dx*dt*8;q.y+=dy*dt*8;}if(Math.hypot(dx,dy)<43){q.dead=true;if(q.type==='heart')this.player.hp=Math.min(5,this.player.hp+1);if(q.type==='shield')this.player.shield=9;if(q.type==='rapid')this.player.rapid=9;this.emit('pickup',{kind:q.type,x:q.x,y:q.y});}if(q.age>17)q.dead=true;}
 hurt(kind,x,y){
  const p=this.player;if(this.training||p.invulnerable>0||p.dash>0)return false;
  if(p.shield>0){p.shield=0;p.invulnerable=1.2;this.emit('shield-break',{x:p.x,y:p.y-65});return false;}
  p.hp--;p.invulnerable=1.3;this.stats.damage++;this.combo=0;this.comboClock=0;this.hitStop=.035;this.emit('damage',{x,y,kind,hp:p.hp});
  if(p.hp<=0){p.hp=0;this.mode='defeat';this.emit('defeat',{checkpoint:this.checkpointDone});}return true;
 }
 spawnBoss(announce=true){
  const data=BOSS_TYPES.find(b=>b.id===this.stage.boss);if(!data)return;
  const w=Math.min(410,this.W*.47),h=w/data.ratio,maxHp=(2400+this.stage.level*300)*(this.stage.boss==='zeppelin'?.9:1);
  this.boss={...data,id:'b'+this.uid++,x:this.W*.5,y:this.H*(this.W/this.H>2.3?.43:.34),w,h,coreR:clamp(w*.105,30,43),hp:maxHp,maxHp,phase:1,age:0,attack:2.8,exposed:0,closed:0,flash:0,nodes:[],entered:false,dead:false};this.resetBossNodes();
  if(announce)this.emit('boss-intro',{name:data.name,id:data.id});
 }
 resetBossNodes(){const b=this.boss,hp=180+this.stage.level*13+b.phase*45;
  b.nodes=BOSS_TYPES.find(t=>t.id===this.stage.boss).nodes.map((p,i)=>({id:`node-${this.uid++}`,index:i,nx:p[0],ny:p[1],x:0,y:0,r:clamp(b.w*.048,17,24),hp,maxHp:hp,flash:0}));
  b.exposed=0;b.closed=0;this.updateBossNodes();
 }
 updateBossNodes(){const b=this.boss;if(!b)return;b.cx=b.x+(b.core?.[0]||0)*b.w;b.cy=b.y+(b.core?.[1]??.05)*b.h;for(const n of b.nodes){if(this.stage.boss==='reactor'){const a=n.index*Math.PI/2+b.age*.5;n.x=b.x+Math.cos(a)*b.w*.34;n.y=b.y+Math.sin(a)*b.h*.34;}else{n.x=b.x+n.nx*b.w;n.y=b.y+n.ny*b.h;}}}
 updateBoss(dt){
  const b=this.boss;if(b.dead)return;b.age+=dt;b.flash=Math.max(0,b.flash-dt);b.x=this.W*(.5+Math.sin(b.age*.36)*.20);b.y=this.H*(this.W/this.H>2.3?.43:.34)+Math.sin(b.age*.63)*this.H*.017;this.updateBossNodes();for(const n of b.nodes)n.flash=Math.max(0,(n.flash||0)-dt);
  if(!b.nodes.some(n=>n.hp>0)){
   if(b.exposed>0){b.exposed-=dt;if(b.exposed<=0){b.closed=3;this.emit('boss-guard',{x:b.x,y:b.y});}}
   else{b.closed-=dt;if(b.closed<=0){b.exposed=12;this.emit('boss-open',{x:b.x,y:b.y});}}
  }
  b.attack-=dt;if(b.attack>0)return;
  const rage=b.phase>=b.phases,step=b.phase;b.attack=Math.max(1.55,3.15-step*.3-(this.expert?.3:0));const aim=Math.atan2(this.ground-40-b.y,this.player.x-b.x),speed=this.H*(.19+step*.018);
  if(this.stage.boss==='kraken'){
   this.addDanger(this.player.x,Math.max(62,this.W*.052),1.25,'tentacle');if(step>1)this.addDanger(this.W-this.player.x,Math.max(62,this.W*.052),1.6,'tentacle');
   for(const off of [-.25,0,.25])this.addHazard(b.x,b.y,aim+off,speed,'bubble',10);
  }else if(this.stage.boss==='zeppelin'){
   for(const dx of [-.22,0,.22]){const xx=clamp(b.x+dx*b.w,40,this.W-40);this.addHazard(xx,b.y+b.h*.2,Math.PI/2,speed*.88,'payload',12);this.addDanger(xx,Math.max(50,this.W*.04),(this.ground-(b.y+b.h*.2))/(speed*.88),'payload');}
   if(step>1)for(const off of [-.33,0,.33])this.addHazard(b.x,b.y,aim+off,speed*1.18,'dart',8);
  }else if(this.stage.boss==='hydra'){
   for(const n of b.nodes.filter(n=>n.hp>0)){if(n.index===0)for(const off of [-.22,0,.22])this.addHazard(n.x,n.y,aim+off,speed,'spit',10);if(n.index===1&&this.enemies.length<6)this.spawnEnemy('swarm',{nx:.2+this.next()*.6,y:b.y+b.h*.25});if(n.index===2&&this.enemies.length<6)this.spawnEnemy('shield',{nx:.2+this.next()*.6,y:b.y+b.h*.25});}
   if(!b.nodes.some(n=>n.hp>0))for(const off of [-.4,-.2,0,.2,.4])this.addHazard(b.x,b.y,aim+off,speed,'spit',9);
  }else if(this.stage.boss==='reactor'){
   const count=8+step*2;for(let i=0;i<count;i++){const a=i/count*Math.PI*2+b.age*.25;if(Math.sin(a)>.05)this.addHazard(b.x,b.y,a,speed,'ice',9);}
   const nx=.18+(Math.floor(b.age/3)%4)*.21;this.addDanger(nx*this.W,this.W*.045,1.35,'column');
  }else{
   const count=5+step*2,spread=.95;for(let i=0;i<count;i++){const a=aim-spread/2+i/(count-1)*spread;this.addHazard(b.x,b.y,a,speed*(rage?1.17:1),'royal',8);}
   if(step>1)this.addDanger(this.player.x,this.W*.052,1.45,'royal');if(step===3&&this.enemies.length<4)this.spawnEnemy(this.choose(['darter','cloaker']),{nx:this.next()*.8+.1,y:b.y+b.h*.3});
  }
  this.emit('boss-attack',{id:this.stage.boss,phase:step,x:b.x,y:b.y});
 }
 damageNode(b,n,damage,type){if(n.hp<=0||b.dead)return;n.hp-=damage;n.flash=.1;this.stats.hits++;this.emit('hit',{x:n.x,y:n.y,color:b.color,weapon:type,r:n.r});if(n.hp<=0){n.hp=0;this.charge=clamp(this.charge+12,0,100);this.emit('node-break',{x:n.x,y:n.y,color:b.color});this.hitStop=.04;if(!b.nodes.some(q=>q.hp>0)){b.exposed=12;b.closed=0;b.attack=Math.max(b.attack,2.2);this.emit('boss-open',{x:b.x,y:b.y});}}}
 damageCore(b,damage,type){if(b.dead||b.exposed<=0||b.nodes.some(n=>n.hp>0))return;b.hp-=damage;b.flash=.075;this.stats.hits++;this.emit('hit',{x:b.cx,y:b.cy,color:b.color,weapon:type,r:b.coreR});
  if(b.hp<=0){b.hp=0;b.dead=true;this.enemies=[];this.hazards=[];this.dangers=[];this.coins+=100+this.stage.level*8;this.score+=1500+this.stage.level*100;this.emit('boss-defeated',{id:this.stage.boss,x:b.x,y:b.y,color:b.color});this.win();return;}
  if(b.phase<b.phases&&b.hp<=b.maxHp*(1-b.phase/b.phases)){b.phase++;this.resetBossNodes();b.attack=4.2;this.spawnPickup('heart',b.x,b.y+b.h*.3);this.hazards=[];this.dangers=[];this.player.invulnerable=Math.max(this.player.invulnerable,1.6);this.emit('boss-phase',{phase:b.phase,name:b.name});}
 }
 challengeMet(){const k=this.stage.challengeKey;if(k==='combo')return this.comboBest>=this.stage.challengeValue;if(k==='hearts')return this.player.hp>=this.stage.challengeValue;if(k==='charge')return this.charge>=this.stage.challengeValue;if(k==='weapons')return this.stats.weapons.size>=2;return (this.stats[k]||0)>=this.stage.challengeValue;}
 win(){if(this.mode!=='playing'||this.training)return;this.mode='victory';const challenge=this.challengeMet(),stars=1+(this.player.hp>=3?1:0)+(challenge?1:0);this.emit('victory',{stars,challenge,coins:this.coins+this.stage.reward,earned:this.coins,reward:this.stage.reward,score:this.score,level:this.stage.level,combo:this.comboBest});}
}
