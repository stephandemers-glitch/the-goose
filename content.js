/* All the words and numbers in the game live in this file.
   Every option lists what it changes: [measure, amount, reason].
   Measures
     f     features          (0 to 10, higher is better)
     l     looks             (0 to 10, higher is better)
     w     weeks of slack before the holidays (below 0 is late)
     c     cost to make one Goose, in dollars
     km    kg of emissions from making it
     ks    kg of emissions from moving it
     y     years the phone stays in use
     t     waste             (0 to 10, higher means less waste)
     p     people            (0 to 10, higher means fairer)
     price change to the shelf price, in dollars
     r     public trust, never shown as a number
   'flag' switches something on. 'echo' records an earlier choice coming back. */

const CAST = {
  margaux:  { name: 'Margaux', role: 'CEO' },
  meilin:   { name: 'Meilin', role: 'Design' },
  chidinma: { name: 'Chidinma', role: 'Marketing' },
  farah:    { name: 'Farah', role: 'Finance' },
  ines:     { name: 'Ines', role: 'Repair bench' },
  arjun:    { name: 'Arjun', role: 'Sustainability' },
  linh:     { name: 'Linh', role: 'Fernlight' },
  darnell:  { name: 'Darnell', role: 'Store buyer' },
  mateo:    { name: 'Mateo, 14', role: 'Margaux’s nephew' },
  efua:     { name: 'Efua', role: 'Recycling center' },
  rick:     { name: 'Rick', role: 'Bargainworks' },
  weiming:  { name: 'Wei Ming', role: 'Grandmark' }
};

const START = { f: 5, l: 5, w: 5, c: 179, km: 40, ks: 1.5, y: 3, t: 5.5, p: 5, price: 0, r: 5 };
const USE_PER_YEAR = 2.7;      // kg a year from charging and using the phone
const TYPICAL = 17;            // kg a year for an ordinary phone, in this game
const COST_TARGET = 210;
const COST_LIMIT = 220;         // about 5% over: forgiven, because this is Larkwell's first phone

/* the schedule, in days before the holidays (below 0 is late) */
const daysLeft = w => Math.round(w * 7) + 0;
const nDays = n => `${n} day${n === 1 ? '' : 's'}`;
/* two dates at once, for a plan that could go either way: worst day, best day */
const spanWord = (a, b) => a === b ? dayWord(a) : b < 0 ? `${-b} to ${-a} days late` : a >= 0 ? `${a} to ${b} days to spare` : `${-a} late to ${b} to spare`;
const dayWord = d => d < 0 ? `${nDays(-d)} late` : d ? `${nDays(d)} to spare` : 'no days to spare';

/* the budget, in dollars a phone (below 0 is over) */
const cents = n => Math.round(n * 100) / 100;
const usd = n => { n = Math.abs(cents(n)); return '$' + (Number.isInteger(n) ? n : n.toFixed(2)); };
const moneyLeft = cost => cents(COST_TARGET - cost);
const moneyZone = n => n >= 0 ? 'ok' : n >= COST_TARGET - COST_LIMIT ? 'grumble' : 'bad';
const moneyWord = n => ({ ok: n ? `${usd(n)} under $${COST_TARGET}` : `Right on $${COST_TARGET}`, grumble: `${usd(n)} over $${COST_TARGET}, forgiven`, bad: `${usd(n)} over $${COST_TARGET}, too much` })[moneyZone(n)];
/* what Farah says when a choice pushes the cost into a new zone */
const FARAH = { grumble: 'That’s over my $210 target. It’s our first phone, so I’ll allow up to $220. I’m only grumbling.', bad: 'That’s over $220, and $220 was the limit. I have stopped grumbling. This is worse.' };

const boss = g => ({ bargain: 'rick', grand: 'weiming', fern: 'linh' })[g.pick.maker] || 'linh';
const PLACE = { china: 'China', vietnam: 'Vietnam', malaysia: 'Malaysia', mexico: 'Mexico' };
const inMexico = g => g.pick.where === 'mexico';
const flewMore = g => (g.pick.catch1 || '').split('+').includes('fly');
const atSea = g => !!g.pick.freight && g.pick.freight !== 'air' && !flewMore(g);
const inAir = g => !!g.pick.freight && (g.pick.freight !== 'ocean' || flewMore(g));
const allAir = g => g.pick.freight === 'air' || flewMore(g);
/* a hidden roll that stays the same for one game: a whole number from a to b */
const roll = (g, name, a, b) => a + Math.floor(dice(seedFrom(name + ' ' + g.seed))() * (b - a + 1));
const MAKER = { bargain: 'Bargainworks', grand: 'Grandmark', fern: 'Fernlight' };
const sealed = g => g.pick.build === 'sealed';
const gaggle = g => g.pick.cable === 'gaggle';
const leftOut = g => g.pick.box === 'keep' || g.pick.box === 'pass';
/* what leaving out the charging block does, whoever gets the saving */
const noBlock = g => gaggle(g) ? [['f', -1.5, 'no charger in the box, and no other one fits'], ['km', 1.5, 'Gaggle wire chargers bought separately'], ['t', -.3, 'extra packaging for chargers sold separately'], ['c', -1, 'income from separate chargers'], ['r', -.8, 'making people buy a Larkwell charger'], ['echo', 'cable', 'meant people without a Larkwell charger had to buy one']]
  : [['f', -.4, 'no charger in the box'], ['km', .6, 'chargers bought separately'], ['t', .5, 'fewer spare chargers']];

/* WHO YOU ARE. The player picks one of these people at the start.
   'gift' happens with the first decision and 'slip' when the factory is chosen. Each is [effects, what the player reads].
   'says' swaps one line from the cast for a line that knows who you are: decision: [who speaks, the line].
   'after' is what happens to you at the end: when it went well, in between, or badly.
   The surprises never depend on who you are, so class codes and challenges work the same for everyone. */
const HEROES = [
  { id: 'yasmin', name: 'Yasmin', full: 'Yasmin Haddad', role: 'The Pomme veteran',
    bio: 'Ran 14 phone launches. Still wakes up at 4 to check on the ships.',
    up: 'Wins back days with one call', down: 'Orders far too many spares',
    gift: [[['w', 3 / 7, 'Yasmin’s calls to old factory friends']], 'you call three factory managers you’ve known for years. Your place in the line moves up by three days.'],
    slip: [[['t', -.8, 'Yasmin’s just-in-case spares']], 'you order spares of everything, just in case. Fourteen launches taught you that. Most of them will never be used.'],
    greet: 'You did fourteen of these at Pomme! Then this one will be easy.',
    says: { build: ['meilin', 'You came from Pomme. So you already know a phone should have no seams.'], maker: ['weiming', 'We remember your spreadsheets, Yasmin. They were very firm. We have a process for them now.'],
      freight: ['margaux', 'You’ve launched fourteen phones. Surely you can hurry one boat.'], refurb: ['margaux', 'Won’t second-hand Geese eat our new sales? What would Pomme do? No, don’t tell me. Tell me.'] },
    after: { good: 'You take your first free weekend in years. You still wake up at 4, but this time you make pancakes.', mixed: 'You’ve had better launches and you’ve had worse. You write down what you’d do differently, and print two copies, just in case.', bad: 'You tell the team what you tell every team: a bad launch only counts if nobody learns from it. Then you go home and sleep.' } },
  { id: 'kiran', name: 'Kiran', full: 'Kiran Rao', role: 'The new engineer',
    bio: 'Graduated in May. Wears a pinstripe suit to work, and signs texts “Kind regards”.',
    up: 'Squeezes in better features', down: 'Says yes to the first price',
    gift: [[['f', .9, 'Kiran’s nine-page camera memo']], 'you send the team a nine-page memo titled “A Modest Proposal Regarding the Camera”. It works. Everybody is pleased.'],
    slip: [[['c', 1.5, 'Kiran saying yes to the first price']], 'the factory names a price and you reply, “We are delighted to accept.” Farah explains, kindly, that it was only the opening offer.'],
    greet: 'You sent a thank-you letter after the interview, on paper! I’ve never felt so thanked.',
    says: { build: ['meilin', 'You asked for ‘a moment of my time regarding the seams’. There are no seams. That’s the point.'], maker: ['linh', 'Your email began ‘Esteemed Manufacturing Partner’. We publish everything, so it’s on our wall now.'],
      freight: ['margaux', 'You write such nice letters. Could you write to the holidays, and ask them to move?'], repair: ['ines', 'Give every shop the manual. And please stop calling me ‘Chief Repair Officer’.'] },
    after: { good: 'You inform your family, in writing, that you have made a phone. Your grandmother calls at once to ask how it rings. You honk for her.', mixed: 'You submit a list of 61 proposed improvements, with a cover letter. You can’t wait for next time.', bad: 'You write the team a formal apology. Ines tells you about her own first launch, which involved a small fire. You’re back at your desk on Monday, at 8:59.' } },
  { id: 'malik', name: 'Malik', full: 'Malik Johnson', role: 'The career switcher',
    bio: 'Spent 18 years in sustainability, telling companies what to do. Now it’s his turn.',
    up: 'Gets suppliers to cut emissions', down: 'Reads every form twice, slowly',
    gift: [[['km', -2, 'Malik’s clean power deal'], ['r', .3, 'Malik’s clean power deal']], 'you talk the screen supplier into running on clean power. They say yes, and they put it in writing. You frame the email.'],
    slip: [[['w', -2 / 7, 'Malik reading every page twice']], 'you read all 212 pages of the factory’s paperwork, and then you ask for the appendix. It takes two days.'],
    greet: 'You’re the one who wrote to companies about the planet! Now you can write to yourself.',
    says: { build: ['meilin', 'I read your last report. You used the word ‘landfill’ nine times. I counted, and I felt each one.'], where: ['arjun', 'You know this one. That score covers a country, not one factory. Has anyone visited a factory?'],
      maker: ['rick', 'You’re the sustainability one? Love that. Which day are you coming, exactly?'], freight: ['margaux', 'You used to ask companies to fly less. Now you get to decide. Isn’t that fun?'] },
    after: { good: 'For 18 years you asked companies to do better. Now you know what it costs, and you have one you can point to.', mixed: 'You finally understand why companies say “it’s complicated”. You also know which parts aren’t.', bad: 'It was harder than it looked from the outside. You start writing the guide you wish you’d had on your first day.' } },
  { id: 'bernie', name: 'Bernie', full: 'Bernie Santos', role: 'The Larkwell legend',
    bio: 'Joined in 1987 to build alarm clocks. Runs Pilates in the cafeteria at lunch.',
    up: 'Finds savings nobody else sees', down: 'Thinks in radios, not phones',
    gift: [[['c', -1.5, 'Bernie’s storeroom find']], 'you remember a storeroom of tools left over from an alarm clock nobody bought. They fit. Farah has to sit down.'],
    slip: [[['f', -.8, 'Bernie choosing a camera by feel']], 'you approve the camera because it takes a picture. Mateo shows you what other cameras do now. It’s too late to change it.'],
    greet: 'You’ve been here longer than the carpet, and you’re far more flexible! If anyone can do this, it’s you.',
    says: { build: ['meilin', 'You put screws in everything we made until 2008. I’m asking you to rest.'], cable: ['farah', 'You were in the room when they named it Gaggle wire. We sell four million a year now. People lose them. It’s wonderful.'],
      maker: ['weiming', 'Our files say you sent back a box of alarm clocks in 2003. We have improved the process.'], repair: ['ines', 'You and I fixed radios at that bench. Give every shop the manual. It’s a phone, not a secret.'] },
    after: { good: 'They put a Goose in the lobby, next to the first alarm clock you ever built. You dust them both.', mixed: 'You’ve seen Larkwell make better things, and much worse things. Pilates is at noon either way.', bad: 'You were here for the Hummingbird, and Larkwell got over that. You breathe out slowly, stand up very straight, and go and find the old launch notes.' } }
];
const MOOD_OF = { golden: 'good', egg: 'good', loose: 'mixed', duck: 'mixed', chase: 'bad', cooked: 'bad', dodo: 'bad', late: 'bad' };
const hero = g => HEROES.find(h => h.id === g.who);

/* The supply chain, upstream to downstream. Each decision belongs to one stage,
   and 'team' says who usually makes that decision in a real company. */
const STAGES = ['Product', 'Sourcing', 'Manufacturing', 'Freight', 'Fulfillment', 'Repair', 'Resale', 'The claim'];
const LAST_NO = 11;

