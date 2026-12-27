(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* menu */
const hd = $('#hd'), nav = $('#nav'), menu = $('#menu');
const paint = () => hd.classList.toggle('on', scrollY > 40 || nav.classList.contains('open') || document.body.classList.contains('sub'));
const close = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', false); paint(); };
addEventListener('scroll', paint, { passive: true }); paint();
menu.onclick = () => { menu.setAttribute('aria-expanded', nav.classList.toggle('open')); paint(); };
nav.onclick = close;
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

/* slideshow */
const slides = $$('.slide'), tabs = $$('#tabs [data-s]'), stop = $('#stop');
if (slides.length) {
  let at = 0, run = !matchMedia('(prefers-reduced-motion:reduce)').matches, clock;
  const show = i => { const old = at; at = (i + slides.length) % slides.length; slides.forEach((s, k) => { s.classList.toggle('was', k === old && k !== at); s.classList.toggle('on', k === at); }); tabs.forEach((t, k) => t.setAttribute('aria-pressed', k === at)); };
  const arm = () => {
    clearInterval(clock); if (run) clock = setInterval(() => { if (!document.hidden) show(at + 1); }, 7000);
    $('.hero').classList.toggle('stop', !run);
    stop.innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="${run ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'}"/></svg>`;
    stop.setAttribute('aria-label', run ? 'Pause slideshow' : 'Play slideshow');
  };
  tabs.forEach((t, i) => t.onclick = () => { show(i); arm(); });
  stop.onclick = () => { run = !run; arm(); }; arm();
}

/* sector panels */
const pan = $$('#pan article');
pan.forEach(a => a.onmouseenter = a.onclick = () => pan.forEach(x => x.classList.toggle('on', x === a)));

/* gallery */
const grid = $('#grid'), box = $('#box');
if (grid) {
  const all = [...grid.children]; let cur = 0;
  const list = () => all.filter(b => !b.hidden);
  const see = i => { const l = list(); cur = (i + l.length) % l.length; const m = box.querySelector('img'), s = l[cur]; m.src = s.querySelector('img').src; m.alt = box.querySelector('b').textContent = s.querySelector('span').textContent; };
  $('#fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#fil button').forEach(x => x.setAttribute('aria-pressed', x === b)); all.forEach(p => p.hidden = !!b.dataset.f && p.dataset.g !== b.dataset.f); grid.classList.toggle('flat', !!b.dataset.f); grid.scrollLeft = 0; };
  grid.onclick = e => { const b = e.target.closest('button'); if (b) { see(list().indexOf(b)); box.showModal(); } };
  $$('[data-d]').forEach(b => b.onclick = () => see(cur + +b.dataset.d));
  box.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) see(cur + d); };
  box.onclick = e => { if (e.target === box || e.target.closest('[data-x]')) box.close(); };
  $$('[data-go]').forEach(b => b.onclick = () => grid.scrollBy({ left: b.dataset.go * grid.clientWidth * .7, behavior: 'smooth' }));
}

/* project cube: turns slowly and lands like a die when the pointer arrives */
const die = $('#die');
if (die) {
  const data = JSON.parse($('#pdata').textContent), scene = $('.scene'), tilt = $('.tilt'), faces = $$('.face'), rows = $$('#plist button'), dlg = $('#proj'), pause = $('#cs');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, SPEED = 16; // degrees per second
  const order = [1, 2, 3, 4, 0, 5], tip = f => f === 4 ? -90 : f === 5 ? 90 : 0;
  const below = (f, y) => { const b = f < 4 ? -90 * f : 0; return b + 360 * Math.floor((y + .5 - b) / 360); };
  const near = (f, y) => { const b = f < 4 ? -90 * f : 0; return b + 360 * Math.round((y - b) / 360); };
  let cur = 0, step = -1, rx = 0, ry = 0, on = !calm, hover = false, seen = false, landed = 0, hold = 0, last = 0, shot = 0;
  let from = { f: 0, x: 0, y: 0 }, to = { f: 1, x: 0, y: -90 };
  const put = () => { die.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
  const mark = f => { if (f === cur) return; cur = f; paintSide(); };
  const paintSide = () => { faces.forEach((x, k) => x.classList.toggle('on', k === cur)); rows.forEach((r, k) => r.setAttribute('aria-pressed', k === cur)); };
  const plan = () => { step = (step + 1) % 6; const f = order[step]; from = { f: cur, x: rx, y: ry }; to = { f, x: tip(f), y: below(f, ry) }; };
  const land = f => {
    const x = tip(f), y = near(f, ry); rx = x; ry = y; step = f === 0 ? 5 : order.indexOf(f); landed = 1; cur = f; paintSide();
    die.style.transition = calm ? 'none' : 'transform .52s cubic-bezier(.45,.05,.3,1)'; put();
    if (!calm && tilt.animate) {
      const t = tilt.offsetWidth, base = 'rotateX(-17deg) rotateY(-27deg)', up = v => ({ transform: `translateY(${-t * v}px) ${base}` });
      tilt.animate([{ ...up(0), easing: 'cubic-bezier(.2,.7,.4,1)' }, { ...up(.13), offset: .27, easing: 'cubic-bezier(.6,0,.9,.5)' }, { ...up(0), offset: .56, easing: 'cubic-bezier(.2,.6,.5,1)' }, { ...up(.032), offset: .74, easing: 'cubic-bezier(.5,0,.8,.5)' }, up(0)], { duration: 820 });
      scene.classList.remove('hit'); scene.offsetWidth; scene.classList.add('hit');
    }
  };
  const closest = () => { const p = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)) || 1, d = Math.max(Math.abs(rx - from.x), Math.abs(ry - from.y)); return d / p > .5 ? to.f : from.f; };
  const face = () => { pause.innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="${on ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'}"/></svg>`; pause.setAttribute('aria-label', on ? 'Pause rotation' : 'Start rotation'); };
  const wait = ms => { hold = performance.now() + ms; };
  const loop = t => {
    const dt = Math.min(t - last, 60) / 1000; last = t;
    if (on && seen && !hover && !drag && !dlg.open && !document.hidden && t > hold) {
      if (landed) { landed = 0; die.style.transition = 'none'; plan(); }
      const dx = to.x - rx, dy = to.y - ry, m = Math.max(Math.abs(dx), Math.abs(dy)), s = SPEED * dt;
      if (m <= s) { rx = to.x; ry = to.y; mark(to.f); plan(); } else { rx += dx / m * s; ry += dy / m * s; mark(closest()); }
      put();
    }
    requestAnimationFrame(loop);
  };
  const photo = i => {
    const l = data[cur].p; shot = (i + l.length) % l.length; $('#pi').src = `img/${l[shot][0]}.jpg`; $('#pi').alt = l[shot][1];
    $('#pc').textContent = `${l[shot][1]} (${shot + 1} of ${l.length})`; $$('#pth button').forEach((b, k) => b.setAttribute('aria-pressed', k === shot));
  };
  const open = () => {
    if (dlg.open) return; if (!landed) land(closest());
    const d = data[cur]; $('#pt').textContent = d.t; $('#px').textContent = d.x;
    $('#pth').innerHTML = d.p.map(p => `<button aria-label="${p[1]}"><img src="img/${p[0]}.jpg" alt=""></button>`).join('');
    $$('#pth button').forEach((b, k) => b.onclick = () => photo(k)); photo(0);
    $('#story').innerHTML = `<span class="tag">Sample text. The real project details will follow.</span><dl><div><dt>Sector</dt><dd>${d.s}</dd></div><div><dt>Place</dt><dd>Sample city</dd></div><div><dt>Year</dt><dd>Sample year</dd></div><div><dt>Client</dt><dd>Sample client</dd></div></dl><div class="tsr"><div><h4>The task</h4><p>${d.y[0]}</p></div><div><h4>Our solution</h4><p>${d.y[1]}</p></div><div><h4>The result</h4><p>${d.y[2]}</p></div></div>`;
    dlg.showModal(); dlg.scrollTop = 0;
  };
  const roll = f => { land(f); wait(5000); };
  const rollOpen = f => { if (landed && f === cur) return open(); roll(f); setTimeout(open, calm ? 0 : 880); };
  dlg.onclose = () => { hover = false; wait(1500); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }, { threshold: .2 }).observe(scene);
  let drag = null, moved = 0;
  scene.onpointerenter = e => { if (e.pointerType !== 'mouse') return; hover = true; if (!landed) land(closest()); };
  scene.onpointerleave = e => { if (e.pointerType !== 'mouse') return; hover = false; wait(700); };
  scene.onpointerdown = e => { drag = { x: e.clientX }; moved = 0; };
  addEventListener('pointermove', e => { if (!drag) return; moved = e.clientX - drag.x; if (Math.abs(moved) > 6) { die.style.transition = 'none'; die.style.transform = `rotateX(${rx}deg) rotateY(${ry + moved * .4}deg)`; } });
  const drop = e => {
    if (!drag) return; drag = null;
    if (e.type === 'pointercancel') { put(); return; }
    if (Math.abs(moved) > 30) roll(((landed ? cur : closest()) + (moved < 0 ? 1 : 5)) % 6);
    else { const f = e.target.closest && e.target.closest('.face'); put(); if (f) rollOpen(+f.dataset.p); }
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  $('#cp').onclick = () => roll((cur + 5) % 6); $('#cn').onclick = () => roll((cur + 1) % 6);
  pause.onclick = () => { on = !on; if (!on && !landed) land(closest()); hold = 0; face(); };
  rows.forEach((r, i) => r.onclick = () => { if (landed && cur === i) open(); else roll(i); });
  $('#co').onclick = () => { if (landed) open(); else rollOpen(closest()); };
  $$('#slist button').forEach(b => b.onclick = () => { land(+b.dataset.s); open(); });
  $('#pp').onclick = () => photo(shot - 1); $('#pn').onclick = () => photo(shot + 1);
  dlg.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) photo(shot + d); };
  dlg.onclick = e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); };
  die.style.transition = 'none'; face(); paintSide(); step = 5; plan(); if (calm) landed = 1; put(); requestAnimationFrame(loop);
}

