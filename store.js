import {WEAPONS,OUTFITS} from './data.js';
import {clamp} from './math.js';
export const SAVE_KEY='alsakaker-virus-war-v1';
const int=(v,a,b,f)=>Number.isFinite(+v)?Math.floor(clamp(+v,a,b)):f;
export function cleanSave(raw={}){
 const unlocked=int(raw.unlocked,1,19,1),tiers=Object.fromEntries(WEAPONS.map(w=>[w.id,int(raw.tiers?.[w.id],1,unlocked>13?3:2,1)]));
 const available=WEAPONS.filter(w=>w.unlock<unlocked).map(w=>w.id),owned=['original',...(raw.owned||[]).filter(id=>OUTFITS.some(o=>o.id===id&&(!o.unlock||o.unlock<unlocked)))];
 const loadout=[...new Set((Array.isArray(raw.loadout)?raw.loadout:['bubble']).filter(id=>available.includes(id)))].slice(0,2);if(!loadout.length)loadout.push('bubble');
 const s=raw.settings||{};
 return {version:1,unlocked,coins:int(raw.coins,0,999999,0),stars:Array.from({length:19},(_,i)=>int(raw.stars?.[i],0,3,0)),best:Array.from({length:19},(_,i)=>int(raw.best?.[i],0,1e8,0)),tiers,hero:raw.hero==='layali'?'layali':'layla',loadout,owned:[...new Set(owned)],outfit:owned.includes(raw.outfit)?raw.outfit:'original',settings:{music:s.music!==false,sound:s.sound!==false,voice:s.voice!==false,autoFire:s.autoFire!==false,reduced:!!s.reduced,vibrate:s.vibrate!==false,difficulty:s.difficulty==='expert'?'expert':'arcade'},redeemed:Array.isArray(raw.redeemed)?raw.redeemed.filter(v=>typeof v==='string').slice(-80):[],checkpoint:raw.checkpoint?.snapshot?.level<=unlocked&&raw.checkpoint?.runId?raw.checkpoint:null};
}
export function award(save,result,runId){
 if(save.redeemed.includes(runId))return false;
 const n=int(result.level,1,19,1)-1;save.redeemed.push(runId);save.redeemed=save.redeemed.slice(-80);save.coins+=int(result.coins,0,100000,0);save.stars[n]=Math.max(save.stars[n],int(result.stars,1,3,1));save.best[n]=Math.max(save.best[n],int(result.score,0,1e8,0));save.unlocked=Math.max(save.unlocked,Math.min(19,n+2));save.checkpoint=null;return true;
}
export class SaveStore{
 constructor(){this.error=false;try{this.data=cleanSave(JSON.parse(localStorage.getItem(SAVE_KEY)||'{}'));}catch{this.data=cleanSave();}}
 write(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(this.data));this.error=false;}catch{this.error=true;}return !this.error;}
}