const DECISIONS = [

{ id: 'build', no: 1, stage: 0, team: 'product design and engineering', scene: 'scene-1-product', short: 'How it is put together',
  title: 'How is the Goose put together?',
  text: 'Someone will drop this phone. Someone will need a new battery. How it closes decides what happens next.',
  quotes: [['meilin', 'A goose does not have a battery door.'], ['ines', 'Glue is just a decision not to come back.'], ['mateo', 'Aunt Margaux, would it survive a toilet? Asking for me.']],
  options: [
  { id: 'sealed', name: 'Sealed', plain: 'Glued shut', up: 'Best at keeping water out, thinnest and quickest to build', down: 'A new battery takes heat, special tools and patience',
    fx: g => [['f', 3, 'survives a drop in the toilet'], ['l', 3.5, 'slim, with nothing showing'], ['t', -1.5, 'glued shut, so parts are hard to save']],
    after: 'The Goose is sleek, sealed and on schedule. Ines quietly puts a Hummingbird on your desk. It was glued shut in 2008 and died with its battery.', say: ['meilin', 'Finally. A bird with no seams.'] },
  { id: 'screwed', name: 'Screws', plain: 'And a rubber seal', up: 'Anyone with a screwdriver can fix it', down: 'Handles rain, not a toilet. Thicker, and adds three weeks',
    fx: g => [['f', .5, 'fine in the rain'], ['l', -.3, 'thicker, with screws showing'], ['w', -3, 'building with screws took longer'], ['c', 2, 'screws and seals'], ['y', .5, 'opens with a screwdriver'], ['t', 1.5, 'comes apart easily']],
    after: 'Four screws, right there on the back. Ines has asked to keep the first one. Meilin has asked if they could be smaller.', say: ['ines', 'Look at that. It wants to be fixed.'] },
  { id: 'pulltab', name: 'Pull-tab', plain: 'Rubber seal, peel-away battery glue', up: 'Keeps water out, and a trained repairer can open it', down: 'Costs the most, and Larkwell has never made one',
    fx: g => { const x = [['f', 3, 'survives a drop in the toilet'], ['l', 2, 'neat, if a little thicker'], ['w', -1, 'a new kind of seal to learn'], ['c', 7, 'the pull-tab design'], ['y', .4, 'a repairer can open it'], ['t', 1, 'the battery peels out']];
      if (g.luck < .5) x.push(['w', -1, 'the first pull-tab test failed'], ['c', 1, 'a second round of tests']); return x; },
    after: g => g.luck < .5 ? 'The first test unit opens beautifully. Then it opens by itself, in a sink. The second one works.' : 'The first test unit survives the sink on the first try. Nobody at Larkwell knows how to react.', say: ['farah', 'Clever. Clever is rarely cheap.'] }
  ] },

{ id: 'cable', no: 2, stage: 0, team: 'product management, with engineering', scene: 'scene-8-charger', short: 'The cable',
  title: 'Which cable does the Goose use?',
  text: 'Since 1988, everything Larkwell makes has charged with its own cable, Gaggle wire. The plug is shaped like a webbed foot, and it fits nothing else. Most other new phones use USB-C, which any brand can use. Europe already requires it on new phones. Your main market is the United States, so here it’s your call.',
  quotes: [['farah', 'We sell four million Gaggle wires a year. People lose them. It’s wonderful.'], ['efua', 'I have a barrel of webbed feet. Nobody wants a barrel of webbed feet.'], ['mateo', 'Can I borrow a charger? See, nobody can ever say yes to that.']],
  options: [
  { id: 'gaggle', name: 'Keep Gaggle wire', plain: 'The cable Larkwell owners already have', up: 'Old cables stay useful, and new ones bring in money', down: 'No one else’s charger fits, and you can’t sell the Goose in Europe',
    fx: g => [['c', -3, 'income from Gaggle wire'], ['f', -1, 'a cable that fits nothing else'], ['t', -.8, 'cables and chargers that only fit a Larkwell'], ['r', -.6, 'a cable people can only buy from Larkwell']],
    after: 'Gaggle wire lives on. Farah orders another million. A man in Ohio writes to say his from 1988 still works.', say: ['farah', 'Everyone needs one, and only we make it. I may cry.'] },
  { id: 'usbc', name: 'Switch to USB-C', plain: 'The one most phones use', up: 'Works with chargers people already own, and can be sold in Europe', down: 'Millions of Gaggle wires become useless, and you lose the income from selling them',
    fx: g => [['c', 2.5, 'a new socket, and no Gaggle wire income'], ['w', -.5, 'fitting a new socket'], ['f', 1, 'charges with almost any cable'], ['t', .5, 'cables that work with other things'], ['r', .3, 'a cable anyone can make']],
    after: 'The Goose now charges with the same cable as nearly everything else. Within a week, Efua gets eleven boxes of old Gaggle wires.', say: ['mateo', 'Wait, I can use my brother’s? Without asking?'] },
  { id: 'adapter', name: 'USB-C, plus an adapter', plain: 'A little webbed foot in every box', up: 'Works with everything, and nobody’s old cable is stranded', down: 'Costs the most, and adds one more small thing to make, ship and lose',
    fx: g => [['c', 4, 'a new socket and an adapter in every box'], ['w', -.5, 'fitting a new socket'], ['f', 1.2, 'charges with almost any cable, old or new'], ['km', .4, 'millions of adapters'], ['t', -.3, 'adapters most people never use'], ['r', .5, 'looking after longtime owners']],
    after: 'Every box includes a tiny webbed foot. Longtime owners are touched. Everyone else asks what it’s for.', say: ['farah', 'We are giving away the feet. I want that written down.'] }
  ] },

{ id: 'box', no: 2, stage: 0, team: 'product management, with finance', round: 'Round two', scene: 'scene-8-charger', short: 'The charging block',
  title: 'Is there a charging block in the box?',
  text: 'It’s the plug that goes in the wall. Many people already own a drawer of them, and some people don’t own any. Leaving it out saves about $3 a phone, so someone has to decide who gets that.',
  note: g => gaggle(g) ? 'You kept Gaggle wire, so the blocks people already own won’t fit it. Only a Larkwell block will.' : 'You chose USB-C, so many people already own a block that works.',
  quotes: [['chidinma', 'I’ve already written the press release. It has a leaf on it.'], ['arjun', 'If it’s for the planet, the price should drop too.'], ['mateo', 'We have one. My brothers have it. So, no, we don’t.']],
  options: [
  { id: 'include', name: 'Include it', plain: 'One in every box', up: 'Everyone can charge on day one', down: 'Bigger box, more material, more freight. Many go straight in a drawer',
    fx: g => [['c', 4, 'a charging block in every box'], ['f', .6, 'ready to use on day one'], ['km', 2, 'millions of charging blocks'], ['ks', .4, 'a bigger, heavier box'], ['t', gaggle(g) ? -.7 : -1, gaggle(g) ? 'chargers that only fit a Larkwell' : 'chargers people already own']],
    after: 'Every Goose will arrive ready to go. Somewhere, a drawer gets a little fuller.', say: ['darnell', 'Nobody will yell at my staff. Thank you.'] },
  { id: 'ask', name: 'Ask at checkout', plain: 'Free if you need one', up: 'Only people who need one get one', down: 'The saving goes on extra work and separate parcels, and it’s awkward in a store',
    fx: g => [['c', gaggle(g) ? 1.5 : .5, 'handling charger requests'], ['km', gaggle(g) ? 1.4 : .5, 'chargers for those who asked'], ['ks', gaggle(g) ? .4 : .2, 'chargers shipped separately'], ['t', gaggle(g) ? -.3 : .6, gaggle(g) ? 'chargers that only fit a Larkwell' : 'chargers only for those who need one'], ...(gaggle(g) ? [['echo', 'cable', 'meant almost everyone had to ask for a charger']] : [])],
    after: g => `One small question at checkout: “Do you need a charging block?” ${gaggle(g) ? 'Because nothing else fits Gaggle wire, nearly everyone says yes.' : 'About a third of people say yes.'}`, say: ['arjun', 'We asked. Imagine that. We just asked.'] },
  { id: 'pass', name: 'Leave it out, take $10 off', plain: 'Phone and cable only, and say why', up: 'A smaller box, a lower price and an honest reason', down: g => gaggle(g) ? 'Almost everyone new to Larkwell must buy a block from you, and your budget pays for the discount' : 'Some people must buy one, and your budget pays for the discount',
    fx: g => [...noBlock(g), ['disc', 3, 'charger savings given to customers'], ['price', -10], ['r', 1, 'the charger saving went to customers']],
    after: g => gaggle(g) ? 'The price drops by $10. Then most people pay you for a block, because no other one fits.' : 'The price drops by $10. Chidinma’s press release is suddenly much easier to write.', say: ['arjun', 'Now you can say it’s for the planet with a straight face.'] },
  { id: 'keep', name: 'Leave it out, keep the saving', plain: 'Phone and cable only', up: 'A smaller box, and more money for everything else', down: g => gaggle(g) ? 'Almost everyone new to Larkwell must buy a block from you. It looks greedy' : 'Some people must buy one. If anyone does the math, it won’t look like it was for the planet',
    fx: g => [...noBlock(g), ['c', -3, 'charger savings kept'], ['r', -1, 'Larkwell kept the charger saving']],
    after: g => gaggle(g) ? 'The box now holds a phone that most people have no way to charge. Farah files the saving under “Miscellaneous joy”.' : 'Farah files the saving under “Miscellaneous joy”.', say: ['farah', 'I have never felt so close to a plug.'] }
  ] },

{ id: 'pack', no: 3, stage: 0, team: 'packaging engineering, with marketing', scene: 'scene-packaging', short: 'The packaging',
  title: 'What does the box look like?',
  text: 'It has to survive the trip, get noticed on a shelf and then be thrown away. The size also decides how many phones fit on every truck, ship and plane.',
  note: g => g.pick.box === 'include' ? 'The charging block needs room, so your small box can’t be all that small.' : 'With no charging block inside, the box can be barely bigger than the phone.',
  quotes: [['darnell', 'If it doesn’t look like a $399 box, it isn’t a $399 phone.'], ['efua', 'I meet the box about an hour after you do.'], ['farah', 'We pay to ship air. I’ve seen the invoice. It says “air”.']],
  options: [
  { id: 'showbox', name: 'Big box, shiny wrap', plain: 'A lid that lifts off slowly', up: 'Looks expensive, and nobody walks past it', down: 'Mostly air and plastic. Costs more to make and to ship',
    fx: g => [['l', 1.4, 'a box people want to open'], ['c', 2, 'a big, fancy box'], ['ks', .9, 'shipping big boxes full of air'], ['km', .6, 'extra cardboard and plastic'], ['t', -1.5, 'a big box in plastic wrap']],
    after: 'The lid takes four seconds to lift. Meilin timed it. Inside is a phone, and quite a lot of nothing.', say: ['meilin', 'Four seconds. That’s how long wonder takes.'] },
  { id: 'snugwrap', name: 'Small box, plastic wrap', plain: 'Snug, sealed and shiny', up: 'Clean, dry and cheap to ship, with more phones on every pallet', down: 'The wrap is used once, and most home recycling bins don’t take it',
    fx: g => [['l', .3, 'arrives spotless'], ['c', g.pick.box === 'include' ? -.5 : -1, 'more phones on every pallet'], ['ks', g.pick.box === 'include' ? -.1 : -.3, 'more phones on every pallet'], ['t', -.7, 'plastic wrap used once'], ...(g.pick.box === 'include' ? [['echo', 'box', 'made your small box bigger']] : [])],
    after: 'Every box arrives perfect. Every wrapper lasts about nine seconds.', say: ['efua', 'It’s thin, it’s shiny, and it’s in all my machines.'] },
  { id: 'snugpaper', name: 'Small box, paper seal', plain: 'Cardboard and one paper tab', up: 'No plastic, and more phones on every pallet', down: 'Some arrive scuffed or damp, and it’s easy to miss on a shelf',
    fx: g => [['l', -.8, 'boxes that arrive scuffed'], ['c', .5, 'stronger cardboard and paper seals'], ['ks', g.pick.box === 'include' ? -.1 : -.3, 'more phones on every pallet'], ['t', g.pick.box === 'include' ? .6 : .9, 'a small box with no plastic'], ['r', .4, 'a box with nothing to hide'], ...(g.pick.box === 'include' ? [['echo', 'box', 'made your small box bigger']] : [])],
    after: 'It opens with one paper tab. One box in fifty looks like it has already had a day.', say: ['darnell', 'It’s very honest. I’ve lost it behind a stapler.'] }
  ] },

{ id: 'where', no: 4, stage: 1, team: 'sourcing, with operations', scene: 'scene-2-where', short: 'Where it is built',
  title: 'Where is it built?',
  text: 'Larkwell closed its last factory in 2009. Most customers are in the United States. The labor score rates a whole country, where 1 is best and 5 is worst.',
  quotes: [['farah', 'Parts next door means fewer surprises. I dislike surprises.'], ['margaux', 'Imagine it: built just down the road from our customers!'], ['arjun', 'That score covers a country, not one factory. Has anyone visited a factory?']],
  options: [
  { id: 'china', name: 'China', plain: 'Labor score 5', up: 'Closest to parts, and the most phone experience', down: 'Far from customers. No guarantee of workers’ rights',
    fx: g => [['f', .7, 'the most experienced phone builders'], ['p', -1.5, 'weak protection for workers in China'], ['ks', .3, 'a long trip to customers']],
    after: 'Every part you need is made within a few hours’ drive. Arjun starts a list of questions for the factory. It is a long list.', say: ['farah', 'One region, every part. I may sleep tonight.'] },
  { id: 'vietnam', name: 'Vietnam', plain: 'Labor score 4', up: 'Near those suppliers, and strong on phones', down: 'Far from customers, and the good factories are busy',
    fx: g => [['f', .5, 'strong phone builders'], ['p', -.7, 'patchy protection for workers in Vietnam'], ['w', -1, 'good factories were busy'], ['c', 1, 'parts brought in from next door'], ['ks', .3, 'a long trip to customers']],
    after: 'Parts are a short trip away, and Farah nearly smiles. You join the queue for a good factory.', say: ['arjun', 'Better score. Still not a visit.'] },
  { id: 'malaysia', name: 'Malaysia', plain: 'Labor score 5', up: 'Excellent with chips, the hardest part of a phone', down: 'Farthest from customers, with less experience of whole phones',
    fx: g => [['f', .3, 'excellent chip work'], ['p', -1.3, 'risks for migrant workers in Malaysia'], ['w', -.5, 'other parts had to be shipped in'], ['c', 2, 'more parts shipped in'], ['ks', .5, 'the longest trip to customers']],
    after: 'The chips will be superb. Everything around the chips will take a little longer.', say: ['arjun', 'Many migrant workers there go into debt just to get the job. We should ask about that.'] },
  { id: 'mexico', name: 'Mexico', plain: 'Labor score 3', up: 'Fastest to customers. Heavy parts are made nearby, and phones leave by truck', down: 'Chips, screens and most small parts still come from Asia. Costs more, with less phone experience',
    fx: g => [['f', -.3, 'a team newer to phones'], ['p', .8, 'somewhat better protection for workers in Mexico'], ['w', 1, 'heavy parts and trucks close to home'], ['c', 6, 'building in Mexico with parts from Asia'], ['r', .5, 'built closer to home']],
    after: 'Margaux tells a reporter it is “practically local”. By weight, she’s nearly right. By number of parts, most of the phone is still on the other side of the Pacific.', say: ['margaux', 'Just down the road!'] }
  ] },

{ id: 'maker', no: 5, stage: 1, team: 'sourcing, with quality', scene: 'scene-3-maker', short: 'Who builds it',
  title: 'Who builds it?',
  text: g => `Three manufacturers pitch for the job in ${PLACE[g.pick.where]}. A country’s score is where you start. The factory you pick can make things better or worse.`,
  quotes: [['rick', 'Audit? Love audits. Which day are you coming, exactly?'], ['weiming', 'We have built 400 million phones. We have a process. You are welcome to join it.'], ['linh', 'We publish everything, including the week the roof leaked.']],
  options: [
  { id: 'bargain', name: 'Bargainworks', plain: 'Says yes, explains later', up: 'Lowest price and a fast start', down: 'Cuts corners on quality and working hours, and hides it',
    fx: g => [['f', -1.7, 'corners cut on quality'], ['l', -1, 'gaps you can fit a fingernail in'], ['p', -2.3, 'long hours at Bargainworks'], ['t', -1, 'more phones coming back broken'], ['km', .4, 'dirtier factory energy'], ['y', -.4, 'phones that wear out sooner'], ['r', -1, 'a factory that hides things']],
    after: 'Rick agrees to every date you say, and two you didn’t. The contract is cheap and slightly sticky.', say: ['farah', 'I love this number. Why do I love this number?'] },
  { id: 'grand', name: 'Grandmark', plain: 'Excellent, and knows it', up: 'Best quality, always on time', down: 'Won’t change materials, energy or reports for a small customer',
    fx: g => [['f', 1.2, 'Grandmark’s quality'], ['l', .7, 'a flawless finish'], ['c', 9, 'Grandmark’s prices'], ['w', -.5, 'waiting for a slot at Grandmark'], ['p', .7, 'a well-run factory'], ['y', .3, 'phones that are built to last']],
    after: 'You are given a visitor’s badge and a 212-page process. Your questions about energy have been forwarded to a form.', say: ['weiming', 'The Goose will be perfect. It will also be done our way.'] },
  { id: 'fern', name: 'Fernlight', plain: 'Scrappy, open and tired', up: 'Best on pay, clean energy and honesty', down: 'No track record. Costs more, starts three weeks later, and has one line that can only build so many',
    fx: g => [['c', 8, 'a small factory with higher prices'], ['w', -3, 'Fernlight’s slow start'], ['f', -1.2, 'faults in Fernlight’s first batches'], ['y', -.2, 'faults in the first batches'], ['t', -.4, 'faulty early phones'], ['p', 3.5, 'Fernlight pays fairly and opens its books'], ['km', -.4, 'clean energy at the factory'], ['r', 1, 'records anyone can read'], ['flag', 'small']],
    after: 'Fernlight gets its first big customer. Linh signs, then asks for a realistic ship date. Nobody has asked Larkwell for one of those in years.', say: ['linh', 'Before we start, here is everything that could go wrong. It’s laminated.'] }
  ] },

{ id: 'case', no: 6, stage: 2, team: 'materials engineering, with sourcing', scene: 'scene-4-materials', short: 'What the case is made of',
  title: 'How much of the case is recycled?',
  text: 'The Goose has a plastic shell on an aluminum frame, and both can be recycled material. Recycled aluminum takes about 95% less energy to make than new, but it’s harder to buy. Recycled plastic is made from old things of every color, so a pale color like cream is hard to match.',
  quotes: [['arjun', 'It’s a real reduction. It’s also only the case, so let’s not get carried away.'], ['meilin', 'Larkwell cream has been the same cream since 1952.'], ['farah', 'I’d like a price that’s the same on Tuesday as it was on Monday.']],
  options: [
  { id: 'new', name: 'All new', plain: 'Nothing recycled', up: 'Perfect color every time, and easy to buy', down: 'More emissions, and awkward next to the CEO’s promise',
    fx: g => [['l', .7, 'perfect Larkwell cream'], ['r', -.5, 'nothing recycled in a “green” phone'], ['t', -.3, 'all new material']],
    after: 'Every sample is flawless. Arjun asks what he should tell people. Meilin suggests “It’s cream.”', say: ['arjun', 'Greenest product ever. Nothing recycled. I’ll just stand here.'] },
  { id: 'half', name: 'Half recycled', plain: 'A bit of both', up: 'Lower emissions, with small color shifts', down: 'Costs a little more. People will ask “why only half?”',
    fx: g => [['km', -.3, 'a half recycled case'], ['c', 1, 'recycled metal and plastic'], ['t', .5, 'recycled material in the case'], ['share', 50]],
    after: 'Half it is. Then the samples land on your desk.', say: ['chidinma', 'Half full. We’re saying half full.'] },
  { id: 'max', name: 'As much as possible', plain: 'About 90% recycled', up: 'The biggest cut in the case’s emissions, and the strongest story', down: 'Color varies, supply is tight, and the price jumps around',
    fx: g => [['km', -.5, 'a mostly recycled case'], ['c', 4, 'scarce recycled metal and plastic'], ['w', -.5, 'waiting for recycled material'], ['t', 1, 'recycled material in the case'], ['r', .5, 'a serious go at recycling'], ['share', 90]],
    after: 'Farah watches the price of scrap metal the way other people watch football. Then the samples arrive.', say: ['arjun', 'Now that is a number I can print.'] }
  ] },

{ id: 'color', no: 6, stage: 2, team: 'quality, with design', round: 'Round two', scene: 'scene-4-materials', short: 'What to do about the color', when: g => g.pick.case !== 'new',
  title: 'The famous cream comes back in three shades. Now what?',
  text: 'It’s the recycled plastic. Last month it was radios and bottles of every color. All three shells work exactly the same. They just don’t match.',
  quotes: [['meilin', 'This one is cream. This one is oatmeal. This one is a wet dog.'], ['chidinma', 'What if no two Geese are alike? I can sell that.'], ['farah', 'Sorting adds two dollars a phone. I’m only saying it once.']],
  options: [
  { id: 'embrace', name: 'Embrace it', plain: 'Sell it as a feature', up: 'Cheap, and nothing gets thrown away', down: 'Some buyers will send theirs back',
    fx: g => [['l', -1.3, 'three shades of “unique”'], ['t', .3, 'nothing rejected for its color']],
    after: 'No two Geese are alike. Chidinma has it on a mug by lunchtime. Meilin has asked for a moment alone with the oatmeal one.', say: ['chidinma', 'It’s not a flaw. It’s plumage.'] },
  { id: 'sort', name: 'Pay to sort', plain: 'Match every case by hand', up: 'Consistent color', down: 'About $2 more a phone, and rejected cases go to waste',
    fx: g => [['c', 2, 'sorting for color'], ['t', -1, 'cases rejected for their color'], ['km', .1, 'cases made twice']],
    after: 'The Geese match. So does the growing pile of Geese that don’t.', say: ['farah', 'I said it once.'] },
  { id: 'paint', name: 'Paint over it', plain: 'One coat of Larkwell cream', up: 'Perfect color', down: 'Painted plastic is harder to recycle later',
    fx: g => [['c', 1.5, 'a coat of paint'], ['l', .5, 'perfect Larkwell cream'], ['t', -1.2, 'paint that spoils the recycling']],
    after: 'It looks perfect. Efua calls to ask what is in the paint.', say: ['efua', 'So you recycled it once, and made it harder to do twice.'] },
  { id: 'blend', name: 'Blend in new plastic', plain: 'Dilute the problem', up: 'Closer color, no paint', down: 'The recycled share drops',
    fx: g => [['l', -.3, 'very nearly cream'], ['km', .15, 'new plastic blended back in'], ['c', .5, 'extra blending'], ['share', g.pick.case === 'half' ? 35 : 60]],
    after: g => `The color is close enough for most people, and Meilin is not most people. Your recycled share is now ${g.pick.case === 'half' ? 35 : 60}%.`, say: ['arjun', 'Please tell marketing the number changed. Please tell them twice.'] }
  ] },

{ id: 'freight', no: 7, stage: 3, team: 'logistics', scene: 'scene-5-freight', short: 'Air or ocean',
  title: 'Air or ocean?',
  text: g => inMexico(g) ? 'Your finished phones go by truck. The heavy parts are made nearby, so less than half the weight has to come from Asia. How should those parts travel?' : `The finished phones have to get from ${PLACE[g.pick.where]} to the United States.`,
  note: g => [g.pick.maker === 'fern' ? 'Fernlight’s slow start has already used up some of your time.' : g.pick.build === 'screwed' ? 'Building with screws has already used up some of your time.' : '', g.pick.pack === 'showbox' && !inMexico(g) ? 'Your big box means fewer phones fit in every load.' : ''].filter(Boolean).join(' '),
  quotes: [['margaux', 'The holidays do not move. I checked.'], ['farah', 'Launches fly. Restocks sail. I hate paying for it, and I’ve never seen it done another way.'], ['arjun', 'Then fly as few as we can, and put the rest on the water.']],
  options: [
  { id: 'air', name: 'Air', plain: 'Everything flies', up: 'Arrives in days, so a late problem is still fixable', down: 'Highest cost, and by far the highest emissions',
    fx: g => [['c', inMexico(g) ? 4.5 : 9, inMexico(g) ? 'flying in the parts' : 'flying everything'], ['ks', inMexico(g) ? 2.3 : 5, inMexico(g) ? 'flying in the parts' : 'flying everything'], ...(g.pick.pack === 'showbox' && !inMexico(g) ? [['c', 1.5, 'flying big boxes full of air'], ['ks', 1, 'flying big boxes full of air'], ['echo', 'pack', 'made every flight carry a lot of air']] : [])],
    after: g => inMexico(g) ? 'It’s fast, and only the lighter half is flying. The heavy parts are coming up the road in a truck.' : 'It’s fast. For a phone this size, flying causes far more emissions than a recycled case can save.', say: ['farah', 'That was the sound of money taking off.'] },
  { id: 'ocean', name: 'Ocean', plain: 'Everything sails', up: 'Cheapest, with the lowest emissions', down: g => inMexico(g) ? 'Seven weeks before the factory can start. Few launches can wait that long' : 'Takes seven weeks with ports and customs. Few launches can wait that long',
    fx: g => [['c', inMexico(g) ? .5 : 1, 'ocean freight'], ['w', -7, 'weeks at sea'], ['ks', inMexico(g) ? .3 : .2, 'a slow boat']],
    after: g => inMexico(g) ? 'The chips and screens are going to sea. The factory has the heavy parts, a clean floor and nothing to do until they land.' : 'The Geese are going to sea. Nobody can change anything now, which makes several people want to change something.', say: ['arjun', 'I love the boat. I’m worried about the calendar.'] },
  { id: 'split', name: 'Split', plain: 'First batch flies, the rest sail', up: g => inMexico(g) ? 'Enough parts to start building, with much less flying' : 'Enough phones for launch day, with much less flying', down: 'Two plans to run, and it’s tempting to fly “just one more”',
    fx: g => [['c', inMexico(g) ? 2 : 4, 'flying the first batch'], ['w', inMexico(g) ? -.5 : -1, 'juggling two freight plans'], ['ks', inMexico(g) ? .9 : 1.7, 'the batch that flew'], ...(g.pick.pack === 'showbox' && !inMexico(g) ? [['c', .5, 'flying big boxes full of air'], ['ks', .4, 'flying big boxes full of air'], ['echo', 'pack', 'made the first flight carry a lot of air']] : [])],
    after: 'The first batch flies and the rest sails. Farah approves the planes “just this once”, and writes down the date.', say: ['margaux', 'Could the second batch also be the first batch?'] }
  ] },

{ id: 'network', no: 8, stage: 4, team: 'fulfillment and distribution', scene: 'scene-6-network', short: 'Port to people',
  title: 'How do phones get from the port to people?',
  text: 'Same journey, last leg. This is the part customers actually see.',
  note: g => [g.pick.pack !== 'showbox' ? 'Your small box ships well, but it’s easy to miss on a store shelf. Stores will want extra stands and signs around it.' : '', g.pick.box === 'ask' ? 'You promised free charging blocks on request, so someone has to hand them out.' : ''].filter(Boolean).join(' '),
  quotes: [['mateo', 'Can I get it tomorrow? What about today?'], ['darnell', 'Put it on my shelf and let people hear the honk. Actually, let me think about the honk.'], ['farah', 'Who pays for the ones left over? I have a guess.']],
  options: [
  { id: 'central', name: 'One central warehouse', plain: 'Everything under one roof', up: 'Cheapest to run, with the least left over', down: 'A long last trip. Fast delivery may mean flying again',
    fx: g => [['c', 1, 'one warehouse'], ['ks', .9, 'long last trips, some by air'], ['t', .7, 'very little unsold stock']],
    after: 'One building, one very long shelf. Customers on the far coast get an email with the word “patience” in it.', say: ['farah', 'One roof. One electricity bill. Poetry.'] },
  { id: 'regional', name: 'Regional warehouses', plain: 'Several, spread out', up: 'Quick delivery by truck', down: 'Costs more, and phones can end up unsold in the wrong region',
    fx: g => [['c', 4, 'extra warehouses'], ['ks', .4, 'short truck trips'], ['t', -1, 'stock stuck in the wrong region'], ['f', .3, 'quick delivery']],
    after: 'Most people will get a Goose within two days, by truck. Farah starts a spreadsheet called “Wrong Region”.', say: ['mateo', 'Two days! I can wait two days. Probably.'] },
  { id: 'stores', name: 'Ship to stores', plain: 'Pick it up in person', up: 'Phones travel together, then sit out on a table where shoppers can try one', down: 'Stores want a discount, plus cardboard stands and signs. Some customers drive just to collect',
    fx: g => [['c', 3.5, 'store discounts, stands and signs'], ['ks', .6, 'trips to the store'], ['t', -.3, 'cardboard stands and signs'], ['r', .3, 'people can try it first'], ...(g.pick.pack !== 'showbox' ? [['c', 1, 'extra stands and signs for a small box'], ['echo', 'pack', 'needed extra stands and signs to get noticed in stores']] : []), ...(g.pick.box === 'ask' ? [['c', 1, 'charger requests at the store counter'], ['echo', 'box', 'turned into a queue at the store counter']] : [])],
    after: 'Darnell gives the Goose a whole table. By noon, someone has taught a toddler to make it honk.', say: ['darnell', 'It’s selling. My staff would like it to sell more quietly.'] }
  ] },

{ id: 'repair', no: 9, stage: 5, team: 'customer service and repair', scene: 'scene-7-repair', short: 'Who can repair it',
  title: 'Who gets to repair it?',
  text: 'Most of a phone’s emissions come from making it. So the longer one lasts, the less each year of using it costs the planet.',
  note: g => sealed(g) ? 'Your Goose is glued shut, so any repair is slower and costs more, whoever does it.' : g.pick.build === 'screwed' ? 'Your Goose opens with a screwdriver, so repairs are quick.' : 'Your Goose can be opened by anyone who has been trained.',
  quotes: [['ines', 'Give every shop the manual. It’s a phone, not a secret.'], ['farah', 'Repairs are income. I like income.'], ['efua', 'Whatever nobody fixes, I’ll be seeing. It goes next to the old Gaggle wires.']],
  options: [
  { id: 'larkwell', name: 'Larkwell only', plain: 'Send it back to us', up: 'You control quality and customer data, and repairs earn money', down: 'Slow and pricey, so some people just buy a new phone',
    fx: g => [['c', -2, 'income from repairs'], ['y', sealed(g) ? .3 : .5, 'official repairs'], ...(sealed(g) ? [['echo', 'build', 'made every official repair slower']] : [])],
    after: g => sealed(g) ? 'Every broken Goose comes home. Ines gets a bigger bench, six new hires and a delivery of heat guns.' : 'Every broken Goose comes home. Ines gets a bigger bench. Farah has already named the revenue line.', say: ['ines', 'Three weeks for a screen. They’ll buy another phone in two.'] },
  { id: 'nobody', name: 'Nobody', plain: 'Swap it for a new one', up: 'Fastest for customers, and simple to run', down: 'The most waste, and the most new phones made',
    fx: g => [['c', 4, 'free replacement phones'], ['f', .7, 'instant swaps'], ['km', 5, 'extra phones made for swaps'], ['t', -2.3, 'broken phones swapped, not fixed']],
    after: 'Crack your screen, get a new Goose by Thursday. Customers love it. Efua rents a second shed.', say: ['efua', 'This one has a scratch. Just a scratch.'] },
  { id: 'local', name: 'Local repair shops', plain: 'With parts and manuals', up: 'Close by, supports local jobs, and helps phones last longer', down: 'You lose control and repair income, and some repairs go wrong',
    fx: g => [['c', sealed(g) ? 3.5 : 2, 'parts and manuals for local shops'], ['y', sealed(g) ? .5 : 1.2, 'local repairs'], ['t', sealed(g) ? .5 : 1.5, 'local repairs'], ['p', .5, 'work for local repair shops'], ['f', -.4, 'the odd repair gone wrong'], ['r', .5, 'manuals anyone can read'], ...(sealed(g) ? [['echo', 'build', 'left local shops with a phone they can barely open']] : [])],
    after: g => sealed(g) ? 'Manuals go out to 2,000 shops. Page one is about heat guns. So are pages two to nine.' : 'Manuals go out to 2,000 shops. Within a week, someone has fixed one with a butter knife and posted the video.', say: ['ines', 'Welcome to the bench, everybody.'] }
  ] },

{ id: 'refurb', no: 10, stage: 6, team: 'returns, also called reverse logistics', scene: 'scene-9-refurb', short: 'What happens to returns',
  title: 'What happens to phones that come back?',
  text: 'Some come back because they broke. Some come back because of the honk.',
  note: g => { const a = []; if (sealed(g)) a.push('opening a glued phone makes each refurbished Goose expensive'); if (g.pick.repair === 'larkwell') a.push('your repair team already has the people'); if (g.pick.repair === 'nobody') a.push('all those swapped phones have to go somewhere'); return a.length ? 'Your earlier choices matter here: ' + a.join(', and ') + '.' : ''; },
  quotes: [['margaux', 'Won’t second-hand Geese eat our new sales?'], ['mateo', 'I could buy one of those today.'], ['efua', 'And after the second owner? Then what?']],
  options: [
  { id: 'recycle', name: 'Recycle every return', plain: 'No second-hand sales', up: 'Simple, and protects sales of new phones', down: 'Working phones get shredded',
    fx: g => [['c', .5, 'recycling returns'], ['km', -.4, 'some metals recovered'], ['t', -1.5, 'working phones shredded']],
    after: 'The shredder does not ask whether a phone still works. Efua does.', say: ['efua', 'This one was fine. It honked at me on the way in.'] },
  { id: 'second', name: 'Sell them as “Second Flight”', plain: 'Checked, with a warranty', up: 'A cheaper Goose for more people, and phones stay in use', down: 'Some buyers skip the new one. Needs staff, testing and parts',
    fx: g => [['c', (sealed(g) ? 5 : 2.5) - (g.pick.repair === 'larkwell' ? 1 : 0), 'staff and testing for Second Flight'], ['y', sealed(g) ? .7 : 1.3, 'a second owner'], ['t', sealed(g) ? .8 : 1.6, 'returns sold again'], ['r', .3, 'a warranty on second-hand phones'], ...(sealed(g) ? [['echo', 'build', 'made each Second Flight phone expensive to restore']] : []), ...(g.pick.repair === 'larkwell' ? [['echo', 'repair', 'gave Second Flight a trained team from day one']] : [])],
    after: g => sealed(g) ? 'Second Flight takes off, slowly. Each phone spends an hour under a heat gun first.' : 'Second Flight takes off. The first batch sells out to people who say they always wanted one but had rent.', say: ['mateo', 'My friend’s has a scratch shaped like Portugal. Now I want a scratch.'] },
  { id: 'reseller', name: 'Sell in bulk to a reseller', plain: 'A truck, then a check', up: 'Quick money, little effort', down: 'You lose track of where they go, and how they’re finally thrown away',
    fx: g => [['c', -2, 'money from the reseller'], ['y', .4, 'some phones used again'], ['t', -.6, 'returns sold to who knows where'], ['p', -.4, 'no idea who takes them apart, or how'], ['r', -.3, 'returns nobody can trace']],
    after: 'A truck collects the returns and a check arrives. Nobody at Larkwell knows where the truck is going.', say: ['efua', 'You could follow the truck. Nobody ever follows the truck.'] }
  ] },

{ id: 'claim', no: 11, stage: 7, team: 'marketing, with legal and sustainability', scene: 'scene-10-claim', short: 'What the box says', stickers: true,
  title: 'What does the box say?',
  text: 'Chidinma has laid eight stickers across the table. You get one. All of them fit.',
  quotes: [['margaux', 'I believe I’ve made my preference known. To four million people.'], ['chidinma', 'They all fit on the sticker. I checked.'], ['arjun', '…', 'raises one eyebrow']],
  options: [
  { id: 'greenest', name: 'Our greenest product ever' }, { id: 'recycled', name: 'Made with recycled materials' }, { id: 'energy', name: 'Built with clean energy' },
  { id: 'repairable', name: 'Made to be repaired' }, { id: 'fair', name: 'Fairly made' }, { id: 'nocharger', name: 'No charger, for the planet' }, { id: 'plasticfree', name: 'Plastic-free packaging' }, { id: 'neutral', name: 'Carbon neutral', plain: 'Marketing found a tree-planting company' }
  ].map(o => ({ ...o, fx: () => [], after: `“${o.name}” goes to the printer.`, say: o.id === 'greenest' ? ['margaux', 'I have never been so proud of a sticker.'] : ['arjun', 'I keep a folder of everything we can prove. I’ll get it.'] })) },

{ id: 'loud', no: 11, stage: 7, team: 'marketing, with legal and sustainability', round: 'Last choice', scene: 'scene-10-claim', short: 'How loudly to say it',
  title: 'How loudly do you say it?',
  text: g => `The sticker reads “${claimName(g)}”.`,
  quotes: [['chidinma', 'Nobody has ever stopped in a shop to read a footnote.'], ['arjun', 'Somebody will. Somebody always does.']],
  options: [
  { id: 'shout', name: 'Shout it', plain: 'Big sticker, no detail', up: 'The most attention on the shelf', down: 'The hardest fall if it isn’t true', fx: () => [], after: 'It’s on the box, the bus and a small airship.', say: ['chidinma', 'The airship was on sale.'] },
  { id: 'explain', name: 'Explain it', plain: 'Smaller, with the numbers', up: 'People can check it, including what isn’t fixed yet', down: 'Fewer people notice it', fx: () => [], after: 'The box now has a small sticker and a long, honest paragraph.', say: ['arjun', 'There’s a footnote. I wrote the footnote.'] },
  { id: 'silent', name: 'Say nothing', plain: 'The sticker comes off', up: 'Nobody can call it greenwashing', down: 'Customers can’t reward the good work, and rivals feel no pressure to match it', fx: () => [], after: 'The sticker comes off. The box says “Goose”.', say: ['margaux', 'I said it on a stage and we can’t say it on a box?'] }
  ] }
];

