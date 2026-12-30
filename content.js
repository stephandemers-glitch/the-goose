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
  mateo:    { name: 'Mateo, 14', role: 'Customer' },
  efua:     { name: 'Efua', role: 'Recycling center' },
  rick:     { name: 'Rick', role: 'Bargainworks' },
  weiming:  { name: 'Wei Ming', role: 'Grandmark' }
};

const START = { f: 5, l: 5, w: 7, c: 182, km: 40, ks: 1.5, y: 3, t: 5.5, p: 5, price: 0, r: 5 };
const USE_PER_YEAR = 2.7;      // kg a year from charging and using the phone
const TYPICAL = 17;            // kg a year for an ordinary phone, in this game
const COST_TARGET = 210;

const boss = g => ({ bargain: 'rick', grand: 'weiming', fern: 'linh' })[g.pick.maker] || 'linh';
const PLACE = { china: 'China', vietnam: 'Vietnam', malaysia: 'Malaysia', mexico: 'Mexico' };
const MAKER = { bargain: 'Bargainworks', grand: 'Grandmark', fern: 'Fernlight' };
const sealed = g => g.pick.build === 'sealed';
const gaggle = g => g.pick.cable === 'gaggle';

const DECISIONS = [
{ id: 'build', no: 1, scene: 'scene-1-product', short: 'How it is put together',
  title: 'How is the Goose put together?',
  text: 'Someone will drop this phone. Someone will need a new battery. How it closes decides what happens next.',
  quotes: [['meilin', 'A goose does not have a battery door.'], ['ines', 'Glue is just a decision not to come back.'], ['mateo', 'Does it really survive a toilet? Asking for me.']],
  options: [
  { id: 'sealed', name: 'Sealed', plain: 'Glued shut', up: 'Fully waterproof, thinnest and quickest to build', down: 'A new battery takes heat, special tools and patience',
    fx: g => [['f', 3, 'fully waterproof'], ['l', 3.5, 'slim, with nothing showing'], ['t', -1.5, 'glued shut, so parts are hard to save']],
    after: 'The Goose is sleek, waterproof and on schedule. Ines quietly puts a Hummingbird on your desk. It was glued shut in 2008 and died with its battery.', say: ['meilin', 'Finally. A bird with no seams.'] },
  { id: 'screwed', name: 'Screws', plain: 'And a rubber seal', up: 'Anyone with a screwdriver can fix it', down: 'Handles rain, not a toilet. Thicker, and adds three weeks',
    fx: g => [['f', .5, 'fine in the rain'], ['l', -.3, 'thicker, with screws showing'], ['w', -3, 'building with screws took longer'], ['c', 2, 'screws and seals'], ['y', .5, 'opens with a screwdriver'], ['t', 1.5, 'comes apart easily']],
    after: 'Four screws, right there on the back. Ines has asked to keep the first one. Meilin has asked if they could be smaller.', say: ['ines', 'Look at that. It wants to be fixed.'] },
  { id: 'pulltab', name: 'Pull-tab', plain: 'Rubber seal, peel-away battery glue', up: 'Waterproof, and a trained repairer can open it', down: 'Costs the most, and Larkwell has never made one',
    fx: g => { const x = [['f', 3, 'fully waterproof'], ['l', 2, 'neat, if a little thicker'], ['w', -1, 'a new kind of seal to learn'], ['c', 7, 'the pull-tab design'], ['y', .4, 'a repairer can open it'], ['t', 1, 'the battery peels out']];
      if (g.luck < .5) x.push(['w', -1, 'the first pull-tab test failed'], ['c', 1, 'a second round of tests']); return x; },
    after: g => g.luck < .5 ? 'The first test unit opens beautifully. Then it opens by itself, in a sink. The second one works.' : 'The first test unit survives the sink on the first try. Nobody at Larkwell knows how to react.', say: ['farah', 'Clever. Clever is rarely cheap.'] }
  ] },

{ id: 'where', no: 2, scene: 'scene-2-where', short: 'Where it is built',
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
    after: 'The chips will be superb. Everything around the chips will take a little longer.', say: ['arjun', 'Many workers there paid someone just to get the job. We should ask about that.'] },
  { id: 'mexico', name: 'Mexico', plain: 'Labor score 3', up: 'Closest to customers, by truck', down: 'Most parts still come from Asia. Less phone experience',
    fx: g => [['f', -.3, 'a team newer to phones'], ['p', .8, 'somewhat better protection for workers in Mexico'], ['w', -1.5, 'parts crossed an ocean first'], ['c', 6, 'building in Mexico with parts from Asia'], ['r', .5, 'built closer to home']],
    after: 'Margaux tells a reporter it is “practically local”. Most of the parts are currently on the other side of the Pacific.', say: ['margaux', 'Just down the road!'] }
  ] },

{ id: 'maker', no: 3, scene: 'scene-3-maker', short: 'Who builds it',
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
  { id: 'fern', name: 'Fernlight', plain: 'Scrappy, open and tired', up: 'Best on pay, clean energy and honesty', down: 'No track record. Costs more, starts slowly, and has one line that can only build so many',
    fx: g => [['c', 8, 'a small factory with higher prices'], ['w', -3, 'Fernlight’s slow start'], ['f', -1.2, 'faults in Fernlight’s first batches'], ['y', -.2, 'faults in the first batches'], ['t', -.4, 'faulty early phones'], ['p', 3.5, 'Fernlight pays fairly and opens its books'], ['km', -.4, 'clean energy at the factory'], ['r', 1, 'records anyone can read'], ['flag', 'small']],
    after: 'Fernlight gets its first big customer. Linh signs, then asks for a realistic ship date. Nobody has asked Larkwell for one of those in years.', say: ['linh', 'Before we start, here is everything that could go wrong. It’s laminated.'] }
  ] },

