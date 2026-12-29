// The game around the questions: the flight path, rounds, stories, players and the grown-ups area.
(() => {
const { one, shuffle, range, esc, wait } = U, D = window.DATA, A = window.Audio2, St = window.Store, { W } = D;
const SUBJ = { reading: { ico: "📖", name: "Reading", P: window.READ }, math: { ico: "🔢", name: "Math", P: window.MATH }, geo: { ico: "🌍", name: "Geography", P: window.GEO } };
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)], app = $("#app");
const GRADE = id => D.GRADES.find(g => g.id === id), nextGrade = id => D.GRADES[D.GRADES.indexOf(GRADE(id)) + 1];
const gradeName = g => ({ prek: "Pre-K", k: "Kindergarten" })[g.id] || g.label + " grade";
const young = g => g === "prek" || g === "k";

// ---------- the flight path: planets, missions, stops ----------
// Each planet has a few missions; a mission is 1-4 games, then a mixed challenge that brings home a space friend.
// All the friends on a planet home = the next planet opens.
const FRIENDS = { reading: "🐨 🦔 🐿️ 🦜 🐢 🦩 🐇 🦦 🐻 🦚 🐮 🐯 🐑 🦋 🐌 🦆 🐘 🦒 🦓 🐆 🐊 🦢", math: "👾 👽 🐙 🦑 🦀 🐠 🐡 🐬 🐳 🦈 🐟 🦐 🐚 🦞 🐋 🦭 🐧 🦖 🦕 🐉 🐲 🛸", geo: "🐫 🦘 🐼 🦙 🦥 🐺 🦅 🦬 🐗 🦌 🐒 🦏 🦛 🦃" };
const units = (sub, g) => SUBJ[sub].P.UNITS[g];
function friend(sub, g, u) { const before = D.GRADES.slice(0, D.GRADES.indexOf(GRADE(g))).reduce((n, x) => n + units(sub, x.id).length, 0), list = FRIENDS[sub].split(" "); return list[(before + u) % list.length]; }
const home1 = (sub, g, u) => St.best(sub, g, "review" + (u + 1)) >= 2;                    // is this friend home?
const stops = (sub, g) => units(sub, g).flatMap(([, ...ids], u) => [...ids.map(id => ({ id, u })), { id: "review" + (u + 1), u, last: true }]);
const stopOpen = (sub, g, s) => s.last ? units(sub, g)[s.u].slice(1).every(id => St.lessonOpen(sub, g, id)) : St.lessonOpen(sub, g, s.id);
const nextStop = (sub, g) => stops(sub, g).find(s => stopOpen(sub, g, s) && (s.last ? !home1(sub, g, s.u) : !St.best(sub, g, s.id)));
const stopName = (sub, g, s) => s.last ? units(sub, g)[s.u][0] + " challenge" : SUBJ[sub].P.SK[s.id].name;