const claimName = g => (DECISIONS.find(d => d.id === 'claim').options.find(o => o.id === g.pick.claim) || {}).name || '';

/* EVENTS. slot 1 comes after decision 5, slot 2 after 7, slot 3 after 9.
   'always' events make sense for every player, so class codes draw only from those. */
/* THIS REALLY HAPPENED: the true story shown after a surprise. This is the only place where real companies are named,
   so change or remove a line here to change what players see. An event with no line shows no note.
   Links look like [words](address). Use past tense and dates, and no jokes. */
const REAL = {
  planes: g => [
    'In August 2019, protesters filled Hong Kong’s airport, then [the world’s busiest for cargo](https://www.supplychaindive.com/news/hong-kong-flight-canceled-air-cargo-hub/560709/). Most cargo planes kept flying. But a lot of cargo rides underneath passengers, and those flights were canceled.',
    'In November 2025, a cargo jet crashed in Louisville, Kentucky, and [15 people died](https://www.pbs.org/newshour/nation/ups-retires-its-fleet-of-md-11-cargo-aircraft-involved-in-deadly-kentucky-crash). Every plane of that type was grounded for inspection, [just before the holidays](https://www.npr.org/2025/11/09/nx-s1-5602930/ups-fedex-md11-aircraft-holiday-shipping).',
    'In March 2026, war closed the sky over the Gulf, and a reported [15 to 20% of the world’s air cargo space](https://www.balticexchange.com/en/news-and-events/news/guest-column/2026/Middle-East-conflict-sends-air-freight-rates-soaring-in-March.html) disappeared. Flying a kilo from Hong Kong to the US East Coast soon cost almost 50% more.'][roll(g, 'sky', 0, 2)],
  detour: g => [
    'In 2023, a drought cut the Panama Canal from [about 35 ships a day to 24](https://www.eia.gov/TodayinEnergy/detail.php?id=62408). From late 2023, attacks on ships in the Red Sea sent many of them around Africa, which one consultancy said added [about 13.6 million tons of CO2 in four months](https://phys.org/news/2024-04-red-sea-diversions-spew-carbon.pdf).',
    'In 2021, one ship blocked the Suez Canal [for six days](https://www.npr.org/2021/07/07/1013840787/the-ever-given-has-set-sail-from-the-suez-canal-months-after-it-blocked-the-wate). It was then held for more than three months.'][roll(g, 'canal', 0, 1)],
  clock: 'In spring 2025, Apple reportedly flew [600 tons of iPhones](https://www.fortune.com/2025/04/10/apple-airlifts-600-tons-iphones-india-china-tariffs) from India to the US to beat a new tariff. Within days, [smartphones were made exempt](https://www.npr.org/2025/04/12/nx-s1-5363025/apple-iphone-tariff-exemption-china) from the largest of the new tariffs.',
  empty: 'In February 2018, KFC switched delivery companies in the UK and [ran out of chicken](https://fortune.com/2018/02/20/kfc-still-shut-uk/). At one point, 575 of its nearly 900 restaurants in the UK and Ireland were closed. The new system ran through [one main depot](https://www.freightwaves.com/news/europe-england-where-did-all-that-chicken-go-kf).',
  forest: 'In August 2025, a German court ruled that Apple [couldn’t advertise a watch as “CO2 neutral”](https://trellis.net/article/apple-carbon-neutral-german-court-case/). The claim leaned on planted trees, and three-quarters of the land was leased only until 2029. Apple said the court broadly upheld its approach. Since September 2026, the EU has [banned product claims like this](https://www.freshfields.com/en/our-thinking/blogs/sustainability/empco-goes-live-what-businesses-need-to-know-as-the-new-rules-take-effect-102o3sq) when they rely on paying for cuts somewhere else.',
  chips: 'In 2026, AI data centers bought so much memory that phones got more expensive. One research firm expected the average phone price to rise [28.7% in 2026](https://www.idc.com/resource-center/blog/smartphones-and-pcs-forecast-to-drop-by-double-digits-in-2027/). In 2021, it was [car makers who ran short](https://www.nbcnews.com/business/autos/chip-shortage-could-cost-automakers-110-billion-n1267342), after they cut their orders and chip factories filled up with work for phones and game consoles.',
  battery: 'In 2016, some Samsung Galaxy Note 7 phones caught fire. Samsung sent out replacements with batteries from a different company, and [some of those caught fire too](https://www.aljazeera.com/economy/2017/1/23/samsung-blames-galaxy-note-7-fires-on-faulty-batteries). Samsung later said parts of the returned phones [would be reused in a new model](https://www.techradar.com/news/samsung-is-mining-the-galaxy-note-7-for-its-metals-to-use-in-note-fan-edition).',
  cert: 'Two crashes of the Boeing 737 MAX killed 346 people. The plane was [grounded for about 20 months](https://www.flightglobal.com/airframers/boeing-737-max-cleared-to-fly-again-after-20-month-grounding/141166.article) while it was fixed and checked. When Boeing paused building it, one supplier [laid off 2,800 people](https://fortune.com/2020/02/07/boeing-737-max-supply-chain-layoffs).',
  strike: 'In October 2024, [45,000 dock workers](https://www.freightwaves.com/news/ports-reopen-as-union-warns-on-contract-talks) stopped work at ports on the US East and Gulf coasts. It ended after three days, with a tentative deal for [a 62% raise over six years](https://www.npr.org/2024/10/03/nx-s1-5139450/dockworkers-port-strike-deal).',
  rush: 'In 2026, war in the Gulf damaged aluminum smelters and [blocked shipping](https://www.miningweekly.com/article/warning-lights-flash-as-aluminium-reels-from-gulf-shock-2026-05-25). Buyers turned to scrap, and by early May one European scrap price had [risen 28% since the start of the year](https://www.spglobal.com/energy/en/news-research/latest-news/metals/050726-interview-primary-aluminum-supply-crunch-boosts-scrap-demand-prices).',
  customs: 'A US law blocks goods linked to forced labor in China’s Xinjiang region. By March 2023, officials had held [1,627 shipments of electronics worth $841 million](https://sg.finance.yahoo.com/news/us-releases-third-electronics-detained-191848812.html) for checks. Most came from Malaysia and Vietnam.',
  inspect: 'US customs [scores shipments](https://www.flexport.com/help/customs-holds-and-exams/) to decide which to open, and doesn’t say exactly how. A full inspection takes about 5 to 7 days, longer at a busy port, and the company importing the goods pays for it.',
  again: 'Apple announced a charging mat called AirPower in September 2017. It [canceled it in March 2019](https://techcrunch.com/2019/03/29/apple-cancels-airpower-product-citing-inability-to-meet-its-high-standards-for-hardware) without ever selling one.',
  storm: 'In September 2024, Typhoon Yagi killed dozens of people in Vietnam and [damaged factories](https://www.voanews.com/a/vietnam-s-export-hub-factories-may-face-weeks-of-disruption-after-typhoon-yagi/7779700.html), some of them for weeks.',
  spec: 'In 2023, a newer factory making iPhone cases in India was reportedly getting [only about half of them right](https://9to5mac.com/2023/02/14/iphone-casings-produced-in-india/). Learning to make something well takes time.',
  mine: 'In 2016, Amnesty International reported children [as young as seven](https://www.amnesty.org/en/latest/campaigns/2016/06/DRC-Cobalt-child-labour/) mining cobalt, a battery metal, in the Democratic Republic of Congo.',
  worker: 'In November 2022, workers at the biggest iPhone factory [protested over pay and Covid fears](https://fortune.com/2022/11/23/apple-main-iphone-plant-boils-over-violent-protests-against-china-tough-covid-restrictions). Earlier that month, Apple had said Covid limits were [affecting the plant](https://www.apple.com/uk/newsroom/2022/11/update-on-supply-of-iphone-14-pro-and-iphone-14-pro-max).',
  class: 'In 2004, two 14-year-olds in New Zealand tested the drink Ribena for a science fair and found [far less vitamin C than in another juice drink](https://nzherald.co.nz/nz/schoolgirls-study-nabs-food-giant/AAO227BRQPTRSBSQYJDEE7CW2A). They say the maker ignored their letter, then hung up on them. In 2007, it was [fined $227,500](https://comcom.govt.nz/news-and-media/media-releases/archive/ribena-vitamin-c-claims-false-and-misleading-court) in New Zealand dollars.',
  teardown: 'In 2019, the repair site iFixit [took down its Galaxy Fold teardown](https://www.ifixit.com/News/16189/about-our-galaxy-fold-teardown) after Samsung asked, through the partner that had supplied the phone.',
  petition: 'In 2020, Samsung joked about iPhones coming without a charger, then [deleted the post](https://9to5google.com/2020/12/23/samsung-apple-charger-removal-post/) as reports said it would do the same. In 2022, a Brazilian court [fined Apple about $19 million](https://9to5mac.com/2022/10/13/apple-fine-in-brazil-iphone-charger) over missing chargers. Apple said it would appeal.',
  preorders: 'In October 2025, Apple reportedly cut iPhone Air orders to [nearly “end of production” levels](https://9to5mac.com/2025/10/22/iphone-air-orders-slashed-to-almost-end-of-production-levels-says-nikkei/), about a month after launch.',
  tariff: 'Apple said tariffs cost it [about $800 million in three months](https://9to5mac.com/2025/07/31/apple-says-tariffs-added-800m-in-costs-last-quarter-expects-over-1b-hit-in-q4/) of 2025. In February 2026, the US Supreme Court [ended many of those tariffs](https://www.dripcapital.com/en-us/resources/blog/trade-war-timeline). Others replaced them.',
  rtr: 'Since June 2025, phone makers in the EU have had to supply key spare parts [for at least seven years](https://single-market-economy.ec.europa.eu/news/new-eu-rules-durable-energy-efficient-and-repairable-smartphones-and-tablets-start-applying-2025-06-20_en) after a model stops being sold.',
  takeback: 'The world threw away 62 million tonnes of electronics in 2022, and [less than a quarter](https://www.itu.int/en/mediacentre/pages/pr-2024-03-20-e-waste-recycling.aspx) was recorded as properly recycled.'
};

