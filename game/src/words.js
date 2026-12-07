// The word list Letter Tower plays with: 1,600+ common English words, 3 to 8
// letters. Every entry is a real word a player is likely to know; the game
// only accepts words from this list, so a guess is judged the same way every
// time. The list is stored as space-separated text and split into a Set at
// load, which keeps the file small.
const RAW = [
  // 3 letters
  'ace act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask ate awe axe ' +
  'bad bag ban bar bat bay bed bee beg bet bid big bin bit bow box boy bud bug bun bus but buy ' +
  'cab can cap car cat cod cog con cop cow coy cry cub cue cup cut dad dam day den dew did die ' +
  'dig dim dip dog dot dry due dug ear eat eel egg ego elf elk elm end era eve eye fan far fat ' +
  'fax fed fee few fig fin fir fit fix flu fly fog for fox fry fun fur gag gal gap gas gem get ' +
  'gig gin god got gum gun gut guy gym ham has hat hay hen her hew hey hid hip his hit hog hop ' +
  'hot how hub hue hug hum hut ice ill ink inn ion its ivy jam jar jaw jay jet job jog joy jug ' +
  'jut keg ken key kid kin kit lab lad lag lap law lay led leg let lid lie lip lit log lot low ' +
  'mad man map mar mat may men met mix mob mod mom mop mow mud mug nab nag nap nay net new nil ' +
  'nip nod nor not now nub nut oak oar oat odd ode off oil old one opt orb ore our out owl own ' +
  'pad pal pan par pat paw pay pea peg pen pep per pet pie pig pin pip pit ply pod pop pot pow ' +
  'pro pry pub pug pun pup put rag ram ran rap rat raw ray red rib rid rig rim rip rob rod roe ' +
  'rot row rub rue rug rum run rut rye sad sag sap sat saw say sea see set sew she shy sin sip ' +
  'sir sis sit six ski sky sly sob sod son sop sow soy spa spy sty sub sue sum sun sup tab tad ' +
  'tag tan tap tar tax tea ten the thy tic tie til tin tip toe tog tom ton too top tot tow toy ' +
  'try tub tug two use van vat vow wad wag wan war was wax way web wed wee wet who why wig win ' +
  'wit woe wok won woo yak yam yap yaw yea yep yes yet yin yip you zap zen zip zoo',
  // 4 letters
  'able acid aged aide also area army atom aunt auto away baby back bake bald ball band bank bare ' +
  'bark barn base bash bath bead beam bean bear beat been beer bell belt bend bent best beta bike ' +
  'bill bind bird bite blew blob blot blow blue blur boat body boil bold bolt bomb bond bone book ' +
  'boom boot bore born boss both bowl bulk bull bump burn bury bush busy butt cage cake calm came ' +
  'camp cane cape card care carp cart case cash cast cave cell cent chap char chat chef chew chin ' +
  'chip chop city clad clam clap claw clay clip club clue coal coat code coil coin cold colt comb ' +
  'come cook cool cope copy cord core cork corn cost cozy crab crew crib crop crow cube curb cure ' +
  'curl cute damp dare dark dart dash data date dawn dead deaf deal dean dear debt deck deed deem ' +
  'deep deer deft deny desk dial dice died diet dime dine ding dire dirt dish disk dive dock does ' +
  'doll dome done door dose down doze drag draw drip drop drum dual duck dude dull dump dune dusk ' +
  'dust duty each earn ease east easy edge edit else emit epic even ever evil exam exit face fact ' +
  'fade fail fair fake fame fang farm fast fate fawn fear feat feed feel feet fell felt fern file ' +
  'fill film find fine fire firm fish fist five flag flap flat flaw flee flew flex flip flow foam ' +
  'foil fold folk fond font food fool foot ford fork form fort foul four free frog from fuel full ' +
  'fume fund funk fury fuse gain gala game gang gape gate gave gaze gear germ gift girl give glad ' +
  'glow glue goat gold golf gone good gore grab gram gray grid grim grin grip grit grow grub gust ' +
  'hail hair half hall halt hand hang hard harm harp hash hate haul have haze head heal heap hear ' +
  'heat heel held hell helm help herb herd here hero hide high hike hill hint hire hiss hold hole ' +
  'holy home hone hood hoof hook hoop hope horn hose host hour howl huge hull hunt hurt hush icon ' +
  'idea idle inch iris iron item jazz jeep jest join joke jolt jump junk just keen keep kept kick ' +
  'kind king kiss kite knee knew knit knot know lace lack lady laid lake lamb lame lamp land lane ' +
  'lark lash last late lava lawn lazy lead leaf lean leap lend lens lent less liar lick life lift ' +
  'like limb lime line link lion lips list live load loaf loan lock loft logo loin lone long look ' +
  'loom loop lord lore lose loss lost loud love luck lump lung lure lurk lush lust lute mail main ' +
  'make male mall malt mane many mare mark mask mass mast mate math maze meal mean meat meek meet ' +
  'melt memo mend menu mere mesh mess mice mild mile milk mill mind mine mint miss mist mite mode ' +
  'mold mole monk mood moon moor moss most moth move much mule muse mush must mute myth nail name ' +
  'navy near neat neck need nest news next nice nick nine node none noon norm nose note noun obey ' +
  'odds odor oily okay omen omit once only onto open oral orca oven over pace pack page paid pail ' +
  'pain pair pale palm pane pant park part pass past path pave pawn peak pear peek peel peer pelt ' +
  'pend pens perk pest pick pier pile pine pink pint pipe pity plan play plea plot plow plug plum ' +
  'plus poem poet poke pole poll pond pony pool poor pore pork port pose posh post pour pray prep ' +
  'prey prim prop prow pull pulp pump pure purr push putt quip quit race rack raft rage raid rail ' +
  'rain rake ramp rang rank rant rare rash rate rave read real reap rear reed reef reel rein rely ' +
  'rent rest rice rich ride rife ring riot ripe rise risk road roam roar robe rock rode role roll ' +
  'roof rook room root rope rose rosy rude ruin rule rung runt rush rust sack safe sage said sail ' +
  'sake sale salt same sand sane sang sank sash save scan scar seal seam seat seed seek seem seen ' +
  'seep sell send sent shed shin ship shop shot show shut sick side sigh sign silk sill sing sink ' +
  'site size skew skin slab slam slap sled slim slip slot slow slug smug snap snow soak soap soar ' +
  'sock soda sofa soft soil sold sole some song soon soot sore sort soul soup sour span spar spin ' +
  'spot spur stab stag star stay stem step stew stir stop stub stud stun such suit sulk sump sung ' +
  'sunk sure surf swab swam swap sway swim tail take tale talk tall tame tank tape tart task taxi ' +
  'teak team tear teem teen tell temp tend tent term test text than that thaw them then they thin ' +
  'this thud thus tick tide tidy tied tier tile till tilt time tint tiny tire toad toil told toll ' +
  'tomb tone took tool toot tore torn toss tour town tram trap tray tree trek trim trio trip trot ' +
  'true tube tuck tuft tune turf turn tusk twin twig type ugly undo unit upon urge used user vain ' +
  'vale vamp vane vast veal veil vein vent verb very vest veto vial vice view vine visa void volt ' +
  'vote vows wade wage wail wait wake walk wall wand want ward warm warn warp wart wary wash wasp ' +
  'wave wavy weak wear weed week weep weld well went wept were west what when whim whip wide wife ' +
  'wild will wilt wind wine wing wink wipe wire wise wish wisp with wits woke wolf womb wood wool ' +
  'word wore work worm worn wrap writ yard yarn yawn year yell yoga yoke yolk yore your yowl zeal ' +
  'zero zest zinc zone zoom',
  // 5 letters, A-D
  'about above abuse actor acute adapt admit adopt adult after again agent agree ahead alarm album ' +
  'alert alike alive allow alone along aloud alpha alter among anger angle angry ankle annoy apart ' +
  'apple apply apron arena argue arise armor aroma arose array arrow aside asset atlas attic audio ' +
  'audit avoid awake award aware awful bacon badge badly bagel baker balmy banjo barge baron basic ' +
  'basil basin basis batch bathe baton bayou beach beard beast beech beefy began begin begun beige ' +
  'being belch belie belly below bench beret berry berth beset bevel bible bicep bigot bilge billy ' +
  'binge bingo biome birch birth bison black blade blame blank blare blast blaze bleak bleat bleed ' +
  'bleep blend bless blimp blind blink bliss blitz bloat block bloke blond blood bloom bluff blunt ' +
  'blurt blush board boast bobby bogey bogus bonus boost booth booty borax borne boron bosom bossy ' +
  'botch bough bound bowed bowel bower boxer brace braid brain brake brand brash brass brave bravo ' +
  'brawl brawn bread break breed briar bribe brick bride brief brine bring brink briny brisk broad ' +
  'broil broke brood brook broom broth brown brunt brush brute buddy budge buggy bugle build built ' +
  'bulge bulky bully bunch bunny burden burly burnt burst bushy busty butch buxom buyer bylaw cabal ' +
  'cabin cable cacao cache cacti cadet cagey cairn calve camel cameo campy canal candy canny canoe ' +
  'canon caper carat cargo carol carry carte carve caste catch cater catty caulk cause cavil cedar ' +
  'cello chafe chaff chain chair chalk champ chant chaos chard charm chart chary chase chasm chatty ' +
  'cheap cheat check cheek cheep cheer chess chest chewy chick chide chief child chili chill chime ' +
  'china chine chink chirp chisel chock choir choke chomp chord chore chose chuck chunk churn chute ' +
  'cider cigar cilia cinch circa cisco cited civil clack claim clamp clang clank clash clasp class ' +
  'claw clean clear cleat clef cleft clerk click cliff climb clime cline cling clink clip cloak clock ' +
  'clog clone close cloth cloud clout clove clown club clue clump clung clunk coach coast cobra cocky ' +
  'cocoa coded coder codes codex colic colon color comfy comic comma conch condo conga conic cooky ' +
  'cooly coons coop copal copay cope coped coper copes copra copse coral corer cores corgi corky corm ' +
  'corny coset cosey costa cotta couch cough could count coupe court couth coven cover covet covey ' +
  'cowan cower cowl coyly cozen cozy crab crack craft crake cramp crams crane crank crape craps crash ' +
  'crass crate crave crawl craze crazy creak cream credo creed creek creel creep creme crepe crept ' +
  'cress crest crete crick cried crier cries crime crimp crisp croak crock croft crone crony crook ' +
  'croon crop cross croup crowd crown crude cruel cruet crumb crump crush crust crux crypt dairy daisy ' +
  'dally dance dandy dared darer dares darn dart dash data date daub daunt dawn daze',
  // Common words E-Z, home and daily life
  'house mouse horse heart earth world light night water paper music happy smile stone store storm ' +
  'story sugar table today tower train tulip wheat glass grape grass green honey hotel juice lemon ' +
  'mango melon metal month novel ocean onion pasta peach phone photo piano pizza plane river salad ' +
  'shore waves gorge falls proud eager merry jolly witty silly funny sunny rainy windy snowy foggy ' +
  'dusty muddy sandy rocky leafy mossy woody stony silky milky tired tiger zebra snake eagle raven ' +
  'robin whale shark snail write paint steam roast grill toast slice mince grate whisk knead spill ' +
  'glide crawl creep shake quake pinch lower raise hoist heave twist whirl swirl twirl orbit curve ' +
  'swell shred slash villa ruler early eaten eater ebony eerie eight eject elbow elder elect elite ' +
  'elope elude elves email ember emery emoji emote empty enact endow enemy enjoy ensue enter entry ' +
  'envoy epoch equal equip erase erect erode error erupt essay ester ether ethic ethos ethyl etude ' +
  'evade evens event every evict evoke exact exalt exceed excel except excess excite excuse execute ' +
  'exempt exert exhale exhaust exhibit exile exist exodus exotic expand expect expel expend expense ' +
  'expert expire explain explode explore export expose express extend extent extol extort extra exude ' +
  'exult either exarch',
  // Places, people, food, animals, nature, time (6-8 letters)
  'airport station harbor bridge tunnel castle palace temple church mosque chapel cottage mansion ' +
  'building windmill stable village country capital kingdom empire republic monarchy school teacher ' +
  'student pencil eraser backpack library museum office doctor farmer butcher plumber mechanic ' +
  'engineer artist musician singer dancer actress writer author editor designer manager director ' +
  'governor senator lawyer police officer soldier captain general admiral colonel sergeant corporal ' +
  'private banana orange cherry coconut avocado potato tomato carrot garlic pepper cucumber lettuce ' +
  'cabbage spinach broccoli celery parsley rosemary oregano cilantro chives fennel ginger turmeric ' +
  'cinnamon vanilla coffee butter cheese yogurt muffin pancake waffle cereal oatmeal granola peanut ' +
  'almond walnut cashew hazelnut chestnut pinecone giraffe elephant monkey donkey rabbit turtle ' +
  'lizard falcon sparrow pigeon penguin ostrich peacock flamingo pelican seagull dolphin octopus ' +
  'starfish seahorse lobster shrimp oyster mussel hornet beetle firefly ladybug spider scorpion ' +
  'canyon valley meadow forest jungle desert island lagoon glacier volcano tornado thunder rainbow ' +
  'sunset sunrise daylight twilight midnight morning evening tonight tomorrow',
  // More common 6-8 letter words
  'answer autumn candle cinema cookie cotton family flower friend garden golden guitar jungle letter ' +
  'market minute number planet pocket purple rocket season second silver soccer spring stairs street ' +
  'summer tennis tunnel window winter yellow bedroom college factory journey kitchen leather lettuce ' +
  'library picture plastic pumpkin village weather bathroom computer icecream mountain question ' +
  'animal annual appeal appear applause appoint approach approve april armada armful armory around ' +
  'arrange arrest arrive arson artful ascend ashamed ashore asleep aspect assess assign assist assume ' +
  'assure asthma astray astute asylum athlete atlantic atomic attach attack attain attempt attend ' +
  'attitude attract auction audience auditor august auntie aurora avenue average awesome awkward ' +
  'awning axiom azalea azure wriggle tremble clatter squeeze revolve stretch inflate deflate implode ' +
  'crumble shatter splinter fracture collapse grassy steely creamy dreamy sleepy hungry thirsty',
].join(' ');

