const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('app.js','utf8'), html=fs.readFileSync('index.html','utf8');
const extract=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to));
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const [,id] of src.matchAll(/\$\("([^"]+)"\)/g)) assert(ids.includes(id),'Missing DOM id: '+id);
const els=Object.fromEntries(ids.map(id=>[id,{value:'',hidden:true,textContent:'',focus(){}}]));
let state,shown,restores,customRendered,newGames;
const ctx=vm.createContext({$:id=>els[id],adultAllowed:()=>state.ageBand==='adult'&&state.allowAdult===true,
openUtility:x=>shown=x,closeUtility:()=>shown='home',renderCustom:()=>customRendered++,restoreScreen:()=>restores++,newGame:()=>newGames++,window:{confirm:()=>true}});
vm.runInContext(extract('function ageBandFor','function syncAge')+extract('let ageCheckPurpose','$("customBack")'),ctx);
Object.defineProperty(ctx,'state',{get:()=>state});
const start=(ageBand,allowAdult)=>{state={ageBand,allowAdult,cards:[{id:'saved'}]};shown='home';restores=customRendered=newGames=0};
const open=purpose=>vm.runInContext('openAgeCheck('+JSON.stringify(purpose)+')',ctx);
const submit=age=>{els.checkAge.value=String(age);els.ageCheckForm.onsubmit({preventDefault(){}})};
start('adult',true);open('resume');assert.equal(shown,'age-check');assert.equal(els.checkAge.value,'');
for(const age of ['',0,121,17.5,17,12]){submit(age);assert.equal(restores,0);assert.equal(shown,'age-check');assert.equal(state.allowAdult,true)}
assert.equal(els.ageCheckError.hidden,false);assert.equal(els.ageCheckNew.hidden,false);
els.ageCheckBack.onclick();assert.equal(shown,'home');assert.equal(restores,0);
open('resume');submit(18);assert.equal(restores,1);assert.equal(state.allowAdult,true);assert.equal(els.checkAge.value,'');
start('teen',false);open('resume');submit(18);assert.equal(restores,1);assert.equal(state.allowAdult,false);
start('adult',false);open('resume');submit(12);assert.equal(restores,1);assert.equal(state.ageBand,'child');assert.equal(state.allowAdult,false);
start('adult',true);open('custom');submit(17);assert.equal(customRendered,0);assert.equal(els.ageCheckNew.hidden,true);submit(18);assert.equal(customRendered,1);assert.equal(shown,'custom');
start('adult',true);open('resume');submit(13);els.ageCheckNew.onclick();assert.equal(newGames,1);
assert(src.includes('$("resumeGame").onclick=()=>openAgeCheck("resume")'));
assert(fs.readFileSync('sw.js','utf8').includes('culture-clash-v0.2.5'));
console.log('PASS: DOM ID references, invalid ages, underage block, adult resume, unchanged saved session, family resume, custom gate, new-game option, cache version.');