{ id: 'case', no: 4, scene: 'scene-4-materials', short: 'What the case is made of',
  title: 'How much of the case is recycled?',
  text: 'Recycled aluminum takes about 95% less energy to make than new. It is also harder to buy, and never quite the same color twice.',
  quotes: [['arjun', 'It’s a real reduction. It’s also only the case, so let’s not get carried away.'], ['meilin', 'Larkwell cream has been the same cream since 1952.'], ['farah', 'I’d like a price that’s the same on Tuesday as it was on Monday.']],
  options: [
  { id: 'new', name: 'All new', plain: 'No recycled metal', up: 'Perfect color every time, and easy to buy', down: 'Highest emissions, and awkward next to the CEO’s promise',
    fx: g => [['l', .7, 'perfect Larkwell cream'], ['r', -.5, 'nothing recycled in a “green” phone'], ['t', -.3, 'all new metal']],
    after: 'Every sample is flawless. Arjun asks what he should tell people. Meilin suggests “It’s cream.”', say: ['arjun', 'Greenest product ever. All new metal. I’ll just stand here.'] },
  { id: 'half', name: 'Half recycled', plain: 'A bit of both', up: 'Lower emissions, with small color shifts', down: 'Costs a little more. People will ask “why only half?”',
    fx: g => [['km', -1.5, 'a half recycled case'], ['c', 1, 'recycled metal'], ['t', .5, 'recycled metal in the case'], ['share', 50]],
    after: 'Half it is. Then the samples land on your desk.', say: ['chidinma', 'Half full. We’re saying half full.'] },
  { id: 'max', name: 'As much as possible', plain: 'About 90% recycled', up: 'Lowest emissions and the strongest story', down: 'Color varies, supply is tight, and the price jumps around',
    fx: g => [['km', -2.8, 'a mostly recycled case'], ['c', 4, 'scarce recycled metal'], ['w', -.5, 'waiting for recycled metal'], ['t', 1, 'recycled metal in the case'], ['r', .5, 'a serious go at recycling'], ['share', 90]],
    after: 'Farah watches the price of scrap metal the way other people watch football. Then the samples arrive.', say: ['arjun', 'Now that is a number I can print.'] }
  ] },

{ id: 'color', no: 4, round: 'Round two', scene: 'scene-4-materials', short: 'What to do about the color', when: g => g.pick.case !== 'new',
  title: 'The famous cream comes back in three shades. Now what?',
  text: 'All three work exactly the same. They just don’t match.',
  quotes: [['meilin', 'This one is cream. This one is oatmeal. This one is a wet dog.'], ['chidinma', 'What if no two Geese are alike? I can sell that.'], ['farah', 'Sorting adds two dollars a phone. I’m only saying it once.']],
  options: [
  { id: 'embrace', name: 'Embrace it', plain: 'Sell it as a feature', up: 'Cheap, and nothing gets thrown away', down: 'Some buyers will send theirs back',
    fx: g => [['l', -1.3, 'three shades of “unique”'], ['t', .3, 'nothing rejected for its color']],
    after: 'No two Geese are alike. Chidinma has it on a mug by lunchtime. Meilin has asked for a moment alone with the oatmeal one.', say: ['chidinma', 'It’s not a flaw. It’s plumage.'] },
  { id: 'sort', name: 'Pay to sort', plain: 'Match every case by hand', up: 'Consistent color', down: 'About $2 more a phone, and rejected cases go to waste',
    fx: g => [['c', 2, 'sorting for color'], ['t', -1, 'cases rejected for their color'], ['km', .4, 'cases made twice']],
    after: 'The Geese match. So does the growing pile of Geese that don’t.', say: ['farah', 'I said it once.'] },
  { id: 'paint', name: 'Paint over it', plain: 'One coat of Larkwell cream', up: 'Perfect color', down: 'Paint makes the case harder to recycle later',
    fx: g => [['c', 1.5, 'a coat of paint'], ['l', .5, 'perfect Larkwell cream'], ['t', -1.2, 'paint that spoils the recycling']],
    after: 'It looks perfect. Efua calls to ask what is in the paint.', say: ['efua', 'So you recycled it once. And now nobody can again.'] },
  { id: 'blend', name: 'Blend in new metal', plain: 'Dilute the problem', up: 'Closer color, no paint', down: 'The recycled share drops',
    fx: g => [['l', -.3, 'very nearly cream'], ['km', .7, 'new metal blended back in'], ['c', .5, 'extra blending'], ['share', g.pick.case === 'half' ? 35 : 60]],
    after: g => `The color is close enough for most people, and Meilin is not most people. Your recycled share is now ${g.pick.case === 'half' ? 35 : 60}%.`, say: ['arjun', 'Please tell marketing the number changed. Please tell them twice.'] }
  ] },

{ id: 'freight', no: 5, scene: 'scene-5-freight', short: 'Air or ocean',
  title: 'Air or ocean?',
  text: g => g.pick.where === 'mexico' ? 'Your finished phones will go by truck. But most of the parts have to reach Mexico from Asia first.' : `The finished phones have to get from ${PLACE[g.pick.where]} to the United States.`,
  note: g => g.pick.maker === 'fern' ? 'Fernlight’s slow start has already used up some of your time.' : g.pick.build === 'screwed' ? 'Building with screws has already used up some of your time.' : '',
  quotes: [['margaux', 'The holidays do not move. I checked.'], ['farah', 'Boat.'], ['arjun', 'Also boat. For the record, Farah and I have never agreed before.']],
  options: [
  { id: 'air', name: 'Air', plain: 'Everything flies', up: 'Arrives in days, so you can fix problems late', down: 'Highest cost, and by far the highest emissions',
    fx: g => [['c', 9, 'flying everything'], ['ks', g.pick.where === 'mexico' ? 4 : 5, 'flying everything']],
    after: 'It’s fast. For a phone this size, the flight now causes more emissions than the recycled case could ever save.', say: ['farah', 'That was the sound of nine dollars a phone.'] },
  { id: 'ocean', name: 'Ocean', plain: 'Everything sails', up: 'Cheapest, with the lowest emissions', down: 'Takes weeks, so the design locks now and your forecast must be right',
    fx: g => [['c', 1, 'ocean freight'], ['w', g.pick.where === 'mexico' ? -4 : -5, 'weeks at sea'], ['ks', g.pick.where === 'mexico' ? .5 : .2, 'a slow boat']],
    after: 'The Geese are going to sea. Nobody can change anything now, which makes several people want to change something.', say: ['arjun', 'Slow is fine. Slow is good. Is it slow?'] },
  { id: 'split', name: 'Split', plain: 'First batch flies, the rest sail', up: 'Makes the launch with much less flying', down: 'Two plans to run, and it’s tempting to fly “just one more”',
    fx: g => [['c', 4, 'flying the first batch'], ['w', -1.5, 'juggling two freight plans'], ['ks', g.pick.where === 'mexico' ? 1.4 : 1.7, 'the batch that flew']],
    after: 'The first batch flies and the rest sails. Farah has labeled a folder “Just this once” and left it empty, for now.', say: ['margaux', 'Could the second batch also be the first batch?'] }
  ] },

