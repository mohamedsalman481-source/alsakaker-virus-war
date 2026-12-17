export const VERSION=1;
export const WORLDS=[
 {id:'bay',name:'Bubble Bay',tag:'A splash of trouble.',color:'#43ded6',dark:'#0c606d',bg:'bay',music:'bay',range:[1,4],story:'A mysterious bubble storm has reached the bay. Time for a little sister power!'},
 {id:'helwan',name:'Helwan Skyline',tag:'Take the high ground.',color:'#ffb479',dark:'#7d3c60',bg:'helwan',music:'helwan',range:[5,8],story:'Follow the drifting spores across the rooftops. Those shields are hiding something.'},
 {id:'mayo',name:'Mayo Gardens',tag:'Trouble is in bloom.',color:'#97e575',dark:'#356650',bg:'mayo',music:'mayo',range:[9,12],story:'The greenhouse is growing the wrong kind of visitors. Keep your eyes on the leaves!'},
 {id:'lab',name:'Frosty Lab',tag:'Keep your cool.',color:'#82d9ff',dark:'#315b9b',bg:'lab',music:'lab',range:[13,16],story:'Beyond the frozen doors, the reactor is waking up. Every blaster has a purpose.'},
 {id:'core',name:'Neon Core',tag:'One last burst of wonder.',color:'#ec87ff',dark:'#66319b',bg:'core',music:'core',range:[17,19],story:'The source of the storm is close. Bring your best moves. The crown is waiting.'}
];
export const WEAPONS=[
 {id:'bubble',name:'Bubble Pop',short:'POP',color:'#53edff',tierColor:'#faffcf',unlock:0,role:'Rapid fire',description:'Fast, focused bubbles. Reliable at any distance.',upgrade:['A quicker pulse and stronger bubbles.','Twin bubbles and a brighter, punchier core.'],interval:.115,damage:13,speed:1180,recoil:4,icon:0},
 {id:'triple',name:'Triple Spark',short:'TRIPLE',color:'#ff79d9',tierColor:'#fff1a6',unlock:2,role:'Wide spread',description:'Three sparkling lanes keep splitters and formations under control.',upgrade:['Tighter recovery and stronger sparks.','Five lanes with wider coverage.'],interval:.19,damage:8.5,speed:1120,recoil:6,icon:1},
 {id:'beam',name:'Piercing Beam',short:'BEAM',color:'#8afffb',tierColor:'#fff0a0',unlock:5,role:'Armor breaker',description:'A crisp energy pulse that pierces shields and lines of targets.',upgrade:['Pierces one more target per pulse.','A wider pulse with faster recovery.'],interval:.22,damage:21,speed:2000,recoil:8,icon:2},
 {id:'arc',name:'Arc Zap',short:'ARC',color:'#ca90ff',tierColor:'#d5ffff',unlock:7,role:'Chain lightning',description:'A branching arc leaps between nearby viruses. Perfect against swarms.',upgrade:['One extra chain jump.','Longer links and a more powerful last jump.'],interval:.32,damage:28,speed:1600,recoil:5,icon:3},
 {id:'frost',name:'Frost Spray',short:'FROST',color:'#b6efff',tierColor:'#fff',unlock:10,role:'Crowd control',description:'A shimmering cone of crystals slows enemies and creates breathing room.',upgrade:['More crystals in a wider cone.','Longer chill and a stronger center stream.'],interval:.16,damage:4.7,speed:1050,recoil:3,icon:4},
 {id:'seeker',name:'Seeker Stars',short:'SEEKER',color:'#ffe47b',tierColor:'#fff',unlock:14,role:'Homing stars',description:'Golden stars curve toward exposed weak points and stubborn targets.',upgrade:['Quicker stars and a faster target lock.','An extra star in every burst.'],interval:.3,damage:18,speed:820,recoil:7,icon:5}
];
export const ENEMIES={
 drifter:{name:'Drifter',start:1,color:'#9edb31',hp:19,r:1,fall:1,coins:4,tip:'Line up underneath it and keep moving.'},
 darter:{name:'Darter',start:2,color:'#ff456d',hp:15,r:.87,fall:1.6,coins:5,tip:'Watch the landing marker before it dives.'},
 splitter:{name:'Splitter',start:3,color:'#b260ed',hp:28,r:1.12,fall:.83,coins:7,tip:'Leave room for the two smaller halves.'},
 shield:{name:'Shield',start:5,color:'#4dd9e5',hp:33,r:1.08,fall:.77,coins:8,tip:'Its shell opens in pulses. A beam breaks through.'},
 spitter:{name:'Spitter',start:6,color:'#ffad41',hp:27,r:1.03,fall:.8,coins:7,tip:'It pauses before firing. Move before the burst.'},
 swarm:{name:'Swarm',start:7,color:'#ffda49',hp:37,r:1.2,fall:.87,coins:9,tip:'Arc Zap loves a crowd.'},
 leech:{name:'Leech',start:9,color:'#ff67b5',hp:28,r:1.02,fall:1.1,coins:8,tip:'Keep it away from your sister-power charge.'},
 frost:{name:'Frost',start:13,color:'#a3e3ff',hp:29,r:1.08,fall:.84,coins:8,tip:'Ice slows your blaster, never your movement.'},
 cloaker:{name:'Cloaker',start:11,color:'#9272ea',hp:25,r:1.04,fall:1.15,coins:9,tip:'Follow its outline. It glows before rushing.'},
 bomber:{name:'Bomber',start:17,color:'#b96f5c',hp:46,r:1.24,fall:.68,coins:12,tip:'Pop it before the warning circle fills.'},
 anchor:{name:'Anchor',start:14,color:'#b2a9b6',hp:48,r:1.09,fall:.66,coins:11,tip:'Hit the open seam or use a piercing beam.'},
 mimic:{name:'Mimic',start:15,color:'#55d9bd',hp:27,r:1.04,fall:1.1,coins:10,tip:'Real supplies do not have eyes and pink spikes.'},
 child:{name:'Little Splitter',start:3,color:'#c588ff',hp:10,r:.62,fall:1.33,coins:2,tip:'Small, quick, and still worth a pop.'}
};
export const BOSS_TYPES=[
 {id:'kraken',name:'Bubble Kraken',level:4,phases:2,color:'#6aede5',ratio:1.207,core:[.0263,.0912],nodes:[[-.32,.19],[.32,.19]],lesson:'Break the glowing tentacles. The heart is safe until both guards are gone.'},
 {id:'zeppelin',name:'Smog Zeppelin',level:8,phases:3,color:'#b2ed42',ratio:1.927,core:[0,.05],nodes:[[-.063,.2214],[.25,.2214]],lesson:'Stop both turbines, then strike the orange core. Watch the falling payloads.'},
 {id:'hydra',name:'Vine Hydra',level:12,phases:3,color:'#a4ee68',ratio:1.002,core:[.0176,.1636],nodes:[[-.3108,-.085],[.0103,-.2441],[.3201,-.0705]],lesson:'Each glowing head powers an attack. Take the heads down, then hit the trunk.'},
 {id:'reactor',name:'Cryo Reactor',level:16,phases:3,color:'#83dfff',ratio:1.08,core:[0,.06],nodes:[[-.32,0],[0,-.32],[.32,0],[0,.32]],lesson:'Shatter the orbiting blades. The orange reactor opens between its pulses.'},
 {id:'queen',name:'Queen Vector',level:19,phases:3,color:'#f389ff',ratio:1.134,core:[.03,.11],nodes:[[-.1797,.0207],[.258,.0314],[.0292,.1898]],lesson:'The power nodes protect her crown. Watch the ring pattern and save a dash.'}
];
const spec=[
 ['First Pop',120,'Learn the lanes. Protect the promenade.','Finish with a 12-pop combo.','combo',12],
 ['Triple Trouble',140,'Read the red dive markers and keep the bay clear.','Use Dash at least 3 times.','dashes',3],
 ['Split Decision',160,'Leave room for the little splitters.','Call Team Burst at least once.','teams',1],
 ['Bubble Kraken',180,'Break the tentacles. Pop the glowing heart.','Finish with 3 hearts or more.','hearts',3],
 ['Rooftop Relay',160,'Crack the shields above the rooftops.','Defeat 8 shield viruses.','shields',8],
 ['Satellite Sweep',180,'Watch the floor. Dodge the diagonal spit.','Reach a 16-pop combo.','combo',16],
 ['Rush Hour',200,'Break the golden formations before they drop.','Defeat 8 swarms.','swarms',8],
 ['Smog Zeppelin',210,'Stop the turbines. Clear the falling capsules.','Finish with 3 hearts or more.','hearts',3],
 ['Petal Patrol',180,'Guard your charge from the hungry leeches.','Finish with 60% sister power.','charge',60],
 ['Greenhouse Gusts',200,'Read the breeze. Chill the rushing viruses.','Use both equipped blasters.','weapons',2],
 ['Mirror Garden',220,'Follow the glowing outlines in the garden mist.','Defeat 8 cloakers.','cloakers',8],
 ['Vine Hydra',240,'Stop three heads. Expose the pink heartwood.','Finish with 3 hearts or more.','hearts',3],
 ['Cold Welcome',200,'Keep moving through the crystal storm.','Reach a 20-pop combo.','combo',20],
 ['Star Seekers',220,'Strike the open armor seams.','Defeat 8 armored anchors.','anchors',8],
 ['False Gifts',240,'The real stars do not have eyes.','Defeat 8 mimics.','mimics',8],
 ['Cryo Reactor',270,'Shatter the blades. Strike while the core vents.','Finish with 3 hearts or more.','hearts',3],
 ['Neon Rain',220,'Prioritize the bombers. Keep a clear escape lane.','Use Dash at least 10 times.','dashes',10],
 ['Core Meltdown',260,'Defeat 3 key carriers. Survive the final rush.','Call Team Burst 3 times.','teams',3],
 ['Queen Vector',300,'Break the nodes. Defeat the queen. End the storm.','Finish with 3 hearts or more.','hearts',3]
];
export const STAGES=spec.map((s,i)=>{
 const level=i+1,world=Math.min(4,Math.floor(i/4)),boss=BOSS_TYPES.find(b=>b.level===level)||null;
 return {level,name:s[0],duration:s[1],objective:s[2],challenge:s[3],challengeKey:s[4],challengeValue:s[5],world,boss:boss?.id||null,bossAt:boss?(s[1]*.64):null,reward:110+level*12,seed:level*31771+8423,variant:i%4,checkpoint:boss?s[1]*.64:s[1]*.5};
});
export const HEROES=[{id:'layla',name:'Layla',color:'#52e6db',about:'A bright idea. A steady aim.'},{id:'layali',name:'Layali',color:'#ff81bc',about:'A little mischief. A lot of courage.'}];
export const OUTFITS=[
 {id:'original',name:'Original',hue:0,sat:1,cost:0,unlock:0,color:'#48d9d0'},
 {id:'sunshine',name:'Sunshine',hue:275,sat:1.2,cost:200,unlock:0,color:'#ffd75d'},
 {id:'cosmic',name:'Cosmic',hue:90,sat:1.1,cost:300,unlock:0,color:'#b383ff'},
 {id:'mint',name:'Mint Magic',hue:320,sat:.75,cost:350,unlock:0,color:'#9df0b9'},
 {id:'sunset',name:'Sunset',hue:200,sat:1.2,cost:450,unlock:0,color:'#ff987d'},
 {id:'champion',name:'Champion',hue:135,sat:1.3,cost:0,unlock:15,color:'#f884d9'}
];
export const weaponById=id=>WEAPONS.find(w=>w.id===id)||WEAPONS[0];
export const stageByLevel=level=>STAGES[Math.max(0,Math.min(18,level-1))];
export function availableWeapons(unlocked){return WEAPONS.filter(w=>w.unlock<unlocked||w.unlock===0);}
export function upgradeCost(tier){return tier===1?120:tier===2?300:0;}
export function durationLabel(seconds){return `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;}
