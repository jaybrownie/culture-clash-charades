/* Act It Out! — Culture Clash: dependency-free mobile-first game engine.
 * Guest gameplay and local-only saved sessions. No network accounts or telemetry.
 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const STORE="culture-clash-session-v1";
const CUSTOM_STORE="culture-clash-custom-v1";
const HISTORY_STORE="culture-clash-history-v1";
const MAX_CUSTOM=300;
const CATALOG_VERSION=2;
const VALID_DIFFICULTIES=["Mixed","Easy","Medium","Hard"];
const PALETTE=["#4169E1","#87CEEB","#142D65","#40E0D0","#0F52BA","#C5E8F7"];
const DEFAULT_NAMES=["Royal Blue","Sky Blue","Navy Blue","Turquoise","Sapphire Blue","Ice Blue"];
const names=DEFAULT_NAMES.slice(0,2);
const MODES={
 classic:"One person acts without talking; their teammates guess.",
 "heads-up":"Hold the screen facing teammates. They act; a referee uses the Correct and Pass buttons.",
 reverse:"Everyone on the team acts together; one teammate guesses."
};
const SCREENS=["home","teams","round","play","results","finish","help","custom","history","age-check"];
const initial=()=>({teams:names.map((name,i)=>({name,color:PALETTE[i],score:0})),duration:60,sound:true,allowAdult:false,ageBand:null,catalogVersion:CATALOG_VERSION,first:"random",turn:0,round:1,week:"",cards:[],used:[],cycle:1,mode:"classic",category:"Random Mix",difficulty:"Mixed",stage:"home",current:null,roundCorrect:0,roundPass:0,actions:[],remaining:60,paused:true,sessionCorrect:0,sessionPass:0,roundsCompleted:0});
let state=initial(),interval=null,deadline=0,audioContext=null,installEvent=null,toastTimer=null,helpReturn="home",countdownTimer=null,customCards=readSavedList(CUSTOM_STORE),gameHistory=readSavedList(HISTORY_STORE);
function readSavedList(key){
 try{const value=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(value)?value:[]}catch(e){return []}
}
function persistList(key,list){try{localStorage.setItem(key,JSON.stringify(list))}catch(e){toast("Browser storage full. Cannot save this change.")}}
function validAgeBand(b){return ["child","teen","adult"].includes(b)}
function adultAllowed(){return state.ageBand==="adult"&&state.allowAdult===true}
function cardAllowed(c){return !!c&&CultureCards.isSingleWord(c.word)&&(adultAllowed()||(!String(c.id).startsWith("adult:")&&c.category!=="18+ Humour"&&!String(c.id).startsWith("custom:")&&!String(c.category).startsWith("Custom:")))}
function ageBandFor(age){const n=Number(age);return String(age).trim()!==""&&Number.isInteger(n)&&n>=1&&n<=120?(n<13?"child":n<18?"teen":"adult"):null}
function syncAge(){state.ageBand=ageBandFor($("playerAge").value); $("adultToggle").disabled=state.ageBand!=="adult";if(state.ageBand!=="adult"){state.allowAdult=false;$("adultToggle").checked=false} $("launch").disabled=!validAgeBand(state.ageBand)}
function allCards(){
 const core=catalog();
 const ids=new Set(core.map(c=>c.id)),words=new Set(core.map(c=>c.word.toLowerCase()));
 for(const card of customCards)if(cardAllowed(card)&&card.id&&!ids.has(card.id)&&!words.has(card.word.toLowerCase())){
  core.push({...card,category:card.category||"Custom",difficulty:VALID_DIFFICULTIES.includes(card.difficulty)?card.difficulty:"Medium"});ids.add(card.id);words.add(card.word.toLowerCase())
 }
 return core.filter(cardAllowed);
}
function migrateWordDeck(value){
 if(value.catalogVersion===CATALOG_VERSION)return;
 if(["round","play","results"].includes(state.stage)){
  const oldUsed=new Set(state.used),seenWords=new Set((state.cards||[]).filter(c=>oldUsed.has(c.id)&&CultureCards.isSingleWord(c.word)).map(c=>c.word.toLowerCase()));
  state.cards=CultureCards.seededShuffle(allCards(),state.week+"-words-"+state.cycle);
  state.used=state.cards.filter(c=>seenWords.has(c.word.toLowerCase())).map(c=>c.id);
  state.current=null;state.actions=[];state.category="Random Mix";state.difficulty="Mixed";state.paused=true;
  if(state.stage==="play"){state.stage="round";state.roundCorrect=0;state.roundPass=0;state.remaining=state.duration}
 }
 state.catalogVersion=CATALOG_VERSION;
}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(state))}catch(e){console.warn("Unable to save session",e)}}
function restore(){try{
 const value=JSON.parse(localStorage.getItem(STORE)||"null");
 if(!value||!Array.isArray(value.teams)||value.teams.length<2||value.teams.length>6||!Array.isArray(value.used)||!["home","teams","round","play","results","finish"].includes(value.stage))return false;
 state=Object.assign(initial(),value);
 if(!validAgeBand(state.ageBand)){state=initial();return false}
 migrateWordDeck(value);
 if(!adultAllowed()){state.allowAdult=false;state.cards=state.cards.filter(cardAllowed);state.used=state.used.filter(id=>state.cards.some(c=>c.id===id));if(state.current&&!cardAllowed(state.current)){state.current=null;state.stage="round";state.actions=[]}else if(state.actions.some(a=>a.card&&!cardAllowed(a.card))){state.actions=[]}if(!state.cards.some(c=>c.category===state.category))state.category="Random Mix";if(!state.cards.length&&["round","play","results"].includes(state.stage)){state=initial();return false}}
 state.teams=state.teams.map((t,i)=>({name:String(t.name||"Team "+(i+1)).slice(0,24),color:PALETTE[i],score:Math.max(0,Number(t.score)||0)}));
 // Reloaded games never run a hidden timer: the user resumes manually.
 if(state.stage==="play")state.paused=true;
 return true;
}catch(e){return false}}
function show(screen){
 for(const name of SCREENS)$("screen-"+name).hidden=name!==screen;
 state.stage=screen;persist();
 if(screen!=="play"&&pendingUpdate)applyUpdateIfSafe();
}
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,3500)}
function sound(frequency=780,duration=.12){if(!state.sound)return;try{audioContext=audioContext||new(window.AudioContext||window.webkitAudioContext)();audioContext.resume();const o=audioContext.createOscillator(),gain=audioContext.createGain();o.type="sine";o.frequency.value=frequency;gain.gain.value=.06;o.connect(gain);gain.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+duration)}catch(e){}}
function catalog(){return CultureCards.makeDeck(adultAllowed(),new Date(state.sessionDate||Date.now()))}
function unused(category,difficulty=state.difficulty){
 const used=new Set(state.used);
 return state.cards.filter(c=>cardAllowed(c)&&!used.has(c.id)&&(category==="Random Mix"||c.category===category)&&(difficulty==="Mixed"||(c.difficulty||"Easy")===difficulty));
}
function activeCategories(){const values=["Random Mix",...new Set(state.cards.map(c=>c.category))];return values.map(category=>({category,count:unused(category,state.difficulty).length}))}
function setOptions(select,options,current){
 select.replaceChildren();
 for(const entry of options){const o=document.createElement("option");o.value=entry.value;o.textContent=entry.label;o.disabled=!!entry.disabled;select.add(o)}
 if([...select.options].some(o=>o.value===current&&!o.disabled))select.value=current;
}
function teamEditor(){
 const holder=$("teamEditor");holder.replaceChildren();
 state.teams.forEach((team,i)=>{
  const row=document.createElement("div");row.className="edit-row";
  const stripe=document.createElement("span");stripe.className="team-stripe";stripe.style.background=team.color;
  const input=document.createElement("input");input.type="text";input.maxLength=24;input.setAttribute("aria-label","Team "+(i+1)+" name");input.value=team.name;input.placeholder="Team "+(i+1);
  input.addEventListener("input",()=>{team.name=input.value.slice(0,24);firstOptions();persist()});
  const remove=document.createElement("button");remove.className="icon-button";remove.textContent="×";remove.title="Remove team "+(i+1);remove.setAttribute("aria-label","Remove team "+(i+1));remove.disabled=state.teams.length<=2;
  remove.onclick=()=>{if(state.teams.length<=2)return;state.teams.splice(i,1);state.teams.forEach((t,j)=>t.color=PALETTE[j]);if(state.turn>=state.teams.length)state.turn=0;teamEditor();firstOptions();persist()};
  row.append(stripe,input,remove);holder.append(row);
 });
 $("addTeam").disabled=state.teams.length===6;
}
function firstOptions(){
 const current=$("firstTeam").value||state.first;
 const options=[{value:"random",label:"🎲 Random draw"},...state.teams.map((t,i)=>({value:String(i),label:(t.name.trim()||"Team "+(i+1))+" goes first"}))];
 setOptions($("firstTeam"),options,current);
}
function setupForm(){
 teamEditor();firstOptions();
 $("duration").value=String(state.duration);
 $("playerAge").value="";
 $("adultToggle").checked=false;syncAge();
 $("soundToggle").checked=state.sound;
 show("teams");
}
function scoreTiles(target){
 const el=$(target);el.replaceChildren();
 const sorted=state.teams.map((t,i)=>({...t,index:i}));if(target==="finalBoard")sorted.sort((a,b)=>b.score-a.score);
 for(const t of sorted){
  const tile=document.createElement("div");tile.className="score-tile"+(t.index===state.turn&&target!=="finalBoard"?" current":"");
  const name=document.createElement("div");name.className="score-name";
  const dot=document.createElement("span");dot.className="team-dot";dot.style.background=t.color;
  const txt=document.createElement("span");txt.textContent=t.name||"Team "+(t.index+1);
  name.append(dot,txt);
  const value=document.createElement("div");value.className="score-value";value.textContent=t.score;
  tile.append(name,value);
  if(target==="scoreboard"){
   const actions=document.createElement("div");actions.className="score-adjust";
   for(const [delta,text] of [[-1,"−"],[1,"+"]]){
    const btn=document.createElement("button");btn.type="button";btn.className="score-adjust-btn";
    btn.textContent=text;btn.setAttribute("aria-label",(delta===1?"Add":"Remove")+" point for "+t.name);
    btn.onclick=()=>adjustScore(t.index,delta);actions.append(btn);
   }
   tile.append(actions);
  }
  el.append(tile);
 }
}
function refreshRound(){
 const team=state.teams[state.turn];
 $("roundIndex").textContent="ROUND "+state.round+" • NO SCORE LIMIT";
 $("roundTitle").textContent="Pick your vibe.";
 $("turnLabel").textContent=(team.name||"Team "+(state.turn+1))+" is up!";
 scoreTiles("scoreboard");
 const categories=activeCategories();
 if(!unused("Random Mix","Mixed").length){
  state.cycle++;state.used=[];state.cards=CultureCards.seededShuffle(state.cards,state.week+"-cycle-"+state.cycle);toast("All cards played! Fresh reshuffle; scores kept.");return refreshRound();
 }
 if(!categories.some(c=>c.count>0)){
  state.difficulty="Mixed";return refreshRound();
 }
 setOptions($("category"),categories.map(c=>({value:c.category,label:c.category+" ("+c.count+" left)",disabled:c.count===0})),state.category);
 $("difficulty").value=state.difficulty;
 showDifficultyCount();
 $("mode").value=state.mode in MODES?state.mode:"classic";modeHint();
 $("deckStatus").textContent=(state.cards.length-state.used.length)+"/"+state.cards.length+" cards left • Deck "+state.cycle;
 show("round");
}
function modeHint(){$("modeHint").textContent=MODES[$("mode").value]||MODES.classic}
function showDifficultyCount(){
 const category=$("category").value;
 const available=unused(category,$("difficulty").value);
 $("difficultyCount").textContent=available.length+" cards available for this combination.";
 $("beginRound").disabled=available.length===0;
}
function adjustScore(i,delta){
 if(state.stage!=="round")return;
 state.teams[i].score=Math.max(0,state.teams[i].score+delta);
 scoreTiles("scoreboard");persist();
}
function launch(){
 syncAge();if(!validAgeBand(state.ageBand)){toast("Enter the youngest player’s age (1–120).");return}
 state.teams=state.teams.map((t,i)=>({name:(t.name.trim()||"Team "+(i+1)),color:PALETTE[i],score:0}));
 state.duration=Number($("duration").value);state.allowAdult=state.ageBand==="adult"&&$("adultToggle").checked;state.sound=$("soundToggle").checked;state.first=$("firstTeam").value;
 state.turn=state.first==="random"?Math.floor(Math.random()*state.teams.length):Math.min(state.teams.length-1,Math.max(0,Number(state.first)||0));
 state.round=1;state.cycle=1;state.used=[];state.sessionDate=new Date().toISOString();state.week=CultureCards.weekKey(new Date());state.mode="classic";state.category="Random Mix";
 state.cards=CultureCards.seededShuffle(allCards(),state.week+"-cycle-1");state.difficulty="Mixed";state.sessionId=Date.now().toString(36)+Math.random().toString(36).slice(2);state.sessionCorrect=0;state.sessionPass=0;state.roundsCompleted=0;state.actions=[];state.current=null;
 $("resumeGame").hidden=false;
 toast("Starting team: "+state.teams[state.turn].name);
 refreshRound();
}
function cancelCountdown(){
 if(countdownTimer!==null){clearTimeout(countdownTimer);countdownTimer=null}
 const cover=$("countdownCover");if(cover)cover.hidden=true;
}
function countdown(seconds,done){
 cancelCountdown();
 $("countdownCover").hidden=false;
 let left=seconds;
 const step=()=>{
  if(state.stage!=="play"){cancelCountdown();return}
  if(left===0){cancelCountdown();done();return}
  $("countdownValue").textContent=String(left);
  sound(700+left*90,.11);
  left--;
  countdownTimer=setTimeout(step,1000);
 };
 step();
}
function begin(){
 state.category=$("category").value;state.mode=$("mode").value;state.difficulty=$("difficulty").value;
 if(!unused(state.category).length){toast("No cards left in that category.");return}
 state.roundCorrect=0;state.roundPass=0;state.remaining=state.duration;state.actions=[];state.paused=false;
 $("actingTeam").textContent=state.teams[state.turn].name;
 $("roundPts").textContent="+0 this round";
 $("pauseCover").hidden=true;
 $("pause").textContent="Ⅱ Pause";$("undo").disabled=true;
 nextCard();
 show("play");state.paused=true;
 $("pauseCover").hidden=true;lastSecond=-1;paintClock();
 countdown(3,()=>{
  state.paused=false;
  deadline=Date.now()+state.remaining*1000;
  lastSecond=-1;paintClock();sound(850,.15);
  interval=setInterval(tick,100);
  persist();
 });
}
function nextCard(){
 const options=unused(state.category,state.difficulty);
 if(options.length===0){endRound("Category complete");return}
 // Cards were shuffled as the game began; pick from the remaining tail in the frozen session pool.
 const card=options[options.length-1];
 state.current=card;state.used.push(card.id);
 $("cardCategory").textContent=card.category;
 $("cardWord").textContent=card.word;
 $("cardHint").textContent=state.mode==="heads-up"?"Team acts • Referee scores":state.mode==="reverse"?"Everyone acts • One guesses":"No talking • Act it out!";
 persist();
}
function renderCard(){
 if(!cardAllowed(state.current))return;
 $("cardCategory").textContent=state.current.category;$("cardWord").textContent=state.current.word;
 $("cardHint").textContent=state.mode==="heads-up"?"Team acts • Referee scores":state.mode==="reverse"?"Everyone acts • One guesses":"No talking • Act it out!";
}
function tick(){
 if(state.paused)return;
 state.remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
 paintClock();
 if(state.remaining===0){sound(290,.45);endRound("Time's up!")}
}
let lastSecond=-1;
function paintClock(){
 const seconds=state.remaining;
 $("timer").textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
 $("timer").classList.toggle("danger",seconds<=10);
 $("meterBar").style.width=(100*seconds/state.duration)+"%";
 if(seconds!==lastSecond&&seconds<=5&&seconds>0&&!state.paused)sound(960,.09);
 if(seconds!==lastSecond&&seconds%2===0)persist();
 lastSecond=seconds;
}
function mark(isCorrect){
 if(state.paused||state.stage!=="play")return;
 if(Date.now()>=deadline){endRound("Time's up!");return}
 const action={correct:isCorrect,card:state.current};
 state.actions.push(action);
 if(isCorrect){state.teams[state.turn].score++;state.roundCorrect++;state.sessionCorrect++;sound(1100,.11)}
 else{state.roundPass++;state.sessionPass++;sound(380,.11)}
 $("roundPts").textContent="+"+state.roundCorrect+" this round";$("undo").disabled=false;
 nextCard();
}
function undo(){
 if(state.paused||state.stage!=="play"||!state.actions.length)return;
 const action=state.actions.pop();
 if(!cardAllowed(action.card)){ $("undo").disabled=!state.actions.length;return }
 if(action.correct){state.teams[state.turn].score=Math.max(0,state.teams[state.turn].score-1);state.roundCorrect--;state.sessionCorrect--}
 else{state.roundPass--;state.sessionPass--}
 // Rewind to the just-judged card; the currently displayed next card becomes available again.
 if(state.current){state.used=state.used.filter(id=>id!==state.current.id)}
 state.current=action.card;
 $("roundPts").textContent="+"+state.roundCorrect+" this round";
 $("undo").disabled=!state.actions.length;renderCard();sound(600,.12);persist();
}
function pause(){
 if(state.paused)return;
 state.remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));state.paused=true;
 clearInterval(interval);$("pauseCover").hidden=false;paintClock();persist();
}
function resume(){
 if(!state.paused)return;
 state.paused=false;$("pauseCover").hidden=true;deadline=Date.now()+state.remaining*1000;lastSecond=-1;
 interval=setInterval(tick,100);paintClock();persist();
}
function endRound(reason){
 if(state.stage!=="play")return;
 cancelCountdown();clearInterval(interval);state.paused=true;state.roundsCompleted++;
 $("resultsTitle").textContent=reason;
 $("resultsSummary").textContent="+"+state.roundCorrect+" points";
 $("resultsDetails").textContent=state.teams[state.turn].name+": "+state.roundCorrect+" correct • "+state.roundPass+" passed";
 scoreTiles("resultsBoard");show("results");
}
function nextRound(){
 state.turn=(state.turn+1)%state.teams.length;state.round++;state.actions=[];state.current=null;state.paused=true;refreshRound();
}
function finish(){
 cancelCountdown();clearInterval(interval);
 const max=Math.max(...state.teams.map(t=>t.score));
 const winners=state.teams.filter(t=>t.score===max).map(t=>t.name);
 $("winnerBanner").textContent=winners.length===1?"🏆 "+winners[0]+" leads with "+max+" points!":"A tie! "+winners.join(" & ")+" — "+max+" points.";
 $("sessionStats").textContent=state.roundsCompleted+" completed rounds • "+state.sessionCorrect+" correct • "+state.sessionPass+" passes • "+state.used.length+" unique cards shown • "+state.cycle+" deck(s)";
 scoreTiles("finalBoard");show("finish");$("resumeGame").hidden=true;
 if(state.sessionId&&!gameHistory.some(entry=>entry.id===state.sessionId)){
  gameHistory.unshift({id:state.sessionId,ended:new Date().toISOString(),rounds:state.roundsCompleted,correct:state.sessionCorrect,passes:state.sessionPass,teams:state.teams.map(t=>({name:t.name,score:t.score}))});
  gameHistory=gameHistory.slice(0,50);persistList(HISTORY_STORE,gameHistory);
 }
}
function newGame(){cancelCountdown();clearInterval(interval);state=initial();setupForm()}
function restoreScreen(){
 $("resumeGame").hidden=state.stage==="home"||state.stage==="teams"||state.stage==="finish";
 if(state.stage==="round")refreshRound();
 else if(state.stage==="results"){scoreTiles("resultsBoard");$("resultsTitle").textContent="Round complete";$("resultsSummary").textContent="+"+state.roundCorrect+" points";$("resultsDetails").textContent=state.teams[state.turn].name+": "+state.roundCorrect+" correct • "+state.roundPass+" passed";show("results")}
 else if(state.stage==="play"){if(!state.current){refreshRound();return}$("actingTeam").textContent=state.teams[state.turn].name;$("roundPts").textContent="+"+state.roundCorrect+" this round";$("undo").disabled=!state.actions.length;renderCard();state.paused=true;$("pauseCover").hidden=false;paintClock();show("play")}
 else show("home");
}
function renderCustom(){
 $("customCount").textContent=customCards.length+" custom cards saved (maximum "+MAX_CUSTOM+").";
 const el=$("customList");el.replaceChildren();
 if(!customCards.length){const p=document.createElement("p");p.className="lead";p.textContent="No custom cards yet. Add your first prompt above.";el.append(p);return}
 for(const card of customCards.slice().reverse()){
  const row=document.createElement("div");row.className="custom-entry";
  const details=document.createElement("div");const title=document.createElement("strong");title.textContent=card.word;
  const detail=document.createElement("small");detail.textContent=card.category+" • "+card.difficulty+(CultureCards.isSingleWord(card.word)?"":" • Excluded: phrases no longer play");
  details.append(title,detail);
  const remove=document.createElement("button");remove.className="icon-button";remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Remove "+card.word);
  remove.onclick=()=>{customCards=customCards.filter(c=>c.id!==card.id);persistList(CUSTOM_STORE,customCards);renderCustom();toast("Card removed from future games.")};
  row.append(details,remove);el.append(row);
 }
}
function addCustom(){
 const category=$("customCategory").value.trim().replace(/\\s+/g," ").slice(0,35);
 const word=$("customWord").value.trim().replace(/\\s+/g," ").slice(0,100);
 const difficulty=$("customDifficulty").value;
 if(!category||!word){toast("Enter a category and one word.");return}
 if(!CultureCards.isSingleWord(word)){toast("Enter one word only, with no spaces or punctuation.");return}
 if(customCards.length>=MAX_CUSTOM){toast("Custom card limit reached.");return}
 if([...CultureCards.makeDeck(true),...customCards].some(c=>String(c.word).toLowerCase()===word.toLowerCase())){toast("This card is already in that category.");return}
 customCards.push({id:"custom:"+Date.now().toString(36)+Math.random().toString(36).slice(2),category:"Custom: "+category.replace(/^Custom: /i,""),word,difficulty});
 persistList(CUSTOM_STORE,customCards);$("customWord").value="";renderCustom();toast("Custom card added!");
}
function renderHistory(){
 const el=$("historyList");el.replaceChildren();
 $("clearHistory").disabled=!gameHistory.length;
 if(!gameHistory.length){const p=document.createElement("p");p.className="tip";p.textContent="No completed sessions yet. Finish a game to save its scores.";el.append(p);return}
 for(const item of gameHistory){
  if(!item||!Array.isArray(item.teams))continue;
  const box=document.createElement("div");box.className="history-entry";
  const date=document.createElement("strong");date.textContent=new Date(item.ended).toLocaleDateString(undefined,{dateStyle:"medium"});
  const summary=document.createElement("p");summary.textContent=item.rounds+" rounds • "+item.correct+" correct answers";
  const teams=document.createElement("div");teams.className="history-teams";
  for(const t of [...item.teams].sort((a,b)=>b.score-a.score)){
   const row=document.createElement("div");row.textContent=t.name+" — "+t.score;teams.append(row);
  }
  box.append(date,summary,teams);el.append(box);
 }
}
function openUtility(screen){
 for(const name of SCREENS)$("screen-"+name).hidden=name!==screen;
 window.scrollTo({top:0,behavior:"smooth"});
}
function closeUtility(screen){
 $("screen-"+screen).hidden=true;$("screen-home").hidden=false;
 window.scrollTo({top:0,behavior:"smooth"});
}
// Saved sessions and unreviewed custom packs must not trust an earlier player's age.
// Keep the saved session unchanged while this prompt is open or if access is denied.
let ageCheckPurpose=null;
function openAgeCheck(purpose){
 ageCheckPurpose=purpose;
 $("ageCheckTitle").textContent="Confirm the youngest player’s age";
 $("ageCheckIntro").textContent=purpose==="resume"?"Confirm the youngest player’s age before resuming your saved game.":"Custom cards are unreviewed and available only to adult groups.";
 $("checkAge").value="";
 $("ageCheckError").hidden=true;
 $("ageCheckNew").hidden=true;
 openUtility("age-check");
 $("checkAge").focus();
}
function closeAgeCheck(){
 ageCheckPurpose=null;
 $("checkAge").value="";
 closeUtility("age-check");
}
function confirmAgeCheck(event){
 event.preventDefault();
 const band=ageBandFor($("checkAge").value);
 const purpose=ageCheckPurpose;
 if(!band||!purpose)return;
 const restricted=purpose==="custom"||(purpose==="resume"&&adultAllowed());
 if(restricted&&band!=="adult"){
  $("ageCheckError").textContent=purpose==="resume"?"This saved game includes adult or unreviewed cards. Under-18 groups must start a new family-friendly game. Your saved game has not been changed.":"Custom card packs are unavailable to under-18 groups.";
  $("ageCheckError").hidden=false;
  $("ageCheckNew").hidden=purpose!=="resume";
  $("checkAge").value="";
  return;
 }
 closeAgeCheck();
 if(purpose==="custom"){renderCustom();openUtility("custom");return}
 // Do not elevate a previously family-only deck after an adult confirmation.
 if(band!=="adult"){state.ageBand=band;state.allowAdult=false}
 restoreScreen();
}
$("ageCheckForm").onsubmit=confirmAgeCheck;
$("ageCheckBack").onclick=closeAgeCheck;
$("ageCheckNew").onclick=()=>{closeAgeCheck();if(window.confirm("Start a new game and replace the saved session?"))newGame()};
$("homeCustom").onclick=()=>openAgeCheck("custom");
$("customBack").onclick=()=>closeUtility("custom");
$("addCard").onclick=addCustom;
$("homeHistory").onclick=()=>{renderHistory();openUtility("history")};
$("historyBack").onclick=()=>closeUtility("history");
$("clearHistory").onclick=()=>{if(!window.confirm("Delete all locally saved game history?"))return;gameHistory=[];persistList(HISTORY_STORE,gameHistory);renderHistory();toast("History cleared.")};
$("newGame").onclick=newGame;
$("resumeGame").onclick=()=>openAgeCheck("resume");
$("addTeam").onclick=()=>{if(state.teams.length>=6)return;state.teams.push({name:DEFAULT_NAMES.find(n=>!state.teams.some(t=>t.name===n))||"Team "+(state.teams.length+1),color:PALETTE[state.teams.length],score:0});teamEditor();firstOptions();persist()};
$("launch").onclick=launch;
$("mode").onchange=modeHint;
$("beginRound").onclick=begin;
$("correct").onclick=()=>mark(true);$("pass").onclick=()=>mark(false);$("undo").onclick=undo;
$("pause").onclick=pause;$("resume").onclick=resume;$("endRound").onclick=()=>endRound("Round finished");
$("nextRound").onclick=nextRound;$("finishGame").onclick=finish;$("sessionEnd").onclick=finish;
$("again").onclick=newGame;$("editTeams").onclick=()=>{setupForm();toast("Starting a new session will reset the current scores.")};
function openHelp(){
 const visible=SCREENS.find(name=>!$("screen-"+name).hidden);
 if(visible&&visible!=="help")helpReturn=visible;
 if(helpReturn==="play"){if(!$("countdownCover").hidden){cancelCountdown();state.paused=true;$("pauseCover").hidden=false}else pause()}
 for(const name of SCREENS)$("screen-"+name).hidden=name!=="help";
 $("helpTitle").focus?.();
 window.scrollTo({top:0,behavior:"smooth"});
}
function closeHelp(){
 $("screen-help").hidden=true;
 $("screen-"+helpReturn).hidden=false;
 window.scrollTo({top:0,behavior:"smooth"});
}
$("homeRules").onclick=openHelp;
$("footerRules").onclick=openHelp;
$("helpBack").onclick=closeHelp;
document.querySelectorAll("[data-nav]").forEach(btn=>btn.onclick=()=>show(btn.dataset.nav));
$("category").onchange=()=>{state.category=$("category").value;showDifficultyCount();persist()};
$("difficulty").onchange=()=>{state.difficulty=$("difficulty").value;refreshRound();persist()};
$("mode").addEventListener("change",()=>{state.mode=$("mode").value;persist()});
$("soundToggle").onchange=()=>{state.sound=$("soundToggle").checked;persist()};
$("playerAge").oninput=()=>{syncAge()};
$("adultToggle").onchange=()=>{state.allowAdult=state.ageBand==="adult"&&$("adultToggle").checked;};
$("duration").onchange=()=>{state.duration=Number($("duration").value);persist()};
$("firstTeam").onchange=()=>{state.first=$("firstTeam").value;persist()};
function isInstalled(){
 return window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
}
function updateInstallButtons(){
 const installed=isInstalled();
 for(const id of ["homeInstall","helpInstall","installBtn"]){
  $(id).hidden=installed;
 }
}
async function installApp(){
 if(isInstalled()){toast("App already installed on this device.");return}
 if(installEvent){
  const prompt=installEvent;installEvent=null;
  try{
   await prompt.prompt();
   const result=await prompt.userChoice;
   if(result.outcome==="accepted")toast("Installation accepted!");
   else toast("You can install any time from your browser menu.");
  }catch(e){toast("Use your browser menu to install the app.")}
  return;
 }
 openHelp();
 $("installGuide").scrollIntoView({behavior:"smooth",block:"center"});
 toast("Follow the instructions for your device below.");
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;updateInstallButtons()});
window.addEventListener("appinstalled",()=>{installEvent=null;updateInstallButtons();toast("App installed! Enjoy the game.")});
for(const id of ["homeInstall","helpInstall","installBtn"])$(id).onclick=installApp;
updateInstallButtons();
window.addEventListener("online",()=>{$("offlineBadge").textContent="Online"});
window.addEventListener("offline",()=>{$("offlineBadge").textContent="Offline mode"});
$("offlineBadge").textContent=navigator.onLine?"Online • offline capable":"Offline mode";
/* Automatic, safe PWA release updates.
 * Download in the background while online; never restart an ongoing round.
 * Existing local scores/custom cards/history remain untouched by app-shell refresh.
 */
