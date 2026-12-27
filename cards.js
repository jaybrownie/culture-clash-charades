/* v0.2.6: single-word card catalogue. Weekly shuffle and calendar-aware seasonal packs. */
(function(root){
 "use strict";
 const CORE={"Jamaican Culture":"Ackee|Callaloo|Breadfruit|Bammy|Patty|Festival|Sorrel|Ting|Jerk|Reggae|Dancehall|Ska|Rocksteady|Dub|Kumina|Duppy|Anansi|Jonkanoo|Patois|Yard|Pickney|Bredda|Granny|Rasta|Rastafari|Nyabinghi|Mento|Maroon|Dreadlocks|Bandana|Calabash|Cutlass|Dominoes|Bobsled|Sprinter|Selector|Soundclash|Dance|Market|Vendor|Higgler|Taxi|Coconut|Mango|Guava|Soursop|Sweetsop|Naseberry|Otaheite|Tamarind|Jackfruit|Plantain|Yam|Dasheen|Chayote|Pimento|Pepperpot|Gungo|Saltfish|Dutty|Wining|Skanking|Jamming|Boombox|Drumming","American Culture":"Cowboy|Rodeo|Cheerleader|Football|Baseball|Basketball|Hollywood|Broadway|Disneyland|Thanksgiving|Halloween|Fireworks|Flag|Parade|Pancakes|Burger|Frankfurter|Cornbread|Donut|Pretzel|Bagel|Popcorn|Milkshake|Diner|Driveway|Busdriver|Skateboard|Snowman|Pumpkin|Boots|Lasso|Sheriff|Rancher|Cactus|Canyon|Monument|Statue|Liberty|Eagle|Bison|Grizzly|Mustang|Prospector|Pioneer|Pilgrim|Constitution|Capitol|Senator|President|Prom|Graduation|Tailgate|Marching|Mascot|Cheerleading|Bowling|Barbecue|Cheeseburger|Nachos|Twinkie|Frisbee|Trampoline|Mall|Subway|Skyscraper","Workplace":"Office|Assistant|Manager|Supervisor|Receptionist|Secretary|Accountant|Executive|Colleague|Customer|Client|Meeting|Interview|Presentation|Deadline|Overtime|Payday|Salary|Contract|Invoice|Receipt|Printer|Scanner|Stapler|Clipboard|Spreadsheet|Keyboard|Mouse|Monitor|Laptop|Computer|Telephone|Headset|Calculator|Calendar|Notebook|Envelope|Photocopier|Shredder|Briefcase|Desk|Chair|Cubicle|Elevator|Filing|Typing|Stapling|Printing|Scanning|Punctuality|Promotion|Resignation|Retirement|Recruitment|Negotiation|Budget|Training|Conference|Zoom|Email|Voicemail|Breakroom|Whiteboard|PowerPoint","Movies & Television":"Frozen|Shrek|Titanic|Jaws|Rocky|Matilda|Aladdin|Cinderella|Dumbo|Bambi|Pinocchio|Moana|Mulan|Pocahontas|Tarzan|Hercules|Batman|Superman|Venom|Aquaman|Dory|Wolverine|Hulk|Thor|Loki|Groot|Antz|Avatar|Transformers|Cars|Ratatouille|Coco|Brave|Encanto|Tangled|Soul|Luca|Elemental|Onward|Robots|Eternals|Grease|Hairspray|Elf|Paddington|Garfield|Snoopy|Madagascar|Minions|Megamind|Trolls|Sing|Rio|Bolt|Beethoven|Flipper|Casper|Flubber|Zootopia","Everyday Actions":"Walking|Running|Jumping|Hopping|Skipping|Crawling|Clapping|Waving|Stretching|Yawning|Sneezing|Coughing|Laughing|Crying|Smiling|Frowning|Blinking|Winking|Nodding|Shaking|Pointing|Kneeling|Sitting|Standing|Sleeping|Snoring|Dreaming|Brushing|Combing|Washing|Drying|Showering|Bathing|Dressing|Folding|Ironing|Sweeping|Mopping|Dusting|Vacuuming|Scrubbing|Cooking|Eating|Drinking|Chewing|Swallowing|Sipping|Pouring|Stirring|Cutting|Chopping|Peeling|Opening|Closing|Locking|Unlocking|Packing|Unpacking|Carrying|Lifting|Pushing|Pulling|Digging","Animals":"Elephant|Monkey|Kangaroo|Giraffe|Lion|Penguin|Crocodile|Snake|Frog|Chicken|Dog|Cat|Horse|Gorilla|Crab|Flamingo|Turtle|Ostrich|Sloth|Peacock|Tiger|Leopard|Cheetah|Jaguar|Panther|Zebra|Rhino|Hippopotamus|Buffalo|Camel|Llama|Alpaca|Donkey|Mule|Goat|Sheep|Cow|Pig|Rabbit|Hamster|Squirrel|Chipmunk|Raccoon|Skunk|Hedgehog|Porcupine|Beaver|Otter|Seal|Walrus|Dolphin|Whale|Shark|Octopus|Squid|Jellyfish|Starfish|Seahorse|Lobster|Shrimp|Snail|Slug|Ant|Bee|Wasp|Butterfly|Moth|Beetle|Dragonfly|Grasshopper|Cricket|Cockroach|Spider|Scorpion|Earthworm|Bat|Owl|Parrot|Toucan|Woodpecker|Swan|Duck|Goose|Turkey|Pelican|Falcon|Hawk|Vulture|Hummingbird|Kingfisher|Koala|Panda|Possum|Armadillo|Anteater|Meerkat|Chameleon|Iguana|Gecko|Tortoise|Salamander|Newt|Goldfish|Guppy|Trout|Salmon|Eel|Stingray|Manatee|Orca|Hyena|Wolf|Fox|Coyote|Jackal|Lemur|Baboon|Chimpanzee|Orangutan","Famous Personalities":"Beyoncé|Rihanna|Shaggy|Marley|Asafa|Oprah|Elvis|Adele|Zendaya|Drake|Eminem|Madonna|Prince|Usher|Snoop|Cher|Pink|Shakira|Pitbull|Ciara|Ashanti|Brandy|Monica|Raye|Fantasia|Lizzo|Tupac|Biggie|Ludacris|Nelly|Timbaland|Pharrell|Sting|Bono|Banks|Akon|Khalid|Sizzla|Chronixx|Koffee|Spice|Beenie|Bounty|Kartel|Mavado|Alkaline|Popcaan|Shenseea|Capleton|Buju|Beres|Tarrus|Sanchez|Etana|Tessanne|Toots|Merciless|Jahmiel|Skillibeng|Tyson|Jordan|Messi|Ronaldo|Federer|Nadal|Djokovic|Serena|Venus|Shaq|LeBron|Simone","Sports & Activities":"Swimming|Boxing|Tennis|Golf|Fishing|Skateboarding|Surfing|Weightlifting|Archery|Skiing|Cycling|Volleyball|Gymnastics|Climbing|Diving|Rowing|Sailing|Fencing|Wrestling|Judo|Karate|Taekwondo|Kickboxing|Badminton|Squash|Hockey|Rugby|Netball|Softball|Lacrosse|Polo|Handball|Billiards|Darts|Snooker|Croquet|Kayaking|Canoeing|Rafting|Hiking|Camping|Jogging|Sprinting|Marathon|Relay|Hurdles|Discus|Javelin|Shotput|Triathlon|Gymnast|Aerobics|Zumba|Pilates|Yoga|Parkour|Acrobatics|Bungee|Snowboarding|Skating|Curling"};
 const SEASONAL={"Christmas":"Santa|Reindeer|Sleigh|Snowflake|Stocking|Mistletoe|Nativity|Carol|Gingerbread|Nutcracker|Eggnog|Poinsettia","New Year":"Countdown|Midnight|Resolution|Hourglass|Promise|Beginnings|Renewal|Optimism","Valentine's":"Cupid|Heart|Rose|Bouquet|Sweetheart|Teddy|Valentine|Chocolatier","Easter":"Bunny|Egg|Bonnet|Cross|Resurrection|Daffodil|Eastertide|Tulip","Summer":"Sunscreen|Sandcastle|Popsicle|Seashell|Sunglasses|Sunhat|Swimwear|Lifebuoy","Jamaica Independence":"Independence|Emancipation|Anthem|Jamaica|Nation|Heritage|Freedom|Patriot","Thanksgiving":"Harvest|Cranberry|Stuffing|Gravy|Gratitude|Cornucopia|Pilgrimage|Feast"};
 const ADULT="Flirting|Dating|Crush|Breakup|Ghosting|Jealousy|Romance|Kiss|Matchmaking|Exes|Honeymoon|Proposal|Couple|Courtship|Heartbreak|Rejection|Compliment|Blushing|Awkwardness|Infatuation";
 const SEASONS=[
  {name:"Christmas",months:[12]},
  {name:"New Year",months:[1]},
  {name:"Valentine's",months:[2]},
  {name:"Easter",months:[3,4]},
  {name:"Summer",months:[6,7]},
  {name:"Jamaica Independence",months:[8]},
  {name:"Thanksgiving",months:[11]}
 ];
 function isSingleWord(word){return typeof word==="string"&&/^\p{L}+$/u.test(word)}
 function makeDeck(allowAdult,now=new Date()){
  const month=now.getMonth()+1;
  const out=[],seen=new Set();
  function add(card){
   if(!isSingleWord(card.word))return;
   const key=card.word.toLowerCase();
   if(seen.has(key))return;
   seen.add(key);out.push(card);
  }
  function addWords(kind,category,entries,graded){
   entries.split("|").forEach((word,i)=>add({id:kind+":"+category+":"+word,category,word,difficulty:graded?(i<Math.ceil(entries.split("|").length/3)?"Easy":i<Math.ceil(entries.split("|").length*2/3)?"Medium":"Hard"):"Medium"}));
  }
  for(const [category,entries] of Object.entries(CORE))addWords("core",category,entries,true);
  if(Array.isArray(root.CultureExpansion))root.CultureExpansion.forEach(add);
  for(const item of SEASONS.filter(s=>s.months.includes(month)))addWords("season",item.name+" Special",SEASONAL[item.name],false);
  if(allowAdult)for(const word of ADULT.split("|"))add({id:"adult:"+word,category:"18+ Humour",word,difficulty:"Medium"});
  return out;
 }
 function weekKey(now=new Date()){
  // Monday-based UTC week index, independent from device locale, for a predictable weekly rotation.
  const d=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
  return d.toISOString().slice(0,10);
 }
 function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
 function seededShuffle(items,seed){let x=(hash(seed)||1)>>>0;const a=items.slice();for(let i=a.length-1;i>0;i--){x^=x<<13;x^=x>>>17;x^=x<<5;const j=(x>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 root.CultureCards={makeDeck,isSingleWord,weekKey,seededShuffle,CORE,SEASONAL,SEASONS};
})(typeof window!=="undefined"?window:globalThis);