{ id: 'network', no: 6, scene: 'scene-6-network', short: 'Port to people',
  title: 'How do phones get from the port to people?',
  text: 'Same journey, last leg. This is the part customers actually see.',
  quotes: [['mateo', 'Can I get it tomorrow? What about today?'], ['darnell', 'Put it on my shelf and let people hear the honk. Actually, let me think about the honk.'], ['farah', 'Who pays for the ones left over? I have a guess.']],
  options: [
  { id: 'central', name: 'One central warehouse', plain: 'Everything under one roof', up: 'Cheapest to run, with the least left over', down: 'A long last trip. Fast delivery may mean flying again',
    fx: g => [['c', 1, 'one warehouse'], ['ks', .9, 'long last trips, some by air'], ['t', .7, 'very little unsold stock']],
    after: 'One building, one very long shelf. Customers on the far coast get an email with the word “patience” in it.', say: ['farah', 'One roof. One electricity bill. Poetry.'] },
  { id: 'regional', name: 'Regional warehouses', plain: 'Several, spread out', up: 'Quick delivery by truck', down: 'Costs more, and phones can end up unsold in the wrong region',
    fx: g => [['c', 4, 'extra warehouses'], ['ks', .4, 'short truck trips'], ['t', -1, 'stock stuck in the wrong region'], ['f', .3, 'quick delivery']],
    after: 'Most people will get a Goose within two days, by truck. Farah starts a spreadsheet called “Wrong Region”.', say: ['mateo', 'Two days! I can wait two days. Probably.'] },
  { id: 'stores', name: 'Ship to stores', plain: 'Pick it up in person', up: 'Phones travel together, and shoppers can hold one first', down: 'Stores want discounts and big displays. Some customers drive just to collect',
    fx: g => [['c', 3.5, 'store discounts and displays'], ['ks', .6, 'trips to the store'], ['t', -.3, 'big cardboard displays'], ['r', .3, 'people can try it first']],
    after: 'Darnell gives the Goose a whole table. By noon, someone has taught a toddler to make it honk.', say: ['darnell', 'It’s selling. My staff would like it to sell more quietly.'] }
  ] },

{ id: 'repair', no: 7, scene: 'scene-7-repair', short: 'Who can repair it',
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
  { id: 'local', name: 'Local repair shops', plain: 'With parts and manuals', up: 'Close by, supports local jobs, keeps phones going longest', down: 'You lose control and repair income, and some repairs go wrong',
    fx: g => [['c', sealed(g) ? 3.5 : 2, 'parts and manuals for local shops'], ['y', sealed(g) ? .5 : 1.2, 'local repairs'], ['t', sealed(g) ? .5 : 1.5, 'local repairs'], ['p', .5, 'work for local repair shops'], ['f', -.4, 'the odd repair gone wrong'], ['r', .5, 'manuals anyone can read'], ...(sealed(g) ? [['echo', 'build', 'left local shops with a phone they can barely open']] : [])],
    after: g => sealed(g) ? 'Manuals go out to 2,000 shops. Page one is about heat guns. So are pages two to nine.' : 'Manuals go out to 2,000 shops. Within a week, someone has fixed one with a butter knife and posted the video.', say: ['ines', 'Welcome to the bench, everybody.'] }
  ] },

