/* v0.2.0 expanded action bank. Each base action is a unique Easy card,
 * plus eight playful variations with explicit difficulty. This produces
 * 900 fresh playable cards across ten themed categories, in addition to
 * the 200 legacy cards. Every card is deterministic and offline-ready.
 */
(function(root){
"use strict";
const BASE={"Party Situations":["Dancing at a wedding","Cutting a birthday cake","Blowing party balloons","Playing musical chairs","Making a toast","Losing at karaoke","Opening a surprise gift","Taking a group selfie","Serving party snacks","Cleaning up confetti"],"Travel Adventures":["Checking in at an airport","Dragging a suitcase","Riding a crowded bus","Getting lost in a city","Packing a backpack","Reading a road map","Hailing a taxi","Going through security","Waiting at baggage claim","Asking for directions"],"Food & Cooking":["Making pancakes","Kneading bread","Stirring a giant pot","Grilling burgers","Chopping vegetables","Decorating a cupcake","Rolling pizza dough","Peeling a banana","Making a milkshake","Serving hot soup"],"Jobs & Careers":["Directing traffic","Teaching a class","Delivering a package","Taking a customer's order","Fixing a leaking pipe","Taking a photograph","Examining a patient","Building a bookshelf","Hosting a radio show","Answering customer complaints"],"Outdoor Escapades":["Pitching a tent","Walking in strong wind","Climbing a hill","Flying a kite","Skipping stones","Planting a tree","Paddling a canoe","Crossing a muddy field","Watching birds","Looking for a waterfall"],"Sports Moments":["Shooting a basketball","Celebrating a goal","Running a relay","Swinging a tennis racket","Bowing after a dance","Riding a bicycle","Jumping over hurdles","Bowling a cricket ball","Diving into a pool","Practicing martial arts"],"School Days":["Raising your hand","Taking a difficult test","Carrying too many books","Giving a class speech","Sharpening a pencil","Cleaning a whiteboard","Running late to class","Trying to stay awake","Solving a math problem","Performing in a school play"],"Home Disasters":["Unclogging a sink","Finding a missing sock","Changing bed sheets","Catching a spider","Assembling furniture","Searching for the remote","Washing a muddy floor","Folding a fitted sheet","Trying to open a window","Hanging a picture frame"],"Animals in Action":["A penguin sliding","A monkey stealing fruit","A kitten playing","A puppy chasing its tail","An elephant spraying water","A kangaroo hopping","A crab walking sideways","A turtle hiding","A peacock showing feathers","A frog catching a fly"],"Entertainment":["A magician doing a trick","A singer missing a note","A comedian telling jokes","An actor forgetting lines","A drummer losing the beat","A DJ mixing songs","A dancer spinning","A movie villain laughing","A superhero landing","A game show contestant"]};
const TWISTS=["while wearing oversized shoes","during a sudden power cut","with an imaginary heavy backpack","while balancing a book on your head","while trying not to wake a baby","as if you are moving in slow motion","while dodging invisible raindrops","while pretending the floor is lava"];
const cards=[];
for(const [category,actions] of Object.entries(BASE)){
 for(const base of actions){
  cards.push({id:"exp:base:"+category+":"+base,category,word:base,difficulty:"Easy"});
  for(let i=0;i<TWISTS.length;i++){
   const word=base+" "+TWISTS[i];
   cards.push({id:"exp:twist:"+category+":"+base+":"+i,category,word,difficulty:i<4?"Medium":"Hard"});
  }
 }
}
root.CultureExpansion=Object.freeze(cards);
})(typeof window!=="undefined"?window:globalThis);