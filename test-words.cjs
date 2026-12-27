const fs=require('fs'),vm=require('vm'),assert=require('assert');
const ctx=vm.createContext({Date,console});
for(const name of ['expansion.js','cards.js'])vm.runInContext(fs.readFileSync(name,'utf8'),ctx);
const C=ctx.CultureCards,collect=new Map();
for(let month=0;month<12;month++){
 const family=C.makeDeck(false,new Date(2026,month,10));
 const adult=C.makeDeck(true,new Date(2026,month,10));
 assert.equal(family.filter(c=>c.id.startsWith('core:')||c.id.startsWith('exp:')).length,1172);
 assert.equal(new Set(family.filter(c=>c.id.startsWith('core:')||c.id.startsWith('exp:')).map(c=>c.category)).size,17);
 assert.equal(adult.length-family.length,20);
 assert(!family.some(c=>c.category==='18+ Humour'||c.id.startsWith('adult:')));
 for(const deck of [family,adult]){
  assert(deck.every(c=>C.isSingleWord(c.word)));
  assert.equal(new Set(deck.map(c=>c.word.toLowerCase())).size,deck.length);
  assert.equal(new Set(deck.map(c=>c.id)).size,deck.length);
 }
 for(const card of adult)collect.set(card.id,card);
}
assert.equal(collect.size,1252);
assert.equal(new Set([...collect.values()].map(c=>c.word.toLowerCase())).size,1252);
for(const word of ['Elephant','Beyoncé','Kangaroo'])assert(C.isSingleWord(word));
for(const word of ['','A frog','Dancing at a wedding','word!','two-words','42',' two','two\nwords'])assert(!C.isSingleWord(word));
const src=fs.readFileSync('app.js','utf8');
const extract=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const customCards=[{id:'custom:1',category:'Custom: Test',word:'Newword'},{id:'custom:2',category:'Custom: Test',word:'Old phrase'},{id:'custom:3',category:'Custom: Test',word:'Elephant'}];
const context=vm.createContext({CultureCards:C,customCards,VALID_DIFFICULTIES:['Mixed','Easy','Medium','Hard'],CATALOG_VERSION:2});
vm.runInContext(extract('function adultAllowed','function ageBandFor')+extract('function allCards','function persist(){')+extract('function catalog','function unused'),context);
context.state={ageBand:'adult',allowAdult:true,stage:'play',cards:[{id:'old1',word:'Elephant'},{id:'old2',word:'Old phrase'}],used:['old1','old2'],teams:[{name:'A',score:12},{name:'B',score:7}],current:{word:'Old phrase'},actions:[{card:{word:'Old phrase'}}],week:'2026-12-21',cycle:1,duration:60,sessionDate:'2026-12-26'};
assert(context.allCards().some(c=>c.word==='Newword'));
assert(!context.allCards().some(c=>c.word==='Old phrase'));
assert.equal(context.allCards().filter(c=>c.word==='Elephant').length,1);
context.migrateWordDeck({});
assert.equal(context.state.stage,'round');assert.equal(context.state.current,null);assert.equal(context.state.teams[0].score,12);assert.equal(context.state.teams[1].score,7);
assert(context.state.cards.every(c=>C.isSingleWord(c.word)));
assert(context.state.used.includes(context.state.cards.find(c=>c.word==='Elephant').id));
context.state.ageBand='teen';context.state.allowAdult=true;
assert(!context.allCards().some(c=>c.id.startsWith('adult:')||c.id.startsWith('custom:')));
assert(src.includes('if(!CultureCards.isSingleWord(word))'));
console.log('PASS: 1,172 core words, 60 seasonal words, 20 adult words, 17 core categories, all months unique, custom filtering, age gating, saved-deck migration.');
