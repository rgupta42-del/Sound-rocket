// Writes tools/clips.json, the list of recordings for tools/build_audio.py: { clip: [kind, text] }.
// It only lists what the game can really say (tests/questions.js plays through everything), so no recording goes unused.
const fs = require("fs"), path = require("path"), said = require("../tests/questions.js"), D = DATA, T = {};
const put = (kind, clip, text) => { if (said.has(clip)) T[clip] = [kind, text]; }, word = w => put("word", D.W(w), w);
Object.keys(D.SOUNDS).forEach(s => put("sound", D.SN(s), D.SN(s).slice(2)));
D.LETTERS.map(l => l[0]).forEach(l => put("letter", "ln_" + l, l));
[...READ.spoken(), ...Object.values(D.SOUNDS).map(s => s[1]), ...Object.values(D.TRICKY).flat(), ...Object.values(D.VOCAB).flat().map(v => v[0]), ...Object.values(D.READING).flatMap(l => l.words.map(x => x.w))].forEach(word);
Object.values(D.READING).filter(l => l.chunks).forEach(l => l.words.forEach(x => x.parts.forEach(p => put("chunk", p.clip, p.clip.slice(2)))));
for (const [p, text] of Object.entries({ ...READ.PROMPTS, ...require("./prompts.js") })) put("phrase", "p_" + p, text);
Object.values(D.VOCAB).flat().forEach(([w, d]) => put("phrase", "d_" + D.slug(w), d));
Object.values(D.PARTS).flat().forEach(([, mean, ex]) => { put("phrase", "wp_" + D.slug(mean), mean); ex.forEach(([w, m]) => put("phrase", "wm_" + D.slug(w), m)); });
for (const [g, list] of Object.entries(D.GAPS)) list.forEach(([s, a], i) => put("sentence", `gap_${g}_${i}`, s.replace("___", a)));
Object.values(D.RIDDLES).flat().forEach(([id, t]) => put("sentence", "rd_" + id, t));
D.STORIES.forEach(s => { put("sentence", "title_" + s.id, s.title);
  s.pages.forEach(([t], i) => { put("sentence", `sent_${s.id}_${i}`, t); t.split(/\s+/).map(w => w.replace(/[^A-Za-z']/g, "")).filter(Boolean).forEach(word); });
  s.q.forEach(([q, a], k) => { put("sentence", `q${k}_${s.id}`, q); a.forEach(([t], i) => put("phrase", `a${k}_${s.id}_${i}`, t)); }); });
// every number, fraction and shape word is kept: which ones come up is a matter of chance
for (const [c, t] of Object.entries(MATH.clips())) if (c.startsWith("m_")) put("phrase", c, t); else T[c] = ["phrase", t];
for (const [c, t] of Object.entries(GEO.SAY)) put("phrase", c, t);
["Reading", "Math", "Geography"].forEach(n => put("phrase", "lbl_" + D.slug(n), n));
const lost = [...said].filter(c => !T[c]); if (lost.length) { console.error("No text for: " + lost.join(" ")); process.exitCode = 1; }
fs.writeFileSync(path.join(__dirname, "clips.json"), "{\n" + Object.entries(T).sort(([a], [b]) => a < b ? -1 : 1).map(([c, t]) => `${JSON.stringify(c)}:${JSON.stringify(t)}`).join(",\n") + "\n}\n");
console.log(Object.keys(T).length, "recordings listed");
