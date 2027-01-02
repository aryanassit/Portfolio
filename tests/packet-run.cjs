const assert=require('node:assert/strict'),G=require('../dist/game-core.js');
for(const target of [...G.stations.map(s=>s.p),...G.charges,...G.crystals])assert(G.path(G.origin,target).length);
const run=(mode)=>{let s=G.start(mode);for(const d of [...Array(5).fill('up'),...Array(8).fill('right'),...Array(5).fill('down')])s=G.step(s,d);assert(s.won);assert.equal(s.delivered.length,3);assert(s.score>=750);return s};
console.log('Challenge and Explore completed:',run('challenge').score,run('explore').score);
let s=G.step(G.start(),'right');assert.equal(s.score,75);assert.equal(s.energy,27);s=G.step(G.start(),'left');assert.equal(s.turn,0);
s={...G.start(),energy:1};s=G.step(s,'wait');assert(s.ended&&!s.won);
s={...G.start(),p:[2,0],energy:2};s=G.step(s,'right');assert.equal(s.energy,28);
let collide=false;for(let t=0;t<12;t++){const s={...G.start(),p:[0,2],turn:t};if(G.step(s,'wait').energy===23)collide=true}assert(collide);console.log('Connectivity, crystals, battery depletion, recharge and collision passed');
