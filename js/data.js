// Sound Rocket reading content. All three subjects share one ladder of grades, Pre-K to 5th, one planet each.
// Reading: letter names and sounds (Pre-K), 3-letter words (K), blends and sh ch th (1st), long vowels and bossy r (2nd),
// syllables and endings (3rd), prefixes and suffixes (4th), Greek and Latin roots (5th).
// Everything spoken has a recorded clip in /audio (tools/export_list.js lists them, tools/build_audio.py records them).
window.DATA = (() => {
  const GRADES = [
    { id:"prek", label:"Pre-K", planet:"Moon",    color:"#F59AC2", orb:"radial-gradient(circle at 35% 35%,#fff,#d9d9e3 40%,#9ea1b8)" },
    { id:"k",    label:"K",     planet:"Mars",    color:"#FF9F6B", orb:"radial-gradient(circle at 35% 35%,#ffb39a,#e0603a 55%,#9c3416)" },
    { id:"g1",   label:"1st",   planet:"Jupiter", color:"#7AAEFF", orb:"repeating-linear-gradient(170deg,#f3d9b1 0 7px,#c98f5a 7px 12px,#e8c39a 12px 18px)" },
    { id:"g2",   label:"2nd",   planet:"Saturn",  color:"#72D394", orb:"radial-gradient(circle at 35% 35%,#fff1c4,#e7c26a 55%,#a07a2a)" },
    { id:"g3",   label:"3rd",   planet:"Uranus",  color:"#B79CFF", orb:"radial-gradient(circle at 35% 35%,#e6fbff,#8fe3ec 55%,#3f9fb0)" },
    { id:"g4",   label:"4th",   planet:"Neptune", color:"#5FD4D4", orb:"radial-gradient(circle at 35% 35%,#b9ccff,#3c63d6 55%,#1d2f86)" },
    { id:"g5",   label:"5th",   planet:"Pluto",   color:"#FFC83A", orb:"radial-gradient(circle at 35% 35%,#fff4e6,#d8b99a 55%,#8a6a50)" }
  ];

  // Letter sounds: key -> [what's shown, keyword, picture]
  const SOUNDS = {
    a:["a","apple","🍎"], b:["b","ball","⚽"], c:["c","cat","🐱"], d:["d","dog","🐶"], e:["e","egg","🥚"],
    f:["f","fish","🐟"], g:["g","goat","🐐"], h:["h","hat","🎩"], i:["i","insect","🪲"], j:["j","jam","🍓"],
    k:["k","kite","🪁"], l:["l","lion","🦁"], m:["m","moon","🌙"], n:["n","nest","🪺"], o:["o","octopus","🐙"],
    p:["p","pig","🐷"], qu:["qu","queen","👑"], r:["r","rocket","🚀"], s:["s","sun","☀️"], t:["t","turtle","🐢"],
    u:["u","umbrella","☂️"], v:["v","van","🚐"], w:["w","web","🕸️"], x:["x","fox","🦊"], y:["y","yo-yo","🪀"], z:["z","zebra","🦓"],
    sh:["sh","ship","🚢"], ch:["ch","chick","🐥"], th:["th","thumb","👍"], ck:["ck","duck","🦆"],
    ee:["ee","tree","🌳"], oo:["oo","moon","🌙"], ng:["ng","ring","💍"],
    // 2nd grade: long vowels and bossy r
    a_e:["a_e","cake","🎂"], i_e:["i_e","kite","🪁"], o_e:["o_e","bone","🦴"], u_e:["u_e","cube","🧊"],
    ai:["ai","rain","🌧️"], ay:["ay","hay","🌾"], oa:["oa","boat","⛵"], igh:["igh","night","🌃"],
    ar:["ar","car","🚗"], or:["or","corn","🌽"], er:["er","fern","🌿"], ir:["ir","bird","🐦"], ur:["ur","purse","👛"]
  };
  // Sounds that share one recording (a_e and ai say the same thing as ay)
  const SOUND_CLIP = { a_e:"ay", ai:"ay", i_e:"igh", o_e:"oa", u_e:"ue", ir:"er", ur:"er", q:"qu" };
  // The order letters are introduced: the most useful for making words first
  const LETTERS = "s a t p i n m d g o c k e u r h b f l j v w y z x qu".split(" ");
  const TEAMS = ["sh","ch","th","ck","ee","oo","ng"];
  const LONG = ["a_e","ai","ay","i_e","igh","o_e","oa","u_e","ar","or","er","ir","ur"];
  const VOWELS = ["a","e","i","o","u","ee","oo","ay","igh","oa","ue","ar","or","er"];
  const isVowel = s => VOWELS.includes(SOUND_CLIP[s] || s);

  // Split a word into sounds: "ship" -> ["sh","i","p"], "duck" -> ["d","u","ck"]
  const tiles = w => w.match(/sh|ch|th|ck|ee|oo|ng|qu|./g) || [];
  const slug = s => s.toLowerCase().replace(/[^a-z]/g, "");
  // Clip names: a word, a letter sound
  const W = w => "w_" + (w === "I" ? "cap_i" : slug(w));
  const SN = s => "s_" + (SOUND_CLIP[s] || s);

  // A word's tiles: {d: what's shown, clip: how it sounds, kind: v(owel), c(onsonant), x (silent) or k (syllable chunk)}
  //   "cat"               -> c a t, each tile says its letter sound
  //   "c|a:a_e|k|e:"      -> a sound given for each tile; "e:" is a silent e
  //   "rab|bit", "lem|on=un" (chunked) -> syllables; "=un" is how the chunk is said
  function parse(spec, chunked) {
    const segs = spec.includes("|") || chunked ? spec.split("|") : tiles(spec);
    return segs.map(seg => {
      if (chunked) { const [d, say] = seg.split("="); return { d, clip:"c_" + slug(say || d), kind:"k" }; }
      const [d, s0] = seg.split(":"), s = s0 === undefined ? d : s0;
      return s ? { d, s, clip:SN(s), kind:isVowel(s) ? "v" : "c" } : { d, clip:null, kind:"x" };
    });
  }
  // { group: "cat hat map" } -> [{w, parts, group}, ...]
  const wordList = (groups, chunked) => Object.entries(groups).flatMap(([group, list]) =>
    list.split(" ").map(spec => { const parts = parse(spec, chunked); return { w:parts.map(p => p.d).join(""), parts, group }; }));

  // The one list of word pictures. Only clear ones: no strawberry for "jam" or whole shark for "fin".
  const PIC = {
    cat:"🐱", hat:"🎩", map:"🗺️", bag:"👜", van:"🚐", rat:"🐀", pan:"🍳", cap:"🧢", bat:"🦇", sad:"😢", pig:"🐷", lip:"👄",
    dig:"⛏️", pin:"📌", dog:"🐶", pot:"🍲", fox:"🦊", log:"🪵", box:"📦", sun:"☀️", bug:"🐛", cup:"🥤", bus:"🚌", nut:"🥜",
    tub:"🛁", bed:"🛏️", hen:"🐔", net:"🥅", leg:"🦵", ten:"🔟", web:"🕸️", jet:"✈️", pen:"🖊️", frog:"🐸", flag:"🚩", crab:"🦀",
    drum:"🥁", sled:"🛷", hand:"✋", nest:"🪺", tent:"⛺", vest:"🦺", plant:"🌱", skunk:"🦨", ship:"🚢", fish:"🐟",
    shell:"🐚", duck:"🦆", sock:"🧦", rock:"🪨", chick:"🐥", ring:"💍", king:"🤴", tree:"🌳", bee:"🐝", sheep:"🐑",
    moon:"🌙", boot:"👢", spoon:"🥄", broom:"🧹", cake:"🎂", kite:"🪁", bone:"🦴", lake:"🏞️", smile:"😊", snake:"🐍", rain:"🌧️", train:"🚆",
    snail:"🐌", mail:"📬", boat:"⛵", coat:"🧥", soap:"🧼", car:"🚗", star:"⭐", jar:"🫙", corn:"🌽", horse:"🐴",
    storm:"⛈️", bird:"🐦", girl:"👧", shirt:"👕", purse:"👛", fern:"🌿", sunset:"🌅", rainbow:"🌈", cupcake:"🧁", football:"🏈", popcorn:"🍿", snowman:"⛄",
    backpack:"🎒", pancake:"🥞", sunflower:"🌻", rabbit:"🐇", picnic:"🧺", kitten:"🐈", magnet:"🧲", helmet:"⛑️", pencil:"✏️", rocket:"🚀", lemon:"🍋", dragon:"🐉",
    ticket:"🎟️", pumpkin:"🎃", hut:"🛖", goat:"🐐", clock:"🕰️", dish:"🍽️", truck:"🚚", teeth:"🦷", queen:"👑",
    egg:"🥚", apple:"🍎", lion:"🦁", octopus:"🐙", zebra:"🦓", umbrella:"☂️", ball:"⚽", balloon:"🎈", fork:"🍴"
  };
  // pictures a child could mix up, never offered together
  const ALIKE = ["hen chick duck bird", "boat ship", "cup tub", "rain storm", "bug bee", "pan pot dish", "cake cupcake pancake", "van truck bus car", "king queen", "cat kitten lion", "goat sheep horse", "sun sunset", "rock shell", "hat cap helmet", "bag backpack purse", "jet rocket", "tree plant fern", "ring girl", "boot sock", "dog fox"].map(s => s.split(" "));
  const clash = (a, b) => a === b || PIC[a] === PIC[b] || ALIKE.some(g => g.includes(a) && g.includes(b));

  // Sight words by grade. Most of each word can be sounded out; HEART marks the letters that can't (yet).
  const TRICKY_BY = {
    prek:["the","a","I","is","to","and","see","my","you","we"],
    k:["he","she","said","was","of","go","no","like","are","here","has","his","they","what","do"],
    g1:["could","would","should","there","where","were","some","come","one","two","once","who","why","does","again","any","many","very","every","their"],
    g2:["because","been","both","buy","done","eight","enough","laugh","only","pretty","please","sure","though","through","together","wash","water","warm","wear","write"],
    g3:["although","answer","busy","caught","carry","different","early","either","eye","friend","heard","hour","island","learn","neighbor","ocean","thought","touch","women","young"]
  };
  const HEART = {"the": [2], "a": [0], "is": [1], "to": [1], "my": [1], "you": [1, 2], "we": [1], "he": [1], "she": [2], "said": [1, 2], "was": [1, 2], "of": [0, 1], "go": [1], "no": [1], "like": [1, 3], "are": [0, 1, 2], "here": [1, 2, 3], "has": [2], "his": [2], "they": [2, 3], "what": [2], "do": [1], "could": [1, 2, 3], "would": [1, 2, 3], "should": [2, 3, 4], "there": [2, 3, 4], "where": [2, 3, 4], "were": [1, 2, 3], "some": [1, 3], "come": [1, 3], "one": [0, 1, 2], "two": [1, 2], "once": [0, 1, 2, 3], "who": [0, 2], "why": [2], "does": [1, 2], "again": [2, 3], "any": [0], "many": [1], "very": [3], "every": [4], "their": [2, 3, 4], "because": [3, 4, 5, 6], "been": [1, 2], "both": [1], "buy": [1, 2], "done": [1, 3], "eight": [0, 1, 2, 3], "enough": [0, 2, 3, 4, 5], "laugh": [1, 2, 3, 4], "only": [0], "pretty": [2], "please": [3, 5], "sure": [0, 1, 2, 3], "though": [2, 3, 4, 5], "through": [3, 4, 5, 6], "together": [1], "wash": [1], "water": [1], "warm": [1, 2], "wear": [1, 2, 3], "write": [0]};

  const K_WORDS = {
    "short a": "cat hat map bag van jam fan rat pan cap bat ham man sad can",
    "short i": "pig lip fin big dig six wig pin bib zip kid hit sit mix lid",
    "short o": "dog pot fox log mop box top hot cot hop dot job rod sob fog",
    "short u": "sun bug cup bus hug run nut tub pup gum mud rug cub jug bun",
    "short e": "bed hen net leg red ten web jet pen wet pet vet men fed yes"
  };
  const G1_WORDS = {
    "blends": "frog flag crab drum clap stop swim sled plum plug hand milk lamp nest tent belt desk jump gift mask pond sand spin step snap trip grin skip slug vest",
    "5 letters": "stamp plant trunk blimp twist frost skunk print stand crisp grand crust drink spend blend strap split",
    "sh ch th": "ship fish dish shop shed chin chip chop much bath moth math lunch shell brush",
    "ck ng": "duck sock rock kick neck back truck chick ring king wing sing long swing sting",
    "ee oo": "tree bee feet seed sheep teeth three green moon food boot spoon broom zoom pool"
  };
  const G2_WORDS = {
    "magic e": "c|a:a_e|k|e: k|i:i_e|t|e: b|o:o_e|n|e: r|o:o_e|p|e: c|u:u_e|b|e: g|a:a_e|t|e: l|a:a_e|k|e: n|i:i_e|n|e: f|i:i_e|v|e: p|l|a:a_e|n|e: s|l|i:i_e|d|e: s|m|i:i_e|l|e: s|n|a:a_e|k|e: h|o:o_e|m|e: m|u:u_e|l|e:",
    "vowel teams": "r|ai|n t|r|ai|n s|n|ai|l t|ai|l m|ai|l p|l|ay h|ay t|r|ay b|oa|t c|oa|t r|oa|d s|oa|p t|oa|s|t n|igh|t l|igh|t",
    "bossy r": "c|ar s|t|ar j|ar sh|ar|k f|ar|m c|or|n f|or|k h|or|s|e: s|t|or|m b|ir|d g|ir|l sh|ir|t n|ur|s|e: p|ur|s|e: f|er|n"
  };
  const G3_WORDS = {
    "compound words": "sun|set rain|bow=bo cup|cake foot|ball pop|corn snow=sno|man back|pack mail|box air|plane star|fish home|work sand|box pan|cake bed|time sun|flow=flau|er=ur",
    "two syllables": "rab|bit pic|nic=nick kit|ten mag|net bas|ket muf=muff|fin hel=hell|met pen|cil=sil rock|et=it lem|on=un drag|on=un nap|kin tick|et=it pump|kin rob|in=inn",
    "endings": "jump|ing sleep|ing play|ing fast|er=ur fast|est tall|er=ur small|est help|ful=full sing|er=ur farm|er=ur paint|er=ur kind|ly=lee soft|ly=lee quick|est rain|ing"
  };
  const G4_WORDS = {
    "prefixes": "un|hap|py=pee un|lock re=ree|play re=ree|fill re=ree|build dis|like dis|a=uh|gree mis|spell pre=pree|heat non|stop un|fair im=imm|poss|i=ih|ble=bull un|tie re=ree|write dis|o=uh|bey=bay",
    "suffixes": "care|ful=full help|less kind|ness dark|ness hope|ful=full fear|less quick|ly=lee teach|er=ur en=enn|joy|ment pay|ment use=yoose|ful=full beau=byoo|ti=tih|ful=full fool|ish wash|a=uh|ble=bull sad|ness"
  };
  const G5_WORDS = {
    "Greek and Latin roots": "tel=tell|e=uh|phone=fone mi=my|cro=crow|scope au=aw|to=tow|graph=graf pho=foe|to=tuh|graph=graf trans|port in|spect bi=by|cy=sih|cle=cull tri=try|an|gle=gull tel=tell|e=uh|vi=vih|sion=zhun bi=by|og=ogg|ra=ruh|phy=fee struc=struck|ture=cher port|a=uh|ble=bull ther=thur|mom=mahm|e=uh|ter=tur geo=jee|og=ogg|ra=ruh|phy=fee sub|ma=muh|rine=reen",
    "big words": "in|ven|tion=shun ex|plo=ploh|ra=ray|tion=shun ad|ven|ture=cher di=dye|no=nuh|saur=sore con|ti=tih|nent hab|i=ih|tat en=enn|er=ur|gy=jee ex|per=pair|i=ih|ment hur|ri=ih|cane=cain vol=vahl|ca=cay|no=noh mi=my|gra=gray|tion=shun con|stel|la=lay|tion=shun ar|chi=kih|tect e=ih|lec=leck|tric=trick|i=ih|ty=tee re=rih|mark|a=uh|ble=bull"
  };

  // Word ladders: change one sound at a time (word building, Beck & McCandliss)
  const LADDERS = {
    k: ["cat hat hot pot pet pen pin", "sun fun fan can cap map mop", "pig big bug rug run sun bun", "hen ten tin tip lip lap cap", "dog log leg beg bed red rod", "jam ham hat sat sit fit fin", "top mop map man men hen pen"],
    g1: ["ship shop chop chip chin thin tin", "sock rock rack back pack pick kick", "feet feed need seed seek week weed", "root room zoom boom boot hoot hoop", "sing ring rung sung song long lung", "clap flap flip slip slap snap snip"],
    g2: ["c|a:a_e|k|e: l|a:a_e|k|e: l|a:a_e|t|e: g|a:a_e|t|e: g|a:a_e|m|e: n|a:a_e|m|e: s|a:a_e|m|e:", "b|i:i_e|k|e: l|i:i_e|k|e: l|i:i_e|n|e: n|i:i_e|n|e: m|i:i_e|n|e: m|i:i_e|l|e: p|i:i_e|l|e:",
      "r|ai|n p|ai|n p|ai|l m|ai|l t|ai|l n|ai|l r|ai|l", "b|oa|t g|oa|t g|oa|l c|oa|l c|oa|t", "c|or|n h|or|n b|or|n b|ur|n t|ur|n t|or|n th|or|n", "n|igh|t l|igh|t f|igh|t m|igh|t r|igh|t"]
  };

  // Vocabulary: useful words children meet in books, with kid-friendly meanings
  const VOCAB = {
    g3:[["enormous","very, very big"],["gather","to bring things together"],["shiver","to shake because you are cold"],["whisper","to talk very quietly"],["journey","a long trip"],
        ["delicious","tastes very good"],["gentle","soft and careful"],["nervous","a little worried or scared"],["discover","to find something new"],["tumble","to fall and roll over"],
        ["cozy","warm and comfortable"],["curious","wanting to know more"],["damp","a little bit wet"],["fetch","to go and bring something back"],["glance","to look quickly"],
        ["scatter","to throw things all around"],["startled","suddenly surprised"],["rescue","to save from danger"],["narrow","not wide"],["stubborn","not willing to change your mind"]],
    g4:[["ancient","very, very old"],["cautious","careful to stay away from danger"],["fragile","easy to break"],["reluctant","not wanting to do something"],["abundant","more than enough"],
        ["observe","to watch carefully"],["predict","to say what you think will happen"],["vast","huge and wide"],["exhausted","extremely tired"],["furious","very angry"],
        ["expand","to get bigger"],["persuade","to talk someone into something"],["evidence","facts that help prove something"],["glimpse","a very quick look"],["obstacle","something that blocks your way"],
        ["migrate","to move to a new place when the seasons change"],["hesitate","to pause because you are not sure"],["generous","happy to share with others"],["summit","the very top of a mountain"],["brittle","hard but easy to snap"]],
    g5:[["analyze","to study something closely to understand it"],["benevolent","kind and wanting to help others"],["consequence","something that happens because of an action"],["elaborate","full of detail"],
        ["inevitable","sure to happen"],["meticulous","very careful about small details"],["persevere","to keep trying even when it is hard"],["transparent","clear enough to see through"],
        ["vivid","bright and full of life"],["hypothesis","a guess that can be tested"],["contradict","to say the opposite"],["diminish","to become smaller or weaker"],["emerge","to come out into view"],
        ["interpret","to explain what something means"],["plausible","likely to be true"],["resilient","able to recover after hard times"],["significant","important enough to matter"],
        ["skeptical","not ready to believe something yet"],["unanimous","agreed to by everyone"],["versatile","able to do many different things"]]
  };
  // Words that mean the same, and opposites
  const SAME = {
    g3:"big-large happy-glad fast-quick begin-start shut-close small-tiny scared-afraid yell-shout sleepy-tired gift-present sick-ill rock-stone jump-leap",
    g4:"angry-furious old-ancient brave-courageous strange-odd silent-quiet huge-enormous finish-complete choose-select rich-wealthy correct-accurate",
    g5:"careful-meticulous believable-plausible clear-transparent flexible-adaptable start-initiate help-assist result-outcome fair-impartial rare-scarce show-demonstrate"
  };
  const OPPOSITE = {
    g3:"hot-cold early-late empty-full heavy-light loud-quiet push-pull strong-weak always-never above-below smooth-rough",
    g4:"increase-decrease arrive-depart ancient-modern expand-shrink victory-defeat rough-gentle reveal-hide include-exclude generous-selfish shallow-deep",
    g5:"abundant-scarce maximum-minimum temporary-permanent accept-reject ascend-descend flexible-rigid artificial-natural vague-specific cautious-reckless rare-common"
  };
  // Word parts: [part, what it means, [[word, meaning], ...]]
  const PARTS = {
    g3:[["un-","not",[["unfair","not fair"],["unsafe","not safe"]]],["re-","again",[["replay","play again"],["rewrite","write again"]]],["-ful","full of",[["joyful","full of joy"],["colorful","full of color"]]],
        ["-less","without",[["fearless","without fear"],["cloudless","without clouds"]]],["-er","a person who",[["teacher","a person who teaches"],["farmer","a person who farms"]]]],
    g4:[["pre-","before",[["preheat","to heat before"],["preview","to see before"]]],["mis-","wrongly",[["misspell","to spell wrongly"],["misread","to read wrongly"]]],["dis-","the opposite of",[["disagree","the opposite of agree"],["disappear","the opposite of appear"]]],
        ["-able","can be",[["washable","can be washed"],["breakable","can be broken"]]],["-ness","being",[["kindness","being kind"],["darkness","being dark"]]],["sub-","under",[["submarine","a ship that goes under the sea"],["subway","a train that goes under the ground"]]]],
    g5:[["tele","far",[["telescope","a tool for seeing far away"],["telephone","carries your voice far away"]]],["bio","life",[["biology","the study of life"],["biography","the story of a life"]]],["port","carry",[["transport","to carry across"],["portable","easy to carry"]]],
        ["micro","small",[["microscope","a tool for seeing small things"],["microchip","a very small computer part"]]],["spect","look",[["inspect","to look closely"],["spectator","a person who looks on"]]],["aqua","water",[["aquarium","a home for water animals"],["aquatic","living in water"]]],
        ["geo","earth",[["geography","the study of places on Earth"],["geology","the study of Earth's rocks"]]],["dict","say",[["predict","to say what will happen"],["dictate","to say words for someone to write"]]],["therm","heat",[["thermometer","a tool that measures heat"],["thermal","having to do with heat"]]]]
  };
  // Context clues: [sentence with a gap, right word, two wrong ones]
  const GAPS = {
    g3:[["Ben put on his boots because the ground was ___.","muddy","sunny","loud"],["The kitten was so ___ that it fit in a teacup.","tiny","heavy","noisy"],["Ana whispered so she would not ___ the baby.","wake","feed","draw"],
        ["We packed a flashlight because the cave was ___.","dark","bright","warm"],["The soup was too hot, so Leo let it ___.","cool","boil","grow"],["The bridge was so ___ that only one person could cross at a time.","narrow","wide","new"],
        ["Dad was ___ when the balloon popped behind him.","startled","sleepy","hungry"],["Please ___ the toys so no one trips on them.","gather","scatter","paint"],["The squirrel hid acorns so it would have food in the ___.","winter","morning","trees"],["Mia looked everywhere, but her lost mitten was still ___.","missing","found","warm"]],
    g4:[["The old vase was so ___ that we wrapped it in three towels.","fragile","sturdy","cheap"],["Although the hikers were exhausted, they ___ climbing.","continued","stopped","forgot"],["The dog was ___ to go outside because of the thunder.","reluctant","eager","able"],
        ["Since the trail was blocked, we had to find another ___.","route","map","friend"],["The desert gets very little rain, so water is ___.","scarce","common","salty"],["The detective looked for ___ that would prove who took the ring.","evidence","treasure","music"],
        ["He spoke so softly that his words were barely ___.","audible","visible","edible"],["Unlike her noisy brother, Kim is usually ___.","quiet","loud","late"],["As the balloon filled with air, it began to ___.","expand","shrink","melt"],["We only got a ___ of the shy deer before it ran off.","glimpse","taste","gift"]],
    g5:[["The scientist was ___ of the claim because there was no data to support it.","skeptical","certain","proud"],["Even after three failures, the ___ team tried again.","resilient","careless","silent"],["The vote was ___, because every single member agreed.","unanimous","divided","secret"],
        ["As the sun set, the light in the forest began to ___.","diminish","increase","echo"],["The instructions were so ___ that nobody knew what to do first.","vague","precise","short"],["A pocketknife is ___ because it can do many different jobs.","versatile","useless","fragile"],
        ["The explorers had to ___ their food so it would last all winter.","ration","waste","season"],["His story seemed ___, since three other people had seen the same thing.","plausible","impossible","boring"],["Rather than keep arguing, the two leaders reached a ___ that pleased them both.","compromise","battle","mountain"],["The drought was severe, and as a ___, the harvest was small.","consequence","celebration","secret"]]
  };
  // Riddles: read it, then find its picture. [id, text, right, wrong, wrong]
  const RIDDLES = {
    g1: [["elephant","I am big and gray. I have a long trunk.","🐘","🐭","🐸"],["frog","I can hop. I live in a pond. I say ribbit.","🐸","🐟","🦆"],
      ["banana","I am long and yellow. A monkey likes to eat me.","🍌","🍎","🥕"],["bed","You sleep in me. I have a pillow.","🛏️","🚗","🛁"],
      ["sun","I am hot and bright. I am up in the sky in the day.","☀️","🌙","⭐"],["bee","I have wings. I can buzz. I make honey.","🐝","🦋","🐦"],
      ["car","I have four wheels. Mom drives me to the shop.","🚗","🚲","⛵"],["snow","I am cold and white. You can make a snowman with me.","❄️","🔥","🌧️"],
      ["clock","I tick and tock. I tell you the time.","🕰️","📚","🎈"],["dog","I am a pet. I can bark and wag my tail.","🐶","🐱","🐟"],
      ["ball","You can kick me. I am round.","⚽","📦","🧦"],["turtle","I have a shell on my back. I am very slow.","🐢","🐇","🐎"]],
    g2: [["watermelon","I am green on the outside and red on the inside. I have black seeds.","🍉","🥝","🥒"],["octopus","I live in the ocean. I have eight arms.","🐙","🦀","🐠"],
      ["giraffe","I have a long neck and spots. I eat leaves from tall trees.","🦒","🦓","🐘"],["boots","You wear me on your feet when it snows.","🥾","🧤","🎩"],
      ["rain","I fall from the clouds and make puddles.","🌧️","☀️","🌈"],["carrot","I am orange. I grow under the ground. Rabbits like me.","🥕","🍊","🎃"],
      ["penguin","I am a bird, but I cannot fly. I live where it is icy.","🐧","🦅","🦜"],["scissors","You use me to cut paper.","✂️","🖍️","📏"],
      ["moon","I glow in the night sky. My shape seems to change.","🌙","☀️","⚡"],["broom","I have a long handle. You sweep the floor with me.","🧹","🔨","🪣"],
      ["train","I carry lots of people on long rails.","🚆","🚌","✈️"],["icecream","I am sweet and cold. I melt in the sun.","🍦","🍕","🥨"]],
    g3: [["saturn","I am a planet with rings made of ice and rock.","🪐","🌍","☀️"],["triangle","I have three sides and three corners.","🔺","🟥","🔵"],
      ["microscope","Scientists use me to see tiny things up close.","🔬","🔭","📡"],["telescope","Scientists use me to look at faraway stars.","🔭","🔬","🧲"],
      ["magnet","I pull iron things toward me without touching them.","🧲","🔦","🔋"],["ice","I am water that has frozen into a hard block.","🧊","💧","♨️"],
      ["butterfly","I am an insect that starts life as a caterpillar.","🦋","🐜","🐞"],["whale","I am the largest animal that has ever lived, and I live in the ocean.","🐋","🦈","🐬"],
      ["tractor","Farmers use me to plow fields and pull heavy loads.","🚜","🏎️","🛵"],["clockface","I have a face and two hands, but no arms or legs.","🕰️","🧸","🤖"],
      ["crocodile","I am a reptile with a long tail and powerful jaws. I live in rivers.","🐊","🐍","🦎"],["umbrella","I keep you dry when it rains.","☂️","🕶️","🧣"]] };

  const READING = {
    prek:{ sounds:LETTERS, words:[] },
    k:   { sounds:LETTERS, words:wordList(K_WORDS) },
    g1:  { sounds:[...TEAMS, "a","e","i","o","u"], words:wordList(G1_WORDS) },
    g2:  { sounds:LONG, words:wordList(G2_WORDS) },
    g3:  { chunks:true, words:wordList(G3_WORDS, true) },
    g4:  { chunks:true, words:wordList(G4_WORDS, true) },
    g5:  { chunks:true, words:wordList(G5_WORDS, true) }
  };

  return { GRADES, SOUNDS, LETTERS, TEAMS, LONG, isVowel, tiles, slug, parse, W, SN, PIC, clash, TRICKY:TRICKY_BY, HEART, LADDERS, VOCAB, SAME, OPPOSITE, PARTS, GAPS, RIDDLES, READING };
})();
