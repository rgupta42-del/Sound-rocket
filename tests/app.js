// The game around the questions: old saves, double taps, unlocking, backup, stories, the daily flight. node tests/app.js
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const server = http.createServer((q, r) => { const f = path.join(root, q.url.split("?")[0].replace(/\/$/, "/index.html")); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": { html: "text/html", js: "text/javascript", css: "text/css" }[f.split(".").pop()] || "audio/mpeg" }); r.end(b); }); });
let bad = 0; const is = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : `: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`}`); };
(async () => {
  await new Promise(r => server.listen(0, r)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch();
  const open = async (save, mute = true) => { const c = await b.newContext({ viewport: { width: 390, height: 800 }, acceptDownloads: true }), p = await c.newPage(); p.on("pageerror", e => is("no page error", e.message, "")); await c.route(/fonts\.g/, r => r.abort());
    if (save) await p.addInitScript(s => { if (!localStorage.length) for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, save); await p.goto(url); if (mute) await p.evaluate(() => { Audio2.play = async () => { await new Promise(r => setTimeout(r, 30)); return true; }; }); return p; };
  const S = p => p.evaluate(() => JSON.parse(JSON.stringify(Store.S))), go = (p, h) => p.evaluate(h => { location.hash = "x"; location.hash = h; }, h);
  await Promise.all([
    (async () => {   // a save from version 20
      const day = new Date().toISOString().slice(0, 10), p = await open({ "soundRocket.profiles": { kids: [{ id: "k7", name: "Rishi", ava: "🦊" }], cur: "k7" }, "soundRocket.kid.k7": { subject: "math", stars: 237, launches: 9, grade: { reading: "g2", math: "g1", geo: "prek" }, open: { reading: ["prek", "k", "g1", "g2"], math: ["prek", "k", "g1"], geo: ["prek"] },
        lessons: { "math:g3:fractions": true }, best: { "reading:g2:sounds": 3, "reading:k:same": 2 }, items: { "snd:ai": { box: 3, seen: 5, right: 5, due: 0, last: 1 } }, days: { "2026-01-02": { stars: 9, secs: 60, rounds: [{}] }, [day]: { stars: 4, secs: 120, right: 5, tries: 6, acts: {}, stories: [], sub: {}, rounds: [{ sub: "reading", g: "k", act: "same", name: "Same Word", stars: 2 }] } }, stories: { jet: { times: 2, first: "x", last: "x" } }, recent: ["a"], lastAct: 0, goalDays: {}, migrated: true } });
      const s = await S(p); is("old save: grades, open planets, stars and practice kept", [s.grade.reading, s.open.math.length, s.best["reading:g2:sounds"], s.items["snd:ai"].box, s.stories.jet.times], ["g2", 3, 3, 3, 2]);
      is("old save: name on the map", await p.textContent(".who b"), "Rishi"); is("a game a grown-up opened still counts", await p.evaluate(() => Store.anyLesson("math", "g3") && !Store.isOpen("math", "g3")), true);
      await go(p, "grownups"); is("old save: the week page draws", await p.textContent(".chips"), "📖 Same Word · K ★★"); })(),
    (async () => { const p = await open({ "soundRocket.v2": { grade: { reading: "k", math: "prek" }, open: { reading: ["prek", "k"], math: ["prek"] }, items: {} } }); is("save from before players", [await p.textContent(".who b"), (await S(p)).grade.reading, (await S(p)).grade.geo], ["Player 1", "k", "prek"]); })(),
    (async () => {   // a new family, then double taps
      const p = await open(); await p.click("#fly"); is("a name is needed", await p.$eval("#nm", e => e.classList.contains("bad")), true); await p.fill("#nm", "Ava"); await p.click('[data-sub="all"] [data-g="k"]'); await p.click("#fly"); await p.waitForSelector(".howto"); await p.click("#fly");
      is("starts at the chosen grade everywhere", (await S(p)).grade, { reading: "k", math: "k", geo: "k" });
      await p.evaluate(() => { const r = MODES.pick; MODES.pick = (e, q, a) => { window.__p = q; return r(e, q, a); }; });
      await go(p, "play-math-compare"); await p.waitForSelector(".choice"); await p.evaluate(() => { const b = [...document.querySelectorAll(".choice")].find(x => __p.choices[x.dataset.i].v === __p.ans); b.click(); b.click(); b.click(); }); await p.waitForTimeout(1200);
      is("a triple tap counts once", await p.getAttribute(".track1", "aria-valuenow"), "1");
      await p.click("#back"); is("back to the map", await p.waitForSelector(".planets", { timeout: 3000 }).then(() => true, () => false), true);
      await p.click(".planet.locked"); is("a locked planet says how to open it", /friend/.test(await p.textContent(".toast")), true); })(),
    (async () => {   // grown-ups
      const p = await open(); await p.evaluate(() => Store.addKid("Leo", "🐼", {})); await go(p, "grownups-settings"); await p.click('[data-act="see:sub:math"]'); await p.click('[data-act="see:g:g3"]'); await p.click('[data-act="lesson:fractions:1"]'); is("open one game", (await S(p)).lessons, { "math:g3:fractions": true });
      await go(p, ""); is("the map opens on that game, and only that game", await p.$$eval(".stop:not(.locked)", x => x.map(e => e.dataset.id)), ["fractions"]);
      await go(p, "grownups"); await p.click("#unlock"); is("unlock everything", await p.evaluate(() => Store.SUBJECTS.every(s => Store.GRADE_IDS.every(g => Store.isOpen(s, g)))), true);
      await go(p, "grownups-settings"); const [d] = await Promise.all([p.waitForEvent("download"), p.click("#backup")]); await p.setInputFiles("#restore", await d.path()); await p.waitForSelector(".planets"); is("backup and restore", await p.evaluate(() => [Store.kids().length, Store.kid().name, Store.isOpen("geo", "g5")]), [2, "Leo", true]);
      await go(p, "grownups-settings"); p.on("dialog", x => x.accept()); await p.click('[data-act="remove"]'); await p.waitForSelector(".planets"); is("remove a child", await p.evaluate(() => Store.kids().length), 1); await go(p, "grownups-settings"); await p.click('[data-act="remove"]'); await p.waitForSelector("#nm"); is("the last child removed: welcome screen", true, true); })(),
    (async () => {   // three rounds launch the rocket; a story counts; the friend and the next planet
      const p = await open(); await p.evaluate(() => { Store.addKid("Mia", "🐸", {}); ["pick", "pop", "order", "beat", "sort", "pairs", "give", "race", "trace"].forEach(m => { const r = MODES[m]; MODES[m] = (e, q, a) => { setTimeout(a.done, 10); return r(e, q, a); }; }); });
      await go(p, "story-moo"); for (let i = 0; i < 6; i++) await p.click("#next"); await p.waitForSelector(".results"); is("a story ends with something to talk about", !!(await p.$(".talk")), true);
      const round = async id => { await go(p, "play-reading-" + id); await p.waitForSelector(".results,.celebrate,.planets", { timeout: 20000 }); const seen = []; for (let i = 0; i < 4; i++) { const c = await p.$(".celebrate"); if (!c) break; seen.push((await c.getAttribute("class")).split(" ")[1]); await p.waitForTimeout(550); await c.click(); await p.waitForTimeout(60); } return seen; };
      is("first challenge brings a friend home", await round("review1"), ["friend"]); is("second one, and the third round of the day, launches", await round("review2"), ["friend", "launch"]); is("the last friend opens the next planet", await round("review3"), ["friend", "planet"]);
      is("and flies there", [(await S(p)).grade.reading, (await S(p)).open.reading], ["k", ["prek", "k"]]); })(),
    (async () => {   // real sound files, no stubs: what the first minute asks for is there
      const p = await open(null, false), lost = []; p.on("response", r => { if (r.status() === 404) lost.push(r.url().split("/").pop()); }); await p.evaluate(() => Store.addKid("Zoe", "🦄", {})); for (const h of ["play-reading-sounds", "play-math-numcards", "play-geo-places", "story-colors"]) { await go(p, h); await p.waitForTimeout(900); } is("no missing files", lost, []); })()
  ]);
  await b.close(); server.close(); console.log(bad ? bad + " failed" : "all good"); process.exitCode = bad ? 1 : 0;
})();
