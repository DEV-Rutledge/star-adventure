/* All the content of the game: galaxies, planets, words, shop items, learning levels.
   To add a planet, copy a line in PLANETS. To add a word, copy a line in WORDS. */

/* ---------- Learning levels ---------- */
const MATH_LEVELS = [
  { name: 'Count and add to 5',        bank: 10,  sum: 5,   count: 6,   price: [2, 8],   gem: 1,  skip: 1 },
  { name: 'Add and take away to 10',   bank: 10,  sum: 10,  count: 10,  price: [3, 10],  gem: 1,  skip: 1 },
  { name: 'Add and take away to 20',   bank: 20,  sum: 20,  count: 20,  price: [4, 17],  gem: 2,  skip: 2 },
  { name: 'Tens and ones to 50',       bank: 50,  sum: 50,  count: 30,  price: [8, 38],  gem: 5,  skip: 5 },
  { name: 'Big numbers to 100',        bank: 100, sum: 100, count: 40,  price: [12, 80], gem: 10, skip: 10 },
];
const READ_LEVELS = [
  { name: 'Letters and their sounds' },
  { name: 'Three-letter words' },
  { name: 'Four-letter words' },
  { name: 'Longer words and sight words' },
  { name: 'Little sentences' },
];

const NUM_WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve',
  'thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
const TENS_WORDS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function numWord(n) {
  if (n <= 20) return NUM_WORDS[n];
  if (n === 100) return 'one hundred';
  return TENS_WORDS[Math.floor(n / 10)] + (n % 10 ? '-' + NUM_WORDS[n % 10] : '');
}
/* Things a speech recogniser often writes when a child says a number. */
const NUM_SOUNDS = { 0: ['oh'], 1: ['won', 'want'], 2: ['to', 'too', 'do'], 3: ['tree', 'free'], 4: ['for', 'fore', 'door'],
  5: ['hive', 'fife'], 6: ['sicks', 'sick', 'sit'], 7: ['heaven'], 8: ['ate', 'hate', 'eat'], 9: ['mine', 'nice', 'line'], 10: ['tin', 'then', 'hen'] };

/* ---------- Letters: how to say the sound, and a picture word ---------- */
const LETTERS = {
  a: ['ah', 'apple', '🍎'], b: ['buh', 'ball', '⚽'], c: ['kuh', 'cat', '🐱'], d: ['duh', 'dog', '🐶'],
  e: ['eh', 'egg', '🥚'], f: ['fuh', 'fish', '🐟'], g: ['guh', 'goat', '🐐'], h: ['huh', 'hat', '🎩'],
  i: ['ih', 'igloo', '🛖'], j: ['juh', 'jet', '✈️'], k: ['kuh', 'key', '🔑'], l: ['luh', 'lion', '🦁'],
  m: ['muh', 'moon', '🌙'], n: ['nuh', 'nut', '🥜'], o: ['aw', 'octopus', '🐙'], p: ['puh', 'pig', '🐷'],
  q: ['kwuh', 'queen', '👸'], r: ['ruh', 'rainbow', '🌈'], s: ['suh', 'sun', '☀️'], t: ['tuh', 'turtle', '🐢'],
  u: ['uh', 'umbrella', '☂️'], v: ['vuh', 'van', '🚐'], w: ['wuh', 'whale', '🐳'], x: ['ks', 'fox', '🦊'],
  y: ['yuh', 'yarn', '🧶'], z: ['zuh', 'zebra', '🦓'],
};
const EASY_LETTERS = 'abcdefghjklmnoprstuvwyz'.split('');

/* ---------- Picture words: [word, picture, reading level, sound chunks] ---------- */
const WORDS = [
  ['cat','🐱',2,'c a t'],['dog','🐶',2,'d o g'],['pig','🐷',2,'p i g'],['sun','☀️',2,'s u n'],['bus','🚌',2,'b u s'],
  ['hat','🎩',2,'h a t'],['bat','🦇',2,'b a t'],['bed','🛏️',2,'b e d'],['box','📦',2,'b o x'],['fox','🦊',2,'f o x'],
  ['cup','☕',2,'c u p'],['pen','🖊️',2,'p e n'],['map','🗺️',2,'m a p'],['bug','🐛',2,'b u g'],['hen','🐔',2,'h e n'],
  ['rat','🐀',2,'r a t'],['nut','🥜',2,'n u t'],['log','🪵',2,'l o g'],['jet','✈️',2,'j e t'],['van','🚐',2,'v a n'],
  ['web','🕸️',2,'w e b'],['leg','🦵',2,'l e g'],['cap','🧢',2,'c a p'],['egg','🥚',2,'e gg'],['bag','👜',2,'b a g'],
  ['fish','🐟',3,'f i sh'],['ship','🚢',3,'sh i p'],['star','⭐',3,'s t ar'],['moon','🌙',3,'m oo n'],['frog','🐸',3,'f r o g'],
  ['duck','🦆',3,'d u ck'],['cake','🎂',3,'c a k e'],['tree','🌳',3,'t r ee'],['bear','🐻',3,'b ear'],['milk','🥛',3,'m i l k'],
  ['drum','🥁',3,'d r u m'],['corn','🌽',3,'c or n'],['book','📖',3,'b oo k'],['king','🤴',3,'k i ng'],['ring','💍',3,'r i ng'],
  ['rain','🌧️',3,'r ai n'],['kite','🪁',3,'k i t e'],['leaf','🍃',3,'l ea f'],['bird','🐦',3,'b ir d'],['crab','🦀',3,'c r a b'],
  ['boat','⛵',3,'b oa t'],['sock','🧦',3,'s o ck'],['bell','🔔',3,'b e ll'],['shoe','👟',3,'sh oe'],['gift','🎁',3,'g i f t'],
  ['rocket','🚀',4,'rock et'],['planet','🪐',4,'plan et'],['rainbow','🌈',4,'rain bow'],['apple','🍎',4,'ap ple'],
  ['banana','🍌',4,'ba na na'],['butterfly','🦋',4,'but ter fly'],['monkey','🐵',4,'mon key'],['rabbit','🐰',4,'rab bit'],
  ['tiger','🐯',4,'ti ger'],['pizza','🍕',4,'piz za'],['cookie','🍪',4,'cook ie'],['castle','🏰',4,'cas tle'],
  ['dragon','🐉',4,'drag on'],['unicorn','🦄',4,'u ni corn'],['spider','🕷️',4,'spi der'],['turtle','🐢',4,'tur tle'],
  ['penguin','🐧',4,'pen guin'],['robot','🤖',4,'ro bot'],['pumpkin','🎃',4,'pump kin'],['cupcake','🧁',4,'cup cake'],
].map(([w, pic, lvl, parts]) => ({ w, pic, lvl, parts: parts.split(' ') }));

