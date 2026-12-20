// Plays the slideshow on one TV. Address: index.html?tv=1 or ?tv=2  (add &drafts to preview unfinished family slides)
(function () {
  const params = new URLSearchParams(location.search);
  const tv = Number(params.get('tv'));
  const drafts = params.has('drafts');
  const hold = params.has('slide') || params.has('only'); // preview: ?tv=1&slide=5 shows slide 5 and stays there
  const startAt = Number(params.get('slide') || params.get('from')) || 0; // ?from=N starts at N and keeps playing
  const C = window.TV_CONTENT;
  const only = params.get('only'); // dashboard preview: ?only=<slide id> shows just that slide
  const preview = params.has('preview');
  const HOUR = 60 * 60 * 1000;

  if (tv !== 1 && tv !== 2) return chooser();

  document.body.classList.add('tv');
  if (params.has('static')) document.body.classList.add('static'); // preview stills: no fades or motion
  const stage = document.getElementById('stage');
  const bg = params.get('bg') || (C.settings && C.settings.background);
  if (bg) stage.classList.add('bg-' + bg);
  const theme = params.get('theme') || (C.settings && C.settings.theme);
  if (theme) stage.classList.add('theme-' + theme);
  stage.insertAdjacentHTML('beforeend', '<div class="grain"></div>');
  const dishById = {};
  C.dishes.forEach((d) => { dishById[d.id] = d; });
  let list = [], idx = -1, timer = null, current = null, flip = 0, misses = 0;
  let nextCheck = Date.now() + HOUR;
  // Watch for a new publish from the dashboard: check slides.js every 5 minutes and
  // reload at the next slide change if it's different (the hourly reload stays as a backstop).
  let changed = false, seen = null;
  function readSlides() {
    return fetch('slides.js?w=' + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : null)).catch(() => null);
  }
  if (!preview) {
    readSlides().then((t) => { seen = t; });
    setInterval(() => {
      readSlides().then((t) => {
        if (!t) return;
        if (seen === null) { seen = t; return; }
        if (t !== seen) changed = true;
      });
    }, 5 * 60 * 1000);
  }
  // ----- shared two-TV moments -----
  const SY = params.has('nosync') ? null : Object.assign({}, C.settings.sync || {});
  if (SY && params.get('syncEvery')) SY.every = Number(params.get('syncEvery'));
  const OFFSET = SY && tv !== (SY.leftTv || 1) ? 1920 : 0; // where this screen sits in the 3840-px-wide pair
  let syncing = false, lastSync = -1;

  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  const badge = '<div class="badge"><img src="assets/logo.png" alt=""></div>';
  const sticker = (t) => (t ? `<div class="sticker${String(t).length > 7 ? ' long' : ''}">${esc(t)}</div>` : '');
  const pol = (photo, cap, tilt) =>
    `<div class="pol" style="--tilt:${tilt}"><div class="photo" style="background-image:url('${esc(photo)}')"><i></i></div><div class="cap">${esc(cap)}</div></div>`;
  // The full-screen and split slides need a 16:9 picture: an explicit `wide`, or the matching file in assets/food/wide/.
  const wideOf = (it) => it.wide || String(it.photo).replace('assets/food/', 'assets/food/wide/');
  const nameCls = (n) => (String(n).length > 18 ? ' style="font-size:82px"' : '');

  // Returns { cls, html, images[], video? } for one slide.
  function render(s) {
    const it = s.item;
    if (s.type === 'dish' && it.style === 'full') {
      const wide = wideOf(it);
      return {
        cls: 'full', images: [wide],
        html: `<div class="bleed" style="background-image:url('${esc(wide)}')"></div><div class="shade"></div>` +
          `<div class="txt"><div class="kicker">${esc(it.kicker || 'Try something new')}</div><div class="name">${esc(it.name)}</div><div class="desc">${esc(it.tagline)}</div>` +
          (it.price ? `<div class="price">${esc(it.price)}</div>` : '') + '</div>' + sticker(it.sticker) + badge,
      };
    }
    if (s.type === 'dish' && it.style === 'poster') {
      return {
        cls: 'poster', images: [it.photo],
        html: `<div class="half"></div><div class="circle"><div class="spin" style="background-image:url('${esc(it.photo)}')"></div></div>` +
          `<div class="txt"><div class="kicker">${esc(it.kicker || 'Try something new')}</div><div class="name"${String(it.name).length > 14 ? ' style="font-size:128px"' : ''}>${esc(it.name)}</div><div class="desc">${esc(it.tagline)}</div>` +
          (it.price ? `<div class="price">${esc(it.price)}</div>` : '') + `<div class="burst">${esc(it.sticker || 'Try it!')}</div></div>` + badge,
      };
    }
    if (s.type === 'menu') {
      // A list is either plain items, or groups with their own headings (shown as columns).
      const groups = it.groups || null;
      const n = groups ? groups.reduce((t, g) => t + g.items.length + 1, 0) : it.items.length;
      const withPhoto = !!it.photo && !groups && n <= 16;
      const cols = groups ? groups.length : n <= 7 ? 1 : n <= 16 ? 2 : 3;
      const list = groups
        ? `<div class="list groups" style="grid-template-columns:repeat(${cols},1fr);font-size:50px">` +
          groups.map((g) => `<div class="grp"><h4>${esc(g.title)}</h4><ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('') + '</div>'
        : `<ul class="list" style="column-count:${cols};font-size:50px">` + it.items.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';
      return {
        cls: 'menu' + (withPhoto ? ' with-photo' : ''), images: withPhoto ? [it.photo] : [],
        seconds: C.settings.listSeconds,
        html: '<div class="sheet">' +
          `<div class="head"><div class="q">${esc(it.script)}</div><div class="name">${esc(it.title)}</div>` +
          (it.note ? `<div class="note">${esc(it.note)}</div>` : '') + '</div>' + list + '</div>' +
          (withPhoto ? pol(it.photo, '', '4deg').replace('class="pol"', 'class="pol mini"') : '') + badge,
      };
    }
    if (s.type === 'duo') {
      const mode = params.get('duo') || C.settings.duo || 'split';
      const one = (d, side) => mode === 'snaps'
        ? `<div class="half ${side}"><div class="pol" style="--tilt:${side === 'l' ? '-4deg' : '3deg'}"><div class="photo" style="background-image:url('${esc(d.photo)}')"><i></i></div></div>` +
          `<div class="lbl"><div class="q">${esc(d.kicker || 'Ever tried our…')}</div><div class="name">${esc(d.name)}</div><div class="desc">${esc(d.tagline)}</div></div>` +
          (d.sticker ? `<div class="sticker${String(d.sticker).length > 7 ? ' long' : ''}">${esc(d.sticker)}</div>` : '') + '</div>'
        : `<div class="half ${side}"><div class="bleed" style="background-image:url('${esc(wideOf(d))}')"></div><div class="shade"></div>` +
          `<div class="lbl"><div class="kicker">${esc(d.kicker || 'Try it')}</div><div class="name">${esc(d.name)}</div><div class="desc">${esc(d.tagline)}</div></div></div>`;
      const imgs = mode === 'snaps' ? [it.a.photo, it.b.photo] : [wideOf(it.a), wideOf(it.b)];
      return {
        cls: 'duo duo-' + mode, images: imgs, seconds: C.settings.duoSeconds || 7,
        html: one(it.a, 'l') + one(it.b, 'r') + (mode === 'split' ? '<div class="mid"><span>or</span></div>' : '<div class="ribbon"><span>Try something new!</span></div>') + badge,
      };
    }
    if (s.type === 'dish') {
      const f = flip++ % 2 === 1;
      return {
        cls: 'dish' + (f ? ' flip' : ''),
        images: [it.photo],
        html: pol(it.photo, it.name, f ? '3deg' : '-4deg') +
          `<div class="card"><div class="q">${esc(it.kicker || 'Ever tried our…')}</div><div class="name"${nameCls(it.name)}>${esc(it.name)}</div><div class="desc">${esc(it.tagline)}</div>` +
          (it.price ? `<div class="price">${esc(it.price)}</div>` : '') + '</div>' + sticker(it.sticker) + badge,
      };
    }
    if (s.type === 'family') {
      const pick = it.pickDishId && dishById[it.pickDishId];
      const photo = it.photo
        ? pol(it.photo, it.cap || it.name, '-3deg')
        : `<div class="pol" style="--tilt:-3deg"><div class="ph">photo<br>coming soon</div><div class="cap">${esc(it.name)}</div></div>`;
      const words = it.quote ? `<div class="quote">“${esc(it.quote)}”</div>` : it.story ? `<div class="story">${esc(it.story)}</div>` : '';
      const favs = Array.isArray(it.favorites) && it.favorites.length
        ? `<div class="fav favs"><div class="thumb heart">♥</div><div class="t">My favorites:<ul>${it.favorites.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`
        : '';
      const fav = favs ? favs : pick
        ? `<div class="fav">${pick.photo ? `<div class="thumb" style="background-image:url('${esc(pick.photo)}')"></div>` : '<div class="thumb heart">♥</div>'}<div class="t">${esc(it.pickLabel || 'My favorite:')}<b>${esc(pick.name)}</b></div></div>`
        : '';
      return {
        cls: 'family',
        images: [it.photo, pick && pick.photo].filter(Boolean),
        html: '<div class="ribbon"><span>Meet the Family!</span></div>' + photo +
          `<div class="card"><div class="role">${esc(it.role)}</div><div class="name">${esc(it.name)}</div>${words}${fav}</div>` + badge,
      };
    }
    if (s.type === 'video') {
      return { cls: 'video', images: [], video: it.src, html: `<div class="frame"></div>` + badge };
    }
    // cards
    if (it.kind === 'logo') {
      return {
        cls: 'logo-moment', images: ['assets/logo.png'],
        html: `<div class="big"><img src="assets/logo.png" alt=""></div><div class="line"><span>${esc(it.title)}</span><em>${esc(it.body)}</em></div>`,
      };
    }
    if (it.kind === 'reel') {
      const ph = (it.photos || []);
      const tilts = ['-4deg', '3deg', '-2deg', '4deg', '-3deg', '2deg'];
      const strip = ph.concat(ph).map((p, i) =>
        `<div class="snap" style="--tilt:${tilts[i % tilts.length]}"><div class="photo" style="background-image:url('${esc(p)}')"></div></div>`).join('');
      return {
        cls: 'reel' + (it.album ? ' album' : ''), images: ph, seconds: Math.max(C.settings.reelSeconds || 9, Math.round(ph.length * 0.85)),
        html: `<div class="head"><div class="q">${esc(it.script)}</div><div class="name">${esc(it.title)}</div></div>` +
          `<div class="strip" style="--n:${ph.length};--secs:${Math.max(C.settings.reelSeconds || 9, Math.round(ph.length * 0.85)) + 1}s">${strip}</div>` + badge,
      };
    }
    if (it.kind === 'collage') {
      const tilts = ['-5deg', '4deg', '3deg', '-4deg'];
      const shots = (it.photos || []).slice(0, 4).map((ph, i) =>
        `<div class="snap s${i}" style="--tilt:${tilts[i]}"><div class="photo" style="background-image:url('${esc(ph)}')"></div></div>`).join('');
      return {
        cls: 'collage', images: (it.photos || []).slice(0, 4), seconds: C.settings.collageSeconds || 8,
        html: shots + `<div class="card"><div class="q">${esc(it.script)}</div><div class="name">${esc(it.title)}</div><div class="desc">${esc(it.body)}</div></div>` + badge,
      };
    }
    const body = `<div class="card"><div class="q">${esc(it.script)}</div><div class="name">${esc(it.title)}</div><div class="desc">${esc(it.body)}</div></div>`;
    if (it.photo) {
      const f = flip++ % 2 === 1;
      return { cls: 'fun' + (f ? ' flip' : ''), images: [it.photo], html: pol(it.photo, it.cap || it.title, f ? '3deg' : '-4deg') + body + sticker(it.sticker) + badge };
    }
    return { cls: 'solo', images: [], html: body + sticker(it.sticker) + badge };
  }

  function loadImg(url) {
    return new Promise((res) => {
      const img = new Image();
      const t = setTimeout(() => res(false), 8000);
      img.onload = () => { clearTimeout(t); res(true); };
      img.onerror = () => { clearTimeout(t); res(false); };
      img.src = url;
    });
  }

  // Only reload when the site is actually reachable, so a Wi-Fi blip never leaves an error page on the TV.
  function reachable() {
    return fetch('slides.js?check=' + Date.now(), { cache: 'no-store' }).then((r) => r.ok).catch(() => false);
  }

  async function next() {
    if (syncing) return;
    clearTimeout(timer);
    if (changed && !preview) { if (await reachable()) return location.reload(); changed = false; }
    if (Date.now() >= nextCheck && !preview) {
      if (await reachable()) return location.reload();
      nextCheck = Date.now() + 5 * 60 * 1000;
    }
    idx++;
    if (idx >= list.length) {
      // preview: ?at=12:00 pretends it's that time of day (for checking the lunch slide)
      const now = new Date();
      if (params.get('at')) { const [h, m] = params.get('at').split(':').map(Number); now.setHours(h, m || 0, 0, 0); }
      list = window.TVPlaylist.build(C, tv, now, { drafts });
      if (only) list = list.filter((x) => x.item.id === only || (x.type === 'duo' && (x.item.a.id === only || x.item.b.id === only)));
      idx = list.length ? startAt % list.length : 0;
      if (!list.length) { timer = setTimeout(next, 10000); return; }
    }
    const s = list[idx];
    let r;
    try { r = render(s); } catch (e) { console.warn(e); return skip(s); } // one bad slide never stops the loop
    // Bust caches when photos change: bump settings.version in slides.js.
    const v = C.settings.version;
    if (v) {
      const bust = (u) => u.replace(/(assets\/[^'")?\s]+\.(?:jpg|jpeg|png|mp4))/g, '$1?v=' + v);
      r.html = bust(r.html);
      r.images = r.images.map(bust);
      if (r.video) r.video = bust(r.video);
    }
    const ok = (await Promise.all(r.images.map(loadImg))).every(Boolean);
    if (!ok) return skip(s);

    const el = document.createElement('div');
    el.className = 'slide ' + r.cls;
    el.innerHTML = r.html;

    if (r.video) {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.autoplay = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      const ready = await new Promise((res) => {
        const t = setTimeout(() => res(false), 10000);
        v.onloadeddata = () => { clearTimeout(t); res(true); };
        v.onerror = () => { clearTimeout(t); res(false); };
        v.src = r.video;
      });
      if (!ready) return skip(s);
      el.querySelector('.frame').appendChild(v);
      v.onended = next;
      v.onerror = next;
      v.play().catch(next);
      timer = setTimeout(next, 3 * 60 * 1000); // safety: never stick on one video
    } else {
      timer = setTimeout(next, (r.seconds || C.settings.slideSeconds || 8) * 1000);
    }
    if (syncing) return; // a shared moment started while this slide was loading
    misses = 0;
    if (hold) clearTimeout(timer);
    swap(el);
  }

  function skip(s) {
    console.warn('Skipping slide that failed to load:', s.item.id);
    misses++;
    if (misses >= Math.max(1, list.length)) { misses = 0; timer = setTimeout(next, 30000); return; }
    next();
  }

  // Shrink any title whose longest word is wider than its box (e.g. "STRACCIATELLA").
  function fitTitles(el) {
    el.querySelectorAll('.name').forEach((n) => {
      let size = parseFloat(getComputedStyle(n).fontSize);
      while (n.scrollWidth > n.clientWidth + 2 && size > 56) {
        size -= 6;
        n.style.fontSize = size + 'px';
      }
    });
  }

  // Shrink a menu list until it fits inside its card.
  // Fit a menu list inside its card without going below a size people can read
  // from across the room. If it can't fit at that size, the photo steps aside and
  // the list gets the whole card (and an extra column) instead.
  const MIN_LIST = 34;
  function fitLists(el) {
    const sheet = el.querySelector('.menu .sheet');
    const list = sheet && sheet.querySelector('.list');
    if (!list) return;
    const over = () => sheet.scrollHeight > sheet.clientHeight + 2 || list.scrollWidth > list.clientWidth + 2;
    const shrink = (min) => {
      let size = parseFloat(list.style.fontSize) || 50;
      while (over() && size > min) { size -= 2; list.style.fontSize = size + 'px'; }
    };
    shrink(MIN_LIST);
    if (over() && el.classList.contains('with-photo')) {
      el.classList.remove('with-photo');
      const p = el.querySelector('.pol.mini'); if (p) p.remove();
      if (list.tagName === 'UL') list.style.columnCount = Math.min(3, (parseInt(list.style.columnCount, 10) || 2) + 1);
      list.style.fontSize = '50px';
      shrink(MIN_LIST);
    }
    if (over() && list.tagName === 'UL' && (parseInt(list.style.columnCount, 10) || 1) < 3) {
      list.style.columnCount = 3; list.style.fontSize = '50px'; shrink(MIN_LIST);
    }
    shrink(26); // last resort: never let text fall off the card
  }

  function fitAll(el) { fitTitles(el); fitLists(el); }

  function swap(el) {
    stage.appendChild(el);
    fitAll(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitAll(el));
    void el.offsetWidth;
    el.classList.add('show');
    const old = current;
    current = el;
    if (old) {
      old.classList.remove('show');
      old.querySelectorAll('video').forEach((v) => { v.onended = v.onerror = null; v.pause(); });
      setTimeout(() => old.remove(), 1200);
    }
  }

  // Builds this TV's half of a shared moment. lag = ms since the moment began on the clock,
  // used as a negative animation delay so both screens are frame-for-frame in step.
  function renderSync(moment, lag) {
    const el = document.createElement('div');
    const left = OFFSET === 0;
    el.className = 'slide sync sync-' + moment + (left ? ' left' : ' right');
    el.style.setProperty('--lag', -lag + 'ms');
    el.style.setProperty('--off', -OFFSET + 'px');
    if (moment === 'roll') {
      el.innerHTML = `<div class="pz" style="background-image:url('assets/food/pepperoni-pie.jpg')"></div>` +
        (left ? `<div class="word w1"><span class="q">Hot &amp; fresh!</span><span class="big">Pizza<br>time.</span></div>`
              : `<div class="word w2"><span class="q">From our oven</span><span class="big">Every<br>single day.</span></div>`) + badge;
    } else if (moment === 'wall') {
      const pies = ['pepperoni-pie', 'square-pie-3', 'golden-pie', 'works-pizza', 'mushroom-pie', 'bbq-chicken-pizza', 'square-pie-2', 'hawaiian-pizza',
        'chicken-bacon-ranch-pizza', 'tomato-pie', 'broccoli-pizza', 'sauce-pie', 'penne-vodka-pizza', 'square-pie', 'bianca-pizza', 'meat-lovers-pizza'];
      let tiles = '';
      pies.forEach((p, i) => { // 8 columns x 2 rows across both screens; flip in left to right
        const col = i % 8, row = Math.floor(i / 8), gx = col * 480;
        tiles += `<div class="tile" style="left:calc(var(--off) + ${gx}px);top:${row * 540}px;animation-delay:calc(var(--lag) + ${(col * 0.16 + row * 0.08).toFixed(2)}s);background-image:url('assets/food/${p}.jpg')"></div>`;
      });
      el.innerHTML = tiles + (left ? '<div class="banner"><span class="q">We ♥</span><span class="big">Pizza.</span></div>'
                                   : '<div class="banner"><span class="q">Made by hand,</span><span class="big">every day.</span></div>');
    } else {
      el.innerHTML = '<div class="stripe g"></div><div class="stripe w"></div><div class="stripe r"></div>' +
        (left ? `<div class="hello"><span class="script">Benvenuti!</span><span class="sub">Welcome to the family</span></div>`
              : `<div class="hello logo"><img src="assets/logo.png" alt=""><span class="sub">Family-owned in Flemington</span></div>`);
    }
    return el;
  }
  function syncTick() {
    if (!SY || hold) return;
    const now = Date.now(), slot = window.TVPlaylist.syncSlot(now, SY);
    if (!slot || syncing || slot.start === lastSync || now - slot.start > 2500) return;
    syncing = true; lastSync = slot.start;
    clearTimeout(timer);
    swap(renderSync(slot.moment, now - slot.start));
    setTimeout(() => { syncing = false; next(); }, slot.end - Date.now());
  }

  // Start (after the helpers above are defined).
  fit();
  addEventListener('resize', fit);
  if (params.get('syncshow')) { // preview a shared moment frozen: ?syncshow=roll&lag=6000
    syncing = true; swap(renderSync(params.get('syncshow'), Number(params.get('lag')) || 6000));
  } else {
    next();
    setInterval(syncTick, 150);
  }

  function chooser() {
    document.body.innerHTML =
      '<div class="chooser"><h1>Panatieri\'s TV Screens</h1><p>Open one of these on each TV.</p>' +
      '<a href="?tv=1">TV 1 · Pizza, apps &amp; snacks</a>' +
      '<a href="?tv=2">TV 2 · Pasta, chicken &amp; seafood</a>' +
      '<a class="alt" href="?tv=1&amp;drafts">Preview TV 1 with unfinished family slides</a></div>';
  }
})();