/* These can cost a week or more, so one game never gets three of them. */
const SLOW = ['again', 'strike', 'storm', 'cert', 'planes', 'detour', 'empty', 'battery', 'spec', 'tariff', 'customs', 'inspect'];
const EVENTS = [
{ id: 'again', type: 'timeline', slots: [2], always: true, title: 'She did it again',
  text: 'Margaux has moved the launch three weeks earlier. Live, on a podcast.',
  hard: g => g.w < 3, hardText: 'You had no spare time to give.', softText: 'You kept some spare time, so it’s bad rather than terrible.',
  quotes: [['margaux', 'It felt right in the moment.'], ['linh', 'You changed the ship date. The number of hours in a day did not change.', 'boss']],
  options: [
  { id: 'fly', name: 'Fly more phones', up: 'Hits the new date', down: 'More cost, more emissions, longer shifts', fx: (g, h) => [['c', h ? 4 : 2, 'rushing for Margaux’s new date'], ['ks', h ? 1.5 : .7, 'extra flights for the new date'], ['p', h ? -1 : -.4, 'longer shifts to hit the new date'], ['w', h ? -.5 : 0, 'the podcast']], after: 'You make the date. Farah would like it noted that podcasts are very expensive.' },
  { id: 'back', name: 'Make her take it back', up: 'Keeps the plan and the people intact', down: 'An awkward week in public', fx: (g, h) => [['w', h ? -1.5 : -.7, 'a week lost to the podcast'], ['r', -.5, 'a launch date that moved twice']], after: 'Margaux records a second podcast. It is shorter.' }] },
{ id: 'strike', type: 'timeline', slots: [2], when: atSea, title: 'Port strike',
  text: 'Dock workers have walked out, and nobody knows for how long. The containers are sitting offshore, and yours are among them.',
  hard: g => g.pick.freight === 'ocean', hardText: g => inMexico(g) ? 'Every chip and screen you have is on a boat.' : 'Everything you have is on a boat.', softText: g => inMexico(g) ? 'Your first parts flew, so the factory can keep going for now.' : 'Your first batch flew, so only some of your phones are stuck.', echo: ['freight', 'left your containers waiting offshore'],
  quotes: [['farah', 'I would still like it noted that boats are cheaper.'], ['darnell', 'I have an empty table with a picture of a goose on it.']],
  options: [
  { id: 'air', name: 'Pay for air', up: 'Phones on shelves in time', down: 'Expensive, with a big jump in emissions', fx: (g, h) => { const k = inMexico(g) ? .5 : 1; return [['c', (h ? 6 : 3) * k, 'flying around the strike'], ['ks', (h ? 2.5 : 1) * k, 'flying around the strike']]; }, after: g => inMexico(g) ? 'A plane full of phone screens crosses a line of parked ships.' : 'A plane full of Geese crosses a line of parked ships.' },
  { id: 'wait', name: 'Wait it out', up: 'No extra cost or flying', down: g => `It’s a gamble. You could lose anything from ${g.pick.freight === 'ocean' ? '3 to 14' : '2 to 7'} days`, fx: (g, h) => [['w', -(h ? roll(g, 'strike', 3, 14) : roll(g, 'strike', 2, 7)) / 7, 'the port strike']], after: (g, h) => { const n = h ? roll(g, 'strike', 3, 14) : roll(g, 'strike', 2, 7); return `You wait, and it costs you ${nDays(n)}. ${n <= (h ? 6 : 3) ? 'It was over faster than anyone guessed.' : 'It was longer than you hoped.'} The dock workers win a better deal and wave the first container through.`; } }] },
{ id: 'storm', type: 'timeline', slots: [1], always: true, title: 'The storm',
  text: g => `Flooding shuts the ${MAKER[g.pick.maker]} factory for ten days. Everyone is safe.`,
  hard: g => g.pick.maker === 'fern', hardText: 'Fernlight has one production line, and it’s wet.', softText: g => `${MAKER[g.pick.maker]} can move some work to another line.`, echo: ['maker', 'meant one flooded line stopped everything'],
  quotes: [['linh', 'People’s homes flooded too. I’d like to start there.', 'boss'], ['margaux', 'How wet is “wet”?']],
  options: [
  { id: 'overtime', name: 'Ask for overtime', up: 'Wins back most of the time', down: 'Exhausted people, some with flooded homes', fx: (g, h) => [['w', h ? -.7 : -.3, 'the flood'], ['p', h ? -1.6 : -1, 'overtime straight after a flood'], ['c', 1, 'overtime pay']], after: 'The line is running by Tuesday. So is a rumor about how tired everyone is.' },
  { id: 'accept', name: 'Accept the delay', up: 'People get time to recover', down: 'The schedule takes the hit', fx: (g, h) => [['w', h ? -2 : -1.2, 'the flood'], ['p', .5, 'time off after the flood']], after: 'You wait. The first box back has a thank-you note taped inside the lid.' }] },
{ id: 'planes', type: 'timeline', slots: [2, 3], when: inAir, title: 'No planes today',
  text: g => [`A big airport has closed, and nobody can say when it will open.`, `A whole type of cargo plane has been grounded for safety checks.`, `A large stretch of sky has closed, and every plane is squeezing around it.`][roll(g, 'sky', 0, 2)] + ` The reasons are much bigger than phones. Your ${inMexico(g) ? 'parts' : 'phones'} are waiting in a shed at the airport.`,
  hard: allAir, hardText: 'Everything you have was going to fly.', softText: 'Only your first batch was going to fly. The rest is on the water.', echo: ['freight', 'left everything waiting for a plane'],
  quotes: [['margaux', 'Does anyone know a pilot?'], ['farah', 'I’ve found one. He has a very small plane.']],
  options: [
  { id: 'space', name: 'Buy the last space on a cargo plane', up: 'No days lost', down: 'Everyone else wants it too, so the price is painful', fx: (g, h) => [['c', (h ? 5 : 3) * (inMexico(g) ? .5 : 1), 'scarce space on planes']], after: 'You get the last space on the last plane. Farah reads the invoice twice, in case the last zero is a smudge.' },
  { id: 'wait', name: 'Wait for a plane with room', up: 'No extra cost', down: g => allAir(g) ? 'Over a week in the airport shed' : 'Several days in the airport shed', fx: (g, h) => [['w', h ? -8 / 7 : -4 / 7, 'waiting for space on a plane']], after: 'You wait. The very small plane flies over twice, to be encouraging.' }] },
{ id: 'detour', type: 'timeline', slots: [2, 3], when: g => atSea(g) && !inMexico(g), title: 'The long way round',
  text: g => ['The canal your ship was going to use doesn’t have enough water in it.', 'The canal your ship was going to use has another ship stuck in it, sideways.'][roll(g, 'canal', 0, 1)] + ' The S.S. Eventually has renamed itself the S.S. Eventually, Probably.',
  hard: g => g.pick.freight === 'ocean', hardText: 'Everything you have is on that ship.', softText: 'Your first batch flew, so only the rest is on that ship.', echo: ['freight', 'put every phone behind a blocked canal'],
  quotes: [['arjun', 'I still love the boat. The boat is on a journey.'], ['margaux', 'Can it be on a shorter journey?']],
  options: [
  { id: 'long', name: 'Sail the long way', up: 'Cheap, and still far cleaner than flying', down: g => g.pick.freight === 'ocean' ? 'About ten days, and a little more fuel' : 'About five days, and a little more fuel', fx: (g, h) => [['w', h ? -10 / 7 : -5 / 7, 'sailing the long way round'], ['ks', h ? .1 : .05, 'sailing the long way round']], after: 'The ship goes around. The captain sends a postcard from somewhere that wasn’t on the plan.' },
  { id: 'trucks', name: 'Unload early and use trucks', up: 'Saves about half the delay', down: 'Costs more, with more emissions than the boat', fx: (g, h) => [['w', h ? -5 / 7 : -2 / 7, 'swapping a ship for trucks'], ['c', h ? 3 : 2, 'trucks across the country'], ['ks', h ? .2 : .1, 'trucks across the country']], after: 'A long line of trucks sets off from the near coast. One of them honks. A thousand boxes honk back.' }] },

{ id: 'cert', type: 'timeline', slots: [1, 2], always: true, title: 'Failed the safety test',
  text: 'Every phone needs a safety certificate before it can be sold. The Goose has just failed the test. It got a little too warm while charging, and it honked at the inspector.',
  hard: g => !gaggle(g), hardText: 'The charging socket is new to Larkwell, so nobody knows the quick fix.', softText: 'You kept a socket Larkwell has built for decades, so the team has seen this before.', echo: ['cable', 'meant a new socket that failed its first safety test'],
  quotes: [['ines', 'Warm is how it starts.'], ['linh', 'If the line stops, who pays the people waiting beside it?', 'boss']],
  options: [
  { id: 'retest', name: 'Fix it and test again', up: 'A cooler, safer phone', down: g => gaggle(g) ? 'About a week, and the factory line sits idle' : 'Nearly two weeks, and the factory line sits idle', fx: (g, h) => [['w', h ? -1.8 : -1, 'repeating the safety test'], ['p', h ? -.5 : -.3, 'workers waiting beside an idle line'], ['f', .4, 'a phone that stays cool'], ['y', .1, 'a phone that stays cool']], after: 'The second test takes a day. Waiting for the second test takes a lot longer. The inspector has brought earplugs.' },
  { id: 'nights', name: 'Pay a second lab to work nights', up: 'Saves about a week', down: 'Expensive, and the engineers go without sleep', fx: (g, h) => [['w', h ? -.8 : -.4, 'repeating the safety test'], ['c', h ? 3.5 : 2.5, 'a second test lab'], ['p', -.5, 'engineers working nights']], after: 'It passes at 3 a.m. on a Sunday. Everyone cheers quietly, because one of them has fallen asleep on the Goose.' }] },

{ id: 'spec', type: 'materials', slots: [1, 2], always: true, title: 'Half a millimeter',
  text: '40,000 frames have arrived half a millimeter too wide. The Goose no longer closes.',
  hard: g => g.pick.where === 'vietnam' || g.pick.where === 'malaysia', hardText: g => `The frames come from another country, so new ones have to cross a border to reach ${PLACE[g.pick.where]}.`, softText: 'The frame supplier is a short drive away, and they’re already on the phone.', echo: ['where', 'put the frame supplier on the wrong side of a border'],
  quotes: [['meilin', 'Half a millimeter is a canyon.'], ['farah', 'Who measured it? Did anyone measure it?']],
  options: [
  { id: 'remake', name: 'Send them back', up: 'Every phone fits together properly', down: (g) => g.pick.where === 'vietnam' || g.pick.where === 'malaysia' ? 'About two weeks waiting for new frames' : 'About a week waiting for new frames', fx: (g, h) => [['w', h ? -2 : -1, 'waiting for new frames'], ['t', -.2, 'frames melted down again']], after: 'The frames go back to be melted down. The new ones fit. Somebody has bought the supplier a better ruler.' },
  { id: 'file', name: 'File them down by hand', up: 'Keeps the line moving', down: 'Dull, dusty work, and it shows', fx: (g, h) => [['w', h ? -.9 : -.4, 'filing 40,000 frames'], ['c', 2, 'filing 40,000 frames'], ['l', -.9, 'edges filed by hand'], ['p', -.6, 'weeks of dusty filing']], after: '40,000 frames, two edges each. Every Goose now has a slightly different waist.' }] },

{ id: 'chips', type: 'materials', slots: [1], always: true, title: 'Chip shortage',
  text: 'A computer that writes birthday poems has bought most of the memory chips you planned to use. You have been outbid by a poem.',
  hard: g => g.pick.maker === 'grand', hardText: 'Grandmark has bigger customers, and they get the chips first.', softText: g => `${MAKER[g.pick.maker]} makes some calls and finds a few.`, echo: ['maker', 'put you at the back of the line for chips'],
  quotes: [['farah', 'Double? For the same chip?'], ['mateo', 'Would I be able to tell?']],
  options: [
  { id: 'pay', name: 'Pay double', up: 'The phone you planned, with years of updates', down: 'A painful bill', fx: (g, h) => [['c', h ? 7 : 4.5, 'buying scarce chips']], after: 'You outbid the poem. Farah prints the invoice and frames it, as a warning. It doesn’t rhyme.' },
  { id: 'older', name: 'Use an older chip', up: 'You can actually get one', down: 'Slower, with fewer years of updates. In a shortage, even old chips cost more', fx: (g, h) => [['f', -1.3, 'an older chip'], ['y', -.5, 'fewer years of updates'], ['c', 1, 'even old chips costing more']], after: 'It works fine today. In four years, it won’t get the update everyone else gets.' }] },
{ id: 'rush', type: 'materials', slots: [2], when: g => g.pick.case !== 'new', title: 'The recycled rush',
  text: 'New aluminum has suddenly become hard to get. Everyone who used to ignore scrap now wants yours, and Pomme has just bought a year’s supply of it.',
  hard: g => g.pick.case === 'max', hardText: 'You need more of it than almost anyone.', softText: 'You only need enough for half of each case.', echo: ['case', 'left you bidding against Pomme for scrap'],
  quotes: [['farah', 'It is Tuesday. The price is not the same as Monday.'], ['arjun', 'We wanted everyone to use it. Now everyone is using it.']],
  options: [
  { id: 'pay', name: 'Pay more', up: 'Keeps your recycled share', down: 'Costs more for the same case', fx: (g, h) => [['c', h ? 5 : 2.5, 'outbidding Pomme for scrap']], after: 'You win a warehouse of old window frames at auction. It feels better than it should.' },
  { id: 'lower', name: 'Use less of it', up: 'Avoids the worst of the price', down: 'New metal costs more too, and you’ll have a smaller number to talk about', fx: (g, h) => [['c', h ? 1.5 : 1, 'scarce new aluminum'], ['km', h ? .25 : .15, 'less recycled metal'], ['share', h ? 45 : 25]], after: (g, h) => `Your recycled share is now ${h ? 45 : 25}%. Arjun changes the number on nine slides. Marketing has 40 slides.` }] },
{ id: 'mine', type: 'materials', slots: [1, 2], always: true, title: 'The mine',
  text: 'A reporter has traced the metal in your batteries to a mine where children work.',
  hard: g => g.pick.maker !== 'fern', hardText: 'Nobody had checked who supplies your suppliers.', softText: 'Fernlight publishes its suppliers, which is how the reporter found it. It’s also how you can act quickly.',
  quotes: [['arjun', 'If we leave, the mine is still there. So are the children.'], ['margaux', 'Get us out of there. Today. Please.']],
  options: [
  { id: 'leave', name: 'Leave the mine', up: 'A fast, clear answer', down: 'The families lose income, and the mine finds another buyer', fx: (g, h) => [['c', h ? 2 : 1, 'a new battery supplier'], ['w', -.7, 'finding a new supplier'], ['p', h ? -.4 : .2, 'leaving the mine behind'], ['r', .3, 'a fast answer on the mine']], after: 'Your batteries come from somewhere else now. The mine is still open. The metal goes to someone who won’t get a phone call.' },
  { id: 'stay', name: 'Stay and pay for change', up: 'Money for schools and outside checks', down: 'Slow, costly, and your name stays next to the story', fx: (g, h) => [['c', h ? 4 : 3, 'outside checks at the mine'], ['p', 1.4, 'paying to change the mine'], ['r', h ? -.7 : .2, 'still buying from the mine'], ['flag', 'traced']], after: 'You fund outside checks and a school. The headline still has your name in it.' }] },
{ id: 'battery', type: 'materials', slots: [1], always: true, title: 'Swollen batteries',
  text: 'The first 5,000 phones have been sitting in a hot warehouse, and one batch of batteries has started to puff up.',
  hard: sealed, hardText: 'Because the Goose is glued shut, reaching a battery means heating and prying open every phone.', softText: 'Your Goose can be opened, so reaching the batteries is a job, not a disaster.', echo: ['build', 'made 5,000 swollen batteries very hard to reach'],
  quotes: [['ines', 'I’m not going to say anything about glue.', 'glue'], ['farah', 'Both of these are my least favorite.']],
  options: [
  { id: 'phones', name: 'Replace the phones', up: 'Quick, with no risk to quality', down: 'Thousands of nearly perfect phones become waste', fx: (g, h) => [['c', 5, 'building 5,000 phones twice'], ['t', -1.5, '5,000 scrapped phones'], ['km', 1.2, 'building 5,000 phones twice']], after: '5,000 Geese go to recycling having never honked. Efua sends a photo of the pallets. It has no caption.' },
  { id: 'batteries', name: 'Replace just the batteries', up: 'Saves most of the material', down: g => sealed(g) ? 'Slow by hand, some screens will crack, and the new batteries need checking too' : 'Takes a few days, and the new batteries need checking too', fx: (g, h) => h ? [['c', 3, 'prying open 5,000 phones'], ['w', -2, 'prying open 5,000 phones'], ['t', -.5, 'cracked screens'], ['p', -.3, 'dull, hot repair work']] : [['c', 1, 'new batteries'], ['w', -.4, 'swapping batteries'], ['t', -.1, 'swollen batteries']], after: (g, h) => h ? 'It takes weeks and a lot of heat guns. One in twenty screens doesn’t make it.' : 'Done by Friday. Ines walks around all weekend looking pleased with a screwdriver.', say: ['ines', 'And who checked the second lot? Good. Check it again.'] }] },

{ id: 'viral', type: 'market', slots: [2, 3], always: true, title: 'The honk goes viral',
  text: 'Someone’s Goose honked in a silent library. The video has 30 million views, and orders have doubled.',
  hard: g => g.pick.freight === 'ocean' || g.pick.maker === 'fern', hardText: g => g.pick.maker === 'fern' ? 'Fernlight has one line, and it’s already full.' : 'Your next boat is three weeks away.', softText: 'You can get more phones, for a price.',
  quotes: [['chidinma', 'I couldn’t have paid for this. I tried, once.'], ['margaux', 'Make more! Is it hard to make more?']],
  options: [
  { id: 'more', name: 'Rush more in', up: 'Sells while everyone is laughing', down: 'More flights and longer shifts', fx: (g, h) => [['c', h ? 3 : 1.5, 'rushing extra phones'], ['ks', h ? 1.5 : .8, 'flying in extra phones'], ['p', h ? -1 : -.5, 'longer shifts to meet demand'], ['flag', 'buzz']], after: 'You fly in more Geese. By the time the last box lands, the internet has moved on to a dancing toaster.' },
  { id: 'list', name: 'Start a waiting list', up: 'No rush, and nothing left unsold', down: 'Some people won’t wait', fx: (g, h) => [['w', -.7, 'a long waiting list'], ['t', .6, 'phones made to order'], ['r', .2, 'an honest waiting list']], after: '200,000 people join the list. It honks when it’s your turn.' }] },
{ id: 'empty', type: 'market', slots: [3], always: true, title: 'Nobody has a Goose',
  text: 'Larkwell switched delivery companies on Monday, to save forty cents a phone. It is Thursday. There are plenty of Geese, and none of them are in a shop.',
  hard: g => g.pick.network === 'central', hardText: 'Every Goose is in one building, and only one road leads to it.', softText: 'Your Geese are spread out, so only some of them are stuck.', echo: ['network', 'left every Goose stuck in one building'],
  quotes: [['darnell', 'My empty table now has a queue.'], ['margaux', 'So demand is strong.']],
  options: [
  { id: 'back', name: 'Pay the old company to come back', up: 'Moving again in about two days', down: 'Expensive, and it takes a humble phone call', fx: (g, h) => [['w', -2 / 7, 'a delivery mix-up'], ['c', h ? 3 : 2, 'the old delivery company']], after: 'Farah makes the call. The old company is very gracious about it, for forty cents more than last time.' },
  { id: 'sorry', name: 'Say sorry and sort it out', up: 'Costs almost nothing, and people like the honesty', down: g => g.pick.network === 'central' ? 'Over a week of empty shelves' : 'Several days of empty shelves', fx: (g, h) => [['w', h ? -8 / 7 : -4 / 7, 'a delivery mix-up'], ['r', .5, 'an honest apology']], after: 'Chidinma’s advert shows an empty shelf and the words “Our Goose is late. So are we. Sorry.” People frame it.' }] },
{ id: 'copycat', type: 'market', slots: [2, 3], always: true, title: 'The copycat',
  text: 'Millet has launched “the Duck” for $100 less than the Goose. It quacks.',
  hard: g => g.c > 206, hardText: 'Your costs are already high, so there isn’t much room to move.', softText: 'You kept your costs down, so you have some room.',
  quotes: [['farah', 'We can’t win a price war with Millet. We could lose one quite quickly.'], ['meilin', 'They copied Gaggle wire too. They call it “Waddle wire”. It doesn’t fit the Duck.']],
  options: [
  { id: 'cut', name: 'Cut the price', up: 'Keeps bargain hunters', down: 'Less money for everything else', fx: (g, h) => [['price', -30], ['disc', h ? 7 : 5, 'cutting the price to fight the Duck']], after: 'The Goose is $30 cheaper. So is the Duck, by dinner.' },
  { id: 'worth', name: 'Explain why it’s worth more', up: 'Protects your budget', down: 'You had better be right', fx: (g, h) => [['flag', 'worth'], ['c', .5, 'an advert about the Duck']], after: 'Your advert shows a Goose and a Duck in 2035. Whether that’s true depends on the choices you’ve made.' }] },
{ id: 'gran', type: 'market', slots: [3], always: true, title: 'The gran surge',
  text: g => ({ gaggle: 'Older buyers have found the Goose. It fits the Larkwell cables they’ve had since the 1980s.', adapter: 'Older buyers have found the Goose. They adore the little adapter for their old Larkwell cables.' }[g.pick.cable] || 'Older buyers have found the Goose. They’ve trusted Larkwell for decades, though they have questions about the new cable.') + ' They would also like someone to help them set it up.',
  hard: g => g.pick.network !== 'stores' && g.pick.box !== 'include', hardText: 'You have no stores and no charging block in the box. The phone lines are full.', softText: 'You already made some of this easy for them.', echo: ['network', 'left older buyers with nobody to ask for help'],
  quotes: [['darnell', 'A lady named Dot has been teaching a class at my counter. She doesn’t work here.'], ['chidinma', 'We made the adverts for teenagers. We used the word “vibe”.']],
  options: [
  { id: 'help', name: 'Add store support', up: 'A huge group of loyal customers', down: 'Staff, training and time', fx: (g, h) => [['c', h ? 3.5 : 1.5, 'setup help in stores'], ['p', .4, 'patient help for older customers'], ['f', .4, 'someone to help set it up'], ['flag', 'granhelp']], after: 'You hire Dot. She runs it better than you would have.' },
  { id: 'teens', name: 'Stay focused on teenagers', up: 'Keeps things simple', down: 'Turns away people who want your phone', fx: (g, h) => [['r', h ? -.6 : -.2, 'older buyers left waiting'], ['flag', 'nogran']], after: 'The teenagers say it’s “fine”. The grandparents had said “marvelous”.' }] },
{ id: 'preorders', type: 'market', slots: [3], always: true, title: 'Quiet preorders',
  text: 'Tristella has unveiled a phone that folds twice. Only half your expected orders come in.',
  hard: g => g.pick.network === 'regional', hardText: 'Your phones are spread across several warehouses, mostly the wrong ones.', softText: 'At least your stock is easy to count.', echo: ['network', 'scattered unsold phones across the country'],
  quotes: [['meilin', 'Why would anyone fold it twice?'], ['linh', 'If you halve the order, I halve the hours. I’d have to tell people this week.', 'boss']],
  options: [
  { id: 'discount', name: 'Discount heavily', up: 'Sells the phones you already made', down: 'Eats the budget, and looks a bit desperate', fx: (g, h) => [['price', -40], ['disc', h ? 9 : 7, 'heavy discounts'], ['t', h ? -.3 : .2, 'stock cleared by discounts'], ['l', -.4, 'a big red SALE sign']], after: 'The Goose now wears a red SALE sticker. It sells. It doesn’t look thrilled about it.' },
  { id: 'cut', name: 'Cut the order', up: 'Fewer phones made for nobody', down: 'Workers lose hours they were counting on', fx: (g, h) => [['p', -1.4, 'hours cut at the factory'], ['t', h ? .3 : .8, 'fewer unsold phones'], ['c', 1.5, 'fees for a smaller order']], after: 'Fewer Geese, less waste, and a quiet week at the factory that nobody there asked for.' }] },

{ id: 'teardown', type: 'consumer', slots: [3], always: true, title: 'The teardown',
  text: g => sealed(g) ? 'A popular repair channel opens a Goose on camera, with a heat gun and a sigh.' : 'A popular repair channel opens a Goose on camera. It takes four minutes, and the host looks suspicious.',
  hard: sealed, hardText: 'Two million people watch the screen crack.', softText: 'Now they want to know where to buy the parts.', echo: ['build', 'cracked on camera in front of two million people'],
  quotes: [['ines', 'I’ve watched it nine times. I’ve taken notes.'], ['meilin', 'They didn’t even mention how thin it is.']],
  options: [
  { id: 'publish', name: 'Publish manuals and sell parts', up: 'Phones last longer, and people trust you more', down: 'Costs money, and gives up some control', fx: (g, h) => [['c', 2, 'manuals and spare parts'], ['y', h ? .3 : .5, 'parts anyone can buy'], ['t', h ? .3 : .6, 'parts anyone can buy'], ['r', .8, 'published manuals'], ['flag', 'parts']], after: (g, h) => h ? 'The manual is honest. Step one is “Are you sure?”' : 'The host makes a second video. It’s titled “I didn’t expect that.”' },
  { id: 'defend', name: 'Defend the design', up: 'Stays in control, and costs nothing', down: 'The comments are open', fx: (g, h) => [['r', h ? -1.1 : -.4, 'arguing with a repair channel']], after: 'Your statement uses the word “premium” four times. The comments use other words.' }] },
{ id: 'worker', type: 'consumer', slots: [1, 2], always: true, title: 'A worker’s post',
  text: g => g.pick.maker === 'bargain' ? 'Someone on your production line describes 80-hour weeks. There are photos of the time sheets.' : 'Someone on your production line describes a month of very long weeks, building Geese.',
  hard: g => g.pick.maker === 'bargain', hardText: 'Rick says it was “one keen week”. It was eleven weeks.', softText: g => `${MAKER[g.pick.maker]} says it happened during the rush to get started.`, echo: ['maker', 'meant 80-hour weeks on the production line'],
  quotes: [['linh', 'They should have been able to tell me first. That part is on me.', 'boss'], ['farah', 'Who’s responsible for people we don’t employ? I’m asking. I don’t know.']],
  options: [
  { id: 'check', name: 'Independent check and back pay', up: 'People get what they’re owed', down: 'Costs money, and you may find more', fx: (g, h) => [['c', h ? 4 : 2, 'back pay and an outside check'], ['p', h ? 1.6 : 1, 'back pay and an outside check'], ['w', -.5, 'an outside check'], ['r', .5, 'fixing it in the open'], ['flag', 'traced']], after: 'The check finds two more problems. The person who posted gets their money, and keeps their job.' },
  { id: 'statement', name: 'Put out a statement', up: 'Quick and cheap', down: 'Nothing changes on the line', fx: (g, h) => [['p', h ? -1.4 : -.9, 'long hours nobody fixed'], ['r', h ? -1.3 : -.7, 'a statement and nothing else']], after: 'Larkwell “takes this seriously”. The post is still up. So are the hours.' }] },
{ id: 'petition', type: 'consumer', slots: [3], when: leftOut, title: '“Where’s my charger?”',
  text: 'Tristella runs an advert about your missing charging block, and a petition passes 100,000 names.',
  hard: g => g.pick.box === 'keep' || gaggle(g), hardText: g => gaggle(g) ? 'You kept Gaggle wire, so nobody can borrow one from a friend. They have to buy yours.' : 'Someone worked out that you kept the saving.', softText: 'You did take $10 off, and some people point that out.', echo: ['box', 'made “it’s for the planet” hard to believe', g => g.pick.box === 'keep'],
  quotes: [['darnell', 'I told you who they’d yell at.'], ['chidinma', 'The advert is good. I hate that it’s good.']],
  options: [
  { id: 'send', name: 'Send free ones on request', up: 'Fixes it for people who need one', down: 'Lots of little parcels', fx: (g, h) => [['c', h ? 2.5 : 1.5, 'free chargers by post'], ['ks', .4, 'chargers sent one by one'], ['km', .4, 'extra chargers'], ['r', .5, 'free chargers for those who asked'], ['f', .4, 'a free charger if you ask']], after: 'Most people who signed don’t ask for one. It turns out they wanted to be asked.' },
  { id: 'firm', name: 'Hold firm', up: 'Less stuff made and shipped', down: 'It looks stubborn', fx: (g, h) => [['r', h ? -1.4 : -.4, 'holding firm on chargers']], after: 'You hold firm. In a year, Tristella quietly drops its charger too.' }] },
{ id: 'class', type: 'consumer', slots: [2, 3], always: true, title: 'Show your work',
  text: 'A high school class saw the CEO’s speech and has written to Larkwell. They want proof of “greenest product ever”. The letter is spreading online.',
  hard: g => g.pick.maker !== 'fern', hardText: g => `${MAKER[g.pick.maker]} won’t share its records, so your numbers have holes.`, softText: 'Fernlight publishes its records, so you have real numbers to send.', echo: ['maker', 'left holes in the numbers you could show'],
  quotes: [['margaux', 'I said it on stage. Can we un-say it backstage?'], ['chidinma', 'They’re sixteen. They definitely took a screenshot.']],
  options: [
  { id: 'publish', name: 'Publish the numbers, flaws included', up: 'Builds trust', down: 'Hands your rivals plenty to work with', fx: (g, h) => [['c', h ? 1.5 : .5, 'gathering the numbers'], ['r', h ? .8 : 1.4, 'publishing the numbers, flaws included'], ['flag', 'published']], after: 'The class gives Larkwell a B-minus. They say it’s the highest grade they’ve handed out.' },
  { id: 'delete', name: 'Quietly delete the claim', up: 'The news moves on', down: 'Unless someone took a screenshot', fx: (g, h) => [['r', -1.3, 'a claim that quietly vanished']], after: 'The page comes down at 4 p.m. The screenshot goes up at 4:02.' }] },

{ id: 'rtr', type: 'regulation', slots: [3], always: true, title: 'Right to repair',
  text: 'A big overseas market now requires phone makers to supply spare parts for seven years.',
  hard: g => sealed(g) || g.pick.repair === 'nobody', hardText: g => g.pick.repair === 'nobody' ? 'You had no plan to repair anything.' : 'You’ll have to supply parts for a phone that’s glued shut.', softText: 'Your phone opens and someone can already fix it, so you’re most of the way there.', echo: ['build', 'put seven years of spare parts behind a wall of glue', sealed],
  quotes: [['ines', 'Seven years? The Pigeon has had parts since 1962.'], ['mateo', 'Wait, so people over there can fix theirs and I can’t?']],
  options: [
  { id: 'every', name: 'Offer parts everywhere', up: 'One fair rule for every customer', down: 'Seven years of parts on seven years of shelves', fx: (g, h) => [['c', h ? 4 : 2, 'seven years of spare parts'], ['y', h ? .3 : .5, 'seven years of spare parts'], ['t', h ? .3 : .6, 'spare parts for everyone'], ['r', .6, 'parts for every customer'], ['flag', 'parts']], after: (g, h) => h ? 'Parts for everyone, for seven years. Repair shops cheer, then see the phone and cheer a little less.' : 'Parts for everyone, for seven years. Ines labels the shelves herself.' },
  { id: 'law', name: 'Only where the law says so', up: 'Cheaper, and keeps control at home', down: 'Customers at home will notice they’re getting less', fx: (g, h) => [['c', h ? 1.5 : .7, 'spare parts for one market'], ['r', -.8, 'better treatment abroad than at home']], after: 'Overseas customers get parts. Customers at home get a link to a page about parts overseas.' }] },
{ id: 'inspect', type: 'regulation', slots: [2, 3], always: true, title: 'Picked at random',
  text: 'Customs has picked your shipment for a full inspection. Every box gets opened, counted and closed again. Nobody did anything wrong. It was just your turn.',
  hard: g => g.pick.maker === 'bargain', hardText: 'Then they read the paperwork. Rick filled it in with a crayon.', softText: 'Your paperwork is in order, so it’s only a matter of waiting.', echo: ['maker', 'sent the paperwork to customs in crayon'],
  quotes: [['darnell', 'I have a table with nothing on it again.'], ['farah', 'Random. It’s always random. I have stopped believing in random.']],
  options: [
  { id: 'queue', name: 'Wait your turn', up: 'Costs nothing', down: g => g.pick.maker === 'bargain' ? 'About two weeks in a warehouse' : 'Over a week in a warehouse', fx: (g, h) => [['w', h ? -2 : -1.3, 'a customs inspection']], after: 'They count the phones twice, because one honked and somebody lost their place. Then it turns out it wasn’t random at all. The computer gives every shipment a score. Yours honked.' },
  { id: 'broker', name: 'Hire an expert to speed it up', up: 'Saves about a week', down: 'An expert at customs charges like one', fx: (g, h) => [['w', h ? -.8 : -.5, 'a customs inspection'], ['c', h ? 3.5 : 2.5, 'a customs expert']], after: 'The expert makes two calls, then explains that it wasn’t random at all. The computer gives every shipment a score. Yours honked.' }] },
{ id: 'customs', type: 'regulation', slots: [2, 3], always: true, title: 'Held at customs',
  text: 'Officials are holding a shipment until you prove that no forced labor was used to make it.',
  hard: g => g.pick.maker !== 'fern' && !g.flag.traced, hardText: 'You can’t prove it, because you never asked.', softText: 'You have records. They just need to be read by someone with a stamp.', echo: ['maker', 'left you unable to show where the parts came from', g => !g.flag.traced && g.pick.maker !== 'fern'],
  quotes: [['arjun', 'It’s a fair question. Choosing another country doesn’t settle it, because the parts come from somewhere too.'], ['farah', 'What does it cost to store a boat?']],
  options: [
  { id: 'open', name: 'Open your records', up: 'Fixes the real gap', down: 'Slow, and you may not like what you find', fx: (g, h) => [['w', h ? -2.2 : -.8, 'proving where the parts came from'], ['c', h ? 2 : .5, 'tracing suppliers'], ['p', h ? 1.2 : .6, 'knowing who makes your parts'], ['r', .5, 'open records'], ['flag', 'traced']], after: (g, h) => h ? 'It takes weeks to trace every part. Two suppliers are dropped along the way.' : 'An officer reads Fernlight’s report, including the page about the roof, and stamps it.' },
  { id: 'elsewhere', name: 'Send them to another country', up: 'Frees the shipment quickly', down: 'The question goes unanswered', fx: (g, h) => [['w', -1, 'rerouting a shipment'], ['c', 2, 'rerouting a shipment'], ['p', -1, 'a labor question left unanswered'], ['ks', .5, 'phones shipped twice'], ['r', -.6, 'dodging a labor question']], after: 'The phones go somewhere that doesn’t ask. Arjun does ask, every day.' }] },
{ id: 'tariff', type: 'regulation', slots: [1], always: true, title: 'Surprise tariff',
  text: g => `A new import tax lands on phones from ${PLACE[g.pick.where]}. It starts now.`,
  hard: g => g.pick.where === 'china', hardText: 'China gets the highest rate.', softText: 'It’s not the highest rate, but it’s not nothing.', echo: ['where', 'came with the highest import tax'],
  quotes: [['farah', 'I would like to speak to whoever invented Tuesdays.'], ['linh', 'If you move, please tell me before you tell the newspapers.', 'boss']],
  options: [
  { id: 'absorb', name: 'Absorb the cost', up: 'Everyone keeps their job, and the schedule holds', down: 'Straight out of your budget', fx: (g, h) => [['c', h ? 8 : 5, 'the new tariff']], after: 'You pay. Next month the tariff is cut in half. The month after that, it’s back.' },
  { id: 'move', name: 'Move half the work', up: 'Dodges most of the tax', down: 'Takes time, and leaves workers behind', fx: (g, h) => [['w', -1.7, 'moving half the production'], ['c', h ? 3.5 : 2.5, 'moving half the production'], ['p', -1.2, 'workers left behind by the move'], ['ks', .3, 'parts taking the long way round']], after: 'Half the line moves to another country. 340 people get a letter.' }] },
{ id: 'clock', type: 'regulation', slots: [2, 3], when: g => atSea(g) && !inMexico(g), title: 'Beat the clock',
  text: 'A new import tax starts on Friday. Anything that lands before Friday doesn’t pay it. Your phones are on a boat, and the boat has never hurried in its life.',
  hard: g => g.pick.freight === 'ocean', hardText: 'Every phone you have would pay the tax.', softText: 'Your first batch has already landed, so only the rest would pay.', echo: ['freight', 'left every phone at sea when the tax began'],
  quotes: [['farah', 'I’ve asked Friday to wait. Friday said no.'], ['arjun', 'Please don’t say “plane”.']],
  options: [
  { id: 'fly', name: 'Fly what’s finished', up: 'Beats the tax, and gains a few days', down: 'Costs money, with a big jump in emissions', fx: (g, h) => [['c', h ? 4 : 2.5, 'racing a tax by plane'], ['ks', h ? 2 : 1, 'racing a tax by plane'], ['w', h ? 4 / 7 : 2 / 7, 'phones that flew ahead of a tax']], after: 'The phones land on Thursday night. On Saturday, phones are taken off the tax list. Farah would like a word with Friday.' },
  { id: 'land', name: 'Let it land when it lands', up: 'No extra flights', down: 'Pays the tax in full', fx: (g, h) => [['c', h ? 6 : 4, 'a tax that started on Friday']], after: 'The boat lands and you pay. The next day, phones are taken off the tax list. Farah would like a word with Friday.' }] },
{ id: 'forest', type: 'regulation', slots: [2, 3], always: true, title: 'The rented forest',
  text: 'Margaux has bought a forest, so the Goose is now “carbon neutral”. Arjun reads the paperwork. She has rented a forest. Until 2029.',
  hard: () => false, hardText: '', softText: 'New rules on green claims are coming, and someone else will read the paperwork too.',
  quotes: [['arjun', 'What happens to the trees in 2029?'], ['margaux', 'I assume they’ll be promoted.']],
  options: [
  { id: 'drop', name: 'Drop it and help the chip factory use clean power', up: 'A real cut in emissions, and more trust', down: 'Costs money, and gives you no easy slogan', fx: (g, h) => [['c', 2, 'clean power for the chip factory'], ['km', -1.5, 'clean power for the chip factory'], ['r', .7, 'dropping the rented forest'], ['flag', 'noforest']], after: 'The money goes on clean power for the factory that makes your chips, because chips cause more emissions than any other part. The new equipment is gray and it hums. Nobody will ever put it on a poster.' },
  { id: 'keep', name: 'Keep the forest and the slogan', up: 'Cheap, and it looks great', down: 'You’re hoping nobody reads page nine', fx: (g, h) => [['c', .5, 'renting a forest'], ['l', .4, 'a forest on the poster'], ['r', -1.6, 'a rented forest'], ['flag', 'forest']], after: 'The poster is beautiful. Somebody reads page nine by lunchtime.' }] },
{ id: 'takeback', type: 'regulation', slots: [3], always: true, title: 'You made it, you take it',
  text: 'Under a new law, makers must pay for collecting old phones.',
  hard: g => g.pick.repair === 'nobody', hardText: 'You swap every broken phone, so you’ll have more to collect than anyone.', softText: 'Your phones will come back slowly, so there’s time to plan.', echo: ['repair', 'left you with the biggest pile of old phones to collect'],
  quotes: [['efua', 'Hello. It’s me. The pile has your name on it.'], ['farah', 'A yearly fee is at least a number I can predict.']],
  options: [
  { id: 'fund', name: 'Fund Efua’s recycling center', up: 'Phones are taken apart safely, close by', down: 'Costs more now', fx: (g, h) => [['c', h ? 4 : 2.5, 'funding the recycling center'], ['t', 1.4, 'a well-funded recycling center'], ['p', .5, 'safe jobs taking phones apart'], ['km', -.4, 'metals recovered from old phones'], ['r', .4, 'help for the recycling center']], after: 'Efua buys proper tools and hires three people. The new sorting table is named Margaux.' },
  { id: 'fee', name: 'Pay the yearly fee', up: 'Cheaper, and somebody else’s job', down: 'Nobody checks what the fee pays for', fx: (g, h) => [['c', h ? 2 : 1, 'the yearly collection fee'], ['t', -.3, 'a fee instead of a plan']], after: 'You pay the fee. You get a certificate. The certificate is laminated.' }] }
];

