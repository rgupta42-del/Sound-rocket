// Progress, daily log and the practice scheduler. Saved in this browser (localStorage), one profile per child.
window.Store = (() => {
  const PKEY = "soundRocket.profiles", kidKey = id => "soundRocket.kid." + id;
  const GRADE_IDS = ["prek", "k", "g1", "g2", "g3", "g4", "g5"], SUBJECTS = ["reading", "math", "geo"];
  const FLIGHTS = 3;                     // rounds that make a day's flight
  // How long until an item comes back, for each box (Leitner-style spaced repetition)
  const GAP = [30e3, 5 * 60e3, 20 * 3600e3, 2 * 864e5, 5 * 864e5, 12 * 864e5], MASTERED = 3;

  // grade: where the child is; open: planets they can visit; lessons: single games a grown-up opened;
  // best: most stars (1-3) won in each game, "math:g3:fractions"; items: practice history; days: the daily log
  const blank = () => ({ subject: "reading", grade: { reading: "prek", math: "prek", geo: "prek" }, open: { reading: ["prek"], math: ["prek"], geo: ["prek"] },
    lessons: {}, best: {}, items: {}, days: {}, stories: {}, recent: [], lastAct: 0 });
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // Fill in anything a saved profile is missing, and keep only the totals of days older than about 3 months
  function load(id) {
    const base = blank(), old = read(kidKey(id)) || {}, s = {};
    for (const k in base) s[k] = old[k] === undefined ? base[k] : old[k];
    s.grade = { ...base.grade, ...s.grade }; s.open = { ...base.open, ...s.open };
    const cutoff = dayKey(new Date(Date.now() - 100 * 864e5));
    for (const [k, d] of Object.entries(s.days)) if (k < cutoff) s.days[k] = { secs: d.secs || 0, right: d.right || 0, tries: d.tries || 0 };
    return s;
  }

  let P = read(PKEY) || { kids: [], cur: null }, S = blank(), timer = null;
  // progress from before there were players becomes the first player
  if (!P.kids.length && read("soundRocket.v2")) { P = { kids: [{ id: "k1", name: "Player 1", ava: "🚀" }], cur: "k1" }; write(kidKey("k1"), read("soundRocket.v2")); write(PKEY, P); }
  if (P.kids.some(k => k.id === P.cur)) S = load(P.cur); else P.cur = null;
  const flush = () => { clearTimeout(timer); timer = null; if (P.cur) write(kidKey(P.cur), S); };
  const save = () => { clearTimeout(timer); timer = setTimeout(flush, 150); };
  // save right away when the app goes to the background (phones often close it without "pagehide")
  addEventListener("pagehide", () => timer && flush());
  document.addEventListener("visibilitychange", () => document.hidden && timer && flush());

  // ---------- players ----------
  const kids = () => P.kids, kid = () => P.kids.find(k => k.id === P.cur) || null;
  function switchKid(id) { if (timer) flush(); P.cur = id; write(PKEY, P); S = load(id); }
  function newProfile(name, ava, progress) {
    const id = "k" + Date.now().toString(36) + P.kids.length;
    P.kids.push({ id, name, ava }); write(kidKey(id), progress); switchKid(id);
  }
  // a new child starts at the grades a grown-up picked; those and everything before them are open
  function addKid(name, ava, start) {
    const s = blank();
    for (const sub of SUBJECTS) { const g = start[sub] || "prek"; s.grade[sub] = g; s.open[sub] = GRADE_IDS.slice(0, GRADE_IDS.indexOf(g) + 1); }
    newProfile(name, ava, s);
  }
  function renameKid(name) { kid().name = name; write(PKEY, P); }
  function removeKid() {
    const id = P.cur; clearTimeout(timer); timer = null;
    P.kids = P.kids.filter(k => k.id !== id); P.cur = null; try { localStorage.removeItem(kidKey(id)); } catch (e) {}
    if (P.kids.length) switchKid(P.kids[0].id); else { S = blank(); write(PKEY, P); }
  }
  // back up one child's progress to a file, and bring it back on another device
  const exportKid = () => { flush(); return JSON.stringify({ app: "sound-rocket", kid: kid(), progress: S }); };
  function importKid(text) {
    const d = JSON.parse(text); if (d.app !== "sound-rocket" || !d.progress) throw new Error("not a Sound Rocket backup");
    newProfile((d.kid && d.kid.name) || "Player", (d.kid && d.kid.ava) || "🚀", d.progress);
  }

  // ---------- the day ----------
  function today() { const k = dayKey(), d = S.days[k] || (S.days[k] = { secs: 0, right: 0, tries: 0 }); if (!d.rounds) d.rounds = []; return d; }
  // active minutes: time between taps, ignoring gaps over 90 seconds
  function touch() {
    const now = Date.now();
    if (S.lastAct && now - S.lastAct < 90e3) today().secs += (now - S.lastAct) / 1000;
    S.lastAct = now; if (P.cur) save();
  }
  function logRound(r) { today().rounds.push(r); save(); return today().rounds.length; }

  // ---------- practice items ----------
  const seen = k => !!(S.items[k] && S.items[k].seen), box = k => (S.items[k] ? S.items[k].box : -1), mastered = k => box(k) >= MASTERED;
  function mark(k, ok) {
    const it = S.items[k] || (S.items[k] = { box: 0, seen: 0, right: 0, due: 0 }), d = today();
    it.seen++; d.tries++;
    if (ok) { it.right++; d.right++; it.box = Math.min(it.box + 1, GAP.length - 1); } else it.box = Math.max(0, it.box - 1);
    it.due = Date.now() + GAP[it.box] * (ok ? 1 : .5); save();
  }
  // The next thing to practice: never one of the last few, favoring what is due or weak; new items come in the
  // order given, a couple at a time. Weighted at random, so it never feels fixed.
  function pick(keys) {
    const now = Date.now(), avoid = new Set(S.recent.slice(-Math.min(8, Math.max(0, keys.length - 2))));
    let pool = keys.filter(k => !avoid.has(k)); if (!pool.length) pool = keys;
    const learning = keys.filter(k => seen(k) && !mastered(k)).length, nextNew = new Set(keys.filter(k => !seen(k)).slice(0, 2));
    const w = pool.map(k => {
      const it = S.items[k];
      if (!seen(k)) return !nextNew.has(k) ? .05 : learning < 7 ? 2.5 : .4;
      return 1 / (it.box + 1) + (it.due <= now ? 2.5 : 0) + (it.seen >= 3 && it.right / it.seen < .6 ? 1.5 : 0);
    });
    let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
    while (i < w.length - 1 && (r -= w[i]) > 0) i++;
    S.recent.push(pool[i]); if (S.recent.length > 30) S.recent.shift(); save();
    return pool[i];
  }
  function storyRead(id) { const s = S.stories[id] || (S.stories[id] = { times: 0 }); s.times++; s.last = dayKey(); save(); return s.times; }

  // ---------- planets and stars ----------
  const isOpen = (sub, g) => S.open[sub].includes(g);
  function unlock(sub, g) { if (isOpen(sub, g)) return false; S.open[sub].push(g); save(); return true; }
  const lessonOpen = (sub, g, id) => isOpen(sub, g) || !!S.lessons[`${sub}:${g}:${id}`];
  const anyLesson = (sub, g) => isOpen(sub, g) || Object.keys(S.lessons).some(k => k.startsWith(`${sub}:${g}:`));
  function setLesson(sub, g, id, on) { if (on) S.lessons[`${sub}:${g}:${id}`] = true; else delete S.lessons[`${sub}:${g}:${id}`]; save(); }
  function go(sub, g) { S.subject = sub; if (g) S.grade[sub] = g; save(); }
  const best = (sub, g, id) => S.best[`${sub}:${g}:${id}`] || 0;
  function setBest(sub, g, id, stars) { if (stars > best(sub, g, id)) { S.best[`${sub}:${g}:${id}`] = stars; save(); } }
  // start this child over, keeping their grades
  function reset() { S = { ...blank(), grade: S.grade, open: S.open, subject: S.subject }; flush(); }

  return { get S() { return S; }, SUBJECTS, GRADE_IDS, FLIGHTS, dayKey, today, touch, logRound, seen, box, mastered, mark, pick, storyRead,
    isOpen, unlock, lessonOpen, anyLesson, setLesson, go, best, setBest, reset, kids, kid, switchKid, addKid, renameKid, removeKid, exportKid, importKid };
})();
