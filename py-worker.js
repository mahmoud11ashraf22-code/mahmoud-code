/* MAHMOUD CODE — Python runner in a worker (pyodide) */
let ready = null;
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

function boot() {
  if (ready) return ready;
  ready = (async () => {
    self.indexURL = BASE;
    try {
      importScripts(BASE + 'pyodide.js');
      return await self.loadPyodide({ indexURL: BASE });
    } catch (err) {
      // a stale or half-written copy in the HTTP cache is the usual cause of
      // "Python path configuration" — pull a fresh copy once and retry.
      importScripts(BASE + 'pyodide.js?cb=' + Date.now());
      self.indexURL = BASE;
      return await self.loadPyodide({ indexURL: BASE });
    }
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

self.onmessage = async function (e) {
  const d = e.data || {};
  if (d.type === 'init') {
    try { await boot(); self.postMessage({ id: d.id, type: 'ready' }); }
    catch (err) { self.postMessage({ id: d.id, type: 'error', message: String((err && err.message) || err) }); }
    return;
  }
  if (d.type === 'run') {
    const out = [];
    try {
      const py = await boot();
      py.setStdout({ batched: (s) => out.push(s) });
      py.setStderr({ batched: (s) => out.push(s) });
      let fatal = null;
      try { await py.runPythonAsync(d.code || ''); }
      catch (err) { fatal = String((err && err.message) || err).split('\n').filter(Boolean).slice(-1)[0] || String(err); }
      const vals = {}, errs = {};
      const exprs = d.exprs || [];
      if (!fatal) {
        for (let i = 0; i < exprs.length; i++) {
          try { vals[i] = String(py.runPython('import json as __jm\n__jm.dumps(' + exprs[i] + ')')); }
          catch (err) { errs[i] = String((err && err.message) || err).split('\n').filter(Boolean).slice(-1)[0] || String(err); }
        }
      }
      self.postMessage({ id: d.id, type: 'result', logs: out, vals: vals, errs: errs, fatal: fatal });
    } catch (err) {
      self.postMessage({ id: d.id, type: 'error', message: String((err && err.message) || err) });
    }
  }
};