/* CATCHING UP. Only appears when the schedule has gone past the holidays: once after the second surprise,
   and once more after the third if the phone is still late. The player can pick any mix of these, or none.
   Each one can be used once. 'range' is the fewest and most days it can win back.
   The player sees the range first, and the real number after choosing. The same class code gives the same luck. */
const RESCUES = [
  { id: 'fly', name: g => g.pick.freight === 'split' ? (inMexico(g) ? 'Fly the rest of the parts too' : 'Fly the second batch too') : inMexico(g) ? 'Fly the parts instead' : 'Fly the phones instead', won: 'Planes', when: g => g.pick.freight !== 'air', range: g => g.pick.freight === 'ocean' ? [7, 16] : [2, 6],
    down: 'Expensive, and far more emissions than the boat',
    fx: g => { const k = inMexico(g) ? .5 : 1; return g.pick.freight === 'ocean' ? [['c', 6 * k, 'switching from boats to planes'], ['ks', 3 * k, 'switching from boats to planes'], ['echo', 'freight', 'took so long that you paid to fly anyway']] : [['c', 3 * k, 'flying the second batch too'], ['ks', 1.8 * k, 'flying the second batch too']]; } },
  { id: 'skip', name: 'Skip the final tests', won: 'Skipping tests', range: () => [5, 10], down: 'Faults will reach customers, and more phones will come back',
    fx: () => [['f', -.9, 'faults nobody tested for'], ['y', -.3, 'faults nobody tested for'], ['t', -.8, 'faulty phones coming back'], ['r', -.6, 'skipping the final tests']] },
  { id: 'shifts', name: 'Overtime at the factory', won: 'Overtime', range: () => [3, 7], down: 'Weeks of long shifts for the people on the line',
    fx: () => [['p', -1.6, 'overtime to catch up'], ['c', 1, 'overtime pay']] },
  { id: 'feature', name: 'Drop the night camera', won: 'Dropping the night camera', range: () => [3, 7], down: 'A weaker camera, which some shoppers will notice',
    fx: () => [['f', -1.3, 'no night camera'], ['c', -.5, 'one less camera part']] },
  { id: 'parts', name: 'Pay suppliers to rush', won: 'Rushed parts', range: () => [2, 6], down: 'About $4 more for every phone',
    fx: () => [['c', 4, 'rush fees for parts']] }
];
const wonBack = (g, r) => { const [a, b] = r.range(g); return a + Math.floor(dice(seedFrom('catch ' + r.id + ' ' + g.seed))() * (b - a + 1)); };
const rescues = g => RESCUES.filter(r => !(g.pick.catch1 || '').split('+').includes(r.id) && (!r.when || r.when(g)));