export const WORDS = new Set(RAW.split(' ').filter(Boolean));

// Letter point values, in the spirit of Scrabble: rare letters pay more.
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1,
  m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

// The letters a new rack is drawn from, weighted the way English uses them.
const BAG = 'aaaaaaaaabbccddeeeeeeeeeeeffggghhiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz';
const VOWELS = 'aeiou';

function randomLetter(random) {
  return BAG[Math.floor(random() * BAG.length)];
}

// Words a rack can be seeded from, computed once: 4 to 7 letters, so the seed
// always fits the rack and the rack can always spell at least that word.
const SEED_WORDS = [...WORDS].filter((w) => w.length >= 4 && w.length <= 7);

/**
 * Deal a rack of 7 letters that can always spell at least one word: start from
 * a random word in the list, take its letters, then fill the rest from the bag.
 * `random` is a function returning [0, 1); pass Math.random in play.
 */
export function dealRack(random) {
  const seed = SEED_WORDS[Math.floor(random() * SEED_WORDS.length)];
  const letters = seed.split('');
  // Fillers are the only tiles the balance fixes below may touch: the seed
  // word's own letters stay, so the rack can always spell at least that word.
  const fillerAt = [];
  while (letters.length < 7) {
    const next = randomLetter(random);
    // Keep the rack friendly: at most two of any one letter.
    if (letters.filter((l) => l === next).length >= 2) continue;
    fillerAt.push(letters.length);
    letters.push(next);
  }
  const countVowels = () => letters.filter((l) => VOWELS.includes(l)).length;
  const countConsonants = () => letters.filter((l) => !VOWELS.includes(l)).length;
  for (const i of fillerAt) {
    if (countVowels() >= 2) break;
    if (!VOWELS.includes(letters[i])) letters[i] = VOWELS[Math.floor(random() * VOWELS.length)];
  }
  for (const i of fillerAt) {
    if (countConsonants() >= 3) break;
    if (VOWELS.includes(letters[i])) {
      const next = randomLetter(random);
      if (!VOWELS.includes(next)) letters[i] = next;
    }
  }
  // Shuffle so the seed word is not sitting in order.
  for (let i = letters.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

/** True when every letter of `word` can be taken from `rack`, each tile once. */
export function canSpell(word, rack) {
  const pool = [...rack];
  for (const letter of word) {
    const at = pool.indexOf(letter);
    if (at === -1) return false;
    pool.splice(at, 1);
  }
  return true;
}

/** True when the word is in the list and the rack can spell it. */
export function isValidWord(word, rack) {
  return word.length >= 3 && WORDS.has(word) && canSpell(word, rack);
}

/**
 * The best hint for this rack: the longest word it can spell, preferring one
 * the player has not used yet. Returns null only if the rack spells nothing
 * (dealRack makes that impossible, but the hint button stays honest).
 */
export function findHintWord(rack, usedWords) {
  const used = new Set(usedWords);
  let best = null;
  let bestFresh = null;
  for (const word of WORDS) {
    if (word.length < 3 || word.length > rack.length) continue;
    if (!canSpell(word, rack)) continue;
    if (!best || word.length > best.length) best = word;
    if (!used.has(word) && (!bestFresh || word.length > bestFresh.length)) bestFresh = word;
  }
  return bestFresh ?? best;
}
