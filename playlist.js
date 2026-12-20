// Decides which slides play on a TV, and in what order. Pure logic: no page, no DOM.
// Tested by tests/playlist.test.js.
(function (root) {
  function minutes(hhmm) {
    const [h, m] = String(hhmm).split(':').map(Number);
    return h * 60 + (m || 0);
  }

  function isLunch(date, settings) {
    const s = settings || {};
    const now = date.getHours() * 60 + date.getMinutes();
    return now >= minutes(s.lunchStart || '11:00') && now < minutes(s.lunchEnd || '15:00');
  }

  // Optional date window on any slide: from / until as 'YYYY-MM-DD', both days included.
  function ymd(date) {
    const p = (n) => (n < 10 ? '0' : '') + n;
    return date.getFullYear() + '-' + p(date.getMonth() + 1) + '-' + p(date.getDate());
  }
  function inDates(item, date) {
    const d = ymd(date);
    if (item && item.from && d < item.from) return false;
    if (item && item.until && d > item.until) return false;
    return true;
  }
  const onTv = (x, tv) => x === undefined || x === tv || x === 'both';

  // Take one from each group in turn, so a family slide, a card and a video alternate.
  function interleave(groups) {
    const out = [];
    const max = Math.max(0, ...groups.map((g) => g.length));
    for (let i = 0; i < max; i++) for (const g of groups) if (i < g.length) out.push(g[i]);
    return out;
  }

  function build(content, tv, date, opts) {
    const o = opts || {};
    const settings = content.settings || {};
    const every = Math.max(1, settings.dishesBetweenSpecials || 2);
    const lunch = isLunch(date, settings);

    let dishes = (content.dishes || [])
      .filter((d) => (d.tv === tv || d.tv === 'both') && !d.hidden && inDates(d, date))
      .map((item) => ({ type: 'dish', item }));
    // Pair snapshot-style dishes two to a screen; full-photo and poster dishes stay solo.
    if (settings.duo) {
      const out = []; let wait = null;
      for (const d of dishes) {
        const pairable = !d.item.style || d.item.style === 'pop';
        if (!pairable) { out.push(d); continue; }
        if (wait) { out[wait.at] = { type: 'duo', item: { id: wait.d.item.id + '+' + d.item.id, a: wait.d.item, b: d.item } }; wait = null; }
        else { wait = { d, at: out.length }; out.push(d); }
      }
      dishes = out;
    }
    const family = (content.family || [])
      .filter((f) => !f.hidden && onTv(f.tv, tv) && inDates(f, date) && ((f.photo && !f.draft) || o.drafts))
      .map((item) => ({ type: 'family', item }));
    const menus = (content.menus || [])
      .filter((m) => !m.hidden && (m.tv === tv || m.tv === 'both') && inDates(m, date))
      .map((item) => ({ type: 'menu', item }));
    const cards = (content.cards || [])
      .filter((c) => !c.hidden && (!c.lunchOnly || lunch) && onTv(c.tv, tv) && inDates(c, date))
      .map((item) => ({ type: 'card', item }));
    const videos = (content.videos || [])
      .filter((v) => !v.hidden && (v.tv === tv || v.tv === 'both') && inDates(v, date))
      .map((item) => ({ type: 'video', item }));

    // photo reels get their own lane so they spread out instead of bunching up
    const reels = cards.filter((c) => c.item.kind === 'reel');
    const others = cards.filter((c) => c.item.kind !== 'reel');
    let specials = interleave([menus, reels, family, others, videos]);
    // TV 2 starts halfway round the specials, so the two screens never match.
    if (tv === 2 && specials.length > 1) {
      const k = Math.floor(specials.length / 2);
      specials = specials.slice(k).concat(specials.slice(0, k));
    }

    const D = dishes.length, S = specials.length;
    // Few specials: one after every N dishes.
    if (S <= Math.floor(D / every)) {
      const out = [];
      let s = 0;
      dishes.forEach((d, i) => {
        out.push(d);
        if ((i + 1) % every === 0 && s < S) out.push(specials[s++]);
      });
      return out;
    }
    // Many specials: spread both evenly through the loop.
    const out = [];
    let d = 0, s = 0;
    while (d < D || s < S) {
      const dishBehind = D && (s >= S || (d + 0.5) / D <= (s + 0.5) / S);
      out.push(dishBehind ? dishes[d++] : specials[s++]);
    }
    return out;
  }

  // Shared two-TV moments: both TVs read the same wall clock, so a moment starts
  // on both screens at the same second. Returns the current moment or null.
  function syncSlot(nowMs, sync) {
    if (!sync || !sync.every || !sync.moments || !sync.moments.length) return null;
    const every = sync.every * 1000, len = (sync.seconds || 10) * 1000;
    const n = Math.floor(nowMs / every), start = n * every;
    if (nowMs - start >= len) return null;
    return { start, end: start + len, moment: sync.moments[n % sync.moments.length], n };
  }

  const api = { build, isLunch, syncSlot, inDates };
  root.TVPlaylist = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
