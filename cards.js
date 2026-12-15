/* Act It Out! — Culture Clash card catalogue, version 0.1.0.
 * Weekly updates rotate existing cards deterministically; genuinely new cards need a content release.
 * New seasonal categories are enabled by month, without altering an active game.
 */
(function(root){
 "use strict";
 const CORE={"Jamaican Culture":"Usain Bolt|Bob Marley|Jerk chicken|Eating a patty|Climbing Dunn's River Falls|Jamaican bobsled team|Dancehall dancing|Route taxi|Selling in the market|Playing dominoes|Picking mangoes|Drinking coconut water|Making festival|Grand Market|Running from a stray dog|Eating Scotch bonnet pepper|Climbing a coconut tree|Reggae singer|Catching a bus|Blue Mountain hike|Cooking rice and peas|Grating coconut|Playing steel pan|Eating sugar cane|Jamaican grandmother|Sound system selector|Making sorrel|Waving the Jamaican flag|Miss Lou|Getting caught in the rain","American Culture":"Statue of Liberty|Cowboy|Eating a hot dog|Thanksgiving dinner|Super Bowl|Cheerleader|Hollywood actor|Flipping burgers|Riding a roller coaster|Yellow school bus|Carving a pumpkin|Trick or treating|Building a snowman|American football|Fourth of July fireworks|Eating apple pie|Shopping on Black Friday|Prom queen|Drive-through worker|Baseball umpire|Walking the red carpet|Broadway dancer|Mount Rushmore|Las Vegas magician|Eating a giant pizza slice|Tailgate party|Rodeo rider|Disney World visitor|New Year's Eve countdown|American marching band","Workplace":"Falling asleep in a meeting|Typing an email|Printer jam|Being late for work|Giving a presentation|Drinking office coffee|Answering the telephone|Taking meeting notes|Carrying heavy boxes|Working overtime|Interviewing for a job|Getting a promotion|Fixing a computer|Stapling papers|Shredding documents|Office gossip|Looking for a lost pen|Muted on Zoom|Packing for a business trip|Missing a deadline|Taking a lunch break|Counting money|Cleaning a desk|Photocopying documents|Signing a contract|Greeting a client|Making a sales pitch|Opening a stubborn drawer|Celebrating payday|Pretending to be busy","Movies & Television":"Home Alone|The Lion King|Spider-Man|Batman|Superman|Frozen|Titanic|Jurassic Park|Harry Potter|Shrek|Finding Nemo|The Little Mermaid|Kung Fu Panda|Toy Story|Mission Impossible|Black Panther|The Matrix|Rocky|Cinderella|Aladdin|The Karate Kid|Pirates of the Caribbean|The Incredible Hulk|Mr. Bean|The Mask","Everyday Actions":"Brushing your teeth|Swatting a mosquito|Taking a selfie|Walking in high heels|Washing dishes|Changing a light bulb|Sneezing|Putting on makeup|Combing your hair|Folding laundry|Driving a car|Eating spaghetti|Blowing up a balloon|Opening a jar|Stepping on Lego|Missing a flight|Taking a shower|Ironing clothes|Wrapping a gift|Walking a tightrope|Looking for your keys|Getting a brain freeze|Burning your tongue|Trying on tight jeans|Carrying groceries","Animals":"Elephant|Monkey|Kangaroo|Giraffe|Lion|Penguin|Crocodile|Snake|Frog|Chicken|Dog|Cat|Horse|Gorilla|Crab|Flamingo|Turtle|Ostrich|Sloth|Peacock","Famous Personalities":"Michael Jackson|Beyoncé|Rihanna|Elvis Presley|Charlie Chaplin|Michael Jordan|Serena Williams|Shelly-Ann Fraser-Pryce|Simone Biles|Oprah Winfrey|Dwayne Johnson|Jackie Chan|Bruce Lee|Adele|Taylor Swift|Stevie Wonder|Walt Disney|Shaquille O'Neal|Sean Paul|Shaggy","Sports & Activities":"Swimming|Boxing|Basketball|Cricket|Tennis|Golf|Bowling|Fishing|Skateboarding|Surfing|Weightlifting|Jump rope|Archery|Skiing|Cycling|Volleyball|Gymnastics|Horseback riding|Rock climbing|Hula hooping"};
 const SEASONAL={"Christmas":"Wrapping Christmas gifts|Decorating a Christmas tree|Singing Christmas carols|Hanging stockings|Christmas morning excitement|Making Jamaican sorrel|Preparing Christmas dinner|Untangling fairy lights|Santa Claus stuck in a chimney|Opening an unexpected present|Christmas shopping rush|Wearing an ugly Christmas sweater","New Year":"Counting down to midnight|Making a New Year's resolution|Watching fireworks|Celebrating at midnight|Making a vision board|Starting a new fitness routine|New Year's toast|Cleaning up after a party","Valentine's":"Giving someone flowers|A nervous first date|A romantic dinner|Writing a love letter|Blind date gone wrong|Making a heart shape|Sharing a box of chocolates|A surprise proposal","Easter":"Hunting Easter eggs|Decorating Easter eggs|An Easter bonnet parade|Eating a hot cross bun|An Easter family gathering|Baking Easter treats|A spring picnic|Finding a hidden egg","Summer":"Packing for the beach|Building a sandcastle|Putting on sunscreen|Learning to surf|Carrying a beach cooler|Playing beach volleyball|Running from a wave|Going on a road trip","Jamaica Independence":"Jamaica Independence parade|Dancing to reggae|Waving the black green and gold|Running a relay race|Jamaican festival cooking|Visiting a street dance|Eating ackee and saltfish|Performing a Jamaican folk dance","Thanksgiving":"Carving a turkey|Making mashed potatoes|A family Thanksgiving dinner|Watching a Thanksgiving parade|Falling asleep after dinner|Sharing what you're thankful for|Rushing to a Black Friday sale|Baking pumpkin pie"};
 const ADULT="Awkward first date|Ex texting at midnight|Flirting badly|Trying to impress a crush|Embarrassing karaoke date|Getting caught checking someone out|A terrible pickup line|Couple arguing over the thermostat|A surprise blind date|A dramatic breakup|Pretending to like a bad dinner|An awkward kiss|Getting ghosted|A disastrous dating-app photo|Dancing too close at a party|Jealousy over a celebrity crush|A fake romantic proposal|Falling asleep on date night|A painfully awkward compliment|Avoiding an ex at a party";
 const SEASONS=[
  {name:"Christmas",months:[12]},
  {name:"New Year",months:[1]},
  {name:"Valentine's",months:[2]},
  {name:"Easter",months:[3,4]},
  {name:"Summer",months:[6,7]},
  {name:"Jamaica Independence",months:[8]},
  {name:"Thanksgiving",months:[11]}
 ];
 function makeDeck(allowAdult,now=new Date()){
  const month=now.getMonth()+1;
  const out=[];
  for(const [category,entries] of Object.entries(CORE))for(const word of entries.split("|"))out.push({id:"core:"+category+":"+word,category,word,difficulty:"Easy"});
  if(Array.isArray(root.CultureExpansion))out.push(...root.CultureExpansion);
  for(const item of SEASONS.filter(s=>s.months.includes(month)))for(const word of SEASONAL[item.name].split("|"))out.push({id:"season:"+item.name+":"+word,category:item.name+" Special",word,difficulty:"Medium"});
  if(allowAdult)for(const word of ADULT.split("|"))out.push({id:"adult:"+word,category:"18+ Humour",word,difficulty:"Medium"});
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
 root.CultureCards={makeDeck,weekKey,seededShuffle,CORE,SEASONAL,SEASONS};
})(typeof window!=="undefined"?window:globalThis);
