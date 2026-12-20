// Talks to the GitHub repo that hosts the TVs. createClient() for the real thing,
// createFakeBackend() for tests and the dashboard's ?mock mode. Tested by tests/github.test.js.
(function (root) {
  class KeyError extends Error {}
  class NetError extends Error {}
  class ConflictError extends Error { constructor(msg, head) { super(msg); this.head = head; } }
  const KEY_MSG = 'Your GitHub key was refused — it may have expired or not have access to panatieris-tv. Make a new one in Settings.';
  const NET_MSG = 'No connection — nothing was changed. Try again.';

  const utf8ToB64 = (s) => { const b = new TextEncoder().encode(s); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };
  const b64ToUtf8 = (b64) => { const bin = atob(String(b64).replace(/\s/g, '')); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new TextDecoder().decode(a); };

  function createClient(opts) {
    const { token, owner, repo, fetch } = opts;
    const branch = opts.branch || 'main';
    const base = `https://api.github.com/repos/${owner}/${repo}`;
    const f = fetch || root.fetch.bind(root);

    async function call(path, method, body) {
      let r;
      try {
        r = await f(path.startsWith('http') ? path : base + path, {
          method: method || 'GET',
          headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
          body: body ? JSON.stringify(body) : undefined,
          cache: 'no-store',
        });
      } catch (e) { throw new NetError(NET_MSG); }
      if (r.status === 403 && r.headers && r.headers.get('x-ratelimit-remaining') === '0') throw new NetError('GitHub is busy right now — nothing was changed. Try again in a few minutes.');
      if (r.status === 401 || r.status === 403) { const k = new KeyError(KEY_MSG); k.status = r.status; throw k; }
      let data = null;
      try { data = await r.json(); } catch (e) { data = null; }
      if (!r.ok) {
        const err = new Error((data && data.message) || ('GitHub said ' + r.status));
        err.status = r.status;
        throw err;
      }
      return data;
    }

    async function checkKey() {
      try {
        const repoInfo = await call('');
        return { login: (repoInfo.owner && repoInfo.owner.login) || owner, repo: repoInfo.full_name };
      } catch (e) {
        if (e.status === 404) { const k = new KeyError(KEY_MSG); k.status = 404; throw k; } // a key without access to this repo sees a 404
        throw e;
      }
    }
    const getHead = async () => (await call(`/git/ref/heads/${encodeURIComponent(branch)}`)).object.sha;
    async function branchExists() {
      try { await getHead(); return true; } catch (e) { if (e.status === 404) return false; throw e; }
    }
    async function createBranch(name) {
      const sha = await getHead();
      await call('/git/refs', 'POST', { ref: 'refs/heads/' + name, sha });
      return sha;
    }
    const readFileAt = async (path, ref) => b64ToUtf8((await call(`/contents/${path}?ref=${encodeURIComponent(ref)}`)).content);
    async function readFile(path) {
      const d = await call(`/contents/${path}?ref=${encodeURIComponent(branch)}`);
      return { text: b64ToUtf8(d.content), sha: d.sha };
    }
    async function listPaths(ref) {
      const d = await call(`/git/trees/${encodeURIComponent(ref || branch)}?recursive=1`);
      return new Set(d.tree.filter((x) => x.type === 'blob').map((x) => x.path));
    }
    async function history(path, n) {
      const d = await call(`/commits?path=${encodeURIComponent(path)}&sha=${encodeURIComponent(branch)}&per_page=${n || 15}`);
      return d.map((c) => ({ sha: c.sha, date: c.commit.committer.date, message: c.commit.message }));
    }

    // One commit with every file in it. If the branch moved since expectHead and slides.js changed,
    // stop (the dashboard merges); if only other files changed, build on top of the new head.
    async function commit({ files, message, expectHead }) {
      const head = await getHead();
      if (expectHead && head !== expectHead) {
        const cmp = await call(`/compare/${expectHead}...${head}`);
        if ((cmp.files || []).some((x) => x.filename === 'slides.js')) throw new ConflictError('slides.js changed on GitHub while you were editing.', head);
      }
      const parent = await call(`/git/commits/${head}`);
      const tree = [];
      for (const file of files) {
        const blob = file.base64 != null
          ? await call('/git/blobs', 'POST', { content: file.base64, encoding: 'base64' })
          : await call('/git/blobs', 'POST', { content: utf8ToB64(file.text), encoding: 'base64' });
        tree.push({ path: file.path, mode: '100644', type: 'blob', sha: blob.sha });
      }
      const t = await call('/git/trees', 'POST', { base_tree: parent.tree.sha, tree });
      const c = await call('/git/commits', 'POST', { message, tree: t.sha, parents: [head] });
      try {
        await call(`/git/refs/heads/${encodeURIComponent(branch)}`, 'PATCH', { sha: c.sha, force: false });
      } catch (e) {
        if (e.status === 422) throw new ConflictError('GitHub changed at the same moment — try Publish again.', null);
        throw e;
      }
      return c.sha;
    }

    return { branch, checkKey, getHead, branchExists, createBranch, readFile, readFileAt, listPaths, history, commit };
  }

  // ---------------- in-memory GitHub for tests and ?mock ----------------
  function createFakeBackend(initialFiles) {
    let n = 0;
    const id = () => (++n).toString(16).padStart(40, 'f');
    const blobs = {}, trees = {}, commits = {}, refs = {};
    const mkBlob = (b64) => { const s = id(); blobs[s] = b64; return s; };
    const mkCommit = (files, parents, message) => {
      const t = id(); trees[t] = files; const c = id();
      commits[c] = { tree: t, parents, message, date: new Date(Date.now() + n * 1000).toISOString() };
      return c;
    };
    const init = {};
    Object.keys(initialFiles || {}).forEach((p) => { init[p] = mkBlob(utf8ToB64(String(initialFiles[p]))); });
    refs.main = mkCommit(init, [], 'Start');

    const resolveRef = (ref) => (commits[ref] ? ref : refs[ref]);
    const filesAt = (ref) => trees[commits[resolveRef(ref)].tree];
    const res = (status, body) => ({ ok: status < 400, status, json: async () => body, headers: { get: () => null } });

    async function fetch(url, opts) {
      const method = (opts && opts.method) || 'GET';
      const body = opts && opts.body ? JSON.parse(opts.body) : null;
      const u = new URL(url);
      const path = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
      const q = u.searchParams;
      let m;
      if (path === '' && method === 'GET') return res(200, { full_name: 'fake/panatieris-tv', owner: { login: 'fake' } });
      if ((m = path.match(/^\/git\/ref\/heads\/(.+)$/))) {
        const b = decodeURIComponent(m[1]);
        return refs[b] ? res(200, { object: { sha: refs[b] } }) : res(404, { message: 'Not Found' });
      }
      if (path === '/git/refs' && method === 'POST') { refs[body.ref.replace('refs/heads/', '')] = body.sha; return res(201, {}); }
      if ((m = path.match(/^\/git\/refs\/heads\/(.+)$/)) && method === 'PATCH') {
        const b = decodeURIComponent(m[1]);
        let c = body.sha, ok = false;
        const seen = [c];
        while (seen.length) { const x = seen.pop(); if (x === refs[b]) { ok = true; break; } (commits[x] ? commits[x].parents : []).forEach((p) => seen.push(p)); }
        if (!ok && !body.force) return res(422, { message: 'Update is not a fast forward' });
        refs[b] = c; return res(200, {});
      }
      if ((m = path.match(/^\/compare\/([^.]+)\.\.\.(.+)$/))) {
        const a = filesAt(m[1]), b = filesAt(m[2]);
        const names = new Set(Object.keys(a).concat(Object.keys(b)));
        return res(200, { files: [...names].filter((p) => a[p] !== b[p]).map((filename) => ({ filename })) });
      }
      if ((m = path.match(/^\/git\/commits\/(.+)$/)) && method === 'GET') return res(200, { tree: { sha: commits[m[1]].tree } });
      if (path === '/git/blobs' && method === 'POST') {
        const b64 = body.encoding === 'base64' ? body.content : utf8ToB64(body.content);
        return res(201, { sha: mkBlob(b64) });
      }
      if (path === '/git/trees' && method === 'POST') {
        const files = Object.assign({}, trees[body.base_tree]);
        body.tree.forEach((x) => { files[x.path] = x.sha; });
        const t = id(); trees[t] = files; return res(201, { sha: t });
      }
      if (path === '/git/commits' && method === 'POST') {
        const c = id(); commits[c] = { tree: body.tree, parents: body.parents, message: body.message, date: new Date(Date.now() + n * 1000).toISOString() };
        return res(201, { sha: c });
      }
      if ((m = path.match(/^\/git\/trees\/(.+)$/))) {
        const files = filesAt(decodeURIComponent(m[1]));
        return res(200, { tree: Object.keys(files).map((p) => ({ path: p, type: 'blob' })) });
      }
      if ((m = path.match(/^\/contents\/(.+)$/))) {
        const files = filesAt(q.get('ref') || 'main');
        const p = decodeURIComponent(m[1]);
        return files[p] ? res(200, { content: blobs[files[p]], sha: files[p] }) : res(404, { message: 'Not Found' });
      }
      if (path === '/commits') {
        const p = q.get('path'), out = [];
        let c = resolveRef(q.get('sha') || 'main');
        while (c) {
          const cm = commits[c], parent = cm.parents[0];
          const changed = !parent || trees[cm.tree][p] !== trees[commits[parent].tree][p];
          if (changed && trees[cm.tree][p]) out.push({ sha: c, commit: { message: cm.message, committer: { date: cm.date } } });
          c = parent;
        }
        return res(200, out.slice(0, Number(q.get('per_page')) || 30));
      }
      return res(404, { message: 'Fake GitHub has no route for ' + method + ' ' + path });
    }
    // Helpers for tests / ?mock: someone else commits, read the current file.
    fetch.__push = (path, text, message) => {
      const files = Object.assign({}, filesAt('main'));
      files[path] = mkBlob(utf8ToB64(text));
      refs.main = mkCommit(files, [refs.main], message || 'Other change');
    };
    fetch.__read = (path, ref) => { const s = filesAt(ref || 'main')[path]; return s ? b64ToUtf8(blobs[s]) : null; };
    fetch.__addBinary = (paths) => { const files = filesAt('main'); paths.forEach((p) => { if (!files[p]) files[p] = mkBlob(btoa('binary')); }); };
    return fetch;
  }

  const api = { createClient, createFakeBackend, KeyError, NetError, ConflictError, utf8ToB64, b64ToUtf8 };
  root.TVGitHub = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