/* When another manufacturer is building the phone, its boss answers in their own words. */
const BOSS_LINES = {
  cert: { rick: 'Nobody pays for waiting. That’s how waiting works.', weiming: 'Idle hours are in the contract. They are on page 88.' },
  again: { rick: 'Three weeks? I’d have said yes to four.', weiming: 'Your new date has been noted. It has not been accepted.' },
  storm: { rick: 'It’s a little damp. Don’t send anyone to look.', weiming: 'Our flood plan is on page 140. We are on page 140.' },
  worker: { rick: 'I’ll find out who posted it. Wait, that’s not what you meant.', weiming: 'This is not our process. I would like to know why it happened inside our process.' },
  preorders: { rick: 'Fewer phones, fewer shifts. They’ll manage.', weiming: 'A smaller order is a different contract. I will send you the form.' },
  tariff: { rick: 'I know a guy with a building. Don’t ask which country.', weiming: 'We have factories in several places. The people in them do not move as easily.' }
};
/* The newcomer can only build so many. Past this many buyers, the shelf is empty. */
const SMALL_FACTORY_LIMIT = 4;

/* TEN SHOPPERS. Each looks at the finished phone (v) and either buys the Goose or says why not. */
const SHOPPERS = [
{ name: 'Mateo', want: 'Tough, cheap, soon', buy: v => v.waterproof && v.price <= 429 && v.w >= -1, yes: 'It survives a toilet. That’s all I needed to hear.', no: v => ['millet', !v.waterproof ? 'Can’t survive a toilet. I know myself.' : v.w < -1 ? 'It wasn’t out in time. Don’t tell Aunt Margaux.' : 'I saved since March and it’s still too much.'] },
{ name: 'Priya', want: 'The best camera', buy: v => v.f >= 9 && v.price <= 419, yes: 'Good enough camera, and a lot less than the others.', no: () => ['tristella', 'I take photos for a living. More cameras, please.'] },
{ name: 'Walt', want: 'Someone to help him set it up', buy: v => !v.flag.nogran && (v.pick.network === 'stores' || v.pick.box === 'include' || v.flag.granhelp), yes: v => ({ gaggle: 'It fits the cable from my old radio. And I got it going the same day.', adapter: 'There’s a little foot in the box for my old cable. I got it going the same day.' }[v.pick.cable] || 'New cable. I grumbled. Then I got it going the same day.'), no: () => ['pomme', 'I’ve had Larkwells all my life. But the Pomme shop had someone who’d sit with me.'] },
{ name: 'Thuy', want: 'The lowest price', buy: v => v.price <= 379, yes: 'It’s on sale, and it honks. Done.', no: () => ['millet', 'Same phone, less money. Mostly the same. Mostly.'] },
{ name: 'Kwame', want: 'Something he can fix', buy: v => v.pick.build !== 'sealed' && (v.pick.repair === 'local' || v.flag.parts || (v.pick.build === 'screwed' && v.pick.repair !== 'nobody')), yes: 'I opened it before I turned it on.', no: v => ['old', v.pick.build === 'sealed' ? 'Glued shut. I’ll fix my old one again.' : 'It opens, but I can’t get parts. I’ll keep my old one.'] },
{ name: 'Sofia', want: 'Something beautiful', buy: v => v.l >= 7.4, yes: 'It’s the only phone in the shop with a personality.', no: () => ['pomme', 'I wanted to love it. It’s a bit… lumpy.'] },
{ name: 'Imani', want: 'Phones for two kids', buy: v => v.price <= 429 && (v.pick.repair !== 'larkwell' || v.pick.refurb === 'second' || v.flag.parts), yes: v => v.pick.refurb === 'second' ? 'Two Second Flights for less than one new phone. Yes.' : v.pick.repair === 'nobody' ? 'They’ll break it, and it gets swapped. Perfect.' : 'They’ll break it, and someone nearby can fix it.', no: v => ['millet', v.price > 429 ? 'Times two? No.' : 'They’ll break it, and it’ll be gone for weeks. Cheap ones it is.'] },
{ name: 'Jun', want: 'It, now', buy: v => v.w >= 0 && v.pick.network !== 'central', yes: 'Ordered it, got it, honked it.', no: v => ['tristella', v.w < 0 ? 'I waited. Then I stopped waiting.' : 'Six days for delivery? Theirs came tomorrow.'] },
{ name: 'Zainab', want: 'A company she can trust', buy: v => v.trust >= 6.2, yes: 'I read the whole box. It holds up.', no: v => ['old', v.verdict.key === 'false' && v.pick.loud !== 'silent' ? 'I looked it up. That sticker isn’t true.' : 'I couldn’t check any of it, so I’m keeping my old one.'] },
{ name: 'Luc', want: 'Whatever catches his eye', buy: v => v.pick.loud === 'shout' || !!v.flag.buzz || v.pick.pack === 'showbox', yes: v => v.pick.loud === 'shout' ? 'Big sticker, good vibes, sold.' : v.flag.buzz ? 'It’s the one from the library video!' : 'Best box on the shelf. What’s in it?', no: () => ['tristella', 'What Goose? I saw a phone that folds.'] }
];
const RIVAL = { pomme: 'Pomme 19', tristella: 'Nebula Ultra Max Plus', millet: 'Millet 15 Lite Pro', old: 'Kept the old phone' };

