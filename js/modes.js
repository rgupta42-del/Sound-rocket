// The ways to play a question. Each mode draws question `p` into `el` and reports back through `api`:
//   api.miss(node, clips, last)  a wrong try: it wiggles, says why, and brings up the picture help (`last`: show the answer now)
//   api.step()                   one part of a longer question is done (the count of tries starts again)
//   api.done()                   solved
//   api.play(clips)              speak
// A mode returns { show(), start(), tour }: show() points out the answer after two misses, and returns true when the
// child can't finish by tapping it (the game then offers a Next button); start() runs once the question has been
// spoken; tour is [node, clips] pairs to name one by one for children who can't read the choices.
window.MODES = (() => {
  const { ri, one, shuffle, range, wait } = U, M = window.MATH;
  const all = (el, s) => [...el.querySelectorAll(s)], vis = p => p.vis ? `<div class="vis">${p.vis}</div>` : "";
  const glow = (nodes, on) => nodes.forEach(n => n.classList.toggle("glow", n === on));
  const DONE = `<button class="btn yes big" id="ok">Done ✓</button>`;

  // ---------- choose one ----------
  function choose(btns, value, say, p, api) {
    const right = btns.find(b => value(b) === p.ans); let over = false;
    btns.forEach(b => b.onclick = () => {
      if (over || b.classList.contains("bad")) return;
      if (b === right) { over = true; b.classList.add("good"); return api.done(); }
      b.classList.add("bad"); api.miss(b, say(b), btns.filter(x => !x.classList.contains("bad")).length === 1);
    });
    return { tour: btns.map(b => [b, say(b)]), show() { btns.forEach(b => b !== right && b.classList.add("bad")); glow(btns, right); } };
  }
  function pick(el, p, api) {
    const text = p.choices.map(c => c.html.includes("<") ? 0 : c.html.length), long = Math.max(...text) > 10, of = b => p.choices[b.dataset.i];
    el.innerHTML = `${vis(p)}<div class="choices n${p.choices.length} ${p.stack ? "stack" : ""} ${long ? "long" : Math.max(...text) > 5 ? "mid" : ""}">${p.choices.map((c, i) => `<button class="choice" data-i="${i}">${c.html}</button>`).join("")}</div>`;
    return choose(all(el, ".choice"), b => of(b).v, b => of(b).say || [], p, api);
  }
  // touch the place itself on a map
  function map(el, p, api) {
    el.innerHTML = vis(p);
    return { ...choose(all(el, "[data-v]"), b => b.dataset.v, b => p.names(b.dataset.v), p, api), tour: null };
  }

  // ---------- number pad ----------
  function pad(el, p, api) {
    el.innerHTML = `${vis(p)}<div class="pad"><output id="out" aria-live="polite"></output><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, p.pad.dec ? "." : "⌫", 0].map(k => `<button class="key" data-k="${k}">${k}</button>`).join("")}<button class="key go" data-k="go" aria-label="Check">✓</button></div>${p.pad.dec ? `<button class="btn" data-k="⌫">⌫ Erase</button>` : ""}</div>`;
    const out = el.querySelector("#out"); let val = "", over = false;
    const press = k => {
      if (over) return; out.classList.remove("bad");
      if (k === "go") return check();
      if (k === "⌫") val = val.slice(0, -1); else if (k === ".") { if (!val.includes(".")) val = (val || "0") + "."; } else if (val.length < 8) val = val === "0" ? k : val + k;
      out.textContent = val;
    };
    const check = () => {
      if (!val || val === ".") return;
      if (Math.abs(val - p.ans) < 1e-9) { over = true; out.classList.add("good"); return api.done(); }
      out.classList.add("bad"); val = ""; api.miss(out, []);
    };
    all(el, "[data-k]").forEach(b => b.onclick = () => press(b.dataset.k));
    document.onkeydown = e => { const k = { Enter: "go", Backspace: "⌫" }[e.key] || e.key; if (/^(\d|go|⌫)$/.test(k) || (k === "." && p.pad.dec)) { e.preventDefault(); press(k); } };
    return { show() { over = true; out.classList.remove("bad"); out.classList.add("good"); out.textContent = p.ans; return true; } };
  }

  // ---------- pop every one that fits ----------
  function pop(el, p, api) {
    el.innerHTML = `${vis(p)}<div class="sky">${p.items.map((x, i) => `<button class="bubble" data-i="${i}" style="--d:-${ri(0, 40) / 10}s">${x.html}</button>`).join("")}</div>`;
    const btns = all(el, ".bubble"), open = () => btns.filter(b => p.items[b.dataset.i].ok && !b.disabled);
    btns.forEach(b => b.onclick = () => {
      const x = p.items[b.dataset.i]; if (b.classList.contains("bad")) return;
      if (!x.ok) { b.classList.add("bad"); return api.miss(b, x.say); }
      b.disabled = true; b.classList.add("popped"); api.fx("pop"); api.step();
      if (open().length) api.play(x.say); else api.done();
    });
    return { show() { btns.forEach(b => p.items[b.dataset.i].ok || b.classList.add("bad")); open().forEach(b => b.classList.add("glow")); } };
  }

  // ---------- sort into baskets ----------
  function sort(el, p, api) {
    el.innerHTML = `<div class="pips">${p.items.map(() => "<i></i>").join("")}</div><button class="item" id="item" aria-label="Hear it again"></button><div class="bins">${p.bins.map((b, i) => `<button class="bin" data-i="${i}">${b.html}</button>`).join("")}</div>`;
    const item = el.querySelector("#item"), bins = all(el, ".bin"), pips = all(el, ".pips i"); let i = 0, moving = false;
    const draw = () => { item.innerHTML = p.items[i].html; item.className = "item in"; glow(bins, null); };
    const say = () => api.play(p.items[i].say);
    item.onclick = say;
    bins.forEach(b => b.onclick = async () => {
      if (moving) return; const bin = p.bins[b.dataset.i];
      if (bin.id !== p.items[i].bin) return api.miss(b, [...bin.say, ...p.items[i].say]);
      moving = true; pips[i].className = "on"; item.className = "item drop"; b.classList.add("got"); api.fx("pop"); api.step(); i++;
      await wait(380); b.classList.remove("got");
      if (i === p.items.length) return api.done();
      moving = false; draw(); say();
    });
    draw();
    return { start: say, show() { glow(bins, bins.find(b => p.bins[b.dataset.i].id === p.items[i].bin)); } };
  }

  // ---------- match pairs ----------
  function pairs(el, p, api) {
    const col = (side, order) => `<div class="col">${order.map(i => `<button class="half" data-s="${side}" data-i="${i}">${p.items[i][side]}</button>`).join("")}</div>`, ids = p.items.map((_, i) => i);
    el.innerHTML = `<div class="pairs2">${col("a", ids)}${col("b", shuffle(ids))}</div>`;
    const btns = all(el, ".half"), missed = new Set(); let sel = null, left = ids.length;
    const twin = b => btns.find(x => x !== b && x.dataset.i === b.dataset.i);
    const set = b => { sel = b; btns.forEach(x => x.classList.toggle("sel", x === b)); };
    btns.forEach(b => b.onclick = () => {
      if (b.disabled) return;
      if (!sel || sel.dataset.s === b.dataset.s) { api.fx("tap"); return set(b === sel ? null : b); }
      const a = sel, x = p.items[b.dataset.i]; set(null); glow(btns, null);
      if (a.dataset.i !== b.dataset.i) { missed.add(a.dataset.i); a.classList.add("wiggle"); setTimeout(() => a.classList.remove("wiggle"), 400); return api.miss(b, []); }
      [a, b].forEach(n => { n.disabled = true; n.classList.add("p" + left); }); api.fx("pop"); api.mark(x.key, !missed.has(b.dataset.i)); api.step(); left--;
      if (left) api.play(x.say); else { p.after = x.say; api.done(); }
    });
    return { show() { const b = sel || btns.find(x => !x.disabled); set(b); glow(btns, twin(b)); } };
  }

  // ---------- put tiles in order (letters, chunks, words, pictures) ----------
  // p.warm: Sound Boxes, tap one box per sound before spelling it
  function order(el, p, api) {
    el.innerHTML = `${vis(p)}<div class="slots ${p.words ? "words" : ""}">${p.slots.map((s, i) => `<button class="slot ${s.cls || ""}" data-i="${i}"></button>`).join("")}</div><div class="tray ${p.words ? "words" : ""}" ${p.warm ? "hidden" : ""}>${p.tray.map((t, i) => `<button class="tile ${t.cls || ""}" data-i="${i}">${t.html}</button>`).join("")}</div>`;
    const slots = all(el, ".slot"), trayEl = el.querySelector(".tray"), tiles = all(el, ".tray .tile"); let pos = 0, warm = !!p.warm, shown = false;
    const point = () => glow([...tiles, ...slots], !shown || pos >= slots.length ? null : warm ? slots[pos] : tiles.find(b => !b.disabled && p.tray[b.dataset.i].t === p.slots[pos].t));
    slots.forEach((b, i) => b.onclick = async () => {
      if (!warm) return p.word && api.play(p.word);
      if (i !== pos) return glow(slots, slots[pos]);
      b.classList.add("heard"); pos++; api.fx("tap"); point();
      if (pos < slots.length) return api.play(p.slots[i].say);
      warm = false; pos = 0; shown = false; await api.play([...p.slots[i].say, "p_spellnow"]);
      slots.forEach(s => s.classList.remove("heard")); trayEl.hidden = false; api.step(); api.play(p.word);
    });
    tiles.forEach(b => b.onclick = () => {
      const t = p.tray[b.dataset.i]; if (b.disabled || pos >= slots.length) return;
      if (t.t !== p.slots[pos].t) return api.miss(b, t.say);
      slots[pos].innerHTML = t.html; slots[pos].classList.add("full"); b.disabled = true; pos++; api.fx("tap"); api.step(); point();
      if (pos === slots.length) api.done(); else api.play(t.say);
    });
    return { show() { shown = true; point(); } };
  }

  // ---------- drum the beats ----------
  function beat(el, p, api) {
    el.innerHTML = `${vis(p)}<div class="pips big" id="pips"></div><button class="drum" id="drum" aria-label="Drum">🥁</button>${DONE}`;
    const pips = el.querySelector("#pips"), ok = el.querySelector("#ok"); let n = 0;
    const draw = () => { pips.innerHTML = "<i class='on'></i>".repeat(n); ok.disabled = !n; }; draw();
    el.querySelector("#drum").onclick = e => { if (n > 5) return; n++; api.fx("drum"); e.currentTarget.classList.remove("hit"); void e.currentTarget.offsetWidth; e.currentTarget.classList.add("hit"); draw(); };
    ok.onclick = () => { if (n === p.n) { ok.disabled = true; return api.done(); } n = 0; draw(); api.miss(pips, p.say.slice(-1)); };
    return { show() { n = p.n; draw(); ok.hidden = true; return true; } };
  }

  // ---------- word ladder ----------
  function ladder(el, p, api) {
    const row = parts => parts.map((t, i) => `<button class="tile ${t.kind}" data-i="${i}">${t.d}</button>`).join("");
    el.innerHTML = `<div class="rungs">${p.rungs.map(r => `<span>${r}</span>`).join("")}</div><div class="slots" id="word">${row(p.from)}</div><p class="hint" id="step">Which sound changes?</p><div class="tray" hidden>${p.tray.map((t, i) => `<button class="tile ${t.cls}" data-i="${i}">${t.html}</button>`).join("")}</div>`;
    const word = all(el, "#word .tile"), trayEl = el.querySelector(".tray"), tiles = all(el, ".tray .tile"), spot = word[p.at]; let picked = false, over = false;
    word.forEach(b => b.onclick = () => {
      if (picked) return api.play(p.words[1]);
      if (b !== spot) return api.miss(b, p.words);
      picked = true; spot.classList.add("open"); spot.textContent = "?"; glow(word, null); trayEl.hidden = false; el.querySelector("#step").textContent = "Pick the new letter"; api.fx("tap"); api.step(); api.play(["p_newsound", p.words[1]]);
    });
    tiles.forEach(b => b.onclick = () => {
      const t = p.tray[b.dataset.i]; if (over) return;
      if (t.t !== p.to.d) { b.disabled = true; return api.miss(b, t.say); }
      over = true; spot.textContent = p.to.d; spot.className = `tile ${p.to.kind} good`; trayEl.classList.add("away"); api.done();
    });
    return { show() { picked ? glow(tiles, tiles.find(b => p.tray[b.dataset.i].t === p.to.d)) : glow(word, spot); } };
  }

  // ---------- write it, stroke by stroke ----------
  // The child drags the dot along each stroke in order. Lifting the finger is fine: the dot waits where it is.
  function trace(el, p, api) {
    const strokes = [...p.text].flatMap((ch, i) => window.STROKES[ch].map(d => ({ d, dx: i * 88 }))), w = 100 + 88 * (p.text.length - 1);
    const paths = c => strokes.map(s => `<path class="${c}" d="${s.d}" transform="translate(${s.dx})"/>`).join("");
    el.innerHTML = `<svg class="write ${p.kind}" viewBox="0 0 ${w} 122" style="--w:${w}"><path class="rule" d="M0 46H${w}M0 90H${w}"/>${paths("ghost")}${paths("ink")}<circle class="dot" r="9"/></svg>${p.foot || ""}`;
    const svg = el.querySelector("svg"), inks = all(el, ".ink"), dot = el.querySelector(".dot"), lens = inks.map(x => x.getTotalLength());
    inks.forEach((x, i) => { x.style.strokeDasharray = `0 999`; x.style.opacity = 0; x.dataset.len = lens[i]; });
    let i = 0, at = 0, down = false;
    const point = (k, s) => { const q = inks[k].getPointAtLength(s); return [q.x + strokes[k].dx, q.y]; };
    const place = () => { const [x, y] = point(i, at); dot.setAttribute("cx", x); dot.setAttribute("cy", y); inks[i].style.opacity = at || lens[i] < 5 ? 1 : 0; inks[i].style.strokeDasharray = `${at} 999`; };
    function move(e) {
      const m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d, near = s => { const [px, py] = point(i, s); return Math.hypot(px - x, py - y); };
      let best = -1, dist = 18;   // look only a little way ahead, so a letter can't be scribbled over
      for (let s = at; s <= Math.min(lens[i], at + 30); s += 2) if (near(s) < dist) { dist = near(s); best = s; }
      if (best < 0) return; at = best; place();
      if (at < lens[i] - 5) return;
      at = lens[i]; place(); inks[i].style.strokeDasharray = "none"; inks[i].style.opacity = 1; i++; at = 0; down = false; api.fx("tap");
      if (i === strokes.length) { dot.remove(); svg.classList.add("done"); api.done(); } else place();
    }
    svg.onpointerdown = e => { if (i >= strokes.length) return; e.preventDefault(); down = true; svg.setPointerCapture(e.pointerId); move(e); };
    svg.onpointermove = e => { if (down && i < strokes.length) for (const ev of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e)) if (down && i < strokes.length) move(ev); };
    svg.onpointerup = svg.onpointercancel = () => { down = false; };
    place();
    return { show() { inks.forEach(x => { x.style.strokeDasharray = "none"; x.style.opacity = 1; }); dot.remove(); i = strokes.length; return true; } };
  }

  // ---------- pack exactly N ----------
  function give(el, p, api) {
    el.innerHTML = `<div class="hold" id="hold" aria-label="Rocket"><span class="hull">🚀</span></div><div class="shelf2" id="shelf">${`<button class="thing">${p.e}</button>`.repeat(p.n + p.spare)}</div>${DONE}`;
    const hold = el.querySelector("#hold"), shelf = el.querySelector("#shelf"), ok = el.querySelector("#ok"), count = () => all(hold, ".thing").length;
    const things = all(el, ".thing"); ok.disabled = true;
    things.forEach(b => b.onclick = () => { const into = b.parentElement === shelf; (into ? hold : shelf).appendChild(b); api.fx("tap"); ok.disabled = !count(); api.play("n_" + count()); });
    ok.onclick = () => { const n = count(); if (n === p.n) { ok.disabled = true; things.forEach(b => b.onclick = null); return api.done(); } api.miss(hold, ["m_thatmakes", "n_" + n]); };
    return { show() { things.forEach((b, i) => { b.onclick = null; (i < p.n ? hold : shelf).appendChild(b); }); ok.hidden = true; return true; } };
  }

  // ---------- number race ----------
  // Spin, then tap each next square in turn, hearing its number (counting on from where you are).
  function race(el, p, api) {
    el.innerHTML = `<div class="track" style="--n:10">${range(1, p.max).map(n => `<button class="sq" data-n="${n}"><b>${n}</b><span></span></button>`).join("")}</div><button class="spinner" id="spin">Spin</button><p class="hint" id="turn">Your turn!</p>`;
    const sq = all(el, ".sq"), spin = el.querySelector("#spin"), turn = el.querySelector("#turn"), me = Store.kid().ava, bot = me === "🤖" ? "👾" : "🤖";
    let mine = 0, its = 0, steps = 0, busy = false, alive = true;
    const draw = () => sq.forEach((b, i) => { b.lastElementChild.textContent = (mine === i + 1 ? me : "") + (its === i + 1 ? bot : ""); b.classList.toggle("passed", i < mine); });
    const roll = async most => { const n = ri(1, Math.min(p.spin, most)); for (let k = 0; k < 6; k++) { spin.textContent = ri(1, p.spin); await wait(70); } spin.textContent = n; api.fx("tap"); return n; };
    spin.onclick = async () => { if (busy || steps) return; busy = true; steps = await roll(p.max - mine); spin.classList.add("rolled"); turn.textContent = `Hop ${steps}!`; await api.play("n_" + steps); busy = false; };
    sq.forEach(b => b.onclick = async () => {
      const n = +b.dataset.n; if (busy || !steps) return steps || api.play("n_" + n);
      if (n !== mine + 1) return api.miss(b, ["n_" + n]);
      mine = n; steps--; glow(sq, null); draw(); api.fx("tap"); api.step(); turn.textContent = steps ? `${steps} more` : ""; 
      if (mine === p.max) { busy = true; alive = false; p.after = ["n_" + n]; return api.done(); }
      if (steps) return api.play("n_" + n);
      busy = true; await api.play("n_" + n); await robot();
    });
    async function robot() {
      turn.textContent = `${bot} My turn!`; spin.className = "spinner bot"; await api.play("m_myturn");
      const n = its >= p.max - 1 ? 0 : await roll(p.max - 1 - its);   // the robot waits just before the end, so the child always finishes
      for (let k = 0; k < n && api.alive(); k++) { its++; draw(); await api.play("n_" + its); }
      if (!api.alive()) return; busy = false; spin.className = "spinner"; spin.textContent = "Spin"; turn.textContent = "Your turn!"; api.play("m_yourturn");
    }
    draw(); p.parts = p.max;
    return { show() { glow(sq, sq[mine]); } };
  }

  // ---------- land on a number line ----------
  function line(el, p, api) {
    const X = v => 24 + (v - p.min) / (p.max - p.min) * 312, name = v => p.tick < 1 && p.snap === p.tick && v % 1 ? `${Math.round(v / p.tick)}/${Math.round(1 / p.tick)}` : String(+v.toFixed(2));
    el.innerHTML = `${vis(p)}<svg class="line" viewBox="0 0 360 150"><rect width="360" height="150" fill="transparent"/><path d="M24 92H336" class="axis"/>${range(0, Math.round((p.max - p.min) / p.tick)).map(i => p.min + i * p.tick).map(v => `<path d="M${X(v)} ${p.labels.some(l => Math.abs(l - v) < 1e-6) ? 78 : 84}V${p.labels.some(l => Math.abs(l - v) < 1e-6) ? 106 : 100}" class="tick"/>`).join("")}
      ${p.labels.map(v => `<text x="${X(v)}" y="132">${v}</text>`).join("")}<g id="marks"></g><text class="ship" id="ship" x="22" y="40">🚀</text></svg>`;
    const svg = el.querySelector("svg"), ship = el.querySelector("#ship"), marks = el.querySelector("#marks"); let over = false;
    const land = (v, c) => { ship.setAttribute("x", X(v)); ship.setAttribute("y", 76); marks.innerHTML += `<circle cx="${X(v)}" cy="92" r="7" class="${c}"/><text x="${X(v)}" y="${c === "good" ? 150 : 118}" class="${c}">${name(v)}</text>`; };
    svg.onclick = e => {
      if (over) return; const m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a, raw = p.min + (x - 24) / 312 * (p.max - p.min), v = Math.min(p.max, Math.max(p.min, Math.round(raw / p.snap) * p.snap));
      if (Math.abs(v - p.target) <= p.tol + 1e-9) { over = true; land(p.target, "good"); return api.done(); }
      marks.innerHTML = ""; land(v, "off"); api.miss(ship, ["m_youlanded", ...p.tell(v)]);
    };
    return { show() { over = true; land(p.target, "good"); return true; } };
  }

  // ---------- make it: beads, coins, a clock, a fraction ----------
  function make(el, p, api) {
    const K = {
      // place value and money: add pieces, tap one to take it away
      beads: { v: [], sum: v => v.reduce((a, b) => a + b, 0), piece: s => ({ 100: `<span class="hsq"></span>`, 10: `<span class="tbar"></span>`, 1: `<span class="one"></span>` })[s] },
      coins: { v: [], sum: v => v.reduce((a, b) => a + b, 0), piece: s => M.coin(s) },
      clock: { v: 0, sum: v => v },
      shade: { v: { d: 1, on: new Set() }, sum: v => v.on.size / v.d }
    }[p.kind];
    let v = K.v, over = false; const pieces = p.kind === "beads" || p.kind === "coins";
    el.innerHTML = `<div class="made ${p.kind}" id="made"></div><div class="controls" id="ctl"></div>${DONE}`;
    const made = el.querySelector("#made"), ctl = el.querySelector("#ctl"), ok = el.querySelector("#ok");
    const draw = () => {
      if (pieces) { v.sort((a, b) => b - a); made.innerHTML = v.map((s, i) => `<button class="piece s${s}" data-i="${i}" aria-label="Take away ${s}">${K.piece(s)}</button>`).join("") || `<span class="hint">Tap to add</span>`;
        all(made, ".piece").forEach(b => b.onclick = () => { if (over) return; v.splice(+b.dataset.i, 1); api.fx("tap"); draw(); }); }
      else if (p.kind === "clock") made.innerHTML = M.clock(Math.floor(v / 60) || 12, v % 60);
      else { made.innerHTML = M.fracPic(0, v.d, p.d === 3 || p.d === 6 ? "pie" : "bar"); all(made, "rect,path").forEach((s, i) => { s.setAttribute("fill", v.on.has(i) ? "#7AAEFF" : "#fff"); s.onclick = () => { if (over || v.d === 1) return; v.on.has(i) ? v.on.delete(i) : v.on.add(i); api.fx("tap"); draw(); }; }); }
    };
    if (pieces) ctl.innerHTML = p.sizes.map(s => `<button class="add" data-s="${s}" aria-label="Add ${s}">${K.piece(s)}<b>+${s}${p.kind === "coins" ? "¢" : ""}</b></button>`).join("");
    else if (p.kind === "clock") ctl.innerHTML = [["Hour", [-60, 60]], ["Minutes", p.step === 1 ? [-5, -1, 1, 5] : [-p.step, p.step]]].map(([t, by]) => `<div class="dial"><span>${t}</span>${by.map(n => `<button class="btn" data-by="${n}">${n < 0 ? "−" : "+"}${Math.abs(n) === 60 ? 1 : Math.abs(n)}</button>`).join("")}</div>`).join("");
    else ctl.innerHTML = `<div class="dial"><span>Cut into</span>${[2, 3, 4, 6, 8].map(d => `<button class="btn" data-d="${d}">${d}</button>`).join("")}</div>`;
    ctl.onclick = e => {
      const b = e.target.closest("button"); if (!b || over) return; api.fx("tap");
      if (b.dataset.s) { if (v.filter(x => x == b.dataset.s).length < 12) v.push(+b.dataset.s); }
      else if (b.dataset.by) { const n = +b.dataset.by; v = Math.abs(n) === 60 ? (v + n + 720) % 720 : Math.floor(v / 60) * 60 + (v % 60 + n + 60) % 60; }
      else v = { d: +b.dataset.d, on: new Set() };
      draw();
    };
    ok.onclick = () => { if (Math.abs(K.sum(v) - p.target) < 1e-6) { over = true; ok.disabled = true; return api.done(); } api.miss(made, p.tell ? p.tell(K.sum(v)) : []); };
    draw();
    return { show() {
      over = true; ok.hidden = true; ctl.hidden = true;
      if (pieces) { v = []; let t = p.target; for (const s of p.sizes) while (t >= s) { v.push(s); t -= s; } } else v = p.kind === "clock" ? p.target : { d: p.d, on: new Set(range(0, p.n - 1)) };
      draw(); return true;
    } };
  }
  return { pick, map, pad, pop, sort, pairs, order, beat, ladder, trace, give, race, line, make };
})();
