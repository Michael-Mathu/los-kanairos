/*!
 * Los Kanairos — site behaviour (v3, photo-led)
 * Product imagery comes from assets/mockups (window.LK_MOCKUPS, built by
 * tools/build_manifest.py). Only a colourway with no image falls back to a
 * studio render from the 3D engine, which is loaded on demand.
 * GSAP/Lenis add motion; every section still works if they fail to load.
 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const introPlaying = !root.classList.contains('seen') && !reduce;
  let lenis = null;
  try { sessionStorage.setItem('lk-intro', '1'); } catch (e) { /* ok */ }
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  /* ---------------------------------------------------------------- */
  /* Catalogue (working copy: swap for the real store later)          */
  /* Order here = order on the site. sw = swatch [crown, letters].    */
  /* hero = the hero ground; card = the Drop 001 panel.               */
  /* ---------------------------------------------------------------- */
  const BONE = '#f6f1e7', INK = '#120f0f';
  const PRODUCTS = {
    maroon: {
      name: 'Maroon', gloss: '& white', price: 7500, sw: ['#6e1520', '#f2ede6'],
      hero: { bg: '#871014', ink: BONE, em: '#ffa3d2' }, card: { g: '#871014', i: BONE, e: '#ff8fc8' },
      cols: 'Maroon · white NBO · white roundel',
      note: '<b>Maroon & white.</b> Maroon crown, raised white NBO, white roundel.',
      story: 'Maroon and white, the colours of the original Los Kanairos artwork. In Swahili this red is damu ya mzee. Maroon crown, raised white NBO on the front, the Los Kanairos roundel in white on the left side.',
    },
    navy: {
      name: 'Navy', gloss: '& pink', price: 7500, sw: ['#1e2a55', '#e0489f'],
      hero: { bg: '#21366f', ink: BONE, em: '#ff5cb4' }, card: { g: '#21366f', i: BONE, e: '#ff6db8' },
      cols: 'Navy · pink NBO edged in white · pink roundel',
      note: '<b>Navy & pink.</b> Navy crown, hot-pink NBO edged in white, pink-ringed roundel.',
      story: 'Navy and pink: Nairobi after dark, Westlands to Kenyatta Avenue. Navy crown, hot-pink NBO edged in white, the roundel ringed in pink.',
    },
    green: {
      name: 'Green', gloss: '& gold', price: 7500, sw: ['#163d2b', '#d9a441'],
      hero: { bg: '#0f5c33', ink: BONE, em: '#f2c36b' }, card: { g: '#0f4a2c', i: BONE, e: '#f2b440' },
      cols: 'Forest green · gold NBO edged in white · gold roundel',
      note: '<b>Green & gold.</b> Forest-green crown, gold NBO edged in white, gold roundel.',
      story: 'Green and gold, kijani na dhahabu: the deep green of Karura Forest on the city’s northern edge. Forest-green crown, gold NBO edged in white, gold roundel.',
    },
    black: {
      name: 'Black', gloss: '& red', price: 7500, sw: ['#1a1c1c', '#e0473a'],
      hero: { bg: '#f6f1e7', ink: INK, em: '#d8322a', tone: 'dark' }, card: { g: '#100d0d', i: BONE, e: '#e8463a' },
      cols: 'Black · red NBO edged in white · grey roundel',
      note: '<b>Black & red.</b> Black crown, red NBO edged in white, grey roundel.',
      story: 'Black and red, nyeusi na nyekundu: two of the flag’s colours. Black crown, red NBO edged in white, the roundel in grey. The one that goes with everything.',
    },
    tan: {
      name: 'Tan', gloss: '& brown', price: 7500, sw: ['#c4b195', '#5a3c2a'],
      hero: { bg: '#5a3624', ink: BONE, em: '#e9cfa6' }, card: { g: '#d8c8a8', i: INK, e: '#5a3624' },
      cols: 'Tan · chocolate NBO · tonal roundel',
      note: '<b>Tan & brown.</b> Tan crown, chocolate-brown NBO, tonal roundel.',
      story: 'Tan and brown: dry-season colours, dust on the road out of town. Tan crown, chocolate-brown NBO, a tonal roundel. Quiet, until someone reads it.',
    },
    blue: {
      name: 'Blue', gloss: '& orange', price: 7500, sw: ['#1f4aa8', '#f07a2a'],
      hero: { bg: '#f26a1b', ink: INK, em: '#ffffff', tone: 'dark' }, card: { g: '#1f4aa8', i: BONE, e: '#f58a3a' },
      cols: 'Royal blue · orange NBO edged in white · orange roundel',
      note: '<b>Blue & orange.</b> Royal-blue crown, orange NBO edged in white, orange roundel.',
      story: 'Blue and orange: the road from Nairobi down to the coast, and the sun going down over the ocean. Royal-blue crown, orange NBO edged in white, orange roundel.',
    },
    red: {
      name: 'Red', gloss: '& white', price: 7500, sw: ['#c42a24', '#f2ede6'],
      hero: { bg: '#120f0f', ink: BONE, em: '#ff5a4f' }, card: { g: '#c42a24', i: BONE, e: '#120f0f' },
      cols: 'Red · white NBO edged in black · white roundel',
      note: '<b>Red & white.</b> Red crown, white NBO edged in black, white roundel.',
      story: 'Red and white, nyekundu na nyeupe. Red crown, white NBO edged in black, white roundel. For the loudest person in the room.',
    },
    olive: {
      name: 'Olive', gloss: '& cream', price: 7500, sw: ['#5f6438', '#eee2c4'],
      hero: { bg: '#2f3519', ink: BONE, em: '#e2b04a' }, card: { g: '#5f6438', i: BONE, e: '#e2b04a' },
      cols: 'Olive · cream NBO edged in gold · gold roundel',
      note: '<b>Olive & cream.</b> Olive crown, cream NBO edged in gold, gold roundel.',
      story: 'Olive and cream: the colours of the plains south of the city, where the national park runs up to the skyline. Olive crown, cream NBO edged in gold, gold roundel.',
    },
  };
  const ORDER = Object.keys(PRODUCTS);
  const SIZES = [['6⅞', '54.9'], ['7', '55.8'], ['7⅛', '56.8'], ['7¼', '57.7'], ['7⅜', '58.7'], ['7½', '59.6'], ['7⅝', '60.6'], ['7¾', '61.5'], ['7⅞', '62.5'], ['8', '63.5']];
  const DROP = new Date('2026-12-12T12:12:00+03:00'); // Jamhuri Day, 12:12 EAT
  const KES_PER_USD = 129; // working rate

  // real renders / photos (assets/mockups), then studio renders as a fallback
  const MOCK = (window.LK_MOCKUPS && typeof window.LK_MOCKUPS === 'object') ? window.LK_MOCKUPS : {};
  const photo = (cw, view) => (MOCK[cw] && MOCK[cw][view]) || null;
  const SHOTS = {};
  const imageFor = (cw) => photo(cw, '34') || photo(cw, 'hero') || SHOTS[cw] || '';
  const altFor = (cw) => `${PRODUCTS[cw].name} cap: ${PRODUCTS[cw].cols.toLowerCase()}`;

  /* ---------------------------------------------------------------- */
  /* Toast                                                             */
  /* ---------------------------------------------------------------- */
  const toastEl = $('[data-toast]');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  }

  /* ---------------------------------------------------------------- */
  /* Intro: 000 -> 254                                                 */
  /* ---------------------------------------------------------------- */
  const intro = $('.intro');
  if (intro && !introPlaying) intro.remove();
  if (intro && introPlaying) {
    const num = $('[data-intro-count]', intro);
    const t0 = performance.now(), dur = 1500;
    const ease = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      num.textContent = String(Math.round(ease(p) * 254)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    $$('.intro__mark > *', intro).forEach((m, i) => m.animate(
      [{ opacity: 0, transform: 'translateY(30px) scale(.94)' }, { opacity: 1, transform: 'none' }],
      { duration: 1100, delay: 120 + i * 110, easing: 'cubic-bezier(.2,.75,.1,1)', fill: 'both' },
    ));
    setTimeout(() => {
      const a = intro.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 950, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
      a.onfinish = () => intro.remove();
    }, 1850);
  }
  const D0 = introPlaying ? 2.05 : 0.15; // when the hero starts to perform

  /* ---------------------------------------------------------------- */
  /* Build the colourway UI from PRODUCTS                              */
  /* ---------------------------------------------------------------- */
  const swWrap = $('[data-swatches]');
  swWrap.innerHTML = ORDER.map((id, k) => {
    const p = PRODUCTS[id];
    return `<button type="button" role="radio" aria-checked="${k === 0}" data-cw="${id}" title="${esc(p.name)}"><i style="--a:${p.sw[0]};--b:${p.sw[1]}"></i><span class="sr">${esc(p.name)}</span></button>`;
  }).join('');

  const track = $('.drop__track'), dropEnd = $('.drop__end');
  ORDER.forEach((id, k) => {
    const p = PRODUCTS[id];
    const el = document.createElement('article');
    el.className = 'panel product';
    el.dataset.cw = id;
    el.dataset.tone = p.card.i === INK ? 'dark' : 'light';
    el.style.cssText = `--g:${p.card.g};--i:${p.card.i};--e:${p.card.e};--tilt:${k % 2 ? 2 : -2}deg`;
    el.innerHTML = `
      <p class="product__giant" aria-hidden="true">${esc(p.name)}</p>
      <button class="product__media" type="button" data-open="${id}" aria-label="View ${esc(p.name)}" data-cursor="View">
        <svg class="product__ph mark" viewBox="0 0 322 338" aria-hidden="true"><use href="#lk-nbo"/></svg>
        <img class="product__img" data-shot="${id}" alt="${esc(altFor(id))}" decoding="async" hidden>
        <img class="product__img product__img--alt" data-shot-alt="${id}" alt="" decoding="async" hidden>
      </button>
      <div class="product__meta">
        <p class="product__no">Nº 001–254 · ${pad(k + 1)}/${pad(ORDER.length)}</p>
        <h3>${esc(p.name)} <em>${esc(p.gloss)}</em></h3>
        <p class="product__cols">${esc(p.cols)}</p>
        <p class="product__price" data-price="${p.price}">KES ${p.price.toLocaleString('en-KE')}</p>
        <button class="btn btn--light" type="button" data-open="${id}">Choose size</button>
      </div>`;
    track.insertBefore(el, dropEnd);
  });

  /* ---------------------------------------------------------------- */
  /* Currency                                                          */
  /* ---------------------------------------------------------------- */
  let currency = store.get('lk-cur', 'KES') === 'USD' ? 'USD' : 'KES';
  const fmt = (kes) => (currency === 'KES' ? 'KES ' + kes.toLocaleString('en-KE') : 'USD ' + Math.round(kes / KES_PER_USD));
  function paintPrices() {
    $$('[data-price]').forEach((el) => { el.textContent = fmt(+el.dataset.price); });
    $$('[data-currency]').forEach((b) => { b.textContent = currency; });
    if (sheetCw) $('[data-sheet-price]').textContent = fmt(PRODUCTS[sheetCw].price);
    renderBag();
  }
  $$('[data-currency]').forEach((b) => b.addEventListener('click', () => {
    currency = currency === 'KES' ? 'USD' : 'KES';
    store.set('lk-cur', currency);
    paintPrices();
    toast(currency === 'USD' ? 'Showing prices in US dollars' : 'Showing prices in Kenyan shillings');
  }));

  /* ---------------------------------------------------------------- */
  /* Nairobi clock + drop countdown                                    */
  /* ---------------------------------------------------------------- */
  const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit', hour12: false });
  const cd = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
  let live = false;
  function tick() {
    const t = clockFmt.format(new Date());
    $$('[data-clock]').forEach((el) => { if (el.textContent !== t) el.textContent = t; });
    let ms = DROP.getTime() - Date.now();
    live = ms <= 0;
    ms = Math.max(ms, 0);
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    if (cd.d) { cd.d.textContent = pad(d); cd.h.textContent = pad(h); cd.m.textContent = pad(m); cd.s.textContent = pad(s); }
    $$('[data-cd-inline]').forEach((el) => { el.textContent = live ? 'Live now' : `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`; });
    const co = $('[data-checkout]');
    if (live && co.disabled) { co.disabled = false; co.textContent = 'Checkout'; }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------------------------------------------------------------- */
  /* Header tone, menu, next-drop card                                 */
  /* ---------------------------------------------------------------- */
  const header = $('#header');
  const hero = $('.hero');
  const TONES = {
    '.manifesto': 'dark', '.band': 'dark', '.drop__intro': 'light', '.drop__end': 'light', '.craft': 'dark',
    '.kanga': 'light', '.marks': 'dark', '.lockup': 'light', '.city': 'light', '.marquee': 'light', '.list': 'dark', '.footer': 'light',
  };
  Object.entries(TONES).forEach(([sel, tone]) => $$(sel).forEach((el) => { el.dataset.tone = tone; }));

  const headParts = [...header.children];
  const nextdrop = $('.nextdrop');
  const quiet = [$('#drop'), $('#list'), $('.footer')];
  let uiRaf = 0;
  function paintUI() {
    uiRaf = 0;
    // header ink follows whatever ground sits under each part of it
    headParts.forEach((part) => {
      const r = part.getBoundingClientRect();
      const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
      let tone = 'light';
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.closest('.site-header, .menu, .nextdrop, .cursor')) continue;
        const t = el.closest('[data-tone]');
        if (t) { tone = t.dataset.tone; break; }
      }
      if (part.dataset.tone !== tone) part.dataset.tone = tone;
    });
    if (nextdrop) {
      const vh = window.innerHeight;
      let on = window.scrollY > vh * 0.85;
      if (on) on = !quiet.some((el) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < vh * 0.8 && r.bottom > vh * 0.2; });
      nextdrop.classList.toggle('is-on', on);
    }
  }
  const queueUI = () => { if (!uiRaf) uiRaf = requestAnimationFrame(paintUI); };
  window.addEventListener('scroll', queueUI, { passive: true });
  window.addEventListener('resize', queueUI);

  const burger = $('.menu-btn'), menu = $('#menu');
  let menuT;
  function setMenu(open) {
    clearTimeout(menuT);
    burger.setAttribute('aria-expanded', String(open));
    root.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      if (lenis) lenis.stop();
    } else {
      menu.classList.remove('is-open');
      menuT = setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 900);
      if (lenis) lenis.start();
    }
  }
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.5 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', id);
  });

  /* ---------------------------------------------------------------- */
  /* Custom cursor (desktop, fine pointer)                             */
  /* ---------------------------------------------------------------- */
  const cursor = $('.cursor');
  if (cursor && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.classList.add('has-cursor');
    const label = $('.cursor__label', cursor);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.28; cy += (y - cy) * 0.28;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target instanceof Element ? e.target : null;
      const lab = t && t.closest('[data-cursor]');
      const hot = !lab && t && t.closest('a, button, label, select, [role="radio"]');
      if (lab) label.textContent = lab.dataset.cursor;
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-hover', !!hot);
    }, { passive: true });
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = ''; });
  }

  /* ---------------------------------------------------------------- */
  /* Radio-style swatch groups                                         */
  /* ---------------------------------------------------------------- */
  function radioGroup(buttons, key, onPick) {
    const pick = (id, focus) => {
      buttons.forEach((b) => {
        const on = b.dataset[key] === id;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      onPick(id);
    };
    buttons.forEach((b, i) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => pick(b.dataset[key]));
      b.addEventListener('keydown', (e) => {
        const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!dir) return;
        e.preventDefault();
        pick(buttons[(i + dir + buttons.length) % buttons.length].dataset[key], true);
      });
    });
    return pick;
  }

  /* ---------------------------------------------------------------- */
  /* Images: set, fade in when loaded                                  */
  /* ---------------------------------------------------------------- */
  const warm = new Set(); // photos already decoded: they swap in with no fade
  function setImg(img, src, alt) {
    if (!img) return;
    if (alt != null) img.alt = alt;
    if (!src) { img.hidden = true; img.removeAttribute('src'); return; }
    if (img.getAttribute('src') === src) { img.hidden = false; return; }
    const ready = warm.has(src);
    if (!ready) img.classList.remove('is-loaded');
    img.onload = () => img.classList.add('is-loaded');
    img.src = src;
    img.hidden = false;
    if (ready || (img.complete && img.naturalWidth)) img.classList.add('is-loaded');
  }
  function warmUp() {
    ORDER.forEach((id) => {
      const src = imageFor(id);
      if (!src || warm.has(src)) return;
      const im = new Image();
      im.src = src;
      (im.decode ? im.decode() : Promise.reject()).then(() => warm.add(src), () => { im.onload = () => warm.add(src); });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Hero: colourway ground + photo deck                               */
  /* ---------------------------------------------------------------- */
  let heroCw = ORDER[0];
  const deck = { front: $('[data-deck="front"]'), b1: $('[data-deck="b1"]'), b2: $('[data-deck="b2"]') };
  const frontCard = $('.hero__card--front');
  const back1 = $('.hero__card--b1'), back2 = $('.hero__card--b2');
  const DIM = 'brightness(.7) saturate(.9)', LIT = 'brightness(1) saturate(1)';
  let deckAnims = [];

  // A card's resting pose, read from the CSS that places it (translate %, rotate deg, scale).
  function pose(card) {
    const cs = getComputedStyle(card);
    if (card === frontCard) return { x: 0, y: 0, r: parseFloat(cs.rotate) || 0, s: 1 };
    const n = (v) => parseFloat(cs.getPropertyValue(v)) || 0;
    const sp = n('--spread'), fan = n('--fan');
    return { x: (n('--bx') + n('--fx') * fan) * sp, y: n('--by'), r: (n('--br') + n('--fr') * fan) * sp, s: parseFloat(cs.scale) || 1 };
  }
  // The transform that makes a card resting at pose a appear at pose b.
  const at = (a, b) => `scale(${1 / a.s}) rotate(${-a.r}deg) translate(${b.x - a.x}%, ${b.y - a.y}%) rotate(${b.r}deg) scale(${b.s})`;

  // Deal the deck one step: the waiting card comes forward, the front card steps back, a new one slides in behind.
  function deal(dir) {
    const waiting = dir > 0 ? back2 : back1; // shows the new colourway's spot before the step
    const retreat = dir > 0 ? back1 : back2; // now holds the old front photo
    const pFront = pose(frontCard), pWait = pose(waiting), pRet = pose(retreat);
    const D = 1150, ease = 'cubic-bezier(.68,0,.16,1)';
    frontCard.style.zIndex = 3;
    retreat.style.zIndex = 2;
    const a = frontCard.animate([{ transform: at(pFront, pWait), filter: DIM }, { transform: 'none', filter: LIT }], { duration: D, easing: ease });
    deckAnims = [
      a,
      retreat.animate([{ transform: at(pRet, pFront), filter: LIT }, { transform: 'none', filter: DIM }], { duration: D, easing: ease }),
      waiting.animate(
        [{ transform: `translate(${-dir * 14}%, 2%) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 800, delay: 420, easing: 'cubic-bezier(.2,.75,.1,1)', fill: 'backwards' },
      ),
    ];
    a.onfinish = () => { if (deckAnims[0] === a) unstack(); };
  }
  function unstack() { [frontCard, back1, back2].forEach((c) => { c.style.zIndex = ''; }); }
  function paintDeck(id, mode) {
    const i = ORDER.indexOf(id), n = ORDER.length;
    const prev = ORDER[(i - 1 + n) % n], next = ORDER[(i + 1) % n];
    deckAnims.forEach((a) => a.cancel());
    deckAnims = [];
    unstack();
    setImg(deck.front, imageFor(id), altFor(id));
    setImg(deck.b1, imageFor(prev), '');
    setImg(deck.b2, imageFor(next), '');
    $('[data-deck-name]').textContent = PRODUCTS[id].name;
    frontCard.setAttribute('aria-label', `View ${PRODUCTS[id].name}`);
    if (!mode || reduce || !frontCard.animate) return;
    if (mode === 'next' || mode === 'prev') { deal(mode === 'next' ? 1 : -1); return; }
    deckAnims = [
      frontCard.animate(
        [{ transform: 'translateY(42px) rotate(-7deg) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 850, easing: 'cubic-bezier(.2,.75,.1,1)' },
      ),
      ...[back1, back2].map((c, k) => c.animate(
        [{ transform: `translateX(${k ? -40 : 40}px) rotate(0deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 900, delay: 80, easing: 'cubic-bezier(.2,.75,.1,1)' },
      )),
    ];
  }
  const cwNote = $('[data-cw-note]');
  function applyHero(id, mode) {
    const p = PRODUCTS[id];
    if (!p) return;
    heroCw = id;
    hero.style.setProperty('--hero-bg', p.hero.bg);
    hero.style.setProperty('--hero-ink', p.hero.ink);
    hero.style.setProperty('--em', p.hero.em);
    hero.dataset.tone = p.hero.tone || 'light';
    $('meta[name="theme-color"]').setAttribute('content', p.hero.bg);
    cwNote.innerHTML = p.note;
    if (mode && !reduce && cwNote.animate) {
      cwNote.getAnimations().forEach((a) => a.cancel());
      cwNote.animate({ opacity: [0, getComputedStyle(cwNote).opacity], transform: ['translateY(8px)', 'none'] }, { duration: 700, delay: 120, easing: 'cubic-bezier(.2,.75,.1,1)', fill: 'backwards' });
    }
    paintDeck(id, mode);
    paintCraft(!!mode);
    queueUI();
  }
  let booted = false, autoStep = false;
  const pickHero = radioGroup($$('[data-cw]', swWrap), 'cw', (id) => {
    if (!booted) { applyHero(id, false); return; }
    const i = ORDER.indexOf(heroCw), n = ORDER.length;
    const mode = id === heroCw ? false : id === ORDER[(i + 1) % n] ? 'next' : id === ORDER[(i - 1 + n) % n] ? 'prev' : 'pop';
    applyHero(id, mode);
    if (!autoStep) carousel.hold();
  });
  frontCard.addEventListener('click', () => openSheet(heroCw));

  /* ---------------------------------------------------------------- */
  /* Hero carousel: the colourways take turns                          */
  /* ---------------------------------------------------------------- */
  const carousel = (() => {
    const CYCLE = 4600;  // each colourway holds this long (ms)
    const HOLD = 10000;  // after someone picks one themselves, it stays a while longer
    const pick = $('.hero__pick'), toggle = $('[data-auto]'), bagEl = $('#bag');
    let enabled = !reduce, ready = false, onScreen = true, hover = false, keys = false;
    let t = 0, dur = CYCLE, last = 0, raf = 0, ringOn = null;

    const held = () => hover || keys || root.classList.contains('menu-open') || !bagEl.hidden || !!document.querySelector('dialog[open]');
    function ring(p) {
      const a = $('[data-cw][aria-checked="true"]', swWrap);
      if (ringOn && ringOn !== a) ringOn.style.removeProperty('--t');
      ringOn = a;
      if (a) a.style.setProperty('--t', p.toFixed(4));
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (held()) return;
      t += dt;
      if (t >= dur) {
        t = 0; dur = CYCLE;
        const i = ORDER.indexOf(heroCw);
        autoStep = true;
        pickHero(ORDER[(i + 1) % ORDER.length]);
        autoStep = false;
      }
      ring(t / dur);
    }
    function sync() {
      hero.classList.toggle('is-auto', ready && enabled);
      toggle.dataset.state = enabled ? 'playing' : 'paused';
      toggle.setAttribute('aria-label', enabled ? 'Pause the colourways' : 'Play the colourways');
      const run = ready && enabled && onScreen && !document.hidden;
      if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    toggle.addEventListener('click', () => {
      enabled = !enabled;
      if (enabled) { ready = true; t = 0; dur = CYCLE; ring(0); }
      sync();
      toast(enabled ? 'Colourways rotating' : 'Colourways paused');
    });
    pick.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
    pick.addEventListener('pointerleave', () => { hover = false; });
    const keyIn = (e) => { keys = e.target.matches(':focus-visible'); };
    const keyOut = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) keys = false; };
    [pick, frontCard].forEach((el) => { el.addEventListener('focusin', keyIn); el.addEventListener('focusout', keyOut); });
    document.addEventListener('visibilitychange', sync);
    if (window.IntersectionObserver) {
      new IntersectionObserver(([en]) => { onScreen = en.isIntersecting && en.intersectionRatio >= 0.35; sync(); }, { threshold: [0, 0.35, 0.6] }).observe(hero);
    }

    return {
      start(delay) { setTimeout(() => { ready = true; sync(); }, delay); sync(); },
      hold() { t = 0; dur = HOLD; ring(0); },
    };
  })();

  /* ---------------------------------------------------------------- */
  /* Drop 001 panels                                                   */
  /* ---------------------------------------------------------------- */
  function paintPanels() {
    ORDER.forEach((id) => {
      const a = $(`[data-shot="${id}"]`), b = $(`[data-shot-alt="${id}"]`);
      if (!a) return;
      const media = a.closest('.product__media');
      const main = imageFor(id);
      if (main) {
        setImg(a, main);
        media.classList.add('is-shot');
        media.classList.toggle('is-photo', !!(photo(id, '34') || photo(id, 'hero')));
      }
      const alt = photo(id, 'back') || photo(id, 'side');
      if (alt) { setImg(b, alt); media.classList.add('has-alt'); }
    });
  }

  /* ---------------------------------------------------------------- */
  /* The crown: a camera that walks round the photo                    */
  /* ---------------------------------------------------------------- */
  const craftStage = $('#craftStage');
  const craftImg = $('[data-craft-img]');
  const steps = $$('.step');
  const dots = $$('.craft__dots li');
  let focus = [600, 430, 1];
  function layoutCraft() {
    const iw = craftImg.naturalWidth, ih = craftImg.naturalHeight;
    const W = craftStage.clientWidth, H = craftStage.clientHeight;
    if (!iw || !W || !H) return;
    const [fx, fy, z] = focus;
    const S = Math.max(W / iw, H / ih) * z;
    const px = fx * (iw / 1200), py = fy * (ih / 896); // focus points are in 1200 x 896 render space
    const tx = Math.min(0, Math.max(W - iw * S, W / 2 - px * S));
    const ty = Math.min(0, Math.max(H - ih * S, H / 2 - py * S));
    craftImg.style.width = `${iw}px`;
    craftImg.style.height = `${ih}px`;
    craftImg.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${S.toFixed(4)})`;
  }
  craftImg.addEventListener('load', () => {
    layoutCraft();
    requestAnimationFrame(() => craftStage.classList.add('is-ready'));
  });
  if (window.ResizeObserver) new ResizeObserver(layoutCraft).observe(craftStage);
  function paintCraft(animate) {
    const src = imageFor(heroCw) || imageFor(ORDER.find((id) => imageFor(id)) || heroCw);
    $('[data-craft-cap]').textContent = `${PRODUCTS[heroCw].name} · Nº 001–254`;
    if (!src || craftImg.getAttribute('src') === src) return;
    craftImg.alt = altFor(heroCw);
    if (animate && craftImg.getAttribute('src') && craftImg.animate) {
      craftImg.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], { duration: 600 });
    }
    craftImg.src = src;
  }
  function activate(i) {
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    focus = (steps[i].dataset.focus || '600,430,1').split(',').map(Number);
    layoutCraft();
  }
  let stepIdx = 0, stepRaf = 0;
  const narrow = () => window.innerWidth < 900;
  function pickStep() {
    stepRaf = 0;
    const mid = window.innerHeight * (narrow() ? 0.74 : 0.5);
    let best = 0, bestD = Infinity;
    steps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.top + Math.min(r.height, 260) / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== stepIdx) { stepIdx = best; activate(best); }
  }
  window.addEventListener('scroll', () => { if (!stepRaf) stepRaf = requestAnimationFrame(pickStep); }, { passive: true });
  activate(0);

  /* ---------------------------------------------------------------- */
  /* Fallback: studio renders for any colourway without an image       */
  /* ---------------------------------------------------------------- */
  const loadScript = (src) => new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });
  async function ensureShots() {
    const need = ORDER.filter((id) => !photo(id, '34') && !photo(id, 'hero'));
    if (!need.length) return;
    try {
      if (!window.THREE) await loadScript('https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js');
      if (!window.LKCap || !window.LKCap.renderShots) await loadScript('js/cap.js');
      if (!(await window.LKCap.whenReady)) return;
      const urls = await window.LKCap.renderShots(need.map((id) => ({ colorway: id, view: 'product' })), 1200, 896);
      need.forEach((id, i) => { SHOTS[id] = urls[i]; });
      paintDeck(heroCw, false); paintPanels(); paintCraft(false); renderBag();
    } catch (err) {
      console.warn('[Los Kanairos] fallback renders unavailable:', err);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Kanga: Drop 001's cloth, drawn in code                            */
  /* ---------------------------------------------------------------- */
  const KANGA = {
    maroon: { ground: '#871014', border: '#120f0f', motif: '#e6048a', accent: '#f6f1e7', band: '#f6f1e7', text: '#120f0f', nboLine: '#120f0f', nboFill: '#f6f1e7' },
    navy: { ground: '#21366f', border: '#e6048a', motif: '#f6f1e7', accent: '#ffd27a', band: '#f6f1e7', text: '#21366f', nboLine: '#f6f1e7', nboFill: '#e6048a' },
    blue: { ground: '#1f4aa8', border: '#f26a1b', motif: '#f6f1e7', accent: '#120f0f', band: '#f6f1e7', text: '#1f4aa8', nboLine: '#120f0f', nboFill: '#f6f1e7' },
    black: { ground: '#120f0f', border: '#c9a14f', motif: '#e6048a', accent: '#f6f1e7', band: '#c9a14f', text: '#120f0f', nboLine: '#e6048a', nboFill: '#f6f1e7' },
  };
  function kangaSVG(c) {
    const W = 1500, H = 1000, B = 104, cx = W / 2, cy = 408;
    const r = (n) => Math.round(n * 10) / 10;
    let s = `<rect width="${W}" height="${H}" fill="${c.border}"/>`;
    const diamond = (x, y, w, h, fill) => `<path d="M${r(x)} ${r(y - h)}L${r(x + w)} ${r(y)}L${r(x)} ${r(y + h)}L${r(x - w)} ${r(y)}Z" fill="${fill}"/>`;
    const step = 64;
    for (let x = B + step / 2; x < W - B; x += step) {
      [B / 2, H - B / 2].forEach((y) => {
        s += diamond(x, y, 22, 30, c.motif);
        s += `<circle cx="${r(x)}" cy="${r(y)}" r="7" fill="${c.accent}"/><circle cx="${r(x + step / 2)}" cy="${r(y)}" r="4" fill="${c.accent}" opacity=".8"/>`;
      });
    }
    for (let y = B + step / 2; y < H - B; y += step) {
      [B / 2, W - B / 2].forEach((x) => {
        s += diamond(x, y, 30, 22, c.motif);
        s += `<circle cx="${r(x)}" cy="${r(y)}" r="7" fill="${c.accent}"/><circle cx="${r(x)}" cy="${r(y + step / 2)}" r="4" fill="${c.accent}" opacity=".8"/>`;
      });
    }
    [[B / 2, B / 2], [W - B / 2, B / 2], [B / 2, H - B / 2], [W - B / 2, H - B / 2]].forEach(([x, y]) => {
      s += `<rect x="${x - B / 2}" y="${y - B / 2}" width="${B}" height="${B}" fill="${c.motif}"/>`;
      s += `<use href="#lk-nbo" x="${x - 32}" y="${y - 34}" width="64" height="68" style="--lk-line:${c.border};--lk-fill:${c.accent}"/>`;
    });
    const tooth = 16;
    let teeth = '';
    for (let x = B; x < W - B; x += tooth) teeth += `M${x} ${B}l${tooth / 2} ${tooth}l${tooth / 2} ${-tooth}ZM${x} ${H - B}l${tooth / 2} ${-tooth}l${tooth / 2} ${tooth}Z`;
    for (let y = B; y < H - B; y += tooth) teeth += `M${B} ${y}l${tooth} ${tooth / 2}l${-tooth} ${tooth / 2}ZM${W - B} ${y}l${-tooth} ${tooth / 2}l${tooth} ${tooth / 2}Z`;
    s += `<rect x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" fill="${c.ground}"/><path d="${teeth}" fill="${c.accent}"/>`;
    let stars = '';
    for (let y = B + 56; y < H - B - 30; y += 52) {
      for (let x = B + 56 + ((y / 52) % 2 ? 26 : 0); x < W - B - 30; x += 52) {
        if (Math.hypot(x - cx, (y - cy) * 1.1) < 300 || (y > 742 && y < 880)) continue;
        stars += `M${x} ${y - 7}L${x + 2} ${y - 2}L${x + 7} ${y}L${x + 2} ${y + 2}L${x} ${y + 7}L${x - 2} ${y + 2}L${x - 7} ${y}L${x - 2} ${y - 2}Z`;
      }
    }
    s += `<path d="${stars}" fill="${c.motif}" opacity=".55"/>`;
    [[B, B, 0], [W - B, B, 90], [W - B, H - B, 180], [B, H - B, 270]].forEach(([x, y, rot]) => {
      let fan = '';
      [150, 118, 86].forEach((rad, k) => { fan += `<path d="M0 0L${rad} 0A${rad} ${rad} 0 0 1 0 ${rad}Z" fill="${k % 2 ? c.ground : c.motif}"/>`; });
      s += `<g transform="translate(${x} ${y}) rotate(${rot})">${fan}</g>`;
    });
    s += `<circle cx="${cx}" cy="${cy}" r="262" fill="${c.motif}"/><circle cx="${cx}" cy="${cy}" r="246" fill="${c.ground}"/>`;
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      s += `<circle cx="${r(cx + Math.cos(a) * 228)}" cy="${r(cy + Math.sin(a) * 228)}" r="5" fill="${c.accent}"/>`;
    }
    for (let i = 0; i < 18; i++) s += `<ellipse cx="${cx}" cy="${cy - 188}" rx="15" ry="34" fill="${c.motif}" transform="rotate(${(i / 18) * 360} ${cx} ${cy})"/>`;
    s += `<circle cx="${cx}" cy="${cy}" r="146" fill="${c.border}"/><circle cx="${cx}" cy="${cy}" r="146" fill="none" stroke="${c.accent}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    s += `<use href="#lk-nbo" x="${cx - 92}" y="${cy - 97}" width="184" height="194" style="--lk-line:${c.nboLine};--lk-fill:${c.nboFill}"/>`;
    s += `<rect x="${B + 80}" y="752" width="${W - 2 * B - 160}" height="112" fill="${c.band}"/>`;
    s += `<text x="${cx}" y="834" text-anchor="middle" fill="${c.text}" style="font-family:Archivo,sans-serif;font-weight:900;font-stretch:62%;font-size:78px;letter-spacing:7px">PENYE NIA PANA NJIA</text>`;
    s += '<defs><linearGradient id="kl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>';
    s += `<rect width="${W}" height="${H}" fill="url(#kl)"/>`;
    return s;
  }
  const kangaArt = $('#kangaArt');
  function paintKanga(id) {
    if (!kangaArt) return;
    const c = KANGA[id] || KANGA.maroon;
    if (kangaArt.childNodes.length && !reduce) {
      kangaArt.animate([{ opacity: 1 }, { opacity: 0.2 }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
        kangaArt.innerHTML = kangaSVG(c);
        kangaArt.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
      };
    } else kangaArt.innerHTML = kangaSVG(c);
  }
  radioGroup($$('[data-kanga]'), 'kanga', paintKanga);
  paintKanga('maroon');

  /* ---------------------------------------------------------------- */
  /* Dialogs                                                           */
  /* ---------------------------------------------------------------- */
  const anyDialog = () => $$('dialog').some((x) => x.open);
  function openDialog(d) {
    if (d.open) return;
    d.showModal();
    root.classList.add('cursor-off');
    if (lenis) lenis.stop();
  }
  $$('dialog').forEach((d) => {
    d.setAttribute('data-lenis-prevent', '');
    d.addEventListener('close', () => {
      if (anyDialog()) return;
      root.classList.remove('cursor-off');
      if (lenis && bagEl.hidden && menu.hidden) lenis.start();
    });
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) { d.close(); return; }
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
  });
  $$('[data-size-guide]').forEach((b) => b.addEventListener('click', () => openDialog($('#sizeGuide'))));

  /* ---------------------------------------------------------------- */
  /* Product sheet                                                     */
  /* ---------------------------------------------------------------- */
  const VIEW_NAMES = { 34: 'Three-quarter', hero: 'Three-quarter', front: 'Front', side: 'Side', back: 'Back', under: 'Under', top: 'Top' };
  const sheet = $('#sheet');
  const sheetMedia = $('.sheet__media');
  const sheetPhoto = $('[data-sheet-photo]');
  const sheetViews = $('[data-sheet-views]');
  let sheetCw = null, sheetSize = null;
  const sizeGrid = $('[data-sizes]');
  sizeGrid.innerHTML = SIZES.map(([s, cm]) => `<button type="button" aria-pressed="false" data-size="${s}">${s}<small>${cm} cm</small></button>`).join('');
  sizeGrid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-size]');
    if (!b) return;
    sheetSize = b.dataset.size;
    $$('[data-size]', sizeGrid).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  });
  function openSheet(id) {
    const p = PRODUCTS[id];
    if (!p) return;
    sheetCw = id; sheetSize = null;
    $('#sheetTitle').innerHTML = `${esc(p.name)} <em>${esc(p.gloss)}</em>`;
    $('[data-sheet-price]').textContent = fmt(p.price);
    $('[data-sheet-story]').textContent = p.story;
    $$('[data-size]', sizeGrid).forEach((x) => x.setAttribute('aria-pressed', 'false'));
    sheetMedia.style.setProperty('--sheet-g', p.card.g);
    sheetMedia.style.setProperty('--sheet-i', p.card.i);
    sheetMedia.style.setProperty('--sheet-e', p.card.e);
    sheetMedia.dataset.name = p.name;
    const views = ['34', 'front', 'side', 'back', 'under', 'top'].filter((v) => photo(id, v));
    sheetViews.innerHTML = views.map((v, k) => `<button type="button" aria-pressed="${k === 0}" data-photo="${v}">${VIEW_NAMES[v]}</button>`).join('');
    sheetViews.hidden = views.length < 2;
    setImg(sheetPhoto, views.length ? photo(id, views[0]) : imageFor(id), altFor(id));
    openDialog(sheet);
  }
  sheetViews.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    $$('button', sheetViews).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    setImg(sheetPhoto, photo(sheetCw, b.dataset.photo), `${PRODUCTS[sheetCw].name}, ${b.textContent.toLowerCase()} view`);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) openSheet(b.dataset.open);
  });
  $('[data-add]').addEventListener('click', () => {
    if (!sheetSize) {
      toast('Choose your fitted size first');
      sizeGrid.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 });
      return;
    }
    bag.push({ cw: sheetCw, size: sheetSize });
    store.set('lk-bag', bag);
    renderBag();
    sheet.close();
    toast(`${PRODUCTS[sheetCw].name}, size ${sheetSize}, is in your bag`);
    setTimeout(() => setBag(true), 350);
  });

  /* ---------------------------------------------------------------- */
  /* Bag                                                               */
  /* ---------------------------------------------------------------- */
  const sizeSet = new Set(SIZES.map((s) => s[0]));
  let bag = store.get('lk-bag', []);
  if (!Array.isArray(bag)) bag = [];
  bag = bag.filter((it) => it && PRODUCTS[it.cw] && sizeSet.has(it.size));
  const bagEl = $('#bag');
  let bagT;
  function setBag(open) {
    clearTimeout(bagT);
    if (open) {
      bagEl.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => bagEl.classList.add('is-open')));
      if (lenis) lenis.stop();
      setTimeout(() => bagEl.querySelector('.sheet__close').focus(), 60);
    } else {
      bagEl.classList.remove('is-open');
      bagT = setTimeout(() => { bagEl.hidden = true; }, reduce ? 0 : 700);
      if (lenis && !anyDialog()) lenis.start();
    }
  }
  function renderBag() {
    $$('[data-bag-count]').forEach((el) => { el.textContent = bag.length; });
    const list = $('[data-bag-items]');
    list.innerHTML = bag.map((it, i) => {
      const p = PRODUCTS[it.cw], src = imageFor(it.cw);
      const img = src ? `<img src="${esc(src)}" alt="">` : '';
      return `<li><div class="bag__thumb" style="background:${p.card.g}">${img}</div><div><b>${esc(p.name)}</b><small>Size ${it.size} · Drop 001 — Taji</small><br><button type="button" class="link" data-remove="${i}">Remove</button></div><span>${fmt(p.price)}</span></li>`;
    }).join('');
    $('[data-bag-empty]').hidden = bag.length > 0;
    list.hidden = bag.length === 0;
    $('[data-bag-total]').textContent = fmt(bag.reduce((s, it) => s + PRODUCTS[it.cw].price, 0));
  }
  bagEl.setAttribute('data-lenis-prevent', '');
  bagEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-bag-close]')) setBag(false);
    const r = e.target.closest('[data-remove]');
    if (r) { bag.splice(+r.dataset.remove, 1); store.set('lk-bag', bag); renderBag(); }
  });
  $$('[data-bag-open]').forEach((b) => b.addEventListener('click', () => setBag(true)));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!bagEl.hidden) setBag(false);
    if (!menu.hidden) setMenu(false);
  });

  /* ---------------------------------------------------------------- */
  /* The List                                                          */
  /* ---------------------------------------------------------------- */
  const form = $('#listForm');
  const errEl = $('[data-form-error]');
  function showDone(entry, again) {
    $('[data-done-title]').textContent = `Karibu, ${entry.name}.`;
    $('[data-done-text]').textContent = again
      ? `You’re already on The List for Drop 001. Watch WhatsApp on +254 ${entry.phone} before 11:42 EAT on 12 December.`
      : `You’re on The List for Drop 001. Watch WhatsApp on +254 ${entry.phone} before 11:42 EAT on 12 December.`;
    $('[data-form-done]').hidden = false;
  }
  const saved = store.get('lk-list', null);
  if (saved && saved.name && saved.phone) showDone(saved, true);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    let digits = form.phone.value.replace(/\D/g, '');
    if (digits.startsWith('254')) digits = digits.slice(3);
    if (digits.startsWith('0')) digits = digits.slice(1);
    const bad = [];
    if (!name) bad.push([form.name, 'Tell us your name.']);
    if (!/^[17]\d{8}$/.test(digits)) bad.push([form.phone, 'Enter a Kenyan mobile number, like 712 345 678.']);
    if (!form.ok.checked) bad.push([form.ok, 'Tick the box so we can message you on drop day.']);
    $$('input, select', form).forEach((el) => el.removeAttribute('aria-invalid'));
    if (bad.length) {
      bad.forEach(([el]) => el.setAttribute('aria-invalid', 'true'));
      errEl.textContent = bad[0][1];
      errEl.hidden = false;
      bad[0][0].focus();
      return;
    }
    errEl.hidden = true;
    const phone = `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
    const entry = { name, phone, size: form.size.value, mtaa: form.mtaa.value.trim(), at: new Date().toISOString() };
    store.set('lk-list', entry);
    // Not yet connected to a backend: wire this to your CRM / WhatsApp Business API.
    console.info('[Los Kanairos] List sign-up captured on this device only:', entry);
    showDone(entry, false);
  });

  /* ---------------------------------------------------------------- */
  /* Motion                                                            */
  /* ---------------------------------------------------------------- */
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
    return $$('.w', el);
  }
  function countUp(el) {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 2, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%' },
      onUpdate: () => { el.textContent = o.v.toLocaleString('en-KE', { minimumFractionDigits: dec, maximumFractionDigits: dec }); },
    });
  }

  function initMotion() {
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      $$('.manifesto__text .w').forEach((w) => { w.style.opacity = 1; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // hero entrance
    const letters = $$('.hero__word span');
    gsap.from(letters, { yPercent: 70, opacity: 0, rotate: (i) => (i - 3) * 2.5, duration: 1.4, ease: 'expo.out', stagger: 0.055, delay: D0 });
    gsap.from('.hero__serif', { y: 40, opacity: 0, rotate: -9, duration: 1.4, ease: 'expo.out', delay: D0 + 0.35 });
    gsap.from('.hero__deck', { y: 120, rotate: -6, opacity: 0, duration: 1.8, ease: 'expo.out', delay: D0 + 0.1 });
    gsap.from('.hero__deck', { '--spread': 0, duration: 1.6, ease: 'expo.out', delay: D0 + 0.5 }); // back cards fan out
    gsap.from(['.hero__tag', '.hero__lede', '.hero .cta-row', '.hero__pick'], { y: 24, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.07, delay: D0 + 0.45 });

    // hero on scroll: the city spreads, the deck fans out and lifts
    const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(letters, { x: (i) => `${(i - 3) * 7}vw`, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero__serif', { yPercent: -120, opacity: 0, ease: 'none', scrollTrigger: heroST });
    gsap.to('.hero__deck', { yPercent: -12, '--fan': 1, ease: 'none', scrollTrigger: heroST }); // CSS turns --fan into the spread

    // manifesto
    const words = splitWords($('.manifesto__text'));
    gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.04, scrollTrigger: { trigger: '.manifesto__text', start: 'top 82%', end: 'bottom 55%', scrub: true } });
    gsap.from('.manifesto__lead', { y: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.manifesto__lead', start: 'top 88%' } });

    // band: scroll velocity leans the type
    const bandP = $$('.band p');
    let lastY = window.scrollY, skew = 0;
    gsap.ticker.add(() => {
      const yNow = window.scrollY, v = yNow - lastY;
      lastY = yNow;
      skew += (Math.max(-14, Math.min(14, -v * 0.45)) - skew) * 0.12;
      if (Math.abs(skew) > 0.02) bandP.forEach((p) => p.style.setProperty('--skew', `${skew.toFixed(2)}deg`));
    });

    $$('h2.display').forEach((h) => {
      if (h.closest('dialog') || h.closest('.drop')) return;
      gsap.from(h, { y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%' } });
    });

    // Drop 001: sideways on wide screens
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1000px)', () => {
      root.classList.add('h-drop');
      const pin = $('.drop__pin');
      const prog = document.createElement('div');
      prog.className = 'drop__progress';
      prog.innerHTML = '<i></i>';
      pin.appendChild(prog);
      const dist = () => Math.max(track.scrollWidth - window.innerWidth, 0);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: 'none', onUpdate: queueUI,
        scrollTrigger: {
          trigger: '.drop', pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: (s) => prog.style.setProperty('--p', s.progress.toFixed(4)),
        },
      });
      $$('.product', track).forEach((panel) => {
        const st = { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true };
        gsap.fromTo($('.product__giant', panel), { xPercent: 16 }, { xPercent: -16, ease: 'none', scrollTrigger: st });
        gsap.fromTo($('.product__media', panel), { rotate: 5, xPercent: 7 }, { rotate: -4, xPercent: -7, ease: 'none', scrollTrigger: st });
      });
      return () => { root.classList.remove('h-drop'); prog.remove(); gsap.set(track, { clearProps: 'transform' }); };
    });
    mm.add('(max-width: 999px)', () => {
      $$('.product').forEach((panel) => {
        gsap.from($('.product__media', panel), { y: 60, rotate: 5, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: panel, start: 'top 85%' } });
      });
    });
    gsap.from('.drop__intro h2', { y: 80, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.drop', start: 'top 75%' } });
    gsap.from('.countdown > div', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.drop', start: 'top 60%' } });

    gsap.from('.kanga__art', { y: 100, rotate: 9, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.kanga', start: 'top 70%' } });
    gsap.from('.lockup__art', { scale: 0.86, opacity: 0, duration: 1.5, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.marks__panels', start: 'top 85%' } });
    [['.sky-sun', 90], ['.sky-hills', 30], ['.sky-far', 46], ['.sky-mid', 20]].forEach(([sel, y]) => {
      gsap.fromTo(sel, { y }, { y: -y * 0.4, ease: 'none', scrollTrigger: { trigger: '.skyline', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('[data-count]').forEach(countUp);
    gsap.from('.list__form', { y: 80, rotate: 2, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.list__form', start: 'top 92%' } });
    gsap.from('.footer__big p', { yPercent: 60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------------------------------------------------------------- */
  /* Boot                                                              */
  /* ---------------------------------------------------------------- */
  paintPanels();
  initMotion();
  paintPrices();
  pickHero(ORDER[0]);
  booted = true;
  paintUI();
  ensureShots();
  warmUp();
  carousel.start((D0 + 0.9) * 1000); // first change lands once the hero has finished arriving
})();