/* cookie choice */
const KEY = 'selem-consent', bar = $('#cookie');
const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const set = v => { try { localStorage.setItem(KEY, v); } catch {} };
const map = $('.map'), empty = map && map.innerHTML;
const wire = () => { const b = map && map.querySelector('button'); if (b) b.onclick = () => draw(true); };
const draw = yes => {
  if (!map) return;
  if (yes) { if (!map.querySelector('iframe')) map.innerHTML = '<iframe title="Map of the SELEM Eurotech office" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Taunustor%201%2C%2060310%20Frankfurt%20am%20Main&output=embed"></iframe>'; }
  else { map.innerHTML = empty; wire(); }
};
const choose = v => { set(v); bar.hidden = true; draw(v === 'all'); };
$('#yes').onclick = () => choose('all'); $('#no').onclick = () => choose('necessary');
$$('[data-cookie]').forEach(b => b.onclick = () => { bar.hidden = false; $('#no').focus(); });
bar.hidden = !!get(); wire(); if (get() === 'all') draw(true);

/* contact form */
const f = $('#f'), ok = $('#ok');
if (f) f.onsubmit = async e => {
  e.preventDefault(); const b = f.querySelector('button'), d = new FormData(f); b.disabled = true; ok.textContent = 'Sending your message.';
  try {
    const r = await fetch('contact.php', { method: 'POST', body: d });
    const j = r.ok ? await r.json() : {}; if (!j.ok) throw 0;
    f.reset(); ok.textContent = 'Thank you. Your message is on its way and we will reply soon.';
  } catch {
    ok.textContent = 'Your message could not be sent from here. Please email us at '; const a = document.createElement('a');
    a.href = 'mailto:info@selem-eurotech.de?subject=' + encodeURIComponent('Project enquiry') + '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name')); a.textContent = 'info@selem-eurotech.de'; ok.append(a);
  }
  b.disabled = false;
};

/* shown on the preview address only and never on the company domain */
if (!/(^|\.)selem-eurotech\.de$/.test(location.hostname)) {
  const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.append(m);
  const now = (location.pathname.match(/design-(\d)/) || [])[1];
  const p = document.createElement('div'); p.id = 'pre'; p.innerHTML = [1, 2, 3, 4].map(n => `<a href="../design-${n}/"${n == now ? ' aria-current="page"' : ''}><span>Design </span>${n}</a>`).join(''); document.body.append(p); document.body.classList.add('preview');
}
})();