/* The face someone makes when they react to a choice. Anything not listed is neutral. */
const MOOD = { showbox: 'happy', snugwrap: 'worried', snugpaper: 'worried', gaggle: 'happy', usbc: 'happy', adapter: 'worried', sealed: 'happy', screwed: 'happy', china: 'happy', mexico: 'happy', bargain: 'worried', grand: 'happy', new: 'worried', half: 'happy', max: 'happy', embrace: 'happy', sort: 'worried', paint: 'worried', blend: 'worried', air: 'worried', central: 'happy', regional: 'happy', larkwell: 'worried', nobody: 'worried', local: 'happy', include: 'happy', leave: 'worried', ask: 'happy', pass: 'happy', keep: 'happy', recycle: 'worried', second: 'happy', reseller: 'worried', greenest: 'happy', shout: 'happy', explain: 'happy', silent: 'worried' };

/* THE STICKER. Is the claim proven, true but tiny, too vague, or false? */
function judgeClaim(g, m) {
  const p = g.pick, open = p.build !== 'sealed', parts = p.repair === 'local' || g.flag.parts, ex = p.loud === 'explain';
  const V = (key, why) => ({ key, why });
  switch (p.claim) {
    case 'greenest': {
      const e = m.perYear < 14.5, t = m.t >= 6;
      if (e && t) return ex ? V('proven', 'Emissions and waste both beat the last Larkwell product, and your numbers show it.') : V('vague', 'You may well be right. But with no numbers, nobody can tell this box from the last “green” one, and that one composted itself.');
      if (e || t) return V('vague', `${e ? 'Emissions look good, but waste doesn’t' : 'Waste looks good, but emissions don’t'}. Greener than what, exactly?`);
      return V('false', 'Neither emissions nor waste beat the last Larkwell product. The last one composted itself, so the bar was low.'); }
    case 'recycled':
      if (!g.share) return V('false', 'There’s nothing recycled in it at all.');
      if (g.share < 50) return V('vague', `The case is ${g.share}% recycled, and the case is a small part of the phone. “Made with” is doing a lot of work.`);
      return V('tiny', `The case really is ${g.share}% recycled. But the case is a small part of the phone. Most of the emissions come from the chips and screen.`);
    case 'energy':
      return p.maker === 'fern' ? V('tiny', 'Fernlight does run on clean energy. But putting a phone together is only about 1% of the emissions from making one.') : V('false', `${MAKER[p.maker]} doesn’t run on clean energy. ${p.maker === 'grand' ? 'It told you so, in writing.' : 'Rick said “sure”, which isn’t the same thing.'}`);
    case 'repairable':
      if (open && parts) return V('proven', 'It opens, and people can get the parts and the manual. You can test this one with a screwdriver.');
      if (!open && !parts) return V('false', 'It’s glued shut and nobody outside Larkwell can get parts.');
      return V('vague', open ? 'It opens, but only Larkwell has the parts. Repaired by whom?' : 'You can get the parts, but it’s glued shut. Repaired with what, a heat gun?');
    case 'fair':
      if (p.maker === 'bargain') return V('false', 'Not with those hours. Rick asked which day the photographer was coming.');
      if (p.maker === 'grand') return V('vague', 'The factory is well run. But Grandmark won’t share its records, so nobody can check.');
      return m.p >= 7 ? V('proven', 'Fernlight pays fairly and publishes its records, good weeks and bad.') : V('vague', 'Fernlight pays fairly, but other things happened to the people who made this phone. The word “fairly” covers a lot of ground.');
    case 'nocharger':
      if (p.box === 'include') return V('false', 'There’s a charger in the box. People will find it.');
      if (p.cable === 'gaggle') return V('vague', 'You left out the block, but kept a cable that only fits a Larkwell one. So most people had to get one anyway.');
      if (p.box === 'ask') return V('tiny', 'Only people who needed a charger got one. It’s a small part of the phone’s emissions, but it’s real.');
      return p.box === 'pass' ? V('tiny', 'Fewer chargers were made, and customers got the saving. It’s a small part of the phone’s emissions, but it’s real.') : V('vague', 'The planet saved a little. Larkwell saved more, and didn’t mention it.');
    case 'plasticfree':
      if (p.pack !== 'snugpaper') return V('false', 'It comes wrapped in plastic. People noticed while they were taking the plastic off.');
      return V('tiny', 'The packaging really has no plastic. But the box is a small part of the story, and most of the emissions come from the phone inside it.');
    default: return V('false', g.flag.forest ? 'The forest was rented, and only until 2029. The phone stayed exactly the same.' : g.flag.noforest ? 'You dropped this slogan once already, because the forest was rented. It hasn’t become truer since.' : 'Larkwell paid for some trees. The phone stayed exactly the same.');
  }
}
const VERDICT = { proven: 'Proven', tiny: 'True, but tiny', vague: 'Too vague to check', false: 'False' };

/* What the cast says at the end: the first four that apply. */
/* How the story ends. The first ending whose test passes is the one the player gets.
   x: sold (0 to 10), hit, kind (how many of emissions, waste and people went well), days (left before the holidays, below 0 is late), blown (more than $220 a phone), said (the sticker went on the box), v, verdict, m.
   'causes' says which measures explain it: + for what helped, - for what hurt. */
const ENDINGS = [
  { id: 'late', level: 'Too late', name: 'Missed the Migration',
    test: x => x.days < 0,
    text: x => x.days >= -6 ? 'A holiday goose, served with the leftovers. The wrapping paper is in the recycling, the presents were all something else, and Margaux has checked the calendar twice.'
      : `A holiday goose, served in ${x.days >= -37 ? 'January' : 'February'}. The wrapping paper is in the recycling, the presents were all something else, and Margaux has stopped doing podcasts.`,
    why: x => `Margaux had promised the holidays. ${x.v.pick.freight === 'ocean' ? 'Launches usually fly and restocks sail, and this one was planned around a boat. ' : ''}${x.sold >= 5 ? 'Plenty of people still wanted one, but not as a present.' : 'By then, many people had something else.'}`,
    causes: ['-Speed', '-Speed', '-Speed'] },
  { id: 'dodo', level: 'A flop', name: 'Dodo',
    test: x => x.sold <= 2,
    text: 'Almost nobody bought it. Larkwell stops making the Goose by spring, and it gets its own stand in the museum of old Larkwell products, next to the Hummingbird.',
    why: x => x.v.price > 409 ? `At $${x.v.price}, it had to be special, and shoppers didn’t think it was.` : x.v.trust < 4 ? 'It didn’t stand out on the shelf, and shoppers didn’t trust what Larkwell said about it.' : 'It wasn’t the best at enough of the things shoppers were looking for.',
    causes: ['-Features', '-Looks', '-Cost', '-Speed'] },
  { id: 'cooked', level: 'Caught out', name: 'Cooked Goose',
    test: x => x.said && x.verdict.key === 'false' && (x.v.pick.loud === 'shout' || x.v.trust < 3),
    text: 'Somebody checks the sticker, and it isn’t true. By Friday the box is a joke, and Margaux is explaining it on the news.',
    why: x => x.v.pick.loud === 'shout' ? 'People checked, and shouting only made more of them look.' : 'Shoppers had already stopped trusting Larkwell, and this finished the job.',
    causes: [] },
  { id: 'golden', level: 'A big win', name: 'The Golden Goose',
    test: x => x.hit && x.kind >= 2 && x.holds && !x.blown,
    text: 'People want it, and what you say about it holds up. Margaux’s promise turns out to be mostly true, which surprises Margaux.',
    why: x => x.v.soldOut ? 'Fernlight sold every phone it could build, and you did it without leaving a big mess behind.' : 'You made something people wanted without leaving a big mess behind.',
    causes: ['+Features', '+Emissions', '+Waste', '+People'] },
  { id: 'loose', level: 'A hit, with a mess', name: 'Goose on the Loose',
    test: x => x.hit && !(x.kind >= 2 && x.holds),
    text: 'The Goose is everywhere. You can hear it on every bus. The money is wonderful, and somebody else gets to clean up.',
    why: x => x.kind >= 2 ? (x.verdict.key === 'vague' ? 'It sold well, but nobody could check what you said about it.' : 'It sold well, but what you said about it doesn’t hold up.') : `It sold well, but it was hard on ${x.bad}.`,
    causes: ['+Features', '+Looks', '-Emissions', '-Waste', '-People'] },
  { id: 'chase', level: 'An expensive scramble', name: 'Wild Goose Chase',
    test: x => x.blown,
    text: 'You tried to give everyone what they wanted, and every yes came with an invoice. Farah keeps them in a binder. It’s a big binder.',
    why: x => x.hit ? 'People loved it, but Larkwell spent so much on each phone that it hardly made any money.' : 'You tried to please everyone, and all that extra money didn’t bring in a crowd.',
    causes: ['-Cost', '-Cost', '-Cost'] },
  { id: 'egg', level: 'A quiet win', name: 'Good Egg',
    test: x => x.kind >= 2 && x.honest,
    text: 'Not many people bought it, but the ones who did are glad they did. Arjun has framed the box.',
    why: 'You made a phone you can be honest about. It just didn’t win over the crowd.',
    causes: ['+Emissions', '+Waste', '-Looks', '-Features', '-Cost'] },
  { id: 'duck', level: 'Somewhere in the middle', name: 'Duck, Duck, Goose',
    test: () => true,
    text: 'It’s a phone. It sits in a row of other phones. Some people pick it, most people don’t, and the world is about the same as before.',
    why: x => x.kind < 2 ? `It sold a little, and it was hard on ${x.bad}.` : 'It did some things well, but what you said about it didn’t hold up.',
    causes: ['+Features', '-Emissions', '-Waste', '-People'] }
];

/* The recap on the last page: which team runs each stage of the supply chain and what it does,
   and one line for each choice, saying what you did and what it led to. */
const RECAP = [
  { does: 'Product design, engineering and packaging decide what the phone is, how it comes apart and what goes in the box.', picks: ['build', 'cable', 'box', 'pack'] },
  { does: 'Sourcing teams choose the countries and companies that make the phone, and check how they work.', picks: ['where', 'maker'] },
  { does: 'Materials engineers and quality teams choose what it’s made of, and what is good enough to leave the factory.', picks: ['case', 'color'] },
  { does: 'Logistics moves parts and phones around the world, and weighs speed against cost and emissions.', picks: ['freight'] },
  { does: 'Fulfillment stores the phones and gets each one to the person who bought it.', picks: ['network'] },
  { does: 'Customer service helps when a phone breaks, and decides who is able to fix it.', picks: ['repair'] },
  { does: 'The returns team, also called reverse logistics, deals with every phone that comes back.', picks: ['refurb'] },
  { does: 'Marketing decides what to tell people. Legal and sustainability check that it can be proved.', picks: ['claim'] }
];
/* what: the line in the recap. as: how to name the choice when it came back later. */
const DID = {
  build: { sealed: ['You glued it shut. It survives a toilet, but every repair takes heat and patience.', 'The sealed case'],
    screwed: ['You used screws. Anyone can open it, but it’s thicker and took three more weeks.', 'The screws'],
    pulltab: ['You gave it a battery that peels out. It stays dry and can be repaired, but it cost the most to build.', 'The new battery design'] },
  cable: { gaggle: ['You kept Gaggle wire. It brought in money, but it fits nothing else.', 'Gaggle wire'],
    usbc: ['You switched to USB-C. Almost any cable fits, but millions of Gaggle wires became useless.', 'The switch to USB-C'],
    adapter: ['You switched to USB-C and added an adapter. Old cables still work, but it’s one more thing to make and lose.', 'The switch to USB-C'] },
  box: { include: ['You put a charging block in every box. Everyone could charge on day one, but many blocks went straight in a drawer.', 'The charging block'],
    ask: ['You offered a charging block at checkout. Fewer were made, but they took extra work and extra parcels.', 'Asking at checkout'],
    pass: ['You left out the charging block and took $10 off. The box got smaller, and shoppers got the saving.', 'Leaving out the block'],
    keep: ['You left out the charging block and kept the saving. The box got smaller, but it looked a bit greedy.', 'Keeping that saving'] },
  pack: { showbox: ['You chose a big box in shiny wrap. It looks special, but it’s a lot of cardboard and plastic.', 'The big box'],
    snugwrap: ['You chose a small box in plastic wrap. It was cheap to ship, but the wrap is only used once.', 'The small box'],
    snugpaper: ['You chose a small box with a paper seal. It has no plastic, but some arrived scuffed.', 'The small box'] },
  where: { china: ['You built it in China. The factories know phones best, but workers’ rights are weakly protected.', 'Building in China'],
    vietnam: ['You built it in Vietnam. The factories are good at phones, but protection for workers is patchy.', 'Building in Vietnam'],
    malaysia: ['You built it in Malaysia. The chip work was excellent, but it was the longest trip to customers.', 'Building in Malaysia'],
    mexico: ['You built it in Mexico. It was close to customers and a little better for workers, but it cost more.', 'Building in Mexico'] },
  maker: { bargain: ['You hired Bargainworks. It was cheap and quick, but it cut corners on quality and working hours.', 'Choosing Bargainworks'],
    grand: ['You hired Grandmark. The quality was excellent, but it was expensive and wouldn’t change its ways for you.', 'Choosing Grandmark'],
    fern: ['You hired Fernlight. It paid people fairly and opened its books, but it cost more and started three weeks late.', 'Choosing Fernlight'] },
  case: { new: ['You used all new material. The color was perfect, but nothing was recycled.', 'The new material'],
    half: ['You made the case half recycled. It cut emissions a little and cost slightly more.', 'The recycled case'],
    max: ['You made the case about 90% recycled. It cut the most emissions a case can, but the material was scarce.', 'The recycled case'] },
  color: { embrace: ['You sold the three shades as a feature. Nothing was thrown away, but the phones didn’t match.'],
    sort: ['You had every case matched by hand. The colors agreed, but the rejected cases went to waste.'],
    paint: ['You painted over the shades. The color was perfect, but paint makes the case harder to recycle.'],
    blend: ['You blended in new plastic. The color came closer, but the recycled share dropped.'] },
  freight: { air: [g => `${inMexico(g) ? 'The parts flew in from Asia' : 'Every phone flew'}. It was the fastest way, with the highest cost and emissions.`, 'Flying'],
    ocean: [g => `${inMexico(g) ? 'The parts came from Asia by sea' : 'Every phone went by sea'}. It had the lowest cost and emissions, but it took seven weeks.`, 'The ocean plan'],
    split: [g => `The first ${inMexico(g) ? 'parts' : 'phones'} flew and the rest sailed. It saved time without flying everything, but it was two plans to run.`, 'The split plan'] },
  network: { central: ['You used one central warehouse. It was the cheapest to run, but every phone had a long last trip.', 'The one warehouse'],
    regional: ['You used regional warehouses. Delivery was quick, but some phones sat unsold in the wrong place.', 'The regional warehouses'],
    stores: ['You sent phones to stores. Shoppers could try one first, but stores wanted discounts, stands and signs.', 'Selling in stores'] },
  repair: { larkwell: ['Only Larkwell could fix it. You kept control and the income, but repairs were slow and pricey.', 'Your repair plan'],
    nobody: ['Broken phones were swapped, not fixed. It was fast for customers, but it meant making many more phones.', 'Your swapping plan'],
    local: ['Any local shop could fix it. It helped phones last longer, but you gave up the repair income.', 'Your repair plan'] },
  refurb: { recycle: ['You recycled every return. It was simple, but working phones were shredded.', 'Recycling returns'],
    second: ['You sold returns again as “Second Flight”. Phones stayed in use, but it took staff, testing and parts.', 'Second Flight'],
    reseller: ['You sold returns in bulk. It was quick money, but nobody knows where the phones ended up.', 'The bulk sale'] }
};
/* which stage each surprise belongs to in the recap */
const EVENT_STAGE = { cert: 0, petition: 0, chips: 1, mine: 1, worker: 1, tariff: 1, customs: 1, spec: 2, rush: 2, battery: 2, storm: 2, again: 3, strike: 3, planes: 3, detour: 3, inspect: 3, clock: 3, empty: 4, viral: 4, gran: 4, preorders: 4, teardown: 5, rtr: 5, takeback: 6, copycat: 7, class: 7, forest: 7 };