const RHYMES = [
  ['cat','🐱','hat','🎩'],['dog','🐶','log','🪵'],['fox','🦊','box','📦'],['bug','🐛','hug','🤗'],['star','⭐','car','🚗'],
  ['moon','🌙','spoon','🥄'],['cake','🎂','snake','🐍'],['bee','🐝','tree','🌳'],['king','🤴','ring','💍'],['goat','🐐','boat','⛵'],
  ['pen','🖊️','hen','🐔'],['sun','☀️','bun','🍔'],['duck','🦆','truck','🚚'],['house','🏠','mouse','🐭'],['bear','🐻','pear','🍐'],
];
const SIGHT = [
  ['the','and','see','go','we','I','can','you','my','is','to','up'],
  ['look','play','like','come','here','little','said','jump','help','funny','away','down'],
];
const SENTENCES = [
  ['The cat is on the bed.','🐱🛏️','🐶🚗','🐟🌙'],['I see a big red bus.','🚌','🚀','🚲'],['The dog can run.','🐶💨','🐱😴','🐟💧'],
  ['We go up to the moon.','🚀🌙','🚌🏠','⛵🌊'],['My hat is on the box.','🎩📦','🧦🛏️','👟🚗'],['The frog can jump.','🐸⬆️','🐢😴','🐔🥚'],
  ['I like to eat cake.','😋🎂','😴🛏️','🥁🎵'],['The sun is hot.','☀️🔥','❄️⛄','🌧️☂️'],['A pig sat in the mud.','🐷🟤','🐱🌳','🦆💧'],
  ['Look at the pretty star.','👀⭐','👂🔔','👃🌸'],['The fish is in the cup.','🐟☕','🐶📦','🐔🛏️'],['You can play with me.','🧒🧒⚽','😴🌙','🍕🥛'],
];
const SHAPES = ['circle', 'square', 'triangle', 'star', 'heart', 'rectangle', 'diamond', 'oval'];

/* ---------- Gems ---------- */
const GEMS = {
  pink:  { name: 'pink diamond',  c: '#ff5fa8', l: '#ffc2de', d: '#c92a74' },
  blue:  { name: 'blue diamond',  c: '#35b6ff', l: '#c0eaff', d: '#0f6fc0' },
  green: { name: 'green diamond', c: '#36d07f', l: '#c2f7da', d: '#0f8a4c' },
  gold:  { name: 'gold diamond',  c: '#ffc52e', l: '#fff0b3', d: '#c77f00' },
  rock:  { name: 'moon rock',     c: '#b9b3c6', l: '#e6e2ee', d: '#7b748d' },
};
const GEM_KEYS = ['pink', 'blue', 'green', 'gold', 'rock'];

/* ---------- Galaxies ---------- */
/* sky: [top, bottom], glow: two soft cloud colours */
const GALAXIES = [
  { name: 'Sprinkle Galaxy',  sky: ['#4a0f3d', '#8c2a5e'], glow: ['#ff7ab8', '#ffb36b'], dots: { name: 'heart',     mode: 'num',   pts: [[50,30],[62,17],[78,17],[88,32],[82,52],[50,84],[18,52],[12,32],[22,17],[38,17]] } },
  { name: 'Critter Stars',    sky: ['#063b41', '#0f7469'], glow: ['#5ff0c0', '#ffe27a'], dots: { name: 'cat',       mode: 'abc',   pts: [[24,14],[38,30],[62,30],[76,14],[84,44],[76,70],[50,84],[24,70],[16,44]] } },
  { name: 'Ocean Nebula',     sky: ['#07265c', '#0d63a5'], glow: ['#4fd3ff', '#7dffe0'], dots: { name: 'fish',      mode: 'num',   pts: [[12,50],[28,30],[50,24],[68,40],[88,22],[82,50],[88,78],[68,60],[50,76],[28,70]] } },
  { name: 'Rainbow Ring',     sky: ['#40257a', '#a04a92'], glow: ['#ffd166', '#6ee7ff'], dots: { name: 'butterfly', mode: 'abc',   pts: [[50,34],[66,14],[88,20],[86,44],[66,52],[82,70],[70,86],[50,64],[30,86],[18,70],[34,52],[14,44],[12,20],[34,14]] } },
  { name: 'Adventure Belt',   sky: ['#4b160d', '#a3462a'], glow: ['#ffb84d', '#ff7a59'], dots: { name: 'rocket',    mode: 'skip',  pts: [[50,8],[64,28],[66,54],[82,74],[64,72],[58,86],[42,86],[36,72],[18,74],[34,54],[36,28]] } },
  { name: 'Twinkle Deep',     sky: ['#0b1238', '#2a3a86'], glow: ['#8fb4ff', '#d6a5ff'], dots: { name: 'moon',      mode: 'num',   pts: [[60,10],[40,16],[24,32],[20,54],[30,74],[50,86],[72,82],[56,72],[46,54],[46,32]] } },
  { name: 'Snowflake Swirl',  sky: ['#0e3f66', '#5a97bf'], glow: ['#ffffff', '#ffc2d8'], dots: { name: 'tree',      mode: 'abc',   pts: [[50,8],[64,30],[56,30],[74,54],[62,54],[84,76],[56,76],[56,90],[44,90],[44,76],[16,76],[38,54],[26,54],[44,30],[36,30]] } },
  { name: 'Golden Galaxy',    sky: ['#3d2503', '#a56a10'], glow: ['#ffe28a', '#ff9f6b'], dots: { name: 'crown',     mode: 'skip',  pts: [[14,80],[10,28],[32,52],[50,16],[68,52],[90,28],[86,80]] } },
];
const GATE = [0, 8, 18, 29, 41, 54, 68, 82];   /* stars needed to open each galaxy */

