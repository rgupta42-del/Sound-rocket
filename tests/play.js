// A robot child plays every game on every planet, in a real browser: node tests/play.js [subject,...] [grade,...] [--wrong=0.3]
// It answers through the screen (clicks and finger strokes), gets some wrong on purpose, and reports games that
// crash, get stuck, don't fit a phone, or have targets too small for small hands.
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
const args = process.argv.slice(2).filter(a => !a.startsWith("--")), wrong = +(process.argv.find(a => a.startsWith("--wrong=")) || "=0.3").split("=")[1];
const subs = args[0] ? args[0].split(",") : ["reading", "math", "geo"], grades = args[1] ? args[1].split(",") : ["prek", "k", "g1", "g2", "g3", "g4", "g5"];
const TYPE = { html: "text/html", js: "text/javascript", css: "text/css", mp3: "audio/mpeg", json: "application/json", png: "image/png" };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0]).replace(/\/$/, "/index.html")); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": TYPE[f.split(".").pop()] || "text/plain" }); r.end(b); }); });

// runs in the page
function robot({ wrong }) {
  const all = (e, s) => [...e.querySelectorAll(s)], rnd = a => a[Math.floor(Math.random() * a.length)], miss = () => Math.random() < wrong;
  Audio2.play = async () => { await new Promise(r => setTimeout(r, 2)); return true; }; Audio2.preload = () => Promise.resolve(); SVGElement.prototype.setPointerCapture = () => {};
  let q = null; window.__small = new Set();
  for (const m of Object.keys(MODES)) { const real = MODES[m]; MODES[m] = (el, p, api) => { q = { m, el, p, api }; return real(el, p, api); }; }
  const play = {
    pick({ el, p }) { const b = all(el, ".choice").filter(x => !x.classList.contains("bad")), right = b.find(x => p.choices[x.dataset.i].v === p.ans); (miss() ? rnd(b) : right).click(); },
    map({ el, p }) { const b = all(el, "[data-v]").filter(x => !x.classList.contains("bad")), hit = x => x.dispatchEvent(new MouseEvent("click", { bubbles: true })); hit(miss() ? rnd(b) : b.find(x => x.dataset.v === p.ans)); },
    pad({ el, p }) { const next = [...document.querySelectorAll(".foot .yes")][0]; if (next) return next.click(); for (const c of miss() ? "77" : String(p.ans)) el.querySelector(`[data-k="${c}"]`).click(); el.querySelector('[data-k="go"]').click(); },
    pop({ el, p }) { const b = all(el, ".bubble:not(:disabled):not(.bad)"); (miss() ? rnd(b) : b.find(x => p.items[x.dataset.i].ok)).click(); },
    sort({ el, p }) { const i = all(el, ".pips .on").length, b = all(el, ".bin"); if (i < p.items.length) (miss() ? rnd(b) : b.find(x => p.bins[x.dataset.i].id === p.items[i].bin)).click(); },
    pairs({ el }) { const a = rnd(all(el, '.half[data-s="a"]:not(:disabled)')); if (!a) return; if (!a.classList.contains("sel")) a.click(); const b = all(el, '.half[data-s="b"]:not(:disabled)'); (miss() ? rnd(b) : b.find(x => x.dataset.i === a.dataset.i)).click(); },
    order({ el, p }) { const t = el.querySelector(".tray"); if (t.hidden) { const s = el.querySelector(".slot:not(.heard)"); return s && s.click(); }
      const pos = all(el, ".slot.full").length, b = all(el, ".tray .tile:not(:disabled)"); if (pos < p.slots.length) (miss() ? rnd(b) : b.find(x => p.tray[x.dataset.i].t === p.slots[pos].t)).click(); },
    beat({ el, p }) { const next = document.querySelector(".foot .yes"); if (next) return next.click(); for (let i = 0; i < p.n + (miss() ? 1 : 0); i++) el.querySelector("#drum").click(); el.querySelector("#ok").click(); },
    ladder({ el, p }) { const t = all(el, ".tray .tile:not(:disabled)"); if (el.querySelector(".tray").hidden) { const w = all(el, "#word .tile"); (miss() ? rnd(w) : w[p.at]).click(); } else (miss() ? rnd(t) : t.find(x => p.tray[x.dataset.i].t === p.to.d)).click(); },
    trace({ el }) { const next = document.querySelector(".foot .yes"); if (next) return next.click(); const svg = el.querySelector("svg"), dot = el.querySelector(".dot"); if (!dot) return; const m = svg.getScreenCTM();
      const at = ([x, y]) => ({ bubbles: true, pointerId: 1, clientX: x * m.a + m.e, clientY: y * m.d + m.f }), i = all(el, ".ink").findIndex(k => k.style.strokeDasharray !== "none"), ink = all(el, ".ink")[i], dx = +(/\((\d+)/.exec(ink.getAttribute("transform")) || [0, 0])[1];
      const L = ink.getTotalLength(), pt = s => { const k = ink.getPointAtLength(s); return [k.x + dx + Math.random() * 6 - 3, k.y + Math.random() * 6 - 3]; };
      svg.dispatchEvent(new PointerEvent("pointerdown", at(pt(0)))); for (let s = 0; s <= L; s += 9) svg.dispatchEvent(new PointerEvent("pointermove", at(pt(s)))); svg.dispatchEvent(new PointerEvent("pointermove", at(pt(L)))); svg.dispatchEvent(new PointerEvent("pointerup", at(pt(L)))); },
    give({ el, p }) { const next = document.querySelector(".foot .yes"); if (next) return next.click(); const n = miss() ? p.n + 1 : p.n; for (let g = 0; g < 40; g++) { const h = all(el, "#hold .thing"); if (h.length === n) break; (h.length < n ? el.querySelector("#shelf .thing") : h[0]).click(); } el.querySelector("#ok").click(); },
    race({ el }) { const spin = el.querySelector("#spin"), n = all(el, ".passed").length, sq = all(el, ".sq"); if (/Your turn/.test(el.querySelector("#turn").textContent)) spin.click(); else if (/Hop|more/.test(el.querySelector("#turn").textContent)) (miss() ? rnd(sq) : sq[n]).click(); },
    line({ el, p }) { const next = document.querySelector(".foot .yes"); if (next) return next.click(); const svg = el.querySelector("svg"), m = svg.getScreenCTM(), v = miss() ? p.max : p.target; svg.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: (24 + (v - p.min) / (p.max - p.min) * 312) * m.a + m.e, clientY: 90 * m.d + m.f })); },
    make({ el, p }) { const next = document.querySelector(".foot .yes"); if (next) return next.click(); const add = s => el.querySelector(s).click(), off = miss();
      if (p.kind === "clock") { const has = () => { const [h, m] = all(el, ".clock line").slice(-2).map(l => Math.atan2(l.getAttribute("x2") - 100, 100 - l.getAttribute("y2")) / Math.PI * 180); return [Math.round((m + 360) % 360 / 6) % 60, (h + 360) % 360]; };
        for (let g = 0; g < 70 && has()[0] !== p.target % 60; g++) add(`[data-by="${p.step === 1 ? 1 : p.step}"]`); if (!off) for (let g = 0; g < 13; g++) { if (Math.abs(((has()[1] - p.target / 2) % 360 + 540) % 360 - 180) < 4) break; add('[data-by="60"]'); } }
      else if (p.kind === "shade") { add(`[data-d="${p.d}"]`); for (let i = 0; i < p.n - (off ? 1 : 0); i++) all(el, "#made rect,#made path")[i].dispatchEvent(new MouseEvent("click")); }
      else { while (el.querySelector(".piece")) add(".piece"); let t = p.target - (off ? p.sizes[p.sizes.length - 1] : 0); for (const s of p.sizes) while (t >= s) { add(`[data-s="${s}"]`); t -= s; } }
      add("#ok"); }
  };
  // play one round; resolves with what happened
  window.__round = () => new Promise(done => {
    let last = "", still = 0, turns = 0; const modes = new Set(), wide = new Set();
    const t = setInterval(() => { try {
      const end = what => { clearInterval(t); done({ what, turns, modes: [...modes], wide: [...wide], stars: document.querySelectorAll(".bigstars .on").length }); };
      const c = document.querySelector(".celebrate"); if (c) { if (c.onclick) c.click(); return; }
      if (document.querySelector(".results, .planets")) return end("ok");   // finished, or finished the planet and back on the map
      const go = document.querySelector("#on"); if (go) return go.click();
      if (document.querySelector(".book1")) return document.querySelector("#next").click();
      const stage = document.querySelector("#stage"); if (!stage) return ++still > 1200 && end("no question on screen");
      const state = stage.innerHTML + document.querySelector(".q").textContent; still = state === last ? still + 1 : 0; last = state; if (still > 150) return end("stuck: " + q.m + " " + document.querySelector(".q").textContent);
      if (stage.classList.contains("solved")) return; modes.add(q.m); turns++;
      if (document.documentElement.scrollWidth > innerWidth + 1) wide.add(q.m);
      for (const b of stage.querySelectorAll("button")) { const r = b.getBoundingClientRect(); if (r.width && Math.min(r.width, r.height) < 40 && !/\b(sq|piece)\b/.test(b.className)) window.__small.add(`${q.m} .${b.className} ${Math.round(r.width)}x${Math.round(r.height)}`); }
      play[q.m](q);
    } catch (e) { clearInterval(t); done({ what: "robot: " + q.m + " " + e.message, turns, modes: [...modes], wide: [] }); } }, 6);
  });
}

