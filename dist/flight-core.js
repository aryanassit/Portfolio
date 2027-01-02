(function(root){
'use strict';
const W=1000,H=580,START={x:105,y:470},DURATION=40;
const missions=[
{id:'mockstar',name:'MockStar',packet:{x:260,y:420},tower:{x:790,y:105},color:'#ffbf80'},
{id:'neurotrade',name:'NeuroTrade',packet:{x:560,y:185},tower:{x:860,y:465},color:'#81f5d3'},
{id:'fintrack',name:'FinTrack',packet:{x:475,y:490},tower:{x:125,y:110},color:'#c8a6ff'}];
const cells=[{x:400,y:310},{x:705,y:300},{x:310,y:145},{x:910,y:290}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function start(mode='rush'){return {mode,x:START.x,y:START.y,vx:0,vy:0,t:0,remaining:DURATION,shield:100,boost:100,score:0,mission:0,completed:[],carrying:false,used:[],invulnerable:0,events:[],ended:false,won:false,heading:-.35,boosting:false}}
function hazards(s){if(s.mode==='free')return [];const t=s.t;return [{x:460+Math.cos(t*.83)*172,y:310+Math.sin(t*.83)*136},{x:780+Math.sin(t*.96+2)*120,y:280+Math.cos(t*.96+2)*145},{x:250+Math.sin(t*.73+1)*120,y:200+Math.cos(t*.73+1)*125},{x:540+Math.cos(t*.59+3)*240,y:440+Math.sin(t*.59+3)*74}];}
function target(s){const m=missions[s.mission];return m?(s.carrying?m.tower:m.packet):null}
function select(s,id){const i=missions.findIndex(m=>m.id===id);if(s.mode!=='free'||i<0||s.completed.includes(id)||s.ended)return s;if(s.mission===i)return s;return {...s,mission:i,carrying:false,events:[]}}
function tick(s,input={},dt=1/60){if(s.ended)return s;dt=clamp(dt,0,.05);const n={...s,events:[],used:[...s.used],t:s.t+dt,remaining:s.mode==='free'?DURATION:Math.max(0,s.remaining-dt),invulnerable:Math.max(0,s.invulnerable-dt)};let dx=Number(input.x)||0,dy=Number(input.y)||0;if(input.target){dx=input.target.x-s.x;dy=input.target.y-s.y;if(Math.hypot(dx,dy)<7)dx=dy=0}const length=Math.hypot(dx,dy),approach=input.target?Math.min(1,length/60):1;if(length){dx=dx/length*approach;dy=dy/length*approach}n.boosting=!!input.boost&&n.boost>2&&length>0;const speed=n.boosting?320:182;const blend=1-Math.exp(-dt*8);n.vx+=(dx*speed-n.vx)*blend;n.vy+=(dy*speed-n.vy)*blend;n.x=clamp(s.x+n.vx*dt,24,W-24);n.y=clamp(s.y+n.vy*dt,24,H-24);if(Math.hypot(n.vx,n.vy)>15){const angle=Math.atan2(n.vy,n.vx),delta=Math.atan2(Math.sin(angle-s.heading),Math.cos(angle-s.heading));n.heading=s.heading+delta*(1-Math.exp(-dt*12))}
n.boost=clamp(n.boost+(n.boosting?-40:22)*dt,0,100);
if(n.mode==='rush'&&n.invulnerable<=0&&hazards(n).some(h=>dist(h,n)<31)){n.shield=Math.max(0,n.shield-25);n.invulnerable=1.2;n.events.push('hit')}
cells.forEach((c,i)=>{if(!n.used.includes(i)&&dist(n,c)<26){n.used.push(i);n.score+=75;n.boost=100;n.shield=Math.min(100,n.shield+15);n.remaining=Math.min(DURATION,n.remaining+5);n.events.push('cell')}});
const m=missions[n.mission];if(m&&dist(n,n.carrying?m.tower:m.packet)<(n.carrying?38:27)){if(!n.carrying){n.carrying=true;n.score+=100;n.events.push('pickup')}else{n.carrying=false;n.completed=[...n.completed,m.id];n.mission=missions.findIndex(p=>!n.completed.includes(p.id));if(n.mission<0)n.mission=missions.length;n.score+=300;n.events.push('delivery');n.shield=Math.min(100,n.shield+15);if(n.mission===missions.length){n.won=n.ended=true;n.score+=Math.round(n.shield*2+(n.mode==='rush'?n.remaining*10:0));n.events.push('win')}}}
if(!n.won&&n.mode==='rush'&&(n.remaining<=0||n.shield<=0)){n.ended=true;n.events.push('lose')}return n}
const api={W,H,DURATION,START,missions,cells,start,select,tick,hazards,target,dist};if(typeof module!=='undefined')module.exports=api;else root.SignalFlight=api;
})(globalThis);