/* ---------- Planets ----------
   p: planet look {t: pattern, a: main, b: second, c: third, ring}
   k: creature {n: name, b: body, a: main colour, t: tummy, e: ears, x: extra, i: eyes}
   d: things growing on the ground,  g: [sky top, sky bottom, ground]
   f: fact said out loud, q: question, o: answers (the first one is right)
   perk: what the friend does when they join your crew */
const PLANETS = [
  { id:'cupcake', name:'Cupcake World', p:{t:'sprinkle',a:'#ff9cc7',b:'#fff3e0',c:'#7ee0c8'}, k:{n:'Muffi',b:'blob',a:'#ffb0d2',t:'#fff0f6',e:'bow',x:'sprinkle'}, d:'candy', g:['#ff9cc7','#ffe3c4','#fff0dc'],
    f:'The Sun is a star. It gives us light and keeps us warm.', q:'What gives us light and keeps us warm?', o:[['☀️','the Sun'],['🧦','a sock'],['🐟','a fish']], perk:'magnet' },
  { id:'cookie', name:'Cookie Moon', p:{t:'spots',a:'#e8b06a',b:'#7a4320',c:'#5c2f12'}, k:{n:'Chip',b:'round',a:'#d99452',t:'#ffe3b8',e:'bear',x:'spots'}, d:'cookie', g:['#ffb56b','#ffe5ba','#e2a868'],
    f:'The Moon travels around our planet, Earth.', q:'What travels around the Earth?', o:[['🌙','the Moon'],['🚗','a car'],['🐶','a dog']], perk:'lucky' },
  { id:'jelly', name:'Jelly Planet', p:{t:'waves',a:'#7de07a',b:'#4cc3a0',c:'#d8ffb0'}, k:{n:'Wobbles',b:'drop',a:'#7fe38f',t:'#e2ffe0',e:'antenna',x:'shine'}, d:'mushroom', g:['#58d6b0','#d6ffc4','#6fd77f'],
    f:'Earth is our home planet. People, plants and animals all live here.', q:'Which planet do we live on?', o:[['🌍','Earth'],['🪐','Saturn'],['🌙','the Moon']], perk:'shield' },
  { id:'lolli', name:'Lollipop Land', p:{t:'swirl',a:'#ff6b81',b:'#fff1f3',c:'#ffd23f'}, k:{n:'Swirly',b:'tall',a:'#ff8fa3',t:'#fff0f2',e:'antenna',x:'swirl'}, d:'candy', g:['#ff7e9d','#ffd9e2','#ffb3c4'],
    f:'Astronauts wear space suits to stay safe in space.', q:'Who wears a space suit?', o:[['🧑‍🚀','an astronaut'],['🐄','a cow'],['🐟','a fish']], perk:'shoot' },
  { id:'donut', name:'Donut Ring', p:{t:'sprinkle',a:'#c98bff',b:'#ffe0f0',c:'#ffd23f',ring:'#ffcf70'}, k:{n:'Glaze',b:'round',a:'#c9a0ff',t:'#f5eaff',e:'bunny',x:'sprinkle'}, d:'cookie', g:['#b27be8','#ffd9f0','#e8c3ff'],
    f:'Saturn is a planet with big, beautiful rings.', q:'Which one has big rings?', o:[['🪐','Saturn'],['☀️','the Sun'],['🌙','the Moon']], perk:'helper' },

  { id:'kitty', name:'Kitty Moon', p:{t:'crater',a:'#ffd59e',b:'#f2b26b',c:'#fff0d6'}, k:{n:'Mittens',b:'blob',a:'#ffb765',t:'#fff3df',e:'cat',x:'stripes'}, d:'yarn', g:['#ffa95e','#ffe9c2','#f5c786'],
    f:'There is no air on the Moon, so it is very, very quiet there.', q:'What is missing on the Moon?', o:[['💨','air'],['🪨','rocks'],['🕳️','holes']], perk:'lucky' },
  { id:'bunny', name:'Bunny Burrow', p:{t:'hearts',a:'#ffc4d9',b:'#ff8db5',c:'#ffffff'}, k:{n:'Clover',b:'blob',a:'#ffffff',t:'#ffe3ee',e:'bunny',x:'none'}, d:'flowers', g:['#7ed3ff','#e6fff0','#8ddb84'],
    f:'You can jump much higher on the Moon, because it does not pull you down as hard.', q:'Where could you jump super high?', o:[['🌙','on the Moon'],['🛏️','in your bed'],['🚗','in a car']], perk:'shield' },
  { id:'puppy', name:'Puppy Planet', p:{t:'spots',a:'#9fd8ff',b:'#5aa9e0',c:'#ffffff'}, k:{n:'Biscuit',b:'round',a:'#e6b98a',t:'#fff3e2',e:'floppy',x:'patch'}, d:'trees', g:['#6bc7ff','#dff5ff','#86d67f'],
    f:'Stars look tiny because they are very, very far away.', q:'Why do stars look so tiny?', o:[['🔭','they are far away'],['😴','they are asleep'],['💧','they are wet']], perk:'magnet' },
  { id:'dino', name:'Dino Den', p:{t:'cracks',a:'#8fcf5c',b:'#4c8f3a',c:'#e4f7a8'}, k:{n:'Rexy',b:'egg',a:'#7ac86a',t:'#e8ffcf',e:'spikes',x:'feet'}, d:'trees', g:['#ffc46b','#fff2c2','#79b84e'],
    f:'Dinosaurs lived on Earth a long, long time ago.', q:'Who lived a long, long time ago?', o:[['🦕','dinosaurs'],['🤖','robots'],['🧑‍🚀','astronauts']], perk:'shoot' },
  { id:'owl', name:'Owl Woods', p:{t:'stars',a:'#5b4a8a',b:'#ffd970',c:'#8b78c4'}, k:{n:'Hoot',b:'egg',a:'#a98363',t:'#f3e0c6',e:'tuft',x:'wings'}, d:'trees', g:['#2f2c66','#8a6fb8','#3f6b4d'],
    f:'Many owls sleep in the day and wake up at night.', q:'When do many owls wake up?', o:[['🌙','at night'],['☀️','at lunch time'],['🎂','at a party']], perk:'helper' },

  { id:'octo', name:'Octo Sea', p:{t:'waves',a:'#3fa9f5',b:'#2277c9',c:'#a8e6ff'}, k:{n:'Inky',b:'octo',a:'#ff8ac0',t:'#ffd9ea',e:'none',x:'spots'}, d:'shells', g:['#1677c4','#6fe0ee','#f3dca2'],
    f:'An octopus has eight arms!', q:'How many arms does an octopus have?', o:[['8','eight'],['2','two'],['4','four']], perk:'shoot' },
  { id:'turtle', name:'Turtle Tide', p:{t:'melon',a:'#57c785',b:'#2f8f60',c:'#c9f7d6'}, k:{n:'Shelly',b:'blob',a:'#8fe0a0',t:'#e9ffe6',e:'none',x:'shell'}, d:'shells', g:['#29b6d8','#c4fff0','#f0d79a'],
    f:'Most of the Earth is covered with water.', q:'What covers most of the Earth?', o:[['🌊','water'],['🍕','pizza'],['🧱','bricks']], perk:'shield' },
  { id:'whale', name:'Whale Bay', p:{t:'clouds',a:'#5c8fe8',b:'#ffffff',c:'#b9d2ff'}, k:{n:'Bubbles',b:'whale',a:'#6fa4f2',t:'#e4efff',e:'spout',x:'none'}, d:'shells', g:['#2a63c9','#9ad8ff','#e8d6a5'],
    f:'The blue whale is the biggest animal on Earth.', q:'Which animal is the biggest?', o:[['🐳','the blue whale'],['🐜','the ant'],['🐱','the cat']], perk:'magnet' },
  { id:'crab', name:'Crab Cove', p:{t:'stripe',a:'#ff9a6b',b:'#ffd6b0',c:'#ff6f4f'}, k:{n:'Pinchy',b:'round',a:'#ff7d5c',t:'#ffe0d1',e:'stalk',x:'claws'}, d:'shells', g:['#ff9d7a','#ffe9c9','#f7d28b'],
    f:'The Moon helps pull the ocean in and out. We call that the tide.', q:'What helps pull the ocean in and out?', o:[['🌙','the Moon'],['🧹','a broom'],['🎈','a balloon']], perk:'lucky' },
  { id:'penguin', name:'Penguin Ice', p:{t:'ice',a:'#bfeaff',b:'#ffffff',c:'#7cc7ee'}, k:{n:'Waddles',b:'egg',a:'#3b4a78',t:'#ffffff',e:'none',x:'beak'}, d:'ice', g:['#79c8f2','#eafaff','#ffffff'],
    f:'Penguins are birds that cannot fly. But they can swim very fast!', q:'What can penguins do very fast?', o:[['🏊','swim'],['✈️','fly'],['🚗','drive']], perk:'helper' },

  { id:'unicorn', name:'Unicorn Cloud', p:{t:'rainbow',a:'#ffd1ec',b:'#a7e8ff',c:'#fff3a8'}, k:{n:'Sparkle',b:'blob',a:'#ffffff',t:'#ffeefa',e:'unicorn',x:'mane'}, d:'clouds', g:['#ff9fd6','#d9f3ff','#ffffff'],
    f:'You see a rainbow when sunlight shines through drops of water.', q:'What does sunlight need to make a rainbow?', o:[['💧','water drops'],['🧦','socks'],['🍪','cookies']], perk:'lucky' },
  { id:'crayon', name:'Crayon World', p:{t:'stripe',a:'#ff5f6d',b:'#ffd23f',c:'#3ec6ff'}, k:{n:'Scribble',b:'tall',a:'#ffcc3d',t:'#fff6cf',e:'point',x:'stripes'}, d:'pencils', g:['#58c9ff','#fff6d0','#ff9c8a'],
    f:'Red paint and yellow paint mix together to make orange.', q:'What do red and yellow make?', o:[['🟠','orange'],['🟢','green'],['🟣','purple']], perk:'shoot' },
  { id:'flower', name:'Flower Field', p:{t:'flowers',a:'#8ee07f',b:'#ff8fc0',c:'#ffe066'}, k:{n:'Petal',b:'round',a:'#ffe37a',t:'#fffbe0',e:'petals',x:'none'}, d:'flowers', g:['#8fdcff','#fffbe0','#79d06b'],
    f:'Plants need water, air and sunlight to grow.', q:'What do plants need to grow?', o:[['☀️💧','sun and water'],['🍭','candy'],['📺','a TV']], perk:'magnet' },
  { id:'butterfly', name:'Butterfly Breeze', p:{t:'hearts',a:'#ffb84d',b:'#ff7043',c:'#fff3c4'}, k:{n:'Flutter',b:'tall',a:'#8ec9ff',t:'#e6f4ff',e:'antenna',x:'bfly'}, d:'flowers', g:['#c79bff','#ffe9f7','#8fd982'],
    f:'A caterpillar grows up and turns into a butterfly.', q:'What does a caterpillar turn into?', o:[['🦋','a butterfly'],['🐸','a frog'],['🐔','a chicken']], perk:'helper' },
  { id:'cloud', name:'Cloud Castle', p:{t:'clouds',a:'#8fd0ff',b:'#ffffff',c:'#ffe0f0'}, k:{n:'Puff',b:'cloud',a:'#ffffff',t:'#eef7ff',e:'none',x:'none'}, d:'castle', g:['#6bb9ff','#ffe3f2','#ffffff'],
    f:'Clouds are made of tiny drops of water.', q:'What are clouds made of?', o:[['💧','tiny water drops'],['🧻','paper'],['🥛','milk']], perk:'shield' },

  { id:'robot', name:'Robot Works', p:{t:'grid',a:'#8fa9b8',b:'#5b7688',c:'#ffd23f'}, k:{n:'Beep',b:'square',a:'#9fd0d8',t:'#e7fbff',e:'antenna',x:'buttons'}, d:'gears', g:['#f0a35a','#ffe7c2','#a9b8c2'],
    f:'Robots called rovers drive around on Mars.', q:'What drives around on Mars?', o:[['🤖','a robot rover'],['🚲','a bike'],['🐎','a horse']], perk:'shoot' },
  { id:'volcano', name:'Volcano Ville', p:{t:'lava',a:'#6b3a3a',b:'#ff7a2f',c:'#ffd23f'}, k:{n:'Ember',b:'drop',a:'#ff8a4c',t:'#ffe08a',e:'flame',x:'none'}, d:'volcano', g:['#ff6b3d','#ffd08a','#7c4a43'],
    f:'The biggest volcano we know about is on the planet Mars.', q:'Where is the biggest volcano?', o:[['🔴','on Mars'],['🏠','in a house'],['🌙','on the Moon']], perk:'shield' },
  { id:'pirate', name:'Pirate Rock', p:{t:'crater',a:'#c9a26b',b:'#8d6a3d',c:'#efd9a8'}, k:{n:'Patches',b:'blob',a:'#7fc7a0',t:'#e0f7e8',e:'bandana',x:'eyepatch'}, d:'chest', g:['#ff9e5e','#fff0c2','#d9b26e'],
    f:'Long ago, sailors looked at the stars to find their way home.', q:'What helped sailors find their way?', o:[['⭐','the stars'],['🍌','a banana'],['🧸','a teddy bear']], perk:'lucky' },
  { id:'cactus', name:'Cactus Comet', p:{t:'melon',a:'#f2c14e',b:'#d98e2b',c:'#7bbf5a'}, k:{n:'Prickle',b:'tall',a:'#6fc46b',t:'#d9f7c9',e:'flower',x:'prickles'}, d:'cactus', g:['#ffb259','#ffeecb','#eebd6b'],
    f:'A comet is a big ball of ice and dust with a long, glowing tail.', q:'What is a comet made of?', o:[['🧊','ice and dust'],['🧀','cheese'],['🧸','teddy bears']], perk:'magnet' },
  { id:'jungle', name:'Jungle Giant', p:{t:'stripe',a:'#e8a15c',b:'#fff0d6',c:'#c9683a'}, k:{n:'Mango',b:'round',a:'#b5794a',t:'#ffe2bd',e:'monkey',x:'none'}, d:'trees', g:['#36b37e','#e6ffc2','#4f9e4a'],
    f:'Jupiter is the biggest planet that goes around our Sun.', q:'Which planet is the biggest?', o:[['🟠','Jupiter'],['🌍','Earth'],['🔴','Mars']], perk:'helper' },

  { id:'crystal', name:'Crystal Cave', p:{t:'ice',a:'#8f7bff',b:'#d8ccff',c:'#5de0f0'}, k:{n:'Gemma',b:'drop',a:'#a3b4ff',t:'#eef0ff',e:'crystal',x:'shine'}, d:'crystals', g:['#352b7a','#8f7bff','#6f8bd8'],
    f:'A diamond is one of the hardest things on Earth.', q:'Which one is very, very hard?', o:[['💎','a diamond'],['☁️','a cloud'],['🧈','butter']], perk:'lucky' },
  { id:'music', name:'Music Moon', p:{t:'notes',a:'#ff7aa8',b:'#5a1846',c:'#ffd3e4'}, k:{n:'Melody',b:'round',a:'#ff9ac0',t:'#ffe8f1',e:'phones',x:'none'}, d:'notes', g:['#6a2a86','#ff9ac0','#c46aa8'],
    f:'Space is very quiet. Sound needs air to travel, and there is no air in space.', q:'What is space like?', o:[['🤫','quiet'],['📢','loud'],['🥁','noisy']], perk:'shoot' },
  { id:'dream', name:'Dream Star', p:{t:'stars',a:'#3f5bb5',b:'#fff2a8',c:'#7f98e8'}, k:{n:'Snooze',b:'cloud',a:'#cfe0ff',t:'#f4f8ff',e:'nightcap',x:'sleepy'}, d:'clouds', g:['#1d2a66','#7f98e8','#aebcf0'],
    f:'When you sleep, your body grows and your brain gets strong.', q:'What helps your body grow and your brain get strong?', o:[['😴','sleep'],['🍭','candy'],['📺','a TV']], perk:'shield' },
  { id:'firefly', name:'Firefly Field', p:{t:'flowers',a:'#2f6b4f',b:'#ffe95c',c:'#a8f0a0'}, k:{n:'Glow',b:'egg',a:'#5b5f8a',t:'#fff27a',e:'antenna',x:'bfly'}, d:'mushroom', g:['#12344a','#3f8a6b','#2c6a4a'],
    f:'Fireflies are bugs that can make their own light.', q:'Which bug makes its own light?', o:[['✨','a firefly'],['🐜','an ant'],['🐌','a snail']], perk:'helper' },
  { id:'garden', name:'Moon Garden', p:{t:'crater',a:'#dfe3f5',b:'#aab2d4',c:'#ffffff'}, k:{n:'Luna',b:'star',a:'#ffe27a',t:'#fff9d9',e:'none',x:'none'}, d:'flowers', g:['#232a5c','#8a93cc','#c8cdea'],
    f:'The Moon seems to change shape. Sometimes it is a circle, and sometimes it is a banana shape.', q:'What seems to change its shape in the sky?', o:[['🌙','the Moon'],['📦','a box'],['🚪','a door']], perk:'magnet' },

  { id:'snow', name:'Snowball', p:{t:'snow',a:'#dff3ff',b:'#ffffff',c:'#9ed4f5'}, k:{n:'Flurry',b:'snowman',a:'#ffffff',t:'#eaf7ff',e:'beanie',x:'carrot'}, d:'ice', g:['#6fb3e0','#f2fbff','#ffffff'],
    f:'A snowflake has six sides.', q:'How many sides does a snowflake have?', o:[['6','six'],['2','two'],['10','ten']], perk:'shield' },
  { id:'gift', name:'Gift Planet', p:{t:'stripe',a:'#e8434f',b:'#ffffff',c:'#2fa866'}, k:{n:'Ribbon',b:'square',a:'#ff7d86',t:'#ffe9ea',e:'bow',x:'ribbon'}, d:'gifts', g:['#c9364a','#ffd9d0','#ffffff'],
    f:'Sharing is kind. When we share, our friends feel happy.', q:'Which one is a kind thing to do?', o:[['🤝','share'],['😠','push'],['🙉','not listen']], perk:'lucky' },
  { id:'reindeer', name:'Reindeer Ridge', p:{t:'crater',a:'#c58f62',b:'#96643e',c:'#fff3e0'}, k:{n:'Jingle',b:'blob',a:'#c48a5a',t:'#ffe9d2',e:'antlers',x:'rednose'}, d:'pines', g:['#3f7fae','#dff3ff','#ffffff'],
    f:'Reindeer have thick fur to keep them warm in the snow.', q:'What keeps a reindeer warm?', o:[['🦌','thick fur'],['🧊','ice'],['🍦','ice cream']], perk:'magnet' },
  { id:'cocoa', name:'Cocoa Comet', p:{t:'swirl',a:'#8a5338',b:'#d9a57c',c:'#ffffff'}, k:{n:'Marsha',b:'tall',a:'#ffffff',t:'#fff4f7',e:'none',x:'cocoa'}, d:'candy', g:['#8a4b3a','#ffd9bd','#b67a56'],
    f:'When ice gets warm, it melts and turns into water.', q:'What does ice turn into when it gets warm?', o:[['💧','water'],['🪨','a rock'],['🍞','bread']], perk:'shoot' },
  { id:'polar', name:'Polar Star', p:{t:'ice',a:'#86e3d0',b:'#ffffff',c:'#5fa8e6'}, k:{n:'Aurora',b:'round',a:'#f7fbff',t:'#ffffff',e:'bear',x:'scarf'}, d:'pines', g:['#144a6b','#7fe8cf','#f4fcff'],
    f:'Under all that white fur, a polar bear has black skin.', q:'What color is a polar bear\'s skin?', o:[['⚫','black'],['🟢','green'],['🟡','yellow']], perk:'helper' },

  { id:'honey', name:'Honey Hive', p:{t:'grid',a:'#ffc93c',b:'#e89a12',c:'#fff0b8'}, k:{n:'Buzzy',b:'egg',a:'#ffd34d',t:'#fff5cc',e:'antenna',x:'bee'}, d:'flowers', g:['#ffb52e','#fff3c4','#e8b03a'],
    f:'Bees visit flowers and make honey.', q:'Who makes honey?', o:[['🐝','bees'],['🐟','fish'],['🦆','ducks']], perk:'shoot' },
  { id:'lion', name:'Lion Sun', p:{t:'rays',a:'#ffb020',b:'#ff7a1a',c:'#fff0a0'}, k:{n:'Roary',b:'round',a:'#ffc15e',t:'#fff0d0',e:'mane',x:'none'}, d:'trees', g:['#ff8a3d','#ffeab0','#d8b04e'],
    f:'The Sun is so big that a million Earths could fit inside it.', q:'Which one is bigger?', o:[['☀️','the Sun'],['🌍','the Earth'],['⚽','a ball']], perk:'shield' },
  { id:'clock', name:'Time Tower', p:{t:'spots',a:'#5dc1b9',b:'#2b8a86',c:'#fff3c4'}, k:{n:'Tick',b:'round',a:'#ffe08a',t:'#ffffff',e:'bells',x:'clock'}, d:'gears', g:['#2a9d94','#fff0c4','#8fd0c0'],
    f:'The Earth spins all the way around one time every day.', q:'How long does it take the Earth to spin around once?', o:[['🌞🌙','one day'],['⏱️','one minute'],['🎂','one year']], perk:'helper' },
  { id:'dragon', name:'Dragon Nest', p:{t:'cracks',a:'#d64f7a',b:'#8a1f4d',c:'#ffb84d'}, k:{n:'Zuzu',b:'egg',a:'#ff7da0',t:'#ffe3c4',e:'horns',x:'dragon'}, d:'volcano', g:['#8a2a5c','#ffb37a','#b25a5a'],
    f:'It takes the Earth one whole year to travel around the Sun.', q:'How long does it take the Earth to go around the Sun?', o:[['🎂','one year'],['⏱️','one minute'],['🌞🌙','one day']], perk:'lucky' },
  { id:'crown', name:'Crown World', p:{t:'stars',a:'#ffcf4a',b:'#ffffff',c:'#ff7ab8',ring:'#ff9ad0'}, k:{n:'Queenie',b:'blob',a:'#d3a2ff',t:'#f7ecff',e:'crown',x:'cape'}, d:'castle', g:['#7a3fa0','#ffe3a0','#ffd66b'],
    f:'Our Sun and all the stars near us live in a galaxy called the Milky Way.', q:'What is our galaxy called?', o:[['🌌','the Milky Way'],['🧀','the Cheese Way'],['🍎','the Apple Way']], perk:'magnet' },
];
PLANETS.forEach((p, i) => { p.i = i; p.gal = Math.floor(i / 5); });
const PLANET = Object.fromEntries(PLANETS.map(p => [p.id, p]));