(async () => {
  await new Promise(r => server.listen(0, r)); const url = `http://localhost:${server.address().port}/`, b = await chromium.launch(), log = [], fail = [], small = new Set();
  await Promise.all(subs.flatMap(sub => grades.map(g => [sub, g])).map(async ([sub, g]) => {
    const ctx = await b.newContext({ viewport: { width: 375, height: 667 } }), p = await ctx.newPage(), errs = new Set(); p.on("pageerror", e => errs.add(e.message));
    await p.addInitScript(() => { const real = window.setTimeout; window.setTimeout = (f, ms = 0, ...a) => real(f, ms > 15000 ? ms : ms / 20, ...a); });   // the game's pauses, 20 times shorter
    await ctx.route(/fonts\.g/, r => r.abort()); await p.goto(url); await p.evaluate(([s, g]) => { Store.addKid("Robo", "🦊", { [s]: g }); Store.go(s, g); }, [sub, g]); await p.evaluate(robot, { wrong });
    const games = await p.evaluate(([s, g]) => { const P = { reading: READ, math: MATH, geo: GEO }[s]; return P.UNITS[g].flatMap((u, i) => [...u.slice(1), "review" + (i + 1)]); }, [sub, g]);
    for (const id of games) for (let again = 0; again < 2; again++) {
      const hash = id === "stories" ? "story-" + await p.evaluate(([g, n]) => DATA.STORIES.filter(s => s.level === g)[n].id, [g, again]) : `play-${sub}-${id}`;
      await p.evaluate(h => { location.hash = ""; location.hash = h; }, hash); await p.waitForTimeout(30);
      const r = await Promise.race([p.evaluate(() => __round()), new Promise(r => setTimeout(() => r({ what: "no answer from the page in 15 s", modes: [], wide: [] }), 15000))]), name = `${sub}/${g}/${id}`;
      log.push(name); if (r.what !== "ok") fail.push(`${name}: ${r.what}`); if (r.wide.length) fail.push(`${name}: wider than the phone (${r.wide})`);
    }
    (await p.evaluate(() => [...__small])).forEach(s => small.add(s)); errs.forEach(e => fail.push(`${sub}/${g}: page error ${e}`));
    await ctx.close();
  }));
  await b.close(); server.close();
  console.log(`${log.length} rounds of ${new Set(log).size} games played, ${fail.length} problems`); fail.forEach(f => console.log("  " + f)); if (small.size) console.log("small targets:\n  " + [...small].slice(0, 25).join("\n  "));
  process.exitCode = fail.length ? 1 : 0;
})();
