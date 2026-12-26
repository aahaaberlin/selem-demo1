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
