/* COUNTING PLAYS AND COLLECTING FEEDBACK. No names, emails or class codes are ever sent.
   Paste the address of the Google Sheet collector between the quotes. With no address, nothing is sent. */
const COLLECT_URL = 'https://script.google.com/macros/s/AKfycbzeW0GijLCvrmGjP7fq2THuNlZEK1yAqPV4suxmPT50oTIRwsNVI0RI3CB4B4Ncw4YglQ/exec';
const VERSION = '0.3.1';

const Counter = (() => {
  const RUN = 'larkwell-goose-run', offline = !!window.PICS;
  // only the public site and the offline copy send anything, so tests and private copies never add to the count
  const url = window.GOOSE_COLLECT || (/\.github\.io$/.test(location.hostname) || location.protocol === 'file:' ? COLLECT_URL : '');
  let run = null;
  try { run = JSON.parse(localStorage.getItem(RUN)); } catch {}
  if (run && run.done === 'trying') delete run.done; // the page closed before the sheet answered, so try again
  const keep = () => { try { localStorage.setItem(RUN, JSON.stringify(run)); } catch {} };
  // a new random number for every play, so two plays can't be linked to one person
  const fresh = () => { run = { id: [...crypto.getRandomValues(new Uint32Array(3))].map(n => n.toString(36)).join(''), ms: 0, at: Date.now(), sent: '' }; keep(); };
  const body = more => JSON.stringify({ id: run.id, version: VERSION, screen: innerWidth < 600 ? 'Phone' : innerWidth < 1000 ? 'Tablet' : 'Computer', minutes: Math.round(run.ms / 6000) / 10, ...more, copy: (offline ? 'Offline copy' : run.friend ? 'Challenge link' : 'Website') + (more.who ? ', played as ' + more.who : ''), ...(run.taps && more.status === 'Finished' ? { reached: 'The end, tapped ' + run.taps.join(' and ') } : {}) });
  // resolves to true only when the sheet says it has the record
  const post = async more => {
    if (!url) return false;
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 20000);
    try { const r = await fetch(url, { method: 'POST', body: body(more), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal }); return (await r.json()).ok === true; }
    catch { return false; } finally { clearTimeout(t); }
  };
  return {
    on: !!url,
    // time on each screen, counting at most five minutes for any one of them
    tick() { if (!run) return; const now = Date.now(); run.ms += Math.max(0, Math.min(now - run.at, 300000)); run.at = now; keep(); },
    begin(rec, friend) { fresh(); if (friend) run.friend = 1; run.sent = 'start'; keep(); post(rec); },
    // past the welcome page, so a play that stops here can be told apart
    reach(rec) { if (!run || run.done) return; run.sent = ''; keep(); post(rec); },
    // someone closed the page or started over partway through
    leave(rec) { if (!url || !run || run.done || run.sent === rec.reached) return; run.sent = rec.reached; keep(); try { navigator.sendBeacon(url, new Blob([body(rec)], { type: 'text/plain;charset=utf-8' })); } catch {} },
    async finish(rec) { if (!run) fresh(); if (run.done) return; const mine = run; run.done = 'trying'; if (await post(rec)) mine.done = 'yes'; else delete mine.done; if (run === mine) keep(); },
    // someone tapped 'share' or 'challenge' on the last page; what they do after that isn't seen
    tap(kind, rec) { if (!run || (run.taps || []).includes(kind)) return; run.taps = [...(run.taps || []), kind]; keep(); post(rec); },
    said: () => !!(run && run.said),
    async feedback(rec) { if (!run) fresh(); const mine = run, ok = await post(rec); if (ok) { mine.said = mine.done = 'yes'; if (run === mine) keep(); } return ok; }
  };
})();
