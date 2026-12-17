export const TAU=Math.PI*2;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function random(seed){let state=seed>>>0;return {next(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;},get state(){return state;},set state(v){state=v>>>0;}};}
export function segmentDistance(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));}
export function angleToward(a,b,amount){let d=(b-a+Math.PI*3)%TAU-Math.PI;return a+clamp(d,-amount,amount);}
export function arenaSize(width,height){const aspect=Math.max(.35,width/Math.max(1,height));const W=clamp(1000*aspect,720,2400);return {W,H:W/aspect,portrait:aspect<1.05};}
export function muzzlePose(player,H){const h=H<950?H*.19:clamp(H*.12,112,145),lean=clamp(player.vx/(player.speed||1),-1,1);return {x:player.x+h*.33+lean*h*.025,y:player.y-h*1.03+Math.sin(player.walk||0)*Math.abs(lean)*h*.008+(player.recoil||0)*.32,angle:player.aim||-Math.PI/2,height:h};}
