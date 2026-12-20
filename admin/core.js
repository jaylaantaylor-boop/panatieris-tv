// The TV dashboard's content logic: read/write slides.js, check it, describe and merge changes.
// Pure functions only (no page, no network). Tested by tests/core.test.js.
(function (root) {
  const SECTIONS = ['dishes', 'menus', 'family', 'cards', 'videos'];
  const HEADER = "// Written by the TV dashboard (/admin). Don't hand-edit: pull the live copy from GitHub first.";
  const playlist = () => root.TVPlaylist || (typeof require === 'function' ? require('../playlist.js') : null);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const label = (it) => (it && (it.name || it.title || it.id)) || 'a slide';

  // ---------- slides.js <-> content ----------
  const PREFIX = "(typeof window !== 'undefined' ? window : globalThis).TV_CONTENT = ";
  function parseSlidesJs(text) {
    // Files the dashboard wrote are pure data: read them as JSON, never run them.
    if (text.startsWith(HEADER)) {
      const start = text.indexOf(PREFIX);
      const body = text.slice(start + PREFIX.length).replace(/;\s*$/, '');
      if (start < 0) throw new Error('slides.js did not set TV_CONTENT');
      return JSON.parse(body);
    }
    // Older hand-written versions (before the dashboard) are run as before.
    const fake = {};
    new Function('window', 'globalThis', text)(fake, fake);
    if (!fake.TV_CONTENT || typeof fake.TV_CONTENT !== 'object') throw new Error('slides.js did not set TV_CONTENT');
    return fake.TV_CONTENT;
  }

  function serializeSlidesJs(content) {
    const json = JSON.stringify(content, null, 2).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return HEADER + '\n' + PREFIX + json + ';\n';
  }

  // ---------- photos ----------
  // Slides that the TV draws with a 16:9 picture (full-screen dish, or a snapshot dish shown in the split duo).
  function needsWide(item, section, settings) {
    if (section !== 'dishes') return false;
    if (item.style === 'full') return true;
    return (!item.style || item.style === 'pop') && (settings || {}).duo === 'split';
  }
  const NO_WIDE = '(no wide picture yet)';
  const impliedWide = (it) => it.wide || (/^assets\/food\//.test(it.photo) ? it.photo.replace('assets/food/', 'assets/food/wide/') : NO_WIDE);
  const tvAccepts = (c) => !!(c && c.settings && c.dishes && c.dishes.length);

  function photoRefs(content) {
    const out = [];
    const add = (path, slideId, wide) => { if (path && path !== 'assets/logo.png') out.push({ path, slideId, wide: !!wide }); };
    for (const sec of SECTIONS) {
      for (const it of content[sec] || []) {
        add(it.photo, it.id, false);
        (it.photos || []).forEach((p) => add(p, it.id, false));
        if (it.photo && needsWide(it, sec, content.settings)) add(impliedWide(it), it.id, true);
      }
    }
    return out;
  }

  // ---------- checks before publishing ----------
  function validate(content, existingPaths, today) {
    const problems = [];
    const seen = {};
    for (const sec of SECTIONS) {
      for (const it of content[sec] || []) {
        if (!it.id) { problems.push(`"${label(it)}" has no id.`); continue; }
        if (seen[it.id]) problems.push(`Two slides use the same id "${it.id}" — it's listed twice.`);
        seen[it.id] = true;
        if (!it.hidden && sec === 'dishes' && !it.photo) problems.push(`"${label(it)}" needs a photo.`);
        if (!it.hidden && (it.kind === 'reel' || it.kind === 'collage') && !(it.photos || []).length) problems.push(`"${label(it)}" needs at least one photo.`);
        if (it.from && it.until && it.from > it.until) problems.push(`"${label(it)}" has its start date after its end date, so it would never show.`);
        if (it.kind !== 'logo' && sec !== 'videos' && !String(it.name || it.title || '').trim()) {
          problems.push(`A slide in ${sec} has no name or title (id "${it.id}").`);
        }
      }
    }
    const byId = {};
    SECTIONS.forEach((sec) => (content[sec] || []).forEach((it) => { byId[it.id] = it; }));
    const missing = {};
    for (const r of photoRefs(content)) {
      const it = byId[r.slideId];
      if (it && it.hidden) continue;
      if (r.path === NO_WIDE) missing[r.slideId + r.path] = `"${label(it)}" needs a wide TV-shaped picture — open it and tap "Make the wide picture".`;
      else if (!existingPaths.has(r.path)) missing[r.slideId + r.path] = `"${label(it)}" is missing its ${r.wide ? 'wide TV-shaped ' : ''}photo (${r.path}).`;
    }
    Object.keys(missing).forEach((k) => problems.push(missing[k]));
    if (!(content.dishes || []).some((d) => !d.hidden)) problems.push('Keep at least one featured dish turned on.');
    const P = playlist();
    if (P) {
      // Check today, plus every day a dated slide starts or stops (within a year), so an end date can't empty a TV later.
      const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 18, 0);
      const start = day(today), limit = new Date(start.getTime() + 366 * 864e5);
      const days = [start];
      const parse = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return new Date(y, m - 1, d, 18, 0); };
      SECTIONS.forEach((sec) => (content[sec] || []).forEach((it) => {
        if (it.from) days.push(parse(it.from));
        if (it.until) { const d = parse(it.until); d.setDate(d.getDate() + 1); days.push(d); }
      }));
      const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const checked = {};
      for (const d of days) {
        if (d < start || d > limit || checked[ymd(d)]) continue;
        checked[ymd(d)] = true;
        for (const tv of [1, 2]) {
          const n = P.build(content, tv, d).length;
          if (n >= 4) continue;
          const what = `${n} slide${n === 1 ? '' : 's'} playing — turn a few more on.`;
          problems.push(d === start ? `TV ${tv} would only have ${what}` : `On ${ymd(d)} TV ${tv} would only have ${what}`);
        }
      }
    }
    return { ok: problems.length === 0, problems };
  }

  // ---------- plain-English summary of a change ----------
  const GROUP = { dishes: 'featured dishes', menus: 'menu lists', family: 'family', cards: 'cards', videos: 'videos' };
  // True when the slides both lists share are in a different order.
  function reordered(a, b) {
    const inB = {}; (b || []).forEach((x) => { inB[x.id] = true; });
    const inA = {}; (a || []).forEach((x) => { inA[x.id] = true; });
    const x = (a || []).filter((y) => inB[y.id]).map((y) => y.id);
    const y = (b || []).filter((z) => inA[z.id]).map((z) => z.id);
    return x.join('|') !== y.join('|');
  }
  function summarize(base, draft) {
    const parts = [];
    for (const sec of SECTIONS) {
      const b = {}; (base[sec] || []).forEach((x) => { b[x.id] = x; });
      const d = {}; (draft[sec] || []).forEach((x) => { d[x.id] = x; });
      for (const id of Object.keys(d)) {
        const o = b[id], n = d[id];
        if (!o) { parts.push('Added ' + label(n)); continue; }
        if (same(o, n)) continue;
        const rest = (x) => { const c = clone(x); delete c.hidden; return c; };
        const noPhoto = (x) => { const c = clone(x); delete c.photo; delete c.wide; delete c.wideFocus; delete c.photos; return c; };
        if (!!o.hidden !== !!n.hidden && same(rest(o), rest(n))) parts.push((n.hidden ? 'Turned off ' : 'Turned on ') + label(n));
        else if (same(noPhoto(o), noPhoto(n))) parts.push((n.photos ? 'New photos in ' : 'New photo on ') + label(n));
        else parts.push('Edited ' + label(n));
      }
      for (const id of Object.keys(b)) if (!d[id]) parts.push('Removed ' + label(b[id]));
      if (reordered(base[sec], draft[sec])) parts.push('Reordered ' + GROUP[sec]);
    }
    const s1 = clone(base.settings || {}), s2 = clone(draft.settings || {});
    delete s1.version; delete s2.version;
    if (!same(s1, s2)) parts.push('Changed settings');
    if (!parts.length) return 'No changes';
    let out = parts[0], i = 1;
    for (; i < parts.length; i++) {
      const more = parts.length - i - 1;
      const tail = more ? `; and ${more} more` : '';
      if ((out + '; ' + parts[i] + tail).length > 140) break;
      out += '; ' + parts[i];
    }
    if (i < parts.length) out += `; and ${parts.length - i} more`;
    return out;
  }

  // ---------- three-way merge (repo changed while Jay was editing) ----------
  function mergeSection(sec, B, M, T, conflicts) {
    const map = (arr) => { const m = {}; (arr || []).forEach((x) => { m[x.id] = x; }); return m; };
    const b = map(B), m = map(M), t = map(T);
    const keep = {};
    const out = [];
    for (const x of T || []) {
      const id = x.id;
      if (b[id] && m[id]) {
        if (same(m[id], b[id])) out.push(x);
        else if (same(x, b[id]) || same(x, m[id])) out.push(m[id]);
        else { out.push(x); conflicts.push({ section: sec, id, mine: m[id], theirs: x }); }
      } else if (b[id] && !m[id]) {
        if (!same(x, b[id])) out.push(x); // I removed it but they changed it: keep theirs
      } else if (!b[id] && m[id]) {
        if (same(m[id], x)) out.push(x);
        else { out.push(x); conflicts.push({ section: sec, id, mine: m[id], theirs: x }); }
      } else out.push(x);
      keep[id] = true;
    }
    // Slides they removed that I edited, and slides only I added: place after their neighbour in my list.
    (M || []).forEach((x, i) => {
      if (keep[x.id]) return;
      const removedByThem = b[x.id] && !t[x.id];
      if (removedByThem && same(x, b[x.id])) return;
      const prev = i > 0 ? (M[i - 1] || {}).id : null;
      const at = prev ? out.findIndex((y) => y.id === prev) : -1;
      out.splice(at + 1, 0, x);
      keep[x.id] = true;
    });
    // Jay moved slides around and they didn't: keep his order.
    if (reordered(B, M) && !reordered(B, T)) {
      const pos = {}; (M || []).forEach((x, i) => { pos[x.id] = i; });
      out.sort((p, q) => (p.id in pos ? pos[p.id] : 1e9) - (q.id in pos ? pos[q.id] : 1e9));
    }
    return out;
  }

  function merge3(base, mine, theirs) {
    const conflicts = [];
    const content = clone(theirs);
    for (const sec of SECTIONS) {
      if (!base[sec] && !mine[sec] && !theirs[sec]) continue;
      content[sec] = clone(mergeSection(sec, base[sec] || [], mine[sec] || [], theirs[sec] || [], conflicts));
    }
    const bs = base.settings || {}, ms = mine.settings || {}, ts = theirs.settings || {};
    const s = clone(ts);
    Object.keys(ms).forEach((k) => { if (!same(ms[k], bs[k])) s[k] = clone(ms[k]); });
    s.version = Math.max(Number(ms.version) || 0, Number(ts.version) || 0);
    content.settings = s;
    return { content, conflicts: clone(conflicts) };
  }

  function resolve(merged, choice) {
    const c = clone(merged.content);
    for (const k of merged.conflicts) {
      if ((choice || {})[k.section + ':' + k.id] !== 'mine') continue;
      const i = c[k.section].findIndex((x) => x.id === k.id);
      if (i >= 0) c[k.section][i] = clone(k.mine);
    }
    return c;
  }

  // ---------- upload names and sizes ----------
  function uploadPath(fileName, date) {
    const p = (n) => (n < 10 ? '0' : '') + n;
    const stamp = date.getFullYear() + p(date.getMonth() + 1) + p(date.getDate());
    const slug = String(fileName || '').replace(/\.[^.]*$/, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'photo';
    return `assets/uploads/${stamp}-${slug}.jpg`;
  }
  const wideTwin = (path) => path.replace(/^assets\/uploads\//, 'assets/uploads/wide/');
  function fitSize(w, h, maxEdge) {
    const k = Math.min(1, maxEdge / Math.max(w, h));
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  const api = { SECTIONS, HEADER, tvAccepts, parseSlidesJs, serializeSlidesJs, needsWide, photoRefs, validate, summarize, merge3, resolve, uploadPath, wideTwin, fitSize };
  root.TVCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