let swRegistration=null, pendingUpdate=null, updateLastChecked=0, updateActivationStarted=false;
const UPDATE_INTERVAL=60*60*1000, MIN_CHECK_GAP=5*60*1000;
function roundIsVisible(){
 return !$("screen-play").hidden;
}
function showUpdateBanner(message,canApply){
 $("updateBanner").hidden=false;
 $("updateMessage").textContent=message;
 $("updateNow").hidden=!canApply;
}
function applyUpdateIfSafe(){
 if(!pendingUpdate||updateActivationStarted)return;
 if(roundIsVisible()){
  showUpdateBanner("Update downloaded. It will install after the current round.",false);
  return;
 }
 // Save the game before replacing the page and activating the new worker.
 persist();
 updateActivationStarted=true;
 showUpdateBanner("Updating game… your progress is saved.",false);
 pendingUpdate.postMessage({type:"SKIP_WAITING"});
}
function updateDetected(registration){
 if(!navigator.serviceWorker.controller||!registration.waiting)return;
 pendingUpdate=registration.waiting;
 applyUpdateIfSafe();
}
function monitorInstalling(registration){
 const worker=registration.installing;
 if(!worker)return;
 worker.addEventListener("statechange",()=>{
  if(worker.state==="installed")updateDetected(registration);
 });
}
async function checkForUpdate(force=false){
 if(!swRegistration||!navigator.onLine)return;
 const now=Date.now();
 if(!force&&now-updateLastChecked<MIN_CHECK_GAP)return;
 updateLastChecked=now;
 try{await swRegistration.update();updateDetected(swRegistration)}
 catch(error){console.info("Update check will retry when online",error)}
}
function initiateAutoUpdate(){
 if(!("serviceWorker" in navigator)||location.protocol==="file:")return;
 const wasControlled=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(!wasControlled)return; // No forced reload on first install.
  persist();
  window.location.reload();
 });
 navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
  swRegistration=reg;
  updateDetected(reg);
  reg.addEventListener("updatefound",()=>monitorInstalling(reg));
  if(reg.installing)monitorInstalling(reg);
  checkForUpdate(true);
  // Open installed apps check at least hourly while running and when brought to foreground.
  setInterval(()=>checkForUpdate(),UPDATE_INTERVAL);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkForUpdate()});
  window.addEventListener("focus",()=>checkForUpdate());
  window.addEventListener("online",()=>checkForUpdate(true));
 }).catch(error=>console.warn("Service worker registration failed",error));
}
$("updateNow").onclick=()=>applyUpdateIfSafe();
window.addEventListener("load",initiateAutoUpdate);

restore();$("deckStatus").textContent=CultureCards.makeDeck(false).length+" cards • weekly rotation";
const savedStage=state.stage;
if(savedStage!=="home"&&savedStage!=="finish"&&savedStage!=="teams")$("resumeGame").hidden=false;
show("home");
// Showing the landing screen must not discard an unfinished saved session.
if(!["home","teams","finish"].includes(savedStage)){state.stage=savedStage;persist()}
})();