{ id: 'cable', no: 8, scene: 'scene-8-charger', short: 'The cable',
  title: 'Which cable does the Goose use?',
  text: 'Gaggle wire is Larkwell’s own cable. The plug is shaped like a webbed foot, and it fits nothing else. Most other new phones use USB-C, which any brand can use. Europe already requires it on new phones. Your main market is the United States, so here it’s your call.',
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

{ id: 'box', no: 8, round: 'Round two', scene: 'scene-8-charger', short: 'The charging block',
  title: 'Is there a charging block in the box?',
  text: 'It’s the plug that goes in the wall. Many people already own a drawer of them. Some people don’t own any.',
  note: g => gaggle(g) ? 'You kept Gaggle wire, so the blocks people already own won’t fit it. Only a Larkwell block will.' : 'You chose USB-C, so many people already own a block that works.',
  quotes: [['chidinma', 'I’ve already written the press release. It has a leaf on it.'], ['darnell', 'And who will they yell at? My staff, at my counter.'], ['mateo', 'We have one. My brothers have it. So, no, we don’t.']],
  options: [
  { id: 'include', name: 'Include it', plain: 'One in every box', up: 'Everyone can charge on day one', down: 'Bigger box, more material, more freight. Many go straight in a drawer',
    fx: g => [['c', 4, 'a charging block in every box'], ['f', .6, 'ready to use on day one'], ['km', 2, 'millions of charging blocks'], ['ks', .4, 'a bigger, heavier box'], ['t', gaggle(g) ? -.7 : -1, gaggle(g) ? 'chargers that only fit a Larkwell' : 'chargers people already own']],
    after: 'Every Goose arrives ready to go. Somewhere, a drawer gets a little fuller.', say: ['darnell', 'Nobody yelled today. Thank you.'] },
  { id: 'leave', name: 'Leave it out', plain: 'Phone and cable only', up: 'Smaller box, less material, lower cost', down: g => gaggle(g) ? 'Almost everyone new to Larkwell must buy one from you. Can look greedy' : 'Some people must buy one, often in its own packaging. Can look like penny-pinching',
    fx: g => gaggle(g) ? [['f', -1.5, 'no charger in the box, and no other one fits'], ['km', 1.5, 'Gaggle wire chargers bought separately'], ['t', -.3, 'extra packaging for chargers sold separately'], ['c', -1, 'income from separate chargers'], ['r', -.8, 'making people buy a Larkwell charger'], ['echo', 'cable', 'meant people without a Larkwell charger had to buy one']]
      : [['f', -.4, 'no charger in the box'], ['km', .6, 'chargers bought separately'], ['t', .5, 'fewer spare chargers']],
    after: g => gaggle(g) ? 'The box is now 40% smaller. It also contains a phone that most people have no way to charge.' : 'The box is now 40% smaller. So is Darnell’s patience.', say: ['darnell', 'I’ve had four people ask me where the rest of it is.'] },
  { id: 'ask', name: 'Ask at checkout', plain: 'Free if you need one', up: 'Only people who need one get one', down: 'Extra work, some separate shipments, and hard to do on a store shelf',
    fx: g => [['c', (g.pick.network === 'stores' ? 2 : 1) + (gaggle(g) ? 1.5 : 0), 'handling charger requests'], ['km', gaggle(g) ? 1.4 : .5, 'chargers for those who asked'], ['ks', gaggle(g) ? .4 : .2, 'chargers shipped separately'], ['t', gaggle(g) ? -.3 : .6, gaggle(g) ? 'chargers that only fit a Larkwell' : 'chargers only for those who need one'], ...(gaggle(g) ? [['echo', 'cable', 'meant almost everyone had to ask for a charger']] : []), ...(g.pick.network === 'stores' ? [['echo', 'network', 'made “ask at checkout” awkward, since the box was already on the shelf']] : [])],
    after: g => `One small question at checkout: “Do you need a charging block?” ${gaggle(g) ? 'Because nothing else fits Gaggle wire, nearly everyone says yes.' : 'About a third of people say yes.'}`, say: ['arjun', 'We asked. Imagine that. We just asked.'] }
  ] },

{ id: 'saving', no: 8, round: 'Round three', scene: 'scene-8-charger', short: 'Who gets the saving', when: g => g.pick.box !== 'include',
  title: 'Fewer chargers saves money. Who gets it?',
  text: 'Customers are getting less in the box. You could take $10 off the price, or keep the difference.',
  quotes: [['arjun', 'If it’s for the planet, the price should drop too.'], ['farah', 'Or we could keep it and not mention it. I’m only listing options.']],
  options: [
  { id: 'pass', name: 'Pass it on', plain: '$10 off, and say why', up: 'A lower price, and an honest reason for the smaller box', down: 'The money comes out of a tight budget',
    fx: g => [['disc', 3, 'charger savings given to customers'], ['price', -10], ['r', 1, 'the charger saving went to customers']],
    after: 'The price drops by $10. Chidinma’s press release is suddenly much easier to write.', say: ['arjun', 'Now you can say it’s for the planet with a straight face.'] },
  { id: 'keep', name: 'Keep it', plain: 'Every dollar helps', up: 'Helps pay for everything else you chose', down: 'If anyone does the math, it won’t look like it was for the planet',
    fx: g => [['c', -3, 'charger savings kept'], ['r', -1, 'Larkwell kept the charger saving']],
    after: 'Farah files it under “Miscellaneous joy”.', say: ['farah', 'I have never felt so close to a plug.'] }
  ] },

{ id: 'refurb', no: 9, scene: 'scene-9-refurb', short: 'What happens to returns',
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
    after: g => sealed(g) ? 'Second Flight takes off, slowly. Each phone spends an hour under a heat gun first.' : 'Second Flight takes off. The first batch sells out to people who say they always wanted one but had rent.', say: ['mateo', 'Mine has a scratch shaped like Portugal. I love it.'] },
  { id: 'reseller', name: 'Sell in bulk to a reseller', plain: 'A truck, then a check', up: 'Quick money, little effort', down: 'You lose track of where they go, and how they’re finally thrown away',
    fx: g => [['c', -2, 'money from the reseller'], ['y', .4, 'some phones used again'], ['t', -.6, 'returns sold to who knows where'], ['p', -.4, 'no idea who takes them apart, or how'], ['r', -.3, 'returns nobody can trace']],
    after: 'A truck collects the returns and a check arrives. Nobody at Larkwell knows where the truck is going.', say: ['efua', 'You could follow the truck. Nobody ever follows the truck.'] }
  ] },

{ id: 'claim', no: 10, scene: 'scene-10-claim', short: 'What the box says', stickers: true,
  title: 'What does the box say?',
  text: 'Chidinma has laid seven stickers across the table. You get one. All of them fit.',
  quotes: [['margaux', 'I believe I’ve made my preference known. To four million people.'], ['chidinma', 'They all fit on the sticker. I checked.'], ['arjun', '…', 'raises one eyebrow']],
  options: [
  { id: 'greenest', name: 'Our greenest product ever' }, { id: 'recycled', name: 'Made with recycled materials' }, { id: 'energy', name: 'Built with clean energy' },
  { id: 'repairable', name: 'Made to be repaired' }, { id: 'fair', name: 'Fairly made' }, { id: 'nocharger', name: 'No charger, for the planet' }, { id: 'neutral', name: 'Carbon neutral', plain: 'Marketing found a tree-planting company' }
  ].map(o => ({ ...o, fx: () => [], after: `“${o.name}” goes to the printer.`, say: o.id === 'greenest' ? ['margaux', 'I have never been so proud of a sticker.'] : ['arjun', 'I’ll get my folder.'] })) },

