import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
const source=await readFile(new URL('./club.js',import.meta.url),'utf8');
const {newClub,validClub,applyClub,viewOf,totalLust,ending,people,clock}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('conversation, invitations and private activity',()=>{
 let s=newClub();assert(validClub(s));assert.equal(clock(12),'00:00');
 assert.equal(applyClub(s,{type:'invite'}),s);
 s=applyClub(s,{type:'reply',topic:0,reply:0});
 assert.equal(s.stats.vera.trust,1);
 s=applyClub(s,{type:'reply',topic:1,reply:0});
 s=applyClub(s,{type:'reply',topic:2,reply:1});
 assert.equal(s.stats.vera.trust,2);assert.equal(totalLust(s),2);
 s=applyClub(s,{type:'invite'});assert(s.invited.vera);
 s=applyClub(s,{type:'private',index:0});assert(s.privateMoment);
 assert.equal(ending(s)[0],'Vera’s invitation');
 const old=s.stats.vera.lust;
 s=applyClub(s,{type:'private',index:0});assert.equal(s.stats.vera.lust,old);
});
test('movement, outfit changes and turn limit',()=>{
 let s=applyClub(newClub(),{type:'move',room:'suite'});
 assert.equal(viewOf(s).person,'mara');assert.equal(viewOf(s).wardrobe,'wrapped');
 s=applyClub(s,{type:'outfit',outfit:'black'});assert.equal(viewOf(s).actor,'mara-suite');
 while(!s.ended)s=applyClub(s,{type:'light'});
 assert.equal(s.turn,12);assert(validClub(s));assert.equal(applyClub(s,{type:'light'}),s);
});
test('all characters can accept invitations without repeat rewards',()=>{
 for(const [id,p] of Object.entries(people)){
  let s=newClub();if(p.room!=='lounge')s=applyClub(s,{type:'move',room:p.room});
  s=applyClub(s,{type:'reply',topic:0,reply:0});
  s=applyClub(s,{type:'reply',topic:1,reply:0});
  s=applyClub(s,{type:'activity',index:1});
  assert(s.stats[id].trust>=2&&s.stats[id].lust>=1);
  s=applyClub(s,{type:'invite'});assert(s.invited[id]);
 }
});

