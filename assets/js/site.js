/* Portfolio replica — behaviour layer (vanilla JS, no build step).
   Every timing below was measured on the source site unless marked "inferred". */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- spring (measured nav spring: stiffness 280, damping 28, mass 1) ---------- */
  function spring({ from, to, stiffness = 280, damping = 28, mass = 1, onUpdate, onDone }) {
    if (reduce) { onUpdate(to); onDone && onDone(); return; }
    let x = from, v = 0, last = performance.now();
    const step = (now) => {
      let dt = Math.min(0.032, (now - last) / 1000); last = now;
      const sub = 4; dt /= sub;
      for (let i = 0; i < sub; i++) { const a = (-stiffness * (x - to) - damping * v) / mass; v += a * dt; x += v * dt; }
      onUpdate(x);
      if (Math.abs(x - to) < 0.2 && Math.abs(v) < 0.2) { onUpdate(to); onDone && onDone(); return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- nav: sliding pill. Remembers the previous page so the pill slides on arrival ---------- */
  const keys = ['home', 'fun', 'about', 'talks'];
  let current = document.body.dataset.nav;
  $$(`.nav a[data-key="${current}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
  const prev = sessionStorage.getItem('nav-prev');
  const measure = (nav, key) => {
    const inner = $('.nav__in', nav), a = $(`a[data-key="${key}"]`, nav);
    if (!a) return null;
    const ir = inner.getBoundingClientRect(), ar = a.getBoundingClientRect();
    return { left: ar.left - ir.left, width: ar.width };
  };
  $$('.nav').forEach((nav) => {
    const dot = $('.nav__dot', nav);
    if (!dot) return;
    const place = (l, w) => { dot.style.left = l + 'px'; dot.style.width = w + 'px'; nav.classList.toggle('nav--ready', w > 0); };
    /* re-measure whenever the nav's size changes (fonts load, nav becomes visible, window resizes) */
    const sync = () => { const m = measure(nav, current); if (m && m.width > 0) place(m.left, m.width); };
    const to = measure(nav, current);
    const from = prev && prev !== current ? measure(nav, prev) : null;
    if (to && to.width > 0 && from && from.width > 0 && nav.offsetWidth) {
      place(from.left, from.width);
      spring({ from: 0, to: 1, onUpdate: (t) => place(from.left + (to.left - from.left) * t, from.width + (to.width - from.width) * t) });
    } else sync();
    if (window.ResizeObserver) new ResizeObserver(() => { if (!nav.classList.contains('nav--moving')) sync(); }).observe(nav);
    addEventListener('resize', sync);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
    addEventListener('load', sync);
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.nav a[data-key]');
    if (a) sessionStorage.setItem('nav-prev', current || '');
  });
  if (current) sessionStorage.setItem('nav-prev', current);

  /* on the home page the pill follows "Recent work": on click, on hash change and while scrolling */
  const workEl = document.getElementById('work');
  const isHome = current === 'home' && workEl && /(^|\/)(home\.html)?$/.test(location.pathname);
  if (isHome) {
    const setKey = (key) => {
      if (key === current) return;
      const old = current; current = key;
      $$('.nav').forEach((nav) => {
        $$('a[data-key]', nav).forEach((a) => (a.dataset.key === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
        const dot = $('.nav__dot', nav), from = measure(nav, old), to = measure(nav, key);
        if (!dot || !to || !to.width) return;
        if (from && from.width && nav.offsetWidth) spring({ from: 0, to: 1, onUpdate: (t) => { dot.style.left = from.left + (to.left - from.left) * t + 'px'; dot.style.width = from.width + (to.width - from.width) * t + 'px'; } });
        else { dot.style.left = to.left + 'px'; dot.style.width = to.width + 'px'; }
      });
      sessionStorage.setItem('nav-prev', key);
    };
    const spyWork = () => setKey(workEl.getBoundingClientRect().top < innerHeight * 0.45 ? 'work' : 'home');
    addEventListener('scroll', spyWork, { passive: true });
    addEventListener('hashchange', spyWork);
    if (location.hash === '#work') setTimeout(spyWork, 400);
  }

  /* testimonials carousel (small screens): group the stickers into slides, add dots */
  const collage = $('.collage');
  if (collage) {
    const items = [...collage.children];
    const groups = [[0, 4], [1, 6], [2, 3], [5]];
    const mq = matchMedia('(max-width: 767px)');
    const dots = document.createElement('div'); dots.className = 'collage-dots'; dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Testimonials');
    collage.after(dots);
    let slides = [];
    const mark = () => { const mid = collage.scrollLeft + collage.clientWidth / 2; let best = 0, d = 1e9; slides.forEach((s, i) => { const k = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (k < d) { d = k; best = i; } }); [...dots.children].forEach((b, i) => b.setAttribute('aria-current', String(i === best))); };
    const build = () => {
      if (mq.matches && !slides.length) {
        slides = groups.map((g) => { const s = document.createElement('div'); s.className = 'collage-slide'; g.forEach((k) => s.appendChild(items[k])); return s; });
        slides.forEach((s) => collage.appendChild(s));
        dots.innerHTML = '';
        slides.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show testimonial group ' + (i + 1)); b.addEventListener('click', () => collage.scrollTo({ left: s.offsetLeft - (collage.clientWidth - s.offsetWidth) / 2, behavior: 'smooth' })); dots.appendChild(b); });
        mark();
      } else if (!mq.matches && slides.length) {
        items.forEach((it) => collage.appendChild(it));
        slides.forEach((s) => s.remove()); slides = []; dots.innerHTML = '';
      }
    };
    collage.addEventListener('scroll', mark, { passive: true });
    mq.addEventListener('change', build); build();
  }

  /* small screens: start the card row with the middle card centred */
  const row = $('.hero__cards');
  if (row) { const mid = $('.fan--3', row); const centre = () => { if (row.scrollWidth > row.clientWidth && mid) row.scrollLeft = mid.offsetLeft - (row.clientWidth - mid.offsetWidth) / 2; }; centre(); addEventListener('load', centre); }

  /* compact floating nav appears once the header has scrolled away (.3s ease-out) */
  const float = $('.nav--float');
  if (float) {
    const onScroll = () => float.classList.toggle('is-on', scrollY > 140);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- reveal: once, 20% visible ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));
  // tall elements can never reach 20% — reveal them when they touch the viewport
  $$('[data-reveal]').forEach((el) => { if (el.offsetHeight > innerHeight * 4.5) { el.classList.add('is-in'); } });

  /* ---------- hero: fan-out of the four cards (inferred from intro frames: straight + faded → tilted over ~1s) ---------- */
  $$('.fan[data-rot]').forEach((el, i) => {
    const r = +el.dataset.rot; el.style.setProperty('--rot', r + 'deg');
    if (reduce) return;
    el.animate([{ opacity: 0, transform: 'translateY(28px) rotate(0deg)' }, { opacity: 1, transform: `translateY(0) rotate(${r}deg)` }],
      { duration: 1000, delay: 120 + i * 90, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
  });
  $$('.fan video').forEach((v) => { v.play && v.play().catch(() => {}); });

  /* ---------- smooth hash scroll with header offset ---------- */
  const hashGo = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const t = id && document.getElementById(id);
    if (t) setTimeout(() => scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' }), 60);
  };
  hashGo(); addEventListener('hashchange', hashGo);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"], a[href*="home.html#"]');
    if (!a) return;
    const h = a.getAttribute('href').split('#')[1];
    const t = h && document.getElementById(h);
    if (t && (a.getAttribute('href').startsWith('#') || /home\.html|\/$/.test(location.pathname))) {
      e.preventDefault(); history.pushState(null, '', '#' + h);
      scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
    }
  });

  /* ---------- timeline: dot activation + growing progress line (measured: 2px, gradient primary→transparent) ---------- */
  const tl = $('.tl');
  if (tl) {
    const fill = $('.tl__fill', tl), items = $$('.tl__item', tl);
    const upd = () => {
      const r = tl.getBoundingClientRect();
      const prog = Math.max(0, Math.min(r.height, innerHeight * 0.55 - r.top));
      if (fill) fill.style.height = prog + 'px';
      items.forEach((it) => { const b = it.getBoundingClientRect(); it.classList.toggle('is-active', b.top < innerHeight * 0.55 && b.bottom > innerHeight * 0.3); });
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* ---------- indie apps carousel (auto-advance inferred: 5s) ---------- */
  const car = $('[data-carousel]');
  if (car) {
    const slides = $$('.slide', car), tiles = $$('.app-tile'), dotsEl = $('.apps__dots', car);
    let i = 0, timer;
    const dots = slides.map((_, n) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Show app ' + (n + 1)); b.onclick = () => go(n, true); dotsEl.appendChild(b); return b; });
    const go = (n, user) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-on', k === i));
      tiles.forEach((t, k) => t.classList.toggle('is-on', k === i));
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
      const t = tiles[i], strip = t.parentElement; strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' });
      if (user) restart();
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 5000); };
    tiles.forEach((t, k) => t.addEventListener('click', () => go(k, true)));
    car.addEventListener('mouseenter', () => clearInterval(timer)); car.addEventListener('mouseleave', restart);
    go(0); restart();
  }

  /* ---------- talks page: Talks | Writings segmented tabs ---------- */
  $$('[role=tablist]').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    tabs.forEach((tab) => tab.addEventListener('click', () => {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); const p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      history.replaceState(null, '', '#' + tab.dataset.tab);
    }));
    const want = location.hash.slice(1); const init = tabs.find((t) => t.dataset.tab === want); if (init) init.click();
  });

  /* ---------- about: journey pills expand (DOM carries 3 bullets per role; open-on-hover/click is inferred) ---------- */
  $$('.pill').forEach((p) => {
    const open = (v) => p.classList.toggle('is-open', v);
    p.addEventListener('mouseenter', () => matchMedia('(hover:hover)').matches && open(true));
    p.addEventListener('mouseleave', () => open(false));
    p.querySelector('.pill__in').addEventListener('click', () => p.classList.toggle('is-open'));
  });


  /* ---------- certifications: show 5, expand, open certificate in viewer ---------- */
  const certAll = $('#certall');
  if (certAll) certAll.addEventListener('click', () => {
    const on = certAll.getAttribute('aria-expanded') !== 'true';
    $$('#certlist [data-more]').forEach((li) => { li.hidden = !on; });
    $('#certlist').classList.toggle('is-open', on);
    certAll.setAttribute('aria-expanded', String(on));
    certAll.textContent = on ? 'Show fewer' : 'Show all ' + certAll.dataset.n;
  });
  $$('[data-cert]').forEach((btn) => btn.addEventListener('click', () => btn.previousElementSibling.click()));

  /* ---------- case-study image viewer: click an image to open it large; click again or use +/- to zoom ---------- */
  const zoomables = $$('.fig img, .case-hero img, .badge img, .gallery img');
  if (zoomables.length) {
    const box = document.createElement('div');
    box.className = 'imgview'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML = '<div class="imgview__bar"><button type="button" data-z="out" aria-label="Zoom out">−</button><span class="imgview__pct">100%</span><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="fit" aria-label="Fit to screen">Fit</button><button type="button" data-z="close" aria-label="Close">✕</button></div><div class="imgview__stage"><img alt=""></div>';
    document.body.appendChild(box);
    const stage = $('.imgview__stage', box), big = $('img', box), pct = $('.imgview__pct', box);
    let z = 1, opener = null;
    const fitWidth = () => Math.min(innerWidth - 32, big.naturalWidth || innerWidth);
    const apply = () => { big.style.width = Math.round(fitWidth() * z) + 'px'; pct.textContent = Math.round(z * 100) + '%'; stage.classList.toggle('is-zoomed', z > 1.01); };
    const setZ = (v) => { z = Math.max(1, Math.min(4, v)); apply(); };
    const open = (img) => { opener = img; big.src = img.currentSrc || img.src; big.alt = img.alt; z = 1; box.hidden = false; document.body.classList.add('no-scroll'); big.onload = apply; apply(); stage.scrollTo(0, 0); $('[data-z=close]', box).focus(); };
    const close = () => { box.hidden = true; document.body.classList.remove('no-scroll'); if (opener) opener.focus(); };
    zoomables.forEach((img) => { img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', (img.alt || 'Image') + ' — open larger'); img.classList.add('is-zoomable'); img.addEventListener('click', () => open(img)); img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } }); });
    box.addEventListener('click', (e) => { const a = e.target.closest('[data-z]'); if (a) { const k = a.dataset.z; if (k === 'in') setZ(z + 0.5); else if (k === 'out') setZ(z - 0.5); else if (k === 'fit') setZ(1); else close(); return; } if (e.target === big) setZ(z > 1.01 ? 1 : 2); else if (e.target === stage) close(); });
    addEventListener('keydown', (e) => { if (box.hidden) return; if (e.key === 'Escape') close(); else if (e.key === '+' || e.key === '=') setZ(z + 0.5); else if (e.key === '-') setZ(z - 0.5); else if (e.key === '0') setZ(1); });
    stage.addEventListener('wheel', (e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZ(z + (e.deltaY < 0 ? 0.25 : -0.25)); } }, { passive: false });
    addEventListener('resize', () => { if (!box.hidden) apply(); });
  }

  /* ---------- testimonial lightbox ---------- */
  const modal = $('.modal');
  if (modal) {
    const body = $('.modal__body', modal);
    $$('[data-note]').forEach((n) => n.addEventListener('click', () => { body.innerHTML = n.innerHTML; modal.classList.add('is-open'); }));
    const close = () => modal.classList.remove('is-open');
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.modal__x')) close(); });
    addEventListener('keydown', (e) => e.key === 'Escape' && close());
  }

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) {}
    const note = $('.copy-note', b.parentElement); if (note) { note.classList.add('is-on'); setTimeout(() => note.classList.remove('is-on'), 1600); }
  }));

  /* ---------- password gate (front-end only) ---------- */
  const gate = $('[data-gate]');
  if (gate) {
    const slug = gate.dataset.gate, content = $('[data-case]');
    const unlock = () => { gate.hidden = true; content.hidden = false; document.body.classList.remove('is-gated'); scrollTo(0, 0); };
    if (sessionStorage.getItem('unlocked:' + slug) === '1') unlock();
    const input = $('input', gate), btn = $('.go', gate), err = $('.err', gate), box = $('.gate__box', gate);
    input.addEventListener('input', () => { btn.disabled = !input.value.trim(); err.textContent = ''; });
    gate.addEventListener('submit', (e) => {
      e.preventDefault();
      if (input.value.trim().toLowerCase() === 'ilovedesign') { sessionStorage.setItem('unlocked:' + slug, '1'); unlock(); }
      else { err.textContent = 'That passcode is not right.'; box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    });
  }

  /* ---------- case study: table of contents scroll-spy ---------- */
  const toc = $('.toc');
  if (toc) {
    const links = $$('a[href^="#"]', toc), targets = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const spy = () => {
      let idx = 0; targets.forEach((t, k) => { if (t.getBoundingClientRect().top < innerHeight * 0.35) idx = k; });
      links.forEach((a) => a.classList.toggle('is-on', a === links[idx]));
      const parent = links[idx].closest('.sub'); $$('.sub', toc).forEach((s) => s.hidden = !(s === parent || s.previousElementSibling === links[idx] || (s.previousElementSibling && s.previousElementSibling.classList.contains('is-on'))));
    };
    const art = $('.article');
    const vis = () => toc.classList.toggle('is-on', art.getBoundingClientRect().top < innerHeight * 0.55);
    addEventListener('scroll', () => { spy(); vis(); }, { passive: true }); spy(); vis();
  }

  /* ---------- AI section: steps appear one by one ---------- */
  const aid = $('.aid__steps');
  if (aid && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const items = $$('li', aid);
    aid.closest('.aid').classList.add('aid--js');
    let next = 0, busy = false;
    const seen = new Set();
    const pump = () => {
      if (busy) return;
      while (next < items.length && seen.has(next)) {
        busy = true; items[next++].classList.add('is-in');
        setTimeout(() => { busy = false; pump(); }, 600);
        return;
      }
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { seen.add(items.indexOf(e.target)); io.unobserve(e.target); pump(); }
    }), { threshold: 0.2 });
    items.forEach((li) => io.observe(li));
  }

  const tourFrame = $('.aid__tour-frame iframe');
  if (tourFrame) {
    const mobile = matchMedia('(max-width: 720px)');
    let reportedHeight = 0;
    const fit = () => {
      if (!mobile.matches) { tourFrame.style.height = ''; return; }
      if (reportedHeight > 0) tourFrame.style.height = Math.max(420, Math.min(reportedHeight, 5000)) + 'px';
    };
    addEventListener('message', (e) => {
      if (e.source !== tourFrame.contentWindow) return;
      if (!e.data || e.data.type !== 'pocket-tour-height') return;
      const next = Number(e.data.height);
      if (!Number.isFinite(next) || next < 1) return;
      reportedHeight = Math.ceil(next);
      fit();
    });
    mobile.addEventListener('change', fit);
    tourFrame.addEventListener('load', fit);
  }
})();
