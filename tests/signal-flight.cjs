const assert=require('node:assert/strict'),G=require('../dist/flight-core.js');
let s=G.start('free');for(let i=0;i<5000&&!s.ended;i++){const goal=G.target(s);s=G.tick(s,{target:goal,boost:true},1/60)}assert(s.won,'free flight must finish');assert.equal(s.mission,3);assert(s.score>=1200);assert.equal(s.shield,100);console.log('Free flight completed:',s.score,Math.round(s.t)+'s');
s=G.start('rush');for(let i=0;i<5000&&!s.ended;i++){s=G.tick(s,{target:G.target(s),boost:true},1/60)}assert(s.won,'direct timed route should be beatable');assert(s.remaining>0);console.log('Timed run completed:',s.score,Math.round(s.remaining)+'s left, shield',s.shield);
s=G.start();let old=s.boost;for(let i=0;i<20;i++)s=G.tick(s,{x:1,boost:true},.05);assert(s.boost<old);assert(s.x>G.START.x+200);for(let i=0;i<100;i++)s=G.tick(s,{},.05);assert(s.boost>old-1);
s=G.start();const h=G.hazards(s)[0];s={...s,x:h.x,y:h.y};s=G.tick(s,{},.01);assert.equal(s.shield,75);assert(s.events.includes('hit'));s=G.tick(s,{},.01);assert.equal(s.shield,75);
s={...G.start(),x:G.cells[0].x,y:G.cells[0].y,remaining:30,shield:55,boost:5};s=G.tick(s,{},.01);assert(s.events.includes('cell'));assert.equal(s.shield,70);assert.equal(s.boost,100);assert(s.remaining>34.9);
s={...G.start(),remaining:.01};s=G.tick(s,{},.05);assert(s.ended&&!s.won);assert.equal(s.remaining,0);
console.log('Boost, collision immunity, charge cell, timer, replay tests passed.');
// The integrated portfolio can deliver to a selected project out of order.
s=G.select(G.start('free'),'fintrack');assert.equal(s.mission,2);
for(let i=0;i<2000&&!s.completed.includes('fintrack');i++)s=G.tick(s,{target:G.target(s)},1/60);
assert.deepEqual(s.completed,['fintrack']);assert.equal(s.mission,0);assert.equal(G.select(s,'fintrack'),s,'visited projects do not earn a second delivery');
s=G.select(s,'neurotrade');assert.equal(s.mission,1);
for(let i=0;i<2000&&!s.completed.includes('neurotrade');i++)s=G.tick(s,{target:G.target(s)},1/60);
assert.deepEqual(s.completed,['fintrack','neurotrade']);assert.equal(s.mission,0);
for(let i=0;i<2000&&!s.ended;i++)s=G.tick(s,{target:G.target(s)},1/60);
assert(s.won);assert.deepEqual(s.completed,['fintrack','neurotrade','mockstar']);
const timed=G.start('rush');assert.equal(G.select(timed,'fintrack'),timed,'project browsing cannot bypass the challenge order');
// Steering rotation follows the shortest path and remains eased instead of snapping.
s={...G.start('free'),heading:Math.PI-.05,vx:-200,vy:-20};
const eased=G.tick(s,{x:-1,y:-.1},.016);assert(Math.abs(eased.heading-s.heading)<.1);
console.log('Project selection, non-linear deliveries, replay protection and eased steering passed.');