const PERKS = {
  magnet: { name: 'Gem Puller', say: 'pulls gems to your ship' },
  lucky:  { name: 'Lucky Finder', say: 'finds extra gems' },
  shield: { name: 'Bubble Buddy', say: 'gives you one more bubble shield' },
  shoot:  { name: 'Star Shooter', say: 'shoots stars with you' },
  helper: { name: 'Clue Helper', say: 'makes the right answer glow when you are flying' },
};

/* ---------- Ship colours ---------- */
const PAINTS = {
  pink:   { a: '#ff7fb8', b: '#ffffff', c: '#ffd23f', d: '#ff4f98' },
  blue:   { a: '#3f9dff', b: '#ffffff', c: '#ffd23f', d: '#1c62d1' },
  mint:   { a: '#5fe0b5', b: '#ffffff', c: '#ff7fb8', d: '#1fae85' },
  sunny:  { a: '#ffd23f', b: '#ffffff', c: '#ff7a3d', d: '#f0a400' },
  grape:  { a: '#a66bff', b: '#ffffff', c: '#7dffcf', d: '#7436d6' },
  berry:  { a: '#ff5a66', b: '#fff0f0', c: '#7be08a', d: '#c9283a', pat: 'seeds' },
  tiger:  { a: '#ff9f45', b: '#fff4e0', c: '#3a2416', d: '#e06d10', pat: 'stripes' },
  galaxy: { a: '#2c3a8c', b: '#cfe0ff', c: '#ffd23f', d: '#151d52', pat: 'stars' },
  rainbow:{ a: '#ff7fb8', b: '#ffffff', c: '#ffd23f', d: '#3ec6ff', pat: 'rainbow' },
  gold:   { a: '#ffc93c', b: '#fff8d8', c: '#ff5fa8', d: '#d99300', pat: 'stars' },
};

