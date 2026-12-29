// Reading games. Each skill makes questions for one of the play modes in js/modes.js:
//   keys(g)      the practice items for spaced repetition, in teaching order
//   gen(g, key)  one question: { mode, q (what to do), say (spoken), after (played when it's solved), ... }
//   size         questions in a round, when it isn't the usual number
window.READ = (() => {
  const { ri, one, shuffle, sample } = U, D = window.DATA, { W, SN, PIC, clash } = D;
  const emo = w => `<span class="emo">${PIC[w]}</span>`;
  const big = w => `<span class="emo big">${PIC[w]}</span>`;
  const letter = s => `<span class="letter ${D.isVowel(s) ? "v" : "c"}">${D.SOUNDS[s] ? D.SOUNDS[s][0] : s}</span>`;
  const picChoice = w => ({ v: w, html: emo(w), say: [W(w)] });
  const LONG_WORDS = new Set("skunk snake smile sunset rainbow cupcake football popcorn snowman backpack pancake sunflower rabbit picnic kitten magnet helmet pencil rocket lemon dragon ticket pumpkin apple lion octopus zebra umbrella balloon".split(" "));
  const words = Object.keys(PIC), short = words.filter(w => !LONG_WORDS.has(w));
  const known = l => l.words.filter(x => PIC[x.w]);
  const find = (g, w) => D.READING[g].words.find(x => x.w === w);
  // wrong pictures that can't be mistaken for the right one or for each other
  function others(w, n, pool = words, ok = () => true) {
    const out = [];
    for (const x of shuffle(pool)) if (out.length < n && ok(x) && !clash(x, w) && !out.some(y => clash(x, y))) out.push(x);
    return out;
  }
  // words that start with one clear sound (no blends), for the first listening games
  const first = w => D.tiles(w)[0].replace("k", "c");
  const CLEAR = words.filter(w => D.isVowel(D.tiles(w)[1]) && !D.isVowel(first(w)));
  const starts = {}; CLEAR.forEach(w => (starts[first(w)] ||= []).push(w));
  const START_SOUNDS = "s t p n m d g c r h b f l j v w".split(" ").filter(s => (starts[s] || []).length >= 2);

  const SK = {};
  // ---------- letters and sounds ----------
  // A new sound is taught first (its letter, name, sound and a picture word), then practiced two ways:
  // hear the sound and find the letter; see the letter and find a picture that starts with it.
  SK.sounds = { name: "Letter Sounds", ico: "🔤", tag: "Letter names and sounds together",
    keys: g => D.READING[g].sounds.map(s => "snd:" + s),
    gen(g, key) {
      const s = key.slice(4), [disp, kw, pic] = D.SOUNDS[s], pool = D.READING[g].sounds, L = disp[0], single = disp.length === 1;
      const teach = { html: `<div class="lettercard">${single ? `<b class="cap">${L.toUpperCase()}</b>` : ""}<b class="${D.isVowel(s) ? "v" : "c"}">${disp}</b></div><div class="kw"><span class="emo big">${pic}</span><p>${kw}</p></div>`,
        say: [...(single ? ["p_letter", "ln_" + L] : []), "p_itsays", SN(s), "p_like", W(kw)] };
      const start = (starts[s] || []).filter(w => w !== kw);
      if (start.length && Math.random() < .5) { const w = one(start);
        return { teach, mode: "pick", q: `Which one starts with <b>${disp}</b>?`, say: ["p_startswith", SN(s)], vis: `<button class="big tile ${D.isVowel(s) ? "v" : "c"}" data-say="${SN(s)}">${disp}</button>`, ans: w, name: true,
          choices: shuffle([w, ...others(w, 2, CLEAR, x => first(x) !== s)]).map(picChoice), after: [W(w), SN(s)] }; }
      const wrong = []; for (const x of shuffle(pool)) if (wrong.length < 2 && ![s, ...wrong].some(y => SN(y).replace("s_k", "s_c") === SN(x).replace("s_k", "s_c"))) wrong.push(x);
      return { teach, mode: "pick", q: "Find the letters that say…".replace("letters that say", single ? "letter that says" : "letters that say"), say: ["p_findit", SN(s)], ans: s,
        choices: shuffle([s, ...wrong]).map(x => ({ v: x, html: letter(x), say: [SN(x)] })), after: [SN(s), "p_like", W(kw)] };
    } };
  SK.trace = { name: "Write It", ico: "✍️", tag: "Writing letters stroke by stroke", size: 4,
    keys: () => D.LETTERS.map(s => "trace:" + s),
    gen(g, key) { const s = key.slice(6), l = s[0], [, kw, pic] = D.SOUNDS[s], cap = g === "k" && Math.random() < .5, d = cap ? l.toUpperCase() : l;
      return { mode: "trace", q: "Follow the dot", say: ["p_trace", "ln_" + l], text: d, kind: D.isVowel(l) ? "v" : "c", after: ["ln_" + l, SN(s), "p_like", W(kw)], foot: `<span class="emo">${pic}</span>` }; } };
  SK.letters = { name: "Big and Small", ico: "🔠", tag: "Capital and small letters", size: 3,
    gen(g) { const set = sample(D.LETTERS.slice(0, 25), 4);
      return { mode: "pairs", q: "Match the big and small letters", say: ["p_pairletters"], items: set.map(l => ({ key: "abc:" + l, a: `<span class="letter">${l.toUpperCase()}</span>`, b: `<span class="letter">${l}</span>`, say: ["ln_" + l, SN(l)] })) }; } };

  // ---------- hearing sounds in words ----------
  const rime = w => w.replace(/^[^aeiou]+/, ""), families = {};
  short.forEach(w => (families[rime(w)] ||= []).push(w));
  SK.rhyme = { name: "Rhyme Pop", ico: "🎵", tag: "Rhyming", size: 5,
    keys: () => short.filter(w => families[rime(w)].length > 1).map(w => "r:rhyme:" + w),
    gen(g, key) {
      const w = key.split(":")[2], fam = shuffle(families[rime(w)].filter(x => x !== w && !clash(x, w)));
      if (fam.length > 1) { const good = fam.slice(0, 2), bad = others(w, 3, short, x => rime(x) !== rime(w));
        return { mode: "pop", q: `Pop everything that rhymes with <b>${w}</b>`, say: ["p_poprhyme", W(w)], vis: big(w), items: shuffle([...good, ...bad]).map(x => ({ html: emo(x), say: [W(x)], ok: good.includes(x) })), after: [W(w), ...good.map(W)] }; }
      const m = fam[0] || one(families[rime(w)].filter(x => x !== w));
      return { mode: "pick", q: `What rhymes with <b>${w}</b>?`, say: ["p_rhyme", W(w)], vis: big(w), ans: m, name: true, choices: shuffle([m, ...others(m, 2, short, x => rime(x) !== rime(w) && !clash(x, w))]).map(picChoice), after: [W(w), W(m)] };
    } };
  const BEATS = [["cat", 1], ["dog", 1], ["sun", 1], ["frog", 1], ["star", 1], ["apple", 2], ["rabbit", 2], ["rocket", 2], ["pumpkin", 2], ["zebra", 2], ["pencil", 2], ["lemon", 2], ["dragon", 2], ["balloon", 2], ["lion", 2], ["octopus", 3], ["umbrella", 3], ["sunflower", 3]];
  SK.clap = { name: "Drum It", ico: "🥁", tag: "Beats (syllables) in words", size: 5,
    keys: () => BEATS.map(([w]) => "r:clap:" + w),
    gen(g, key) { const [w, n] = BEATS.find(b => b[0] === key.split(":")[2]);
      return { mode: "beat", q: `Tap the drum for each beat in <b>${w}</b>`, say: ["p_beats", W(w)], vis: big(w), n, after: [W(w), "n_" + n] }; } };
  SK.ispy = { name: "Sound Pop", ico: "🫧", tag: "First sounds", size: 5,
    keys: () => START_SOUNDS.map(s => "spy:" + s),
    gen(g, key) { const s = key.slice(4).replace("k", "c"), good = [];
      for (const w of shuffle(starts[s] || starts.s)) if (good.length < 2 && !good.some(x => clash(x, w))) good.push(w);
      const bad = others(good[0], 3, CLEAR, x => first(x) !== s && !good.some(y => clash(x, y)));
      return { mode: "pop", q: `Pop everything that starts with <b>${s}</b>`, say: ["p_popstart", SN(s)], items: shuffle([...good, ...bad]).map(w => ({ html: emo(w), say: [W(w)], ok: good.includes(w) })), after: [SN(s), ...good.map(W)] }; } };
  // Sorting two sounds: first sounds (Pre-K), middle vowels (K), sh ch th (1st), vowel spellings (2nd)
  SK.sort = { name: "Sound Sort", ico: "🧺", tag: "Telling sounds apart", size: 3,
    gen(g) {
      if (g === "prek") { const [a, b] = sample(START_SOUNDS.filter(s => starts[s].length > 2), 2), items = shuffle([a, b].flatMap(s => sample(starts[s], 3).map(w => ({ bin: s, html: big(w), say: [W(w)] })))).slice(0, 5);
        return { mode: "sort", q: "What does it start with?", say: ["p_sortstart"], bins: [a, b].map(s => ({ id: s, html: letter(s), say: [SN(s)] })), items }; }
      if (g === "k") { const by = {}; known(D.READING.k).filter(x => x.group.startsWith("short")).forEach(x => (by[x.group.slice(-1)] ||= []).push(x.w)); const [a, b] = sample("aiou".split(""), 2);
        return { mode: "sort", q: "What sound is in the middle?", say: ["p_sortmiddle"], bins: [a, b].map(s => ({ id: s, html: letter(s), say: [SN(s)] })), items: shuffle([a, b].flatMap(s => sample(by[s], 3).map(w => ({ bin: s, html: big(w), say: [W(w)] })))).slice(0, 5) }; }
      const pool = D.READING[g].words.map(x => ({ x, i: x.parts.findIndex(p => (g === "g1" ? ["sh", "ch", "th"] : ["ai", "oa", "ar", "or"]).includes(p.d)) })).filter(o => o.i >= 0);
      const teams = sample([...new Set(pool.map(o => o.x.parts[o.i].d))], 2);
      return { mode: "sort", q: "Which letters are missing?", say: ["p_missing"], bins: teams.map(s => ({ id: s, html: letter(s), say: [SN(s)] })),
        items: shuffle(teams.flatMap(t => sample(pool.filter(o => o.x.parts[o.i].d === t), 3))).slice(0, 5).map(({ x, i }) => ({ bin: x.parts[i].d, html: `<span class="bigword">${x.parts.map((p, j) => j === i ? "<u>__</u>" : p.d).join("")}</span>`, say: [W(x.w)] })) };
    } };

  // ---------- building and reading words ----------
  // Build a word from tiles. In Sound Boxes the child first taps one box per sound, then spells it:
  // hearing sounds works best when it's tied to letters straight away.
  const tray = (parts, extra) => shuffle([...parts, ...extra]).map(p => ({ t: p.d, html: p.d, cls: p.kind, say: p.clip ? [p.clip] : [] }));
  function spell(g, w, warm) {
    const x = find(g, w), spare = {}; D.READING[g].words.forEach(o => o.parts.forEach(p => { if (p.clip && !x.parts.some(q => q.d === p.d)) spare[p.d] = p; }));
    return { mode: "order", warm, q: warm ? "Tap a box for each sound" : "Build the word", say: warm ? ["p_boxes", W(w)] : ["p_build", W(w)], word: [W(w)], vis: PIC[w] ? big(w) : "",
      slots: x.parts.map(p => ({ t: p.d, cls: p.kind, say: p.clip ? [p.clip] : [] })), tray: tray(x.parts, sample(Object.values(spare), g === "k" ? 2 : 3)), after: [...x.parts.map(p => p.clip).filter(Boolean), W(w)] };
  }
  SK.boxes = { name: "Sound Boxes", ico: "🟦", tag: "Every sound in a word, then its letters", size: 5,
    keys: g => known(D.READING[g]).map(x => "r:boxes:" + x.w), gen: (g, key) => spell(g, key.split(":")[2], true) };
  SK.build = { name: "Build a Word", ico: "🛠️", tag: "Spelling", size: 6,
    keys: g => D.READING[g].words.map(x => "build:" + x.w), gen: (g, key) => spell(g, key.slice(6), false) };
  // Read a word tile by tile and find its picture. Big words (3rd up): hear a word, find it among look-alikes.
  SK.blend = { name: "Read a Word", ico: "🧩", tag: "Sounding out",
    keys: g => (D.READING[g].chunks ? D.READING[g].words : known(D.READING[g])).map(x => "word:" + x.w),
    gen(g, key) {
      const x = find(g, key.slice(5)), l = D.READING[g];
      const row = x => `<span class="wordrow">${x.parts.map(p => `<button class="tile ${p.kind}" ${p.clip ? `data-say="${p.clip}"` : ""}>${p.d}</button>`).join("")}</span>`;
      if (l.chunks) { const like = o => o.parts.filter(p => x.parts.some(q => q.d === p.d)).length + (o.w[0] === x.w[0]) + (o.group === x.group) + Math.random();
        const wrong = l.words.filter(o => o !== x).sort((a, b) => like(b) - like(a)).slice(0, 2);
        return { mode: "pick", q: "Find the word you hear", say: ["p_findword", W(x.w)], stack: true, ans: x.w, choices: shuffle([x, ...wrong]).map(o => ({ v: o.w, html: `<span class="bigword">${o.w}</span>`, say: [W(o.w)] })), after: [...x.parts.map(p => p.clip), W(x.w)], help: row(x) }; }
      const pool = known(l).map(o => o.w), alike = pool.filter(w => w[0] === x.w[0] || w.slice(-1) === x.w.slice(-1));
      return { mode: "pick", q: "Read the word. Find its picture.", say: ["p_which"], vis: row(x), ans: x.w, choices: shuffle([x.w, ...others(x.w, 2, alike.length > 4 ? alike : pool)]).map(picChoice), after: [...x.parts.map(p => p.clip).filter(Boolean), W(x.w)] };
    } };
  // Word ladder: change one sound to make the next word
  SK.ladder = { name: "Word Ladder", ico: "🪜", tag: "Changing one sound at a time", size: 6,
    plan(g) { const n = ri(0, D.LADDERS[g].length - 1); return D.LADDERS[g][n].split(" ").slice(1).map((_, i) => `r:ladder:${n}-${i}`); },
    gen(g, key) {
      const [n, i] = key.split(":")[2].split("-").map(Number), list = D.LADDERS[g][n].split(" ").map(s => D.parse(s)), a = list[i], b = list[i + 1], at = b.findIndex((p, j) => p.d !== a[j].d);
      const wa = a.map(p => p.d).join(""), wb = b.map(p => p.d).join(""), same = b[at].kind, pool = [...new Map(D.LADDERS[g].flatMap(l => l.split(" ").flatMap(s => D.parse(s))).filter(p => p.kind === same && p.clip && p.d !== a[at].d && p.d !== b[at].d).map(p => [p.d, p])).values()];
      return { mode: "ladder", q: `Change <b>${wa}</b> to <b class="hear">🔊</b>`, say: ["p_change", W(wa), "p_to", W(wb)], from: a, at, to: b[at], tray: tray([b[at]], sample(pool, 2)), rungs: list.slice(0, i + 1).map(p => p.map(q => q.d).join("")), words: [W(wa), W(wb)], after: [...b.map(p => p.clip).filter(Boolean), W(wb)] };
    } };
  SK.match = { name: "Word Match", ico: "🖼️", tag: "Reading words", size: 3,
    gen(g) { const set = []; for (const x of shuffle(known(D.READING[g]))) if (set.length < 4 && !set.some(y => clash(x.w, y))) set.push(x.w);
      return { mode: "pairs", q: "Match each word to its picture", say: ["p_pairwords"], items: set.map(w => ({ key: "word:" + w, a: `<span class="wordy">${w}</span>`, b: emo(w), say: [W(w)] })) }; } };
  SK.missing = { name: "Missing Letters", ico: "🔡", tag: "Spelling patterns",
    keys: g => D.READING[g].words.filter(x => x.parts.some(p => p.d.length > 1)).map(x => "r:miss:" + x.w),
    gen(g, key) { const x = find(g, key.split(":")[2]), i = x.parts.findIndex(p => p.d.length > 1), gap = x.parts[i], pool = [...new Set(D.READING[g].words.flatMap(o => o.parts).filter(p => p.d.length > 1 && p.clip !== gap.clip).map(p => p.d))];
      return { mode: "pick", q: "Which letters are missing?", say: ["p_missing", W(x.w)], vis: `${PIC[x.w] ? big(x.w) : ""}<span class="bigword">${x.parts.map((p, j) => j === i ? "<u>__</u>" : p.d).join("")}</span>`, ans: gap.d,
        choices: shuffle([gap.d, ...sample(pool, 2)]).map(d => ({ v: d, html: letter(d), say: [SN(d)] })), after: [W(x.w)] }; } };

  // ---------- heart words, sentences, meaning ----------
  // Heart words: sound out what you can, learn the ❤ letters by heart. First find it, later spell it.
  SK.tricky = { name: "Heart Words", ico: "❤️", tag: "Words to know by heart",
    keys: g => D.TRICKY[g].map(w => "tricky:" + w),
    gen(g, key) {
      const w = key.slice(7), heart = D.HEART[w.toLowerCase()] || [], cls = i => heart.includes(i) ? "heart" : "";
      const teach = { html: `<div class="heartword">${[...w].map((c, i) => `<span class="${cls(i)}">${c}</span>`).join("")}</div>${w.length > 1 ? `<p class="hint">Sound out the black letters. Learn the ❤ ones by heart.</p>` : ""}`, say: ["p_thisword", W(w), W(w)] };
      if (g !== "prek" && w.length > 2 && Store.box(key) >= 2) { const spare = sample("aeioustnrlhdm".split("").filter(c => !w.includes(c)), 2);
        return { mode: "order", q: "Spell the word", say: ["p_spell", W(w)], word: [W(w)], slots: [...w].map((c, i) => ({ t: c, cls: "k " + cls(i) })), tray: shuffle([...w, ...spare]).map(c => ({ t: c, html: c, cls: "k", say: [] })), after: [W(w)] }; }
      const pool = D.TRICKY[g].filter(x => x !== w), like = x => (x[0] === w[0]) + (x.length === w.length) + Math.random();
      return { teach, mode: "pick", q: "Find the word you hear", say: ["p_findword", W(w)], stack: true, ans: w, choices: shuffle([w, ...pool.sort((a, b) => like(b) - like(a)).slice(0, 2)]).map(x => ({ v: x, html: `<span class="bigword">${x}</span>`, say: [W(x)] })), after: [W(w)] };
    } };
  // Put the words of a story sentence in order (so it is also a first look at the grade's stories)
  const LINES = {}; D.STORIES.forEach(s => s.pages.forEach(([t], i) => { const n = t.split(" ").length; if (/^[^.!?]+[.!?]$/.test(t) && !t.includes(",") && n >= 3 && n <= (s.level === "k" ? 6 : 8)) (LINES[s.level] ||= {})[`${s.id}_${i}`] = t; }));
  SK.sentence = { name: "Build a Sentence", ico: "🧱", tag: "Putting words in order", size: 5,
    keys: g => Object.keys(LINES[g]).map(k => "r:sent:" + k),
    gen(g, key) { const id = key.split(":")[2], ws = LINES[g][id].split(" ");
      return { mode: "order", words: true, q: "Build the sentence", say: ["p_sentence", "sent_" + id], word: ["sent_" + id], slots: ws.map(w => ({ t: w, cls: "k" })), tray: shuffle(ws).map(w => ({ t: w, html: w, cls: "k", say: [W(w)] })), after: ["sent_" + id] }; } };
  SK.riddle = { name: "Riddles", ico: "🕵️", tag: "Reading for meaning",
    keys: g => D.RIDDLES[g].map(([id]) => "r:riddle:" + id),
    gen(g, key) { const [id, text, ans, ...ds] = D.RIDDLES[g].find(r => r[0] === key.split(":")[2]);
      return { mode: "pick", q: "Read the riddle. What am I?", say: ["p_readfind"], vis: `<p class="reading">${text}</p>`, ans, choices: shuffle([ans, ...ds]).map(x => ({ v: x, html: `<span class="emo">${x}</span>` })), after: ["rd_" + id], help: `<button class="btn" data-say="rd_${id}">🔊 Read it to me</button>` }; } };
  const text = t => `<span class="wordy">${t}</span>`;
  SK.vocab = { name: "Word Meanings", ico: "💬", tag: "Vocabulary",
    keys: g => D.VOCAB[g].map(([w]) => "vocab:" + w),
    gen(g, key) { const w = key.slice(6), list = D.VOCAB[g], [, def] = list.find(v => v[0] === w), wrong = sample(list.filter(v => v[0] !== w), 2), d = v => "d_" + D.slug(v);
      if (Store.box(key) >= 2) return { mode: "pick", q: `Which word means <b>${def}</b>?`, say: ["p_whichword", d(w)], stack: true, ans: w, choices: shuffle([w, ...wrong.map(v => v[0])]).map(x => ({ v: x, html: text(x), say: [W(x)] })), after: [W(w), d(w)] };
      return { mode: "pick", q: "What does it mean?", say: ["p_meaning", W(w)], vis: `<button class="bigword" data-say="${W(w)}">${w} 🔊</button>`, stack: true, ans: w, choices: shuffle([[w, def], ...wrong]).map(([x, m]) => ({ v: x, html: text(m), say: [d(x)] })), after: [W(w), d(w)] }; } };
  SK.same = { name: "Word Partners", ico: "🤝", tag: "Same meaning and opposites", size: 3,
    gen(g) { const opp = Math.random() < .5, set = []; for (const p of shuffle((opp ? D.OPPOSITE : D.SAME)[g].split(" ").map(s => s.split("-")))) if (set.length < 4 && !set.flat().some(w => p.includes(w))) set.push(p);
      return { mode: "pairs", q: opp ? "Match the <b>opposites</b>" : "Match words that mean the <b>same</b>", say: [opp ? "p_pairopp" : "p_pairsame"], items: set.map(([a, b]) => ({ key: "syn:" + a, a: text(a), b: text(b), say: [W(a), W(b)] })) }; } };
  SK.parts = { name: "Word Parts", ico: "🔬", tag: "Prefixes, suffixes and roots",
    keys: g => D.PARTS[g].flatMap(([p, , ex]) => ["part:" + p, ...ex.map(([w]) => `partw:${p}:${w}`)]),
    gen(g, key) { const [kind, p, w] = key.split(":"), list = D.PARTS[g], [, mean, ex] = list.find(x => x[0] === p), bare = p.replace("-", ""), mark = x => x.replace(bare, `<u>${bare}</u>`), clip = x => "wp_" + D.slug(x), m = x => "wm_" + D.slug(x);
      if (kind === "part") return { mode: "pick", q: `What does <b>${p}</b> mean?`, say: ["p_wordpart", W(ex[0][0]), W(ex[1][0])], vis: `<p class="reading">${ex.map(([x]) => mark(x)).join(" · ")}</p>`, stack: true, ans: mean,
        choices: shuffle([mean, ...sample(list.filter(x => x[0] !== p).map(x => x[1]), 2)]).map(x => ({ v: x, html: text(x), say: [clip(x)] })), after: [clip(mean), W(ex[0][0]), m(ex[0][0])] };
      const all = list.flatMap(x => x[2]), [, meaning] = ex.find(x => x[0] === w);
      return { mode: "pick", q: `Which word means <b>${meaning}</b>?`, say: ["p_whichword", m(w)], stack: true, ans: w, choices: shuffle([w, ...sample(all.filter(x => x[0] !== w && !ex.includes(x)), 2).map(x => x[0])]).map(x => ({ v: x, html: `<span class="wordy">${x}</span>`, say: [W(x)] })), after: [W(w), m(w)], help: `<p class="reading"><b>${p}</b> means <b>${mean}</b></p>` }; } };
  SK.gap = { name: "Context Clues", ico: "🔎", tag: "Working out words from a sentence",
    keys: g => D.GAPS[g].map((_, i) => `gap:${g}_${i}`),
    gen(g, key) { const id = key.slice(4), [s, ans, ...ds] = D.GAPS[g][+id.split("_")[1]];
      return { mode: "pick", q: "Which word fits?", say: ["p_fits"], vis: `<p class="reading">${s.replace("___", "<u>______</u>")}</p>`, stack: true, ans, choices: shuffle([ans, ...ds]).map(x => ({ v: x, html: text(x), say: [W(x)] })), after: ["gap_" + id] }; } };
  SK.stories = { name: "Story Time", ico: "📖", tag: "Reading and talking about stories", screen: "stories" };

  // Each planet's missions: a few games that belong together, then a mixed challenge that wins a space friend.
  const UNITS = {
    prek: [["Letters", "sounds", "trace", "letters"], ["Listen Up", "rhyme", "clap", "ispy"], ["Words and Books", "sort", "tricky", "stories"]],
    k: [["Letters and Sounds", "sounds", "trace", "ispy"], ["Sounds in Words", "sort", "boxes", "rhyme"], ["Read Words", "blend", "ladder", "match"], ["Read Books", "tricky", "sentence", "stories"]],
    g1: [["New Sounds", "sounds", "missing", "sort"], ["Read and Spell", "blend", "ladder", "boxes"], ["Read Books", "tricky", "sentence", "riddle", "stories"]],
    g2: [["Long Vowels", "sounds", "missing", "sort"], ["Read and Spell", "blend", "ladder", "build"], ["Read Books", "tricky", "sentence", "riddle", "stories"]],
    g3: [["Big Words", "blend", "build", "parts"], ["What Words Mean", "vocab", "same", "gap"], ["Read Books", "tricky", "riddle", "stories"]],
    g4: [["Big Words", "blend", "build", "parts"], ["What Words Mean", "vocab", "same", "gap"], ["Read Books", "stories"]],
    g5: [["Roots", "blend", "build", "parts"], ["What Words Mean", "vocab", "same", "gap"], ["Read Books", "stories"]]
  };
  // a practice item in words, for the grown-ups page
  const KIND = { snd: "sound", spy: "first sound", trace: "writing", abc: "letter", word: "reading", build: "spelling", tricky: "heart word", vocab: "meaning of", syn: "word partners", part: "word part", partw: "meaning of",
    rhyme: "rhymes for", clap: "beats in", boxes: "sounds in", miss: "spelling", ladder: "word ladders", sent: "building sentences", riddle: "riddles", gap: "context clues" };
  function label(k) { const v = k.split(":"), kind = v[0] === "r" ? v[1] : v[0]; return ["ladder", "sent", "riddle", "gap"].includes(kind) ? KIND[kind] : `${KIND[kind] || ""} “${v[v.length - 1]}”`.trim(); }
  // spoken prompts (p_<key>)
  const PROMPTS = { letter: "This is the letter", itsays: "It says", findit: "Find the letter that says", startswith: "Which one starts with", trace: "Follow the dot, and write the letter", pairletters: "Match the big and small letters.",
    poprhyme: "Pop everything that rhymes with", rhyme: "What rhymes with", beats: "Tap the drum for each beat in", popstart: "Pop everything that starts with", sortstart: "What does each one start with?", sortmiddle: "What sound is in the middle?",
    missing: "Which letters are missing?", boxes: "Tap a box for each sound in", spellnow: "Now spell it!", build: "Build the word", spell: "Spell the word", sentence: "Build this sentence.", which: "Read the word, and find its picture.",
    change: "Change", to: "to", newsound: "Now pick the new letter.", pairwords: "Match each word to its picture.", thisword: "This word is", findword: "Find the word", readfind: "Read the riddle. What am I?",
    meaning: "What does this word mean?", whichword: "Which word means", pairopp: "Match the opposites.", pairsame: "Match the words that mean the same.", wordpart: "Look at the word part they share. What does it mean?", fits: "Which word fits?" };
  // every word these games can say, for tools/export_list.js
  const spoken = () => [...words, ...Object.values(D.LADDERS).flat().flatMap(l => l.split(" ").map(s => D.parse(s).map(p => p.d).join(""))), ...[D.SAME, D.OPPOSITE].flatMap(o => Object.values(o).join(" ").split(/[ -]/)),
    ...Object.values(D.PARTS).flat().flatMap(p => p[2].map(x => x[0])), ...Object.values(D.GAPS).flat().flatMap(g => g.slice(1)), ...BEATS.map(b => b[0])];
  return { SK, UNITS, PROMPTS, label, spoken };
})();