// ---------- screen pieces ----------
function toast(text, ms = 2800) { const t = document.createElement("div"); t.className = "toast"; t.textContent = text; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function confetti(n = 80) {
  const c = $("#fx"), x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ps = range(1, n).map(() => ({ x: c.width / 2, y: c.height * .4, vx: (Math.random() - .5) * 13, vy: -Math.random() * 12 - 4, r: Math.random() * 6 + 4, c: one(["#FFC83A", "#F59AC2", "#7AAEFF", "#72D394", "#fff"]), a: Math.random() * 6 })); let t = 0;
  (function draw() { x.clearRect(0, 0, c.width, c.height); if (++t > 80) return; for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vy += .45; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * .6); x.restore(); } requestAnimationFrame(draw); })();
}
// A big moment, full screen. Tap (or wait) to go on.
function celebrate({ pic, title, sub = "", clip, kind = "" }) {
  return new Promise(res => {
    const el = document.createElement("div"); el.className = "celebrate " + kind; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", title);
    el.innerHTML = `<div class="rays"></div><div class="cbox"><div class="cpic">${pic}</div><h2>${title}</h2><p>${sub}</p><span class="btn yes big">▶</span></div>`;
    document.body.appendChild(el); confetti(150); A.fx("win"); A.play(clip);
    let over = false; const close = () => { if (over) return; over = true; el.remove(); res(); };
    setTimeout(() => { el.onclick = close; }, 500); setTimeout(close, 7000);
  });
}
const orb = g => `<span class="orb" style="background:${g.orb}"></span>`;
const starRow = n => `<span class="stars" aria-label="${n} of 3 stars">${range(1, 3).map(i => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;
// top of a page that isn't a game
function page(title, inner) { app.className = "app"; app.innerHTML = `<div class="bar"><button class="back" id="back" aria-label="Back to the map">←</button><h1>${title}</h1></div>${inner}`; $("#back").onclick = () => go(""); }

// ---------- router ----------
const SCREENS = {}; let nav = 0;
function go(hash) { if (location.hash.slice(1) === hash) route(); else location.hash = hash; }
function route() {
  A.stop(); document.onkeydown = null; nav++; R = null;
  const [name, ...rest] = location.hash.slice(1).split("-");
  if (!St.kid()) SCREENS.newkid(); else (SCREENS[name] || SCREENS.home)(...rest);
  scrollTo(0, 0);
}

// ---------- the map (home) ----------
let shownUnit = null;   // the mission a child opened by tapping it
SCREENS.home = () => {
  const S = St.S, sub = S.subject, g = S.grade[sub], next = nextStop(sub, g), list = units(sub, g), flown = St.today().rounds.length;
  const open = shownUnit && shownUnit[0] === sub + g ? shownUnit[1] : next ? next.u : list.length - 1;
  const stop = s => {
    const best = St.best(sub, g, s.id), ok = stopOpen(sub, g, s), isNext = next && next.id === s.id, won = s.last && home1(sub, g, s.u), sk = SUBJ[sub].P.SK[s.id];
    return `<button class="stop ${s.last ? "challenge" : ""} ${best ? "played" : ""} ${isNext ? "next" : ""} ${ok ? "" : "locked"} ${won ? "won" : ""}" data-id="${s.id}" aria-label="${esc(stopName(sub, g, s))}">
      ${isNext ? `<span class="here">${esc(St.kid().ava)}</span>` : ""}<span class="pad3">${!ok ? "🔒" : s.last ? `<span class="helmet">${friend(sub, g, s.u)}</span>` : sk.ico}</span><b>${s.last ? (won ? "Home!" : "Bring me home!") : sk.name}</b>${starRow(best)}</button>`;
  };
  app.className = "app home";
  app.innerHTML = `
    <div class="bar"><button class="who" id="who" aria-label="Player: ${esc(St.kid().name)}. Change player"><span>${esc(St.kid().ava)}</span><b>${esc(St.kid().name)}</b></button>
      <button class="flight" id="flight" aria-label="${flown} of ${St.FLIGHTS} rounds flown today">${flown >= St.FLIGHTS ? "🌟" : "🚀"}${range(1, St.FLIGHTS).map(i => `<i class="${i <= flown ? "on" : ""}"></i>`).join("")}</button>
      <button class="grown" id="grown" aria-label="Grown-ups">👪</button></div>
    <div class="subjects" role="tablist">${St.SUBJECTS.map(x => `<button role="tab" data-s="${x}" aria-selected="${x === sub}"><span>${SUBJ[x].ico}</span>${SUBJ[x].name}</button>`).join("")}</div>
    <div class="planets" role="group" aria-label="Planets">${D.GRADES.map(x => `<button class="planet ${St.anyLesson(sub, x.id) ? "" : "locked"}" data-g="${x.id}" aria-pressed="${x.id === g}" aria-label="${x.planet}, ${gradeName(x)}">${orb(x)}<b>${x.label}</b></button>`).join("")}</div>
    <div class="missions">${list.map(([name], u) => { const row = stops(sub, g).filter(s => s.u === u), won = home1(sub, g, u);
      return `<section class="mission ${u === open ? "open" : ""}"><button class="mhead" data-u="${u}" aria-expanded="${u === open}"><span class="num">${u + 1}</span><b>${name}</b><span class="mini">${row.filter(s => !s.last).map(s => `<i class="${St.best(sub, g, s.id) ? "on" : ""}"></i>`).join("")}</span><span class="face ${won ? "" : "away"}">${friend(sub, g, u)}</span></button>
        ${u === open ? `<div class="path n${row.length}">${row.map(stop).join("")}</div>` : ""}</section>`; }).join("")}</div>
    ${nextGrade(g) && !St.isOpen(sub, nextGrade(g).id) ? `<p class="goal">Bring home ${list.map((_, u) => `<span class="${home1(sub, g, u) ? "" : "away"}">${friend(sub, g, u)}</span>`).join("")} to open ${nextGrade(g).planet}!</p>` : ""}`;
  all(".subjects button").forEach(b => b.onclick = () => { St.go(b.dataset.s); shownUnit = null; SCREENS.home(); A.play("lbl_" + D.slug(SUBJ[b.dataset.s].name)); });
  all(".planet").forEach(b => b.onclick = () => { const x = b.dataset.g; if (!St.anyLesson(sub, x)) return toast(`Bring home every friend on the planet before it to fly here.`); St.go(sub, x); shownUnit = null; SCREENS.home(); });
  all(".mhead").forEach(b => b.onclick = () => { shownUnit = [sub + g, +b.dataset.u]; SCREENS.home(); });
  all(".stop").forEach(b => b.onclick = () => b.classList.contains("locked") ? toast("This one is locked. A grown-up can open it.") : go(b.dataset.id === "stories" ? "stories" : `play-${sub}-${b.dataset.id}`));
  $("#who").onclick = () => go("kids"); $("#grown").onclick = () => go("grownups");
  $("#flight").onclick = () => toast(flown >= St.FLIGHTS ? "You flew today's mission! Play more if you like." : `Fly ${St.FLIGHTS} rounds today to launch the rocket!`);
};

// ---------- rounds ----------
// R is the round being played: { sub, g, id, total, n (questions finished), got: [score 0-1 for each], next() -> {key, p} or null, redo }
let R = null;
const NO_CHALLENGE = ["stories", "race", "trace", "tracenum"];   // too long or not scored, so left out of the mixed challenge
SCREENS.play = (sub, id) => {
  if (!SUBJ[sub]) return go("");
  const P = SUBJ[sub].P, g = St.S.grade[sub], usual = young(g) ? 6 : 8, used = new Set(), m = /^review(\d+)$/.exec(id); St.go(sub);
  // the next question for a game: the best item to practice now, never the same one twice in a round
  const draw = id => { const sk = P.SK[id], keys = sk.keys && sk.keys(g); if (sk.plan) return { id, key: sk.plan(g)[0] };
    if (!keys) return { id }; const fresh = keys.filter(k => !used.has(k)), key = St.pick(fresh.length ? fresh : keys); used.add(key); return { id, key }; };
  R = { sub, g, id, n: 0, got: [], redo: [], low: 0, total: usual };
  if (m) {   // the challenge: one question at a time from different games, mostly this mission's, some from earlier ones
    const u = +m[1] - 1, list = units(sub, g); if (!list[u]) return go("");
    const games = us => us.flatMap(x => x.slice(1)).filter(x => !NO_CHALLENGE.includes(x)), before = games(list.slice(0, u)); let mine = games([list[u]]), bag = [];
    if (!mine.length) mine = before;
    R.unit = u; R.next = () => { if (before.length && Math.random() < .3) return draw(one(before)); if (!bag.length) bag = shuffle(mine); return draw(bag.pop()); };
  } else {
    const sk = P.SK[id]; if (!sk || sk.screen) return go("");
    const plan = sk.plan && sk.plan(g).map(key => ({ id, key })); R.total = plan ? plan.length : sk.size || Math.min(usual, sk.keys && sk.keys(g) ? sk.keys(g).length : usual);
    R.next = plan ? () => plan.shift() : () => draw(id);
  }
  question();
};
const starsFor = got => { const p = got.reduce((a, b) => a + b, 0) / got.length; return p >= .9 ? 3 : p >= .7 ? 2 : 1; };   // finishing always earns one
// The rocket flies along the top of the screen as questions are finished
const goal = () => R.unit !== undefined ? `<span class="helmet">${friend(R.sub, R.g, R.unit)}</span>` : "🏁";
const track = () => `<div class="track1" role="progressbar" aria-valuemin="0" aria-valuemax="${R.total}" aria-valuenow="${R.n}" aria-label="Question ${Math.min(R.n + 1, R.total)} of ${R.total}"><i style="width:${R.n / R.total * 100}%"></i><span class="ship1" style="left:${R.n / R.total * 100}%">🚀</span><span class="end">${goal()}</span></div>`;
function frame(inner) { app.className = "app playing"; app.innerHTML = `<div class="bar"><button class="back" id="back" aria-label="Back to the map">←</button>${track()}</div><section class="card">${inner}</section>`; $("#back").onclick = () => go(""); }

function question() {
  let q;
  if (R.n < R.total) { q = R.next(); q.i = R.n; } else if (R.redo.length) q = { ...R.redo.shift(), again: true }; else return results();
  const sk = q.id && SUBJ[R.sub].P.SK[q.id], p = q.p || sk.gen(R.g, q.key);
  if (p.teach && q.key && !St.seen(q.key)) teach(p.teach, () => play(q, p)); else play(q, p);
}
// Something new is shown and said first ("This is the letter b. It says /b/, like ball"), then practiced straight away.
async function teach(t, then) {
  const my = nav; let over = false; const on = () => { if (over || my !== nav) return; over = true; then(); };
  frame(`<p class="new">New!</p><div class="teach">${t.html}</div><div class="foot"><button class="speak" id="again" aria-label="Hear it again">🔊</button><button class="btn yes big" id="on">▶</button></div>`);
  $("#on").onclick = on; $("#again").onclick = () => A.play(t.say, 160);
  const heard = await A.play(t.say, 160); if (heard) { await wait(700); on(); }
}
// Praise names what the child did, not how clever they are
const CHEER = ["p_gotit", "p_yes", "p_nice", "p_careful", "p_worked"], AFTER_MISS = ["p_kepttrying", "p_figured", "p_worked"];

function play(q, p) {
  const my = nav, alive = () => my === nav, mode = p.mode || (p.pad ? "pad" : "pick"); let misses = 0, part = 0, shown = false, over = false;
  // two hard questions in a row: the next one has fewer choices
  if (R.low >= 2 && mode === "pick" && p.choices.length > 2) { const w = one(p.choices.filter(c => c.v !== p.ans)); p.choices = p.choices.filter(c => c.v === p.ans || c === w); }
  p.parts = p.parts || { pop: (p.items || []).filter(x => x.ok).length, sort: (p.items || []).length, pairs: (p.items || []).length, order: (p.slots || []).length, ladder: 2 }[mode] || 1;
  frame(`<div class="ask"><button class="speak" id="hear" aria-label="Hear it again">🔊</button><p class="${p.story ? "q story" : "q"}">${p.q}</p></div><div class="stage m-${mode}" id="stage"></div>${p.help ? `<div class="help" id="help" hidden>${p.help}</div>` : ""}<div class="foot"><button class="btn" id="show" hidden>💡 Show me</button></div>`);
  const stage = $("#stage"), help = $("#help"), show = $("#show");
  function reveal() {
    if (over || shown) return; shown = true; show.hidden = true;
    if (ctl.show()) { const b = document.createElement("button"); b.className = "btn yes big"; b.textContent = "Next ▶"; b.onclick = () => finish(false); $(".foot").appendChild(b); A.play(p.after || []); }
  }
  const api = {
    play: (clips, gap = 140) => A.play(clips, gap), fx: A.fx, alive, mark: St.mark,
    step() { part = 0; if (p.parts > 1) shown = false; },
    miss(node, clips, last) {
      misses++; part++; if (node) { node.classList.remove("wiggle"); void node.getBoundingClientRect(); node.classList.add("wiggle"); }
      if (help) help.hidden = false; if (!shown) show.hidden = false; A.fx("no");
      const tell = last || part >= 2; if (tell && !shown) { reveal(); if (!$(".foot .yes")) A.play([...clips, "p_hereitis"], 140); } else A.play([...clips, "p_notquite"], 140);
    },
    done: () => finish(true)
  };
  const ctl = window.MODES[mode](stage, p, api);
  // anything marked data-say speaks when it's tapped (letters in a word, a sentence)
  $(".card").addEventListener("click", async e => { const b = e.target.closest("[data-say]"); if (b) { b.classList.add("lit"); await A.play(b.dataset.say); b.classList.remove("lit"); } });
  const say = async () => {
    let ok = await A.play(p.say, 140); if (!alive() || !ok) return; if (ctl.start) ctl.start();
    if (p.name && ctl.tour) for (const [b, clips] of ctl.tour) { if (!ok || over || !alive()) break; b.classList.add("lit"); ok = await A.play(clips); b.classList.remove("lit"); }
  };
  $("#hear").onclick = say; show.onclick = reveal; say();
  A.preload([...(p.after || []), ...(p.choices || []).flatMap(c => c.say || [])]);
  setTimeout(() => { if (alive() && !over && !shown && show.isConnected) show.hidden = false; }, 20000);

  async function finish(solved) {
    if (over) return; over = true; show.hidden = true;
    const score = !solved || (shown && p.parts === 1) ? 0 : Math.max(0, 1 - misses / p.parts), good = score >= .75;
    if (q.key && mode !== "pairs") St.mark(q.key, good);
    if (q.again) { if (good) R.got[q.i] = 1; }           // got it the second time around: that counts
    else { R.got[q.i] = score; R.n++; R.low = good ? 0 : R.low + 1; if (score < .5 && q.key && R.redo.length < 2 && R.total > 1) R.redo.push(q); }
    if (solved) {
      A.fx("yes"); stage.classList.add("solved"); $(".track1").outerHTML = track();
      const cheer = misses ? one(AFTER_MISS) : R.n % 3 === 0 ? one(CHEER) : null;
      const after = p.after || [];   // a fact known straight away: just the answer ("fourteen"); after a miss, all of it
      await A.play([...(misses ? after : after.slice(after.lastIndexOf("m_equals") + 1)), cheer], 120); await wait(350);
    }
    if (alive()) question();
  }
}

async function results() {
  const { sub, g, id, unit } = R, my = nav, stars = R.story ? Math.min(3, D.STORIES.filter(s => s.level === g && St.S.stories[s.id]).length) || 1 : starsFor(R.got), first = unit !== undefined && !home1(sub, g, unit), story = R.story;
  St.setBest(sub, g, id, stars);
  const name = unit === undefined ? SUBJ[sub].P.SK[id].name : units(sub, g)[unit][0] + " challenge", flown = St.logRound({ sub, g, act: id, name, stars });
  if (first && stars >= 2) {
    await celebrate({ kind: "friend", pic: `<span class="helmet">${friend(sub, g, unit)}</span>`, title: "You brought a friend home!", clip: "p_friend" });
    const up = nextGrade(g);
    if (up && units(sub, g).every((_, u) => home1(sub, g, u)) && St.unlock(sub, up.id)) { await celebrate({ kind: "planet", pic: orb(up), title: `${up.planet} is open!`, sub: `${SUBJ[sub].name} · ${gradeName(up)}`, clip: "p_levelup" }); if (my === nav) { St.go(sub, up.id); return go(""); } }
  }
  if (flown === St.FLIGHTS && my === nav) await celebrate({ kind: "launch", pic: "🚀", title: "Blast off!", sub: "You flew today's mission. A great place to stop, or keep exploring!", clip: "p_mission" });
  if (my !== nav) return;
  shownUnit = null; const n = nextStop(sub, g), again = story ? "story-" + story.id : `play-${sub}-${id}`;
  app.className = "app"; app.innerHTML = `<section class="card results"><p class="q">${esc(story ? story.title : name)}</p>
    <div class="bigstars" aria-label="${stars} of 3 stars">${range(1, 3).map(i => `<span class="${i <= stars ? "on" : ""}" style="animation-delay:${i * .3}s">★</span>`).join("")}</div>
    <p class="score">${unit !== undefined && stars < 2 ? "So close! Try again to bring your friend home." : story ? `You have read this book ${story.times} ${story.times === 1 ? "time" : "times"}.` : stars === 3 ? "You did it!" : "Every round makes you stronger."}</p>
    ${story ? `<div class="talk"><b>👪 Talk about it together</b><p>${story.talk}</p></div>` : ""}
    ${n ? `<button class="btn yes big wide" id="next">${n.last ? friend(sub, g, n.u) : SUBJ[sub].P.SK[n.id].ico} ${esc(n.last ? "Bring me home!" : stopName(sub, g, n))} ▶</button>` : ""}
    <div class="foot"><button class="btn big" id="again">↻ Again</button><button class="btn big" id="map">🗺️ Map</button></div></section>`;
  if (stars === 3) confetti(); A.fx("win"); A.play(stars === 3 ? "p_round3" : unit !== undefined && stars < 2 ? "p_soclose" : "p_round");
  $("#again").onclick = () => go(again); $("#map").onclick = () => go(""); if (n) $("#next").onclick = () => go(n.id === "stories" ? "stories" : `play-${sub}-${n.id}`);
}

// ---------- stories ----------
// Read the pages, answer two questions, put the story back in order, then talk about it with a grown-up.
const TALK = ["What was your favorite part? Why?", "What happened first? And then what?", "How do you think someone in the story felt? How can you tell?", "What do you think happens next?", "Has something like this ever happened to you?", "What would you have done?", "What was something new you found out?"];
SCREENS.stories = () => {
  const mine = St.S.grade.reading, open = g => St.lessonOpen("reading", g, "stories"), shelves = [mine, ...D.GRADES.map(g => g.id).filter(g => g !== mine && open(g))].filter(open); St.go("reading");
  page("Story Time", shelves.map(g => `<h2 class="shelfname">${orb(GRADE(g))} ${GRADE(g).planet}</h2><div class="shelf">${D.STORIES.filter(s => s.level === g).map(s => { const read = (St.S.stories[s.id] || {}).times || 0;
    return `<button class="book" data-id="${s.id}" style="--c:${GRADE(g).color}"><span>${s.cover}</span><b>${esc(s.title)}</b>${read ? `<small>📖 × ${read}</small>` : ""}</button>`; }).join("")}</div>`).join(""));
  all(".book").forEach(b => b.onclick = () => go("story-" + b.dataset.id));
};
SCREENS.story = id => {
  const st = D.STORIES.find(s => s.id === id); if (!st) return go("stories");
  const helped = new Set(), tricky = new Set(Object.values(D.TRICKY).flat().map(w => w.toLowerCase())), bare = w => w.replace(/[^A-Za-z']/g, "").replace(/^'|'$/g, "");
  const say = i => `sent_${id}_${i}`; St.go("reading");
  function leaf(i) {
    if (i === st.pages.length) return quiz();
    const [text, pic] = st.pages[i], words = text.split(/\s+/);
    app.className = "app playing"; app.innerHTML = `<div class="bar"><button class="back" id="back" aria-label="Close the book">←</button><div class="pips">${st.pages.map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div></div>
      <section class="card book1"><div class="illus" aria-hidden="true">${pic}</div><p class="text ${D.GRADES.indexOf(GRADE(st.level)) > 3 ? "small" : ""}">${words.map(w => `<button data-w="${esc(bare(w))}" class="${tricky.has(bare(w).toLowerCase()) ? "heartw" : ""}">${esc(w)}</button>`).join(" ")}</p>
      <div class="foot"><button class="btn big" id="prev" ${i ? "" : "disabled"} aria-label="Page back">◀</button><button class="speak" id="read" aria-label="Read it to me">🔊</button><button class="btn yes big" id="next" aria-label="Next page">▶</button></div></section>`;
    const title = i ? [] : ["title_" + id], ws = all(".text button"); A.play(st.level === "prek" ? [...title, say(i)] : title, 300); A.preload([say(i), ...words.map(w => W(bare(w)))]);
    ws.forEach(b => b.onclick = async () => { ws.forEach(x => x.classList.toggle("lit", x === b)); helped.add(b.dataset.w.toLowerCase()); await A.play(W(b.dataset.w)); b.classList.remove("lit"); });
    $("#back").onclick = () => go("stories"); $("#read").onclick = () => A.play(say(i)); $("#prev").onclick = () => leaf(i - 1); $("#next").onclick = () => { A.fx("page"); leaf(i + 1); };
  }
  function quiz() {
    const ask = ([q, list], k) => ({ mode: "pick", q: esc(q), say: [`q${k}_${id}`], ans: "0", stack: list.some(a => a[0].includes(" ")), name: young(st.level),
      choices: shuffle(list.map(([t, pic], i) => ({ v: String(i), html: list.some(a => a[0].includes(" ")) || !young(st.level) ? `<span class="emo">${pic}</span><span class="wordy">${esc(t)}</span>` : `<span class="emo">${pic}</span>`, say: [`a${k}_${id}_${i}`] }))), after: [`a${k}_${id}_0`] });
    const list = st.q.map(ask), order = [0, 2, 5];
    if (st.retell) list.push({ mode: "order", words: true, q: "Put the story in order", say: ["p_storyorder"], slots: order.map(i => ({ t: String(i), cls: "scene2" })), tray: shuffle(order).map(i => ({ t: String(i), html: `<span class="emo">${st.pages[i][1]}</span> ${esc(st.pages[i][0])}`, cls: "scene2", say: [say(i)] })) });
    helped.forEach(w => { if (D.READING[st.level].words.some(x => x.w === w)) St.mark("word:" + w, false); });   // words they needed come back sooner
    const times = St.storyRead(id);
    R = { sub: "reading", g: st.level, id: "stories", total: list.length, n: 0, got: [], redo: [], low: 0, story: { id, title: st.title, times, talk: TALK[(times + id.length) % TALK.length] }, next: () => ({ p: list.shift() }) };
    question();
  }
  leaf(0);
};

// ---------- players ----------
const AVAS = ["🚀", "🦊", "🐼", "🦄", "🐸", "🦁", "🐙", "🦖", "🐧", "🐝", "🌟", "🐬"];
SCREENS.kids = () => {
  page("Who's flying?", `<div class="kidlist">${St.kids().map(k => `<button class="kidcard ${k.id === St.kid().id ? "on" : ""}" data-k="${k.id}"><span>${esc(k.ava)}</span><b>${esc(k.name)}</b></button>`).join("")}<button class="kidcard add" id="add"><span>＋</span><b>Add a child</b></button></div>`);
  all("[data-k]").forEach(b => b.onclick = () => { St.switchKid(b.dataset.k); shownUnit = null; go(""); }); $("#add").onclick = () => go("newkid");
};
SCREENS.newkid = () => {
  const first = !St.kid(), start = { reading: "prek", math: "prek", geo: "prek" }; let ava = AVAS.find(a => !St.kids().some(k => k.ava === a)) || AVAS[0];
  const row = sub => `<div class="levels" data-sub="${sub}">${D.GRADES.map(g => `<button data-g="${g.id}" aria-pressed="${g.id === "prek"}">${g.label}</button>`).join("")}</div>`;
  page(first ? "Sound Rocket" : "Add a child", `<div class="panel setup">${first ? `<p>Reading, math and geography from Pre-K to 5th grade. Each child gets their own flight path, saved on this device.</p>` : ""}
    <label for="nm"><b>Child's name</b></label><input id="nm" maxlength="20" autocomplete="off">
    <b>Pick a pilot</b><div class="avas">${AVAS.map(a => `<button data-a="${a}" aria-pressed="${a === ava}">${a}</button>`).join("")}</div>
    <b>Grade</b>${row("all")}<details><summary>Choose a grade for each subject</summary>${St.SUBJECTS.map(s => `<p>${SUBJ[s].ico} ${SUBJ[s].name}</p>${row(s)}`).join("")}</details>
    <button class="btn yes big" id="fly">Let's fly! 🚀</button>${first ? `<label class="btn">Restore a backup<input type="file" id="restore" accept=".json,application/json" hidden></label>` : ""}</div>`);
  if (first) $("#back").remove();
  const press = (box, g) => box.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x.dataset.g === g));
  all(".levels button").forEach(b => b.onclick = () => { const g = b.dataset.g, sub = b.parentElement.dataset.sub; press(b.parentElement, g);
    if (sub !== "all") start[sub] = g; else St.SUBJECTS.forEach(s => { start[s] = g; press($(`[data-sub="${s}"]`), g); }); });
  all(".avas button").forEach(b => b.onclick = () => { ava = b.dataset.a; all(".avas button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  $("#fly").onclick = () => { const name = $("#nm").value.trim(); if (!name) { $("#nm").focus(); return $("#nm").classList.add("bad"); } St.addKid(name, ava, start); go(first ? "howto" : ""); };
  if (first) $("#restore").onchange = e => restore(e.target.files[0]);
};
function restore(f) { if (f) f.text().then(t => { St.importKid(t); toast("Progress restored!"); go(""); }).catch(() => toast("That file isn't a Sound Rocket backup.")); }
SCREENS.howto = () => {
  page("How to play", `<div class="panel howto">${[["👆", "Tap the stop where your pilot is.", "It's always the best one to play next, but any stop is fine."], ["⭐", "Finish the round.", "Every finished round earns a star, and careful playing earns up to three. Missed questions come back for another try."],
    ["🐨", "Bring your friends home.", "The last stop of each mission mixes everything up. Get two stars there and a space friend comes home."], ["🪐", "Fly to the next planet.", "It opens when every friend on this one is home."]].map(([i, h, t]) => `<div><span>${i}</span><p><b>${h}</b><br>${t}</p></div>`).join("")}<button class="btn yes big" id="fly">Let's fly! 🚀</button></div>`);
  $("#fly").onclick = () => go("");
};

// ---------- grown-ups ----------
const pickAt = { sub: "reading", g: "k" };   // the lesson list's selection
SCREENS.grownups = (tab = "week") => {
  const S = St.S, kid = St.kid(), name = esc(kid.name), T = {};
  T.week = () => {
    const days = range(0, 13).map(i => { const d = new Date(); d.setDate(d.getDate() - 13 + i); return [d, S.days[St.dayKey(d)] || {}]; }), week = days.slice(7).map(d => d[1]), sum = f => week.reduce((a, d) => a + (f(d) || 0), 0);
    const rounds = week.flatMap(d => d.rounds || []), tries = sum(d => d.tries), top = Math.max(St.FLIGHTS + 1, ...days.map(([, d]) => (d.rounds || []).length));
    const subOf = k => k.startsWith("m:") ? "math" : k.startsWith("g:") ? "geo" : "reading";
    const weak = Object.entries(S.items).filter(([, v]) => v.seen >= 3 && v.right / v.seen < .6).sort((a, b) => a[1].right / a[1].seen - b[1].right / b[1].seen).slice(0, 8).map(([k]) => SUBJ[subOf(k)].ico + " " + SUBJ[subOf(k)].P.label(k));
    const done = new Map(); rounds.forEach(r => { const k = r.sub + r.g + r.act; if (!done.has(k) || done.get(k).stars < r.stars) done.set(k, r); });
    const sounds = [...D.LETTERS, ...D.TEAMS, ...D.LONG], level = s => { const b = Math.max(St.box("snd:" + s), St.box("spy:" + s)); return b >= 3 ? "m" : b >= 1 ? "l2" : b >= 0 ? "l1" : ""; };
    return `<div class="panel"><h3>${esc(kid.ava)} ${name}'s week</h3><div class="stats">${[[Math.round(sum(d => d.secs) / 60), "minutes"], [rounds.length, "rounds"], [tries ? Math.round(sum(d => d.right) / tries * 100) + "%" : "–", "right first time"], [week.filter(d => d.secs > 30).length + "/7", "days played"]].map(([a, b]) => `<div><b>${a}</b><small>${b}</small></div>`).join("")}</div>
      <div class="chart" role="img" aria-label="Rounds each day for two weeks">${days.map(([d, v]) => { const n = (v.rounds || []).length; return `<div><span>${n || ""}</span><i class="${n >= St.FLIGHTS ? "full" : ""}" style="height:${n / top * 90}px"></i><small>${"SMTWTFS"[d.getDay()]}</small></div>`; }).join("")}</div><p>Green days reached ${St.FLIGHTS} rounds, about 10 minutes. That's plenty.</p></div>
      <div class="panel"><h3>Working on</h3>${weak.length ? `<div class="chips">${weak.map(w => `<span>${esc(w)}</span>`).join("")}</div><p>These come back more often until they stick.</p>` : `<p>Nothing is stuck right now. 👍</p>`}
        <h3>Played this week</h3>${done.size ? `<div class="chips">${[...done.values()].map(r => `<span>${SUBJ[r.sub].ico} ${esc(r.name)} · ${GRADE(r.g).label} ${"★".repeat(r.stars)}</span>`).join("")}</div>` : `<p>No rounds yet this week.</p>`}</div>
      <div class="panel"><h3>Planets</h3>${St.SUBJECTS.map(sub => `<p><b>${SUBJ[sub].ico} ${SUBJ[sub].name}</b></p>${D.GRADES.filter(g => St.isOpen(sub, g.id)).map(g => { const n = units(sub, g.id).filter((_, u) => home1(sub, g.id, u)).length, of = units(sub, g.id).length; return `<div class="meterrow"><span>${gradeName(g)}</span><div class="meter"><i style="width:${n / of * 100}%;background:${g.color}"></i></div><span>${n}/${of}</span></div>`; }).join("")}`).join("")}</div>
      <details class="panel"><summary>Letters and sounds</summary><div class="soundgrid">${sounds.map(s => `<span class="${level(s)}">${D.SOUNDS[s][0]}</span>`).join("")}</div><p>Yellow: learning. Green: knows it.</p></details>`;
  };
  T.settings = () => `<div class="panel"><h3>Grades</h3><p>Move ${name} to any grade. The grades before it open too.</p>${St.SUBJECTS.map(sub => `<p><b>${SUBJ[sub].ico} ${SUBJ[sub].name}</b></p><div class="levels">${D.GRADES.map(g => `<button data-act="grade:${sub}:${g.id}" aria-pressed="${g.id === S.grade[sub]}">${g.label}</button>`).join("")}</div>`).join("")}</div>
    <div class="panel" id="lessons"><h3>Open one game</h3><p>Open a single game without opening its whole planet.</p>
      <div class="levels">${St.SUBJECTS.map(x => `<button data-act="see:sub:${x}" aria-pressed="${x === pickAt.sub}">${SUBJ[x].ico} ${SUBJ[x].name}</button>`).join("")}</div><div class="levels">${D.GRADES.map(g => `<button data-act="see:g:${g.id}" aria-pressed="${g.id === pickAt.g}">${g.label}</button>`).join("")}</div>
      ${units(pickAt.sub, pickAt.g).flatMap(u => u.slice(1)).map(id => { const sk = SUBJ[pickAt.sub].P.SK[id], on = St.lessonOpen(pickAt.sub, pickAt.g, id); return `<div class="lesson"><span>${sk.ico} <b>${esc(sk.name)}</b><small>${esc(sk.tag)}</small></span>${St.isOpen(pickAt.sub, pickAt.g) ? "<small>Open</small>" : `<button class="btn ${on ? "" : "yes"}" data-act="lesson:${id}:${on ? "" : 1}">${on ? "Lock" : "Open"}</button>`}</div>`; }).join("")}</div>
    <div class="panel"><h3>Backup</h3><p>Progress is saved on this device only. Back it up to move ${name} to another phone or tablet.</p><div class="foot"><button class="btn" id="backup">Back up</button><label class="btn">Restore<input type="file" id="restore" accept=".json,application/json" hidden></label></div></div>
    <div class="panel"><h3>${name}</h3><div class="foot"><button class="btn" id="rename">Rename</button><button class="btn warn" data-act="reset">Start over</button><button class="btn warn" data-act="remove">Remove</button></div></div>`;
  T.help = () => `<div class="panel"><h3>Playing well together</h3><ul>
      <li><b>Short and often.</b> Three rounds, about 10 minutes, most days works better than one long day.</li>
      <li><b>Play next to them.</b> Ask "How did you know?" Children learn much more from a game when someone talks about it with them.</li>
      <li><b>Praise what they did,</b> not how clever they are: "You kept trying" beats "You're so smart."</li>
      <li><b>Let them miss.</b> A wrong tap explains itself, two misses show the answer, and missed questions come back at the end of the round and again on later days.</li>
      <li><b>Reread stories.</b> The second and third reading is where reading gets smooth.</li></ul><button class="btn" id="howto">How to play</button></div>
    <div class="panel"><h3>What each planet teaches</h3>${D.GRADES.map(g => `<details><summary>${gradeName(g)} · ${g.planet}</summary>${St.SUBJECTS.map(sub => `<p>${SUBJ[sub].ico} ${units(sub, g.id).map(([n, ...ids]) => `<b>${n}:</b> ${ids.map(id => SUBJ[sub].P.SK[id].tag.toLowerCase()).join("; ")}`).join(". ")}.</p>`).join("")}</details>`).join("")}</div>
    <div class="panel"><h3>Sound check</h3><p>No sound? Turn the volume up and tap both. If you hear neither, share the line below.</p><div class="foot"><button class="btn" id="snd1">Test 1</button><button class="btn" id="snd2">Test 2</button></div><p id="info"></p></div>
    <div class="panel"><h3>Share</h3><p>Each family's progress stays on their own device. On an iPhone or iPad, Share → Add to Home Screen opens it like an app.</p><button class="btn yes" id="share">Share Sound Rocket</button></div>`;
  if (!T[tab]) tab = "week";
  const locked = St.SUBJECTS.some(x => D.GRADES.some(g => !St.isOpen(x, g.id)));
  page("Grown-ups", `${locked ? `<button class="btn yes big" id="unlock">🔓 Unlock everything for ${name}</button>` : ""}<div class="subjects tabs" role="tablist">${[["week", "📊", "This week"], ["settings", "⚙️", "Settings"], ["help", "💡", "Help"]].map(([id, i, t]) => `<button role="tab" data-tab="${id}" aria-selected="${id === tab}"><span>${i}</span>${t}</button>`).join("")}</div>${T[tab]()}`);
  const on = (s, f) => { const e = $(s); if (e) e.onclick = f; }, redraw = () => { const y = scrollY; SCREENS.grownups(tab); scrollTo(0, y); };
  all("[data-tab]").forEach(b => b.onclick = () => SCREENS.grownups(b.dataset.tab));
  on("#unlock", () => { St.SUBJECTS.forEach(x => D.GRADES.forEach(g => St.unlock(x, g.id))); toast(`Everything is open for ${kid.name} 🔓`); redraw(); });
  on("#howto", () => go("howto"));
  on("#rename", () => { const n = (prompt("Child's name", kid.name) || "").trim().slice(0, 20); if (n) { St.renameKid(n); redraw(); } });
  on("#backup", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([St.exportKid()], { type: "application/json" })); a.download = `sound-rocket-${D.slug(kid.name) || "player"}-${St.dayKey()}.json`; a.click(); });
  if ($("#restore")) $("#restore").onchange = e => restore(e.target.files[0]);
  const info = () => { const i = A.info(); $("#info").textContent = `${i.state}, ${i.rate} Hz, ${i.path || "nothing played yet"}${i.ios ? ", iPhone/iPad" : ""}${i.error ? ", problem: " + i.error : ""}`; };
  on("#snd1", async () => { await A.playWebAudio("p_gotit"); info(); }); on("#snd2", async () => { await A.playElement("p_gotit"); info(); });
  on("#share", async () => { const url = location.origin + location.pathname;
    try { if (navigator.share) return await navigator.share({ title: "Sound Rocket", text: "A free reading, math and geography game for kids, Pre-K to 5th grade.", url }); await navigator.clipboard.writeText(url); toast("Link copied"); } catch (e) { if (e.name !== "AbortError") prompt("Copy this link", url); } });
  all("[data-act]").forEach(b => b.onclick = () => {
    const [act, a, c] = b.dataset.act.split(":");
    if (act === "grade") { D.GRADES.slice(0, D.GRADES.indexOf(GRADE(c)) + 1).forEach(g => St.unlock(a, g.id)); const was = S.subject; St.go(a, c); St.go(was); toast(`${SUBJ[a].name}: ${gradeName(GRADE(c))}`); }
    if (act === "see") pickAt[a] = c;
    if (act === "lesson") { St.setLesson(pickAt.sub, pickAt.g, a, !!c); if (c) { St.go(pickAt.sub, pickAt.g); toast("Open! It's on the map now."); } }
    if (act === "reset") { if (!confirm(`Start ${kid.name} over? Stars and progress are cleared; grades stay.`)) return; St.reset(); toast("Started over"); }
    if (act === "remove") { if (!confirm(`Remove ${kid.name} from this device? This can't be undone.`)) return; St.removeKid(); return go(""); }
    redraw();
  });
};

addEventListener("hashchange", route);
document.addEventListener("pointerdown", St.touch, { passive: true });
route();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