/* ---------- Shop: tier 0 (cheapest) to 10 (dearest) ---------- */
const SHOP = [
  { id:'blast2', cat:'rocket', name:'Double Star Shooter', up:['blast',2], tier:3 },
  { id:'mag1',   cat:'rocket', name:'Gem Magnet',          up:['magnet',1], tier:2 },
  { id:'bag2',   cat:'rocket', name:'Bigger Gem Bag',      up:['bag',20], tier:2 },
  { id:'sh4',    cat:'rocket', name:'Extra Bubble Shield', up:['shield',4], tier:4 },
  { id:'eng2',   cat:'rocket', name:'Zoom Engine',         up:['engine',2], tier:4 },
  { id:'blast3', cat:'rocket', name:'Triple Star Shooter', up:['blast',3], tier:6 },
  { id:'mag2',   cat:'rocket', name:'Super Magnet',        up:['magnet',2], tier:6 },
  { id:'bag3',   cat:'rocket', name:'Giant Gem Bag',       up:['bag',30], tier:6 },
  { id:'sh5',    cat:'rocket', name:'Rainbow Shield',      up:['shield',5], tier:7 },
  { id:'eng3',   cat:'rocket', name:'Rocket Boosters',     up:['engine',3], tier:8 },
  { id:'blast4', cat:'rocket', name:'Rainbow Shooter',     up:['blast',4], tier:9 },
  { id:'blast5', cat:'rocket', name:'Mega Star Shooter',   up:['blast',5], tier:10 },

  { id:'p_mint',   cat:'paint', name:'Mint Paint',       paint:'mint', tier:1 },
  { id:'p_sunny',  cat:'paint', name:'Sunny Paint',      paint:'sunny', tier:1 },
  { id:'p_grape',  cat:'paint', name:'Grape Paint',      paint:'grape', tier:2 },
  { id:'p_berry',  cat:'paint', name:'Strawberry Paint', paint:'berry', tier:4 },
  { id:'p_tiger',  cat:'paint', name:'Tiger Paint',      paint:'tiger', tier:5 },
  { id:'p_galaxy', cat:'paint', name:'Night Sky Paint',  paint:'galaxy', tier:7 },
  { id:'p_rainbow',cat:'paint', name:'Rainbow Paint',    paint:'rainbow', tier:8 },
  { id:'p_gold',   cat:'paint', name:'Gold Paint',       paint:'gold', tier:10 },

  { id:'t_heart', cat:'fun', name:'Heart Trail',   trail:'heart', tier:1 },
  { id:'t_star',  cat:'fun', name:'Star Trail',    trail:'star', tier:2 },
  { id:'t_bub',   cat:'fun', name:'Bubble Trail',  trail:'bubble', tier:2 },
  { id:'t_flower',cat:'fun', name:'Flower Trail',  trail:'flower', tier:4 },
  { id:'t_rain',  cat:'fun', name:'Rainbow Trail', trail:'rainbow', tier:7 },
  { id:'k_bow',   cat:'fun', name:'Ship Bow',          top:'bow', tier:1 },
  { id:'k_bunny', cat:'fun', name:'Ship Bunny Ears',   top:'bunny', tier:3 },
  { id:'k_horn',  cat:'fun', name:'Ship Unicorn Horn', top:'horn', tier:5 },
  { id:'k_fin',   cat:'fun', name:'Ship Shark Fin',    top:'fin', tier:3 },
  { id:'k_party', cat:'fun', name:'Ship Party Hat',    top:'party', tier:2 },
  { id:'k_crown', cat:'fun', name:'Ship Crown',        top:'crown', tier:8 },

  { id:'a_flower', cat:'wear', name:'Flower Clip',  acc:'flower', tier:1 },
  { id:'a_cat',    cat:'wear', name:'Cat Ears',     acc:'cat', tier:3 },
  { id:'a_bunny',  cat:'wear', name:'Bunny Ears',   acc:'bunny', tier:3 },
  { id:'a_party',  cat:'wear', name:'Party Hat',    acc:'party', tier:2 },
  { id:'a_horn',   cat:'wear', name:'Unicorn Horn', acc:'horn', tier:5 },
  { id:'a_crown',  cat:'wear', name:'Royal Crown',  acc:'crown', tier:7 },
  { id:'s_rain',   cat:'wear', name:'Rainbow Suit', suit:'rainbow', tier:8 },
  { id:'s_gold',   cat:'wear', name:'Gold Suit',    suit:'gold', tier:9 },

  { id:'pet_cat',    cat:'home', name:'Space Kitten',  pet:'cat', tier:5 },
  { id:'pet_pup',    cat:'home', name:'Space Puppy',   pet:'pup', tier:5 },
  { id:'pet_bun',    cat:'home', name:'Star Bunny',    pet:'bun', tier:6 },
  { id:'pet_dragon', cat:'home', name:'Baby Dragon',   pet:'dragon', tier:10 },
  { id:'h_flowers',  cat:'home', name:'Flower Garden', deco:'flowers', tier:0 },
  { id:'h_flag',     cat:'home', name:'Star Flag',     deco:'flag', tier:0 },
  { id:'h_lamp',     cat:'home', name:'Moon Lamp',     deco:'lamp', tier:1 },
  { id:'h_tele',     cat:'home', name:'Telescope',     deco:'tele', tier:4 },
  { id:'h_slide',    cat:'home', name:'Rainbow Slide', deco:'slide', tier:6 },
  { id:'h_tree',     cat:'home', name:'Holiday Tree',  deco:'xmas', tier:5 },
  { id:'h_fount',    cat:'home', name:'Star Fountain', deco:'fountain', tier:8 },
  { id:'h_castle',   cat:'home', name:'Space Castle',  deco:'castle', tier:10 },
];
const ITEM = Object.fromEntries(SHOP.map(i => [i.id, i]));
const SHOP_TABS = [['rocket', 'Rocket parts'], ['paint', 'Paint'], ['fun', 'Fun stuff'], ['wear', 'Dress up'], ['home', 'Home and pets']];

/* ---------- Character choices ---------- */
const LOOKS = {
  skin: ['#ffe0c7', '#f8c9a0', '#e5a877', '#c48150', '#93582f', '#5f3820'],
  hair: ['long', 'pigtails', 'buns', 'pony', 'braids', 'curly', 'puffs', 'bob', 'short', 'spiky'],
  hairColor: ['#5a3420', '#2b1a14', '#d9a441', '#f6d77a', '#b5482a', '#ff7fb8', '#8a5bff', '#35b6ff'],
  eyes: ['#4a2c1a', '#2e79c7', '#2f9259', '#7b5bc4', '#6b6b78'],
  suit: ['#ff7fb8', '#3f9dff', '#5fe0b5', '#ffd23f', '#a66bff', '#ff7a5c', '#ffffff'],
  acc: ['bow', 'star', 'none'],
};