{ id: 'loud', no: 10, round: 'Last choice', scene: 'scene-10-claim', short: 'How loudly to say it',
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

/* EVENTS. slot 1 comes after decision 3, slot 2 after 6, slot 3 after 8.
   'always' events make sense for every player, so class codes draw only from those. */
const EVENTS = [
{ id: 'again', type: 'timeline', slots: [2], always: true, title: 'She did it again',
  text: 'Margaux has moved the launch three weeks earlier. Live, on a podcast.',
  hard: g => g.w < 3, hardText: 'You had no spare time to give.', softText: 'You kept some spare time, so it’s bad rather than terrible.',
  quotes: [['margaux', 'It felt right in the moment.'], ['linh', 'You changed the ship date. The number of hours in a day did not change.', 'boss']],
  options: [
  { id: 'fly', name: 'Fly more phones', up: 'Hits the new date', down: 'More cost, more emissions, longer shifts', fx: (g, h) => [['c', h ? 4 : 2, 'rushing for Margaux’s new date'], ['ks', h ? 1.5 : .7, 'extra flights for the new date'], ['p', h ? -1 : -.4, 'longer shifts to hit the new date'], ['w', h ? -.5 : 0, 'the podcast']], after: 'You make the date. Farah’s “Just this once” folder has its second page.' },
  { id: 'back', name: 'Make her take it back', up: 'Keeps the plan and the people intact', down: 'An awkward week in public', fx: (g, h) => [['w', h ? -1.5 : -.7, 'a week lost to the podcast'], ['r', -.5, 'a launch date that moved twice']], after: 'Margaux records a second podcast. It is shorter.' }] },
{ id: 'strike', type: 'timeline', slots: [2], when: g => g.pick.freight !== 'air', title: 'Port strike',
  text: 'Dock workers have walked out. Containers will sit offshore for two weeks, and yours are in them.',
  hard: g => g.pick.freight === 'ocean', hardText: 'Everything you have is on a boat.', softText: 'Your first batch flew, so only some of your phones are stuck.', echo: ['freight', 'left your phones waiting offshore'],
  quotes: [['farah', 'I would still like it noted that boats are cheaper.'], ['darnell', 'I have an empty table with a picture of a goose on it.']],
  options: [
  { id: 'air', name: 'Pay for air', up: 'Phones on shelves in time', down: 'Expensive, with a big jump in emissions', fx: (g, h) => [['c', h ? 6 : 3, 'flying phones around the strike'], ['ks', h ? 2.5 : 1, 'flying phones around the strike']], after: 'A plane full of Geese crosses a line of parked ships.' },
  { id: 'wait', name: 'Launch late', up: 'No extra cost or flying', down: 'Two weeks of empty shelves', fx: (g, h) => [['w', h ? -2 : -1, 'the port strike']], after: 'You wait. The dock workers win a better deal and wave at the first Goose through.' }] },
{ id: 'storm', type: 'timeline', slots: [1], always: true, title: 'The storm',
  text: g => `Flooding shuts the ${MAKER[g.pick.maker]} factory for ten days. Everyone is safe.`,
  hard: g => g.pick.maker === 'fern', hardText: 'Fernlight has one production line, and it’s wet.', softText: g => `${MAKER[g.pick.maker]} can move some work to another line.`, echo: ['maker', 'meant one flooded line stopped everything'],
  quotes: [['linh', 'People’s homes flooded too. I’d like to start there.', 'boss'], ['margaux', 'How wet is “wet”?']],
  options: [
  { id: 'overtime', name: 'Ask for overtime', up: 'Wins back most of the time', down: 'Exhausted people, some with flooded homes', fx: (g, h) => [['w', h ? -.7 : -.3, 'the flood'], ['p', h ? -1.6 : -1, 'overtime straight after a flood'], ['c', 1, 'overtime pay']], after: 'The line is running by Tuesday. So is a rumor about how tired everyone is.' },
  { id: 'accept', name: 'Accept the delay', up: 'People get time to recover', down: 'The schedule takes the hit', fx: (g, h) => [['w', h ? -2 : -1.2, 'the flood'], ['p', .5, 'time off after the flood']], after: 'You wait. The first box back has a thank-you note taped inside the lid.' }] },
{ id: 'drop', type: 'timeline', slots: [1], always: true, title: 'The drop test',
  text: 'One in eight test phones cracks when dropped from waist height. Most people have a waist.',
  hard: g => g.pick.maker === 'bargain' || g.pick.build === 'pulltab', hardText: g => g.pick.maker === 'bargain' ? 'The screen glass turns out to be thinner than you ordered.' : 'The new pull-tab design has a weak corner nobody knew about.', softText: 'It’s one weak corner, and the team thinks they can fix it.',
  quotes: [['mateo', 'One in eight is my whole friend group.'], ['meilin', 'What if people simply didn’t drop it?']],
  options: [
  { id: 'fix', name: 'Fix the design', up: 'Tougher phones that last', down: 'Takes time you may not have', fx: (g, h) => [['w', h ? -2 : -1, 'fixing the weak corner'], ['f', .7, 'a tougher corner'], ['y', .3, 'fewer cracked phones'], ['c', 1, 'a redesigned corner']], after: 'The new corner survives waist height, chest height and Mateo.' },
  { id: 'cover', name: 'Add a plastic case', up: 'Quick and cheap', down: 'More plastic in every box, over the design you paid for', fx: (g, h) => [['c', 1.5, 'a plastic case in every box'], ['km', .5, 'a plastic case in every box'], ['t', -1.1, 'a plastic case in every box'], ['l', -1, 'hidden inside a plastic case']], after: 'Every Goose now comes in a raincoat. Meilin hasn’t spoken since.' }] },

{ id: 'chips', type: 'materials', slots: [1], always: true, title: 'Chip shortage',
  text: 'A car maker has bought most of the chips you planned to use.',
  hard: g => g.pick.maker === 'grand', hardText: 'Grandmark has bigger customers, and they get the chips first.', softText: g => `${MAKER[g.pick.maker]} makes some calls and finds a few.`, echo: ['maker', 'put you at the back of the line for chips'],
  quotes: [['farah', 'Double? For the same chip?'], ['mateo', 'Would I be able to tell?']],
  options: [
  { id: 'pay', name: 'Pay double', up: 'The phone you planned, with years of updates', down: 'A painful bill', fx: (g, h) => [['c', h ? 7 : 4.5, 'buying scarce chips']], after: 'You outbid a pickup truck. Farah prints the invoice and frames it, as a warning.' },
  { id: 'older', name: 'Use an older chip', up: 'Cheap and easy to get', down: 'Slower, and it will stop getting updates sooner', fx: (g, h) => [['f', -1.3, 'an older chip'], ['y', -.5, 'fewer years of updates'], ['c', -1, 'a cheaper chip']], after: 'It works fine today. In four years, it won’t get the update everyone else gets.' }] },
{ id: 'rush', type: 'materials', slots: [2], when: g => g.pick.case !== 'new', title: 'The recycled rush',
  text: 'Pomme has just bought a year’s supply of recycled aluminum. It’s good news for the planet and terrible news for your Tuesday.',
  hard: g => g.pick.case === 'max', hardText: 'You need more of it than almost anyone.', softText: 'You only need enough for half of each case.', echo: ['case', 'left you bidding against Pomme for scrap'],
  quotes: [['farah', 'It is Tuesday. The price is not the same as Monday.'], ['arjun', 'We wanted everyone to use it. Now everyone is using it.']],
  options: [
  { id: 'pay', name: 'Pay more', up: 'Keeps your recycled share', down: 'Costs more for the same case', fx: (g, h) => [['c', h ? 5 : 2.5, 'outbidding Pomme for scrap']], after: 'You win a warehouse of old window frames at auction. It feels better than it should.' },
  { id: 'lower', name: 'Use less of it', up: 'Saves money', down: 'More new metal, and a smaller number to talk about', fx: (g, h) => [['km', h ? 1.4 : .8, 'less recycled metal'], ['share', h ? 45 : 25]], after: (g, h) => `Your recycled share is now ${h ? 45 : 25}%. Arjun changes the number on nine slides. Marketing has 40 slides.` }] },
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
  { id: 'batteries', name: 'Replace just the batteries', up: 'Saves most of the material', down: g => sealed(g) ? 'Slow by hand, and some screens will crack' : 'Takes a few days of careful work', fx: (g, h) => h ? [['c', 3, 'prying open 5,000 phones'], ['w', -2, 'prying open 5,000 phones'], ['t', -.5, 'cracked screens'], ['p', -.3, 'dull, hot repair work']] : [['c', 1, 'new batteries'], ['w', -.4, 'swapping batteries'], ['t', -.1, 'swollen batteries']], after: (g, h) => h ? 'It takes weeks and a lot of heat guns. One in twenty screens doesn’t make it.' : 'Done by Friday. Ines walks around all weekend looking pleased with a screwdriver.' }] },