/* THE STORY on the final screen, put together from what this player did. Kept short enough to read aloud. */
const TALE = {
  catch: { fly: 'paid for more flights', skip: 'skipped the final tests', shifts: 'asked the factory for overtime', feature: 'dropped the night camera', parts: 'paid suppliers to rush' },
  loud: { shout: n => `You shouted “${n}” on the box`, explain: n => `You put “${n}” on the box and showed your numbers`, silent: () => 'You left the box without a green claim' },
  verdict: { proven: ', and it was true.', tiny: '. It was true, but only a small part of the story.', vague: '. Nobody could check what that meant.', false: '. It wasn’t true.' },
  events: {
    again: { fly: 'Margaux moved the launch forward on a podcast, and you paid for extra flights to keep up.', back: 'Margaux moved the launch forward on a podcast, and you made her take it back.' },
    strike: { air: 'A port strike trapped your phones, so you paid to fly more of them.', wait: 'A port strike trapped your phones, and you waited it out.' },
    cert: { retest: 'The Goose failed its safety test, and you fixed it and waited to test again.', nights: 'The Goose failed its safety test, and you paid a second lab to work nights.' },
    spec: { remake: '40,000 frames came in too wide, and you sent them back.', file: '40,000 frames came in too wide, and you had them filed down by hand.' },
    inspect: { queue: 'Customs picked your shipment at random, and you waited your turn.', broker: 'Customs picked your shipment at random, and you paid an expert to speed it up.' },
    storm: { overtime: 'A flood shut the factory, and you asked tired people for overtime.', accept: 'A flood shut the factory, and you gave people time to recover.' },
    planes: { space: 'The cargo planes stopped, and you paid for the last space on one.', wait: 'The cargo planes stopped, and you waited for one with room.' },
    detour: { long: 'A canal closed, and your ship sailed the long way round.', trucks: 'A canal closed, so you unloaded early and sent trucks.' },
    empty: { back: 'A new delivery company left the shops empty, and you paid the old one to come back.', sorry: 'A new delivery company left the shops empty, and you said sorry and sorted it out.' },
    clock: { fly: 'A new tax was coming, and you flew phones in to beat it.', land: 'A new tax was coming, and you let the boat land and paid it.' },
    forest: { drop: 'Margaux rented a forest, and you spent the money on clean power for the chip factory instead.', keep: 'Margaux rented a forest, and you kept the slogan that came with it.' },
    chips: { pay: 'Chips ran short, and you outbid a poem to get the good ones.', older: 'Chips ran short, and you settled for an older one.' },
    rush: { pay: 'Metal ran short, and you paid more to keep your share.', lower: 'Metal ran short, so you used less of it.' },
    mine: { leave: 'A reporter found children working in a mine that supplied you, and you left it.', stay: 'A reporter found children working in a mine that supplied you, and you stayed and paid for change.' },
    battery: { phones: 'Batteries swelled in 5,000 phones, and you scrapped the lot.', batteries: 'Batteries swelled in 5,000 phones, and you replaced them one by one.' },
    viral: { more: 'A honk in a library went viral, and you rushed more phones in.', list: 'A honk in a library went viral, and you started a waiting list.' },
    copycat: { cut: 'Millet launched the Duck, and you cut your price to fight it.', worth: 'Millet launched the Duck, and you explained why a Goose is worth more.' },
    gran: { help: 'Grandparents fell for the Goose, and you hired people to help them.', teens: 'Grandparents fell for the Goose, and you kept chasing teenagers.' },
    preorders: { discount: 'Orders came in at half of what you hoped, and out came the discounts.', cut: 'Orders came in at half of what you hoped, and factory workers lost hours.' },
    teardown: { publish: 'A repair channel took a Goose apart on camera, and you published the manuals.', defend: 'A repair channel took a Goose apart on camera, and you argued with it.' },
    worker: { check: 'A worker posted about very long weeks, and you paid what people were owed.', statement: 'A worker posted about very long weeks, and you put out a statement.' },
    petition: { send: 'People complained about the missing charger, and you sent free ones.', firm: 'People complained about the missing charger, and you didn’t budge.' },
    class: { publish: 'A high school class asked for proof, and you published your numbers, flaws included.', delete: 'A high school class asked for proof, and you quietly deleted the claim.' },
    rtr: { every: 'A new law asked for spare parts, and you offered them to everyone.', law: 'A new law asked for spare parts, and you offered them only where you had to.' },
    customs: { open: 'Customs held a shipment, and you opened your records to free it.', elsewhere: 'Customs held a shipment, and you sent it to a country that didn’t ask.' },
    tariff: { absorb: 'A surprise tariff landed, and you paid it.', move: 'A surprise tariff landed, so you moved half the work and left people behind.' },
    takeback: { fund: 'A new law made you collect old phones, and you paid for Efua’s recycling center.', fee: 'A new law made you collect old phones, and you paid the fee and moved on.' }
  }
};

const FINALE = [
  ['arjun', g => g.pick.loud === 'explain' && g.v.verdict.key !== 'false', 'You showed the bad numbers too. I may frame it.'],
  ['arjun', g => g.pick.loud !== 'silent' && g.v.verdict.key === 'false', 'I have a folder. I’m going to need a bigger folder.'],
  ['chidinma', g => g.pick.loud === 'silent', 'We did all that, and told nobody?'],
  ['chidinma', g => g.pick.loud === 'shout' && g.v.verdict.key !== 'proven', 'It’s been shared nine million times! Oh. Not in a nice way.'],
  ['ines', g => sealed(g) && g.flag.parts, 'Seven years of parts, behind a wall of glue.'],
  ['ines', g => sealed(g), 'It’s in the drawer, next to the Hummingbirds.'],
  ['ines', g => g.pick.repair === 'local', 'A kid mended one at my old bench today. Perfect job.'],
  ['efua', g => g.pick.refurb === 'reseller', 'I found the truck. We should talk.'],
  ['efua', g => g.v.t < 4, 'Everybody’s green until it gets to me.'],
  ['efua', g => g.v.t >= 7, 'I opened one yesterday. It came apart like it wanted to.'],
  ['efua', g => g.pick.pack === 'showbox', 'I kept one of your boxes. My cat lives in it.'],
  ['efua', g => g.pick.cable === 'gaggle', 'Someone asked me for a Gaggle wire today. I had four hundred.'],
  ['efua', g => g.pick.cable === 'usbc', 'Your old Gaggle wires are here. All of them, I think.'],
  ['linh', g => g.v.soldOut, 'You sold more than we could build. I did say. It was laminated.'],
  ['linh', g => g.pick.maker === 'fern', 'You were our first big customer. We wrote down everything we learned. It’s laminated.'],
  ['rick', g => g.pick.maker === 'bargain', 'So, round two? Same price. Don’t ask how.'],
  ['weiming', g => g.pick.maker === 'grand', 'Zero defects. You may put that on a sticker.'],
  ['farah', g => g.v.cost > COST_TARGET, 'It cost more than I asked. I notice you noticed.'],
  ['farah', g => true, 'Under budget. I don’t know what to do with my face.'],
  ['margaux', g => true, 'So it IS the greenest?']
];

/* What each finished scene shows, read out by screen readers in the larger view. */
const SCENE_TEXT = {
  'end-late': 'The Goose arrives on a snowy dock with a suitcase and a droopy holiday bow, as the other geese fly off and the shop takes down its decorations.',
  'end-golden': 'A golden Goose phone honks on a podium, surrounded by golden eggs, while the whole team cheers.',
  'end-egg': 'The Goose sits in a nest on a market stall beside a smiling egg, and three happy customers hold theirs, with shelves of unsold boxes on either side.',
  'end-loose': 'A giant Goose phone strides through town past cheering fans while Efua sweeps up the boxes and chargers left behind it.',
  'end-chase': 'The team runs after a winged Goose phone with nets as banknotes fly away, past a signpost pointing in opposite directions and an open budget bag.',
  'end-cooked': 'The Goose phone sits in a huge steaming pot over a fire as its stickers fly off and reporters crowd in.',
  'end-dodo': 'The Goose gathers cobwebs in a museum of old Larkwell flops while the guard sleeps.',
  'end-duck': 'The Goose stands on a shop shelf among rows of nearly identical duck phones. Most shoppers walk past, and one child holds a Goose.',
  'scene-title': 'A giant honking Goose phone by the sea, with a cheering crowd, a cargo ship, a plane and a truck stopped by Canada geese.',
  'scene-1-product': 'The Goose floats in three layers over a workbench, between one person pouring glue and another with a screwdriver. A child tests one in a toilet.',
  'scene-2-where': 'A floor map of Asia, the Pacific and North America, with factories in China, Vietnam, Malaysia and Mexico. A ship and a plane cross to shoppers in the United States, just below Canada, and a truck heads north from Mexico.',
  'scene-packaging': 'A phone rattles around inside a giant box with a red bow and shiny plastic wrap, while a child is tangled in plastic from a huge roll. On a table are two small, snug boxes, one in thin plastic wrap and one closed with a paper band and a round seal. On a shelf above, one pallet holds two big boxes and another holds many small ones.',
  'scene-3-maker': 'Three factories cut open: Bargainworks is leaning and smoky, Grandmark is grand with columns, and Fernlight is small and green with a leaky roof.',
  'scene-4-materials': 'Old radios and bottles feed a machine called the Muncher 3000. It makes phone cases in three slightly different shades, labeled cream, oatmeal and wet dog. A wet dog stands beside them.',
  'scene-5-freight': 'A slow cargo ship called S.S. Eventually is loaded at the dock while its captain naps. Beside it, a small, hurried cargo plane called Pronto is filled from a very large fuel truck, as a crossing guard stops traffic for a line of Canada geese.',
  'scene-6-network': 'One huge warehouse labeled One Big One, three small ones on a hill labeled Little Ones, and a shop with a queue. Delivery vans drive between them.',
  'scene-7-repair': 'A long queue at a locked vault labeled Official Only, a busy Fix-It Shop bandaging a Goose, and a bin labeled Oops, overflowing with phones.',
  'scene-8-charger': 'Someone is buried in a drawer overflowing with old chargers, some with goose-foot plugs. A second drawer is labeled Even More Chargers. Beside it, a charging block hovers over an open Goose box, and two cables hang on the wall: an orange Gaggle wire with a plug shaped like a webbed goose foot, and a USB-C cable with a small rounded plug.',
  'scene-9-refurb': 'Used phones at the Second Flight Spa: one in a bubble bath, one on a lounger in a shower cap, and one polished and wearing a medal.',
  'scene-10-claim': 'A giant Goose box is covered in stickers from a big box of big claims, while someone checks it with a magnifying glass near a tiny box of true claims.',
  'scene-event': 'A giant red telephone leaps off its desk, papers fly and the team panics. A sign on the desk says Not Again.',
  'scene-results': 'Ten shoppers face a shelf holding the Goose and three rival phones, while the boss bites their nails.'
};

const SOURCES = [
  ['Labor scores', '2026 ITUC Global Rights Index', 'https://www.uniontounion.org/sites/default/files/2026-05/EN.%20ITUC%20Global%20Right%20Index%202026.pdf'],
  ['Where a phone’s emissions come from, final assembly at about 1%, and 28% less a year when a phone lasts five years instead of three', 'Fairphone 5 life cycle study', 'https://www.fairphone.com/wp-content/uploads/2024/06/Fairphone5_LCA_Report_2024.pdf'],
  ['Air compared with ocean', 'Fairphone headphones study', 'https://www.fairphone.com/wp-content/uploads/2023/08/20230809_Final_report_Fairphone_Headphones.pdf'],
  ['Flying a phone compared with a recycled case', 'Fairphone 4 life cycle study', 'https://www.fairphone.com/wp-content/uploads/2022/05/Fairphone_4_LCA.pdf'],
  ['Air costing 12 to 16 times as much as ocean', 'World Bank', 'https://www.worldbank.org/en/topic/transport/publication/air-freight-study'],
  ['Weeks at sea, ports included', 'Flexport Ocean Timeliness Indicator', 'https://www.flexport.com/blog/flexport-ocean-timeliness-indicator/'],
  ['Recycled aluminum taking about 95% less energy', 'International Aluminium Institute', 'https://international-aluminium.org/landing/aluminium-recycling-saves-95-of-the-energy-needed-for-primary-aluminium-production/'],
  ['Scrap aluminum being limited', 'International Aluminium Institute', 'https://alustory.international-aluminium.org/?p=4787'],
  ['Recycled plastic being hard to match in pale colors', 'Datacolor', 'https://www.datacolor.com/wp-content/uploads/2026/06/Whitepaper-Getting-Color-Right-in-Recycled-Plastics.pdf'],
  ['Paint making plastic harder to recycle', 'Covestro design guide', 'https://solutions.covestro.com/-/media/covestro/solution-center/brochures/pdf/circular-cmf-guide_en-1.pdf?rev=-1'],
  ['Refurbished phones compared with new', 'ADEME, the French environment agency', 'https://librairie.ademe.fr/dechets-economie-circulaire/5833-assessment-of-the-environmental-impact-of-a-set-of-refurbished-products.html'],
  ['Second-hand phones replacing some new ones', 'Delft University of Technology', 'https://repository.tudelft.nl/record/uuid:70f7ebb6-d0b8-43d5-9f12-c2aad24ae2ac'],
  ['Migrant workers in Malaysia going into debt to get jobs', 'International Labour Organization', 'https://www.ilo.org/sites/default/files/2025-06/Final%20ADVANCE%20Study.pdf'],
  ['Europe requiring USB-C on new phones since December 2024', 'European Commission', 'https://commission.europa.eu/news/eu-common-charger-rules-power-all-your-devices-single-charger-2024-12-28_en'],
  ['Plastic wrap not belonging in most home recycling bins', 'US Environmental Protection Agency', 'https://www.epa.gov/recycle/how-do-i-recycle-common-recyclables'],
  ['Seven years of spare parts', 'iFixit on the European rules', 'https://www.ifixit.com/News/111220/ecodesign-for-smartphones-now-in-effect']
];

/* ABOUT THE CREATOR. While ready is false, the public site hides this and only private copies show it.
   link: a full https address, or '' for none. */
const CREATOR = {
  ready: true,
  title: 'Who made this?',
  text: 'Hi, I’m Stephan Demers. I’ve spent nearly 20 years working for world-class organizations in medical devices, energy, fashion and consumer electronics. For the last ten, I’ve also taught co-workers, high schoolers and middle schoolers why sustainable choices are harder than they look. The Goose is the silly version. Using it with a class or a team? I’d love to hear how it goes.',
  link: 'https://www.linkedin.com/in/spdemers/', linkText: 'Connect with me on LinkedIn'
};
