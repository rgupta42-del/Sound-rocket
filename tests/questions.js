// Every question generator, every grade, many times: the answer must be there and be the only right one.
// node tests/questions.js   (add --clips to also check that every spoken clip has a recording)
const fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
global.window = global; let level = 0;
global.Store = { box: () => level, seen: () => level > 0, kid: () => ({ ava: "🚀" }) };
for (const f of ["util", "data", "stories", "strokes", "math", "geo-maps", "geo", "reading"]) require(path.join(root, "js", f + ".js"));
const has = new Set(fs.readdirSync(path.join(root, "audio")).map(f => f.replace(".mp3", ""))), said = new Set(), problems = new Set(); let n = 0;
const say = (...lists) => lists.flat(3).filter(c => typeof c === "string").forEach(c => said.add(c)), bad = (id, why) => problems.add(`${id}: ${why}`);
const differ = list => new Set(list).size === list.length;

function check(id, p) {
  n++; const mode = p.mode || (p.pad ? "pad" : "pick"), text = JSON.stringify(p), broken = text.match(/.{0,60}(undefined|NaN|\[object).{0,20}/);
  if (broken) bad(id, "broken text " + broken[0]);
  if (!p.q || !p.say || !p.say.length) bad(id, "nothing to say");
  say(p.say, p.after, p.teach && p.teach.say, p.word, p.words); for (const m of text.matchAll(/data-say=\\"(\w+)\\"/g)) say(m[1]);
  if (mode === "pick") {
    const v = p.choices.map(c => c.v); say(p.choices.map(c => c.say || []));
    if (v.filter(x => x === p.ans).length !== 1) bad(id, `answer not there once: ${p.ans} in ${v}`);
    if (!differ(v) || v.length < 2) bad(id, "choices " + v);
    if (!/prek\/oddone/.test(id) && !differ(p.choices.map(c => c.html))) bad(id, "choices look the same " + p.choices.map(c => c.html));
  }
  if (mode === "map") { if (p.vis.split(`data-v="${p.ans}"`).length !== 2) bad(id, "answer not on the map"); for (const m of p.vis.matchAll(/data-v="([^"]+)"/g)) say(p.names(m[1])); }
  if (mode === "pad" && !/^\d+(\.\d+)?$/.test(p.ans)) bad(id, "can't type " + p.ans);
  if (mode === "pop") { const ok = p.items.filter(x => x.ok).length; say(p.items.map(x => x.say)); if (!ok || ok === p.items.length) bad(id, `${ok} of ${p.items.length} to pop`); }
  if (mode === "sort") { say(p.bins.map(b => b.say), p.items.map(x => x.say)); if (p.items.length < 3 || p.items.some(x => !p.bins.some(b => b.id === x.bin)) || !differ(p.items.map(x => x.html + x.say))) bad(id, "sorting"); }
  if (mode === "pairs") { say(p.items.map(x => x.say)); if (p.items.length < 3 || !differ(p.items.map(x => x.a)) || !differ(p.items.map(x => x.b))) bad(id, "pairs: " + p.items.map(x => x.a + x.b)); }
  if (mode === "order") { say(p.slots.map(s => s.say || []), p.tray.map(t => t.say)); const t = p.tray.map(x => x.t); for (const s of p.slots) { const i = t.indexOf(s.t); if (i < 0) bad(id, "missing tile " + s.t); else t.splice(i, 1); } }
  if (mode === "ladder") say(p.tray.map(t => t.say));
  if (mode === "trace" && [...p.text].some(c => !STROKES[c])) bad(id, "no strokes for " + p.text);
  if (mode === "line") { if (p.target <= p.min || p.target >= p.max) bad(id, "off the line"); for (let v = p.min; v <= p.max + 1e-9; v += p.snap) say(p.tell(Math.min(p.max, v))); }
  if (mode === "make" && p.tell) say(p.tell(p.target));
}

for (const [sub, P] of [["reading", READ], ["math", MATH], ["geo", GEO]]) for (const [g, units] of Object.entries(P.UNITS)) for (const id of units.flatMap(u => u.slice(1))) {
  const sk = P.SK[id], name = `${sub}/${g}/${id}`;
  if (!sk) { bad(name, "no such game"); continue; }
  if (sk.screen) continue;
  for (level of [0, 3]) for (let r = 0; r < 60; r++) {
    const keys = sk.plan ? sk.plan(g) : (sk.keys && sk.keys(g)) || [undefined]; if (!keys.length) bad(name, "no items");
    for (const k of r < 3 ? keys : [keys[r % keys.length]]) { try { check(name, sk.gen(g, k)); } catch (e) { bad(name, `${k} ${e.stack.split("\n").slice(0, 2)}`); } if (k) P.label(k); }
  }
}
for (const s of DATA.STORIES) say("title_" + s.id, s.pages.map((_, i) => `sent_${s.id}_${i}`), s.pages.flatMap(p => p[0].split(/\s+/).map(w => w.replace(/[^A-Za-z']/g, "")).filter(Boolean).map(DATA.W)), s.q.map((q, k) => [`q${k}_${s.id}`, ...q[1].map((_, i) => `a${k}_${s.id}_${i}`)]));
// clips the app itself asks for by name
for (const f of ["app", "modes"]) for (const m of fs.readFileSync(path.join(root, "js", f + ".js"), "utf8").matchAll(/"((?:p|m)_[a-z0-9]+)"/g)) say(m[1]);
["reading", "math", "geography"].forEach(x => say("lbl_" + x));

console.log(`${n} questions, ${problems.size} problems, ${said.size} different clips`); [...problems].slice(0, 40).forEach(p => console.log("  " + p));
if (process.argv.includes("--clips")) {
  const miss = [...said].filter(c => !has.has(c)), unused = [...has].filter(c => !said.has(c) && !c.startsWith("fx_"));
  console.log(`${miss.length} clips missing: ${miss.slice(0, 60).join(" ")}\n${unused.length} recordings nobody asks for: ${unused.slice(0, 60).join(" ")}`); if (miss.length) process.exitCode = 1;
}
if (problems.size) process.exitCode = 1;
module.exports = said;