{ id: 'viral', type: 'market', slots: [2, 3], always: true, title: 'The honk goes viral',
  text: 'Someone’s Goose honked in a silent library. The video has 30 million views, and orders have doubled.',
  hard: g => g.pick.freight === 'ocean' || g.pick.maker === 'fern', hardText: g => g.pick.maker === 'fern' ? 'Fernlight has one line, and it’s already full.' : 'Your next boat is three weeks away.', softText: 'You can get more phones, for a price.',
  quotes: [['chidinma', 'I couldn’t have paid for this. I tried, once.'], ['margaux', 'Make more! Is it hard to make more?']],
  options: [
  { id: 'more', name: 'Rush more in', up: 'Sells while everyone is laughing', down: 'More flights and longer shifts', fx: (g, h) => [['c', h ? 3 : 1.5, 'rushing extra phones'], ['ks', h ? 1.5 : .8, 'flying in extra phones'], ['p', h ? -1 : -.5, 'longer shifts to meet demand'], ['flag', 'buzz']], after: 'You fly in more Geese. By the time the last box lands, the internet has moved on to a dancing toaster.' },
  { id: 'list', name: 'Start a waiting list', up: 'No rush, and nothing left unsold', down: 'Some people won’t wait', fx: (g, h) => [['w', -.7, 'a long waiting list'], ['t', .6, 'phones made to order'], ['r', .2, 'an honest waiting list']], after: '200,000 people join the list. It honks when it’s your turn.' }] },
{ id: 'copycat', type: 'market', slots: [2, 3], always: true, title: 'The copycat',
  text: 'Millet has launched “the Duck” for $100 less than the Goose. It quacks.',
  hard: g => g.c > 206, hardText: 'Your costs are already high, so there isn’t much room to move.', softText: 'You kept your costs down, so you have some room.',
  quotes: [['farah', 'We can’t win a price war with Millet. We could lose one quite quickly.'], ['meilin', 'They copied our cable too. They call it “Waddle wire”. It doesn’t fit the Duck.']],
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
{ id: 'preorders', type: 'market', slots: [2, 3], always: true, title: 'Quiet preorders',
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
{ id: 'petition', type: 'consumer', slots: [3], when: g => g.pick.box === 'leave', title: '“Where’s my charger?”',
  text: 'Tristella runs an advert about your missing charging block, and a petition passes 100,000 names.',
  hard: g => g.pick.saving === 'keep' || gaggle(g), hardText: g => gaggle(g) ? 'You kept Gaggle wire, so nobody can borrow one from a friend. They have to buy yours.' : 'Someone worked out that you kept the saving.', softText: 'You did take $10 off, and some people point that out.', echo: ['saving', 'made “it’s for the planet” hard to believe', g => g.pick.saving === 'keep'],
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
{ id: 'customs', type: 'regulation', slots: [2, 3], always: true, title: 'Held at customs',
  text: 'Officials are holding a shipment until you prove that no forced labor was used to make it.',
  hard: g => g.pick.maker !== 'fern' && !g.flag.traced, hardText: 'You can’t prove it, because you never asked.', softText: 'You have records. They just need to be read by someone with a stamp.', echo: ['maker', 'left you unable to show where the parts came from', g => !g.flag.traced && g.pick.maker !== 'fern'],
  quotes: [['arjun', 'It’s a fair question. We should have asked it first.'], ['farah', 'What does it cost to store a boat?']],
  options: [
  { id: 'open', name: 'Open your records', up: 'Fixes the real gap', down: 'Slow, and you may not like what you find', fx: (g, h) => [['w', h ? -2 : -.7, 'proving where the parts came from'], ['c', h ? 2 : .5, 'tracing suppliers'], ['p', h ? 1.2 : .6, 'knowing who makes your parts'], ['r', .5, 'open records'], ['flag', 'traced']], after: (g, h) => h ? 'It takes weeks to trace every part. Two suppliers are dropped along the way.' : 'An officer reads Fernlight’s report, including the page about the roof, and stamps it.' },
  { id: 'elsewhere', name: 'Send them to another country', up: 'Frees the shipment quickly', down: 'The question goes unanswered', fx: (g, h) => [['w', -.7, 'rerouting a shipment'], ['c', 2, 'rerouting a shipment'], ['p', -1, 'a labor question left unanswered'], ['ks', .5, 'phones shipped twice'], ['r', -.6, 'dodging a labor question']], after: 'The phones go somewhere that doesn’t ask. Arjun does ask, every day.' }] },
{ id: 'tariff', type: 'regulation', slots: [1], always: true, title: 'Surprise tariff',
  text: g => `A new import tax lands on phones from ${PLACE[g.pick.where]}. It starts now.`,
  hard: g => g.pick.where === 'china', hardText: 'China gets the highest rate.', softText: 'It’s not the highest rate, but it’s not nothing.', echo: ['where', 'came with the highest import tax'],
  quotes: [['farah', 'I would like to speak to whoever invented Tuesdays.'], ['linh', 'If you move, please tell me before you tell the newspapers.', 'boss']],
  options: [
  { id: 'absorb', name: 'Absorb the cost', up: 'Everyone keeps their job, and the schedule holds', down: 'Straight out of your budget', fx: (g, h) => [['c', h ? 8 : 5, 'the new tariff']], after: 'You pay. Next month the tariff is cut in half. The month after that, it’s back.' },
  { id: 'move', name: 'Move half the work', up: 'Dodges most of the tax', down: 'Takes time, and leaves workers behind', fx: (g, h) => [['w', -1.7, 'moving half the production'], ['c', h ? 3.5 : 2.5, 'moving half the production'], ['p', -1.2, 'workers left behind by the move'], ['ks', .3, 'parts taking the long way round']], after: 'Half the line moves to another country. 340 people get a letter.' }] },
{ id: 'takeback', type: 'regulation', slots: [3], always: true, title: 'You made it, you take it',
  text: 'Under a new law, makers must pay for collecting old phones.',
  hard: g => g.pick.repair === 'nobody', hardText: 'You swap every broken phone, so you’ll have more to collect than anyone.', softText: 'Your phones will come back slowly, so there’s time to plan.', echo: ['repair', 'left you with the biggest pile of old phones to collect'],
  quotes: [['efua', 'Hello. It’s me. The pile has your name on it.'], ['farah', 'A yearly fee is at least a number I can predict.']],
  options: [
  { id: 'fund', name: 'Fund Efua’s recycling center', up: 'Phones are taken apart safely, close by', down: 'Costs more now', fx: (g, h) => [['c', h ? 4 : 2.5, 'funding the recycling center'], ['t', 1.4, 'a well-funded recycling center'], ['p', .5, 'safe jobs taking phones apart'], ['km', -.4, 'metals recovered from old phones'], ['r', .4, 'help for the recycling center']], after: 'Efua buys proper tools and hires three people. The new sorting table is named Margaux.' },
  { id: 'fee', name: 'Pay the yearly fee', up: 'Cheaper, and somebody else’s job', down: 'Nobody checks what the fee pays for', fx: (g, h) => [['c', h ? 2 : 1, 'the yearly collection fee'], ['t', -.3, 'a fee instead of a plan']], after: 'You pay the fee. You get a certificate. The certificate is laminated.' }] }
];

/* When another manufacturer is building the phone, its boss answers in their own words. */
const BOSS_LINES = {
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
{ name: 'Mateo', want: 'Tough, cheap, soon', buy: v => v.waterproof && v.price <= 429 && v.w >= -1, yes: 'It survives a toilet. That’s all I needed to hear.', no: v => ['millet', !v.waterproof ? 'Can’t survive a toilet. I know myself.' : v.w < -1 ? 'It wasn’t out in time and I had birthday money.' : 'I saved since March and it’s still too much.'] },
{ name: 'Priya', want: 'The best camera', buy: v => v.f >= 9 && v.price <= 419, yes: 'Good enough camera, and a lot less than the others.', no: () => ['tristella', 'I take photos for a living. More cameras, please.'] },
{ name: 'Walt', want: 'Someone to help him set it up', buy: v => !v.flag.nogran && (v.pick.network === 'stores' || v.pick.box === 'include' || v.flag.granhelp), yes: v => ({ gaggle: 'It fits the cable from my old radio. And I got it going the same day.', adapter: 'There’s a little foot in the box for my old cable. I got it going the same day.' }[v.pick.cable] || 'New cable. I grumbled. Then I got it going the same day.'), no: () => ['pomme', 'I’ve had Larkwells all my life. But the Pomme shop had someone who’d sit with me.'] },
{ name: 'Thuy', want: 'The lowest price', buy: v => v.price <= 379, yes: 'It’s on sale, and it honks. Done.', no: () => ['millet', 'Same phone, less money. Mostly the same. Mostly.'] },
{ name: 'Kwame', want: 'Something he can fix', buy: v => v.pick.build !== 'sealed' && (v.pick.repair === 'local' || v.flag.parts || (v.pick.build === 'screwed' && v.pick.repair !== 'nobody')), yes: 'I opened it before I turned it on.', no: v => ['old', v.pick.build === 'sealed' ? 'Glued shut. I’ll fix my old one again.' : 'It opens, but I can’t get parts. I’ll keep my old one.'] },
{ name: 'Sofia', want: 'Something beautiful', buy: v => v.l >= 7.4, yes: 'It’s the only phone in the shop with a personality.', no: () => ['pomme', 'I wanted to love it. It’s a bit… lumpy.'] },
{ name: 'Imani', want: 'Phones for two kids', buy: v => v.price <= 429 && (v.pick.repair !== 'larkwell' || v.pick.refurb === 'second' || v.flag.parts), yes: v => v.pick.refurb === 'second' ? 'Two Second Flights for less than one new phone. Yes.' : v.pick.repair === 'nobody' ? 'They’ll break it, and it gets swapped. Perfect.' : 'They’ll break it, and someone nearby can fix it.', no: v => ['millet', v.price > 429 ? 'Times two? No.' : 'They’ll break it, and it’ll be gone for weeks. Cheap ones it is.'] },
{ name: 'Jun', want: 'It, now', buy: v => v.w >= 0 && v.pick.network !== 'central', yes: 'Ordered it, got it, honked it.', no: v => ['tristella', v.w < 0 ? 'I waited. Then I stopped waiting.' : 'Six days for delivery? Theirs came tomorrow.'] },
{ name: 'Zainab', want: 'A company she can trust', buy: v => v.trust >= 6.2, yes: 'I read the whole box. It holds up.', no: v => ['old', v.verdict.key === 'false' && v.pick.loud !== 'silent' ? 'I looked it up. That sticker isn’t true.' : 'I couldn’t check any of it, so I’m keeping my old one.'] },
{ name: 'Luc', want: 'Whatever catches his eye', buy: v => v.pick.loud === 'shout' || !!v.flag.buzz, yes: v => v.pick.loud === 'shout' ? 'Big sticker, good vibes, sold.' : 'It’s the one from the library video!', no: () => ['tristella', 'What Goose? I saw a phone that folds.'] }
];
const RIVAL = { pomme: 'Pomme 19', tristella: 'Nebula Ultra Max Plus', millet: 'Millet 15 Lite Pro', old: 'Kept the old phone' };

/* The face someone makes when they react to a choice. Anything not listed is neutral. */
const MOOD = { gaggle: 'happy', usbc: 'happy', adapter: 'worried', sealed: 'happy', screwed: 'happy', china: 'happy', mexico: 'happy', bargain: 'worried', grand: 'happy', new: 'worried', half: 'happy', max: 'happy', embrace: 'happy', sort: 'worried', paint: 'worried', blend: 'worried', air: 'worried', central: 'happy', regional: 'happy', larkwell: 'worried', nobody: 'worried', local: 'happy', include: 'happy', leave: 'worried', ask: 'happy', pass: 'happy', keep: 'happy', recycle: 'worried', second: 'happy', reseller: 'worried', greenest: 'happy', shout: 'happy', explain: 'happy', silent: 'worried' };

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
      if (!g.share) return V('false', 'There’s no recycled metal in it at all.');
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
      return p.saving === 'pass' ? V('tiny', 'Fewer chargers were made, and customers got the saving. It’s a small part of the phone’s emissions, but it’s real.') : V('vague', 'The planet saved a little. Larkwell saved more, and didn’t mention it.');
    default: return V('false', 'Larkwell paid for some trees. The phone stayed exactly the same.');
  }
}
const VERDICT = { proven: 'Proven', tiny: 'True, but tiny', vague: 'Too vague to check', false: 'False' };

/* What the cast says at the end: the first four that apply. */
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
  ['efua', g => g.pick.cable === 'gaggle', 'Someone asked me for a Gaggle wire today. I had four hundred.'],
  ['efua', g => g.pick.cable === 'usbc', 'Your old Gaggle wires are here. All of them, I think.'],
  ['linh', g => g.v.soldOut, 'You sold more than we could build. I did say. It was laminated.'],
  ['linh', g => g.pick.maker === 'fern', 'My line has a second line now. We’re calling it Goose.'],
  ['rick', g => g.pick.maker === 'bargain', 'So, round two? Same price. Don’t ask how.'],
  ['weiming', g => g.pick.maker === 'grand', 'Zero defects. You may put that on a sticker.'],
  ['farah', g => g.v.cost > COST_TARGET, 'It cost more than I asked. I notice you noticed.'],
  ['farah', g => true, 'Under budget. I don’t know what to do with my face.'],
  ['margaux', g => true, 'So it IS the greenest?']
];

/* What each finished scene shows, read out by screen readers in the larger view. */
const SCENE_TEXT = {
  'scene-title': 'A giant honking Goose phone by the sea, with a cheering crowd, a cargo ship, a plane and a truck stopped by Canada geese.',
  'scene-1-product': 'The Goose floats in three layers over a workbench, between one person pouring glue and another with a screwdriver. A child tests one in a toilet.',
  'scene-2-where': 'A floor map of Asia, the Pacific and North America, with factories in China, Vietnam, Malaysia and Mexico. A ship and a plane cross to shoppers in the United States, just below Canada, and a truck heads north from Mexico.',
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
  ['Where a phone’s emissions come from, and final assembly at about 1%', 'Fairphone 5 life cycle study', 'https://www.fairphone.com/wp-content/uploads/2024/06/Fairphone5_LCA_Report_2024.pdf'],
  ['Air compared with ocean', 'Fairphone headphones study', 'https://www.fairphone.com/wp-content/uploads/2023/08/20230809_Final_report_Fairphone_Headphones.pdf'],
  ['Recycled aluminum taking about 95% less energy', 'International Aluminium Institute', 'https://international-aluminium.org/landing/aluminium-recycling-saves-95-of-the-energy-needed-for-primary-aluminium-production/'],
  ['Refurbished phones compared with new', 'ADEME, the French environment agency', 'https://librairie.ademe.fr/dechets-economie-circulaire/5833-assessment-of-the-environmental-impact-of-a-set-of-refurbished-products.html'],
  ['Europe requiring USB-C on new phones since December 2024', 'European Commission', 'https://commission.europa.eu/news/eu-common-charger-rules-power-all-your-devices-single-charger-2024-12-28_en'],
  ['Seven years of spare parts', 'iFixit on the European rules', 'https://www.ifixit.com/News/111220/ecodesign-for-smartphones-now-in-effect']
];
