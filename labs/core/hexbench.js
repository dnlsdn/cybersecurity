// hexbench engine: languages, progress, predictions, reflections, step gating, jump arrows.
// Classic script (no modules), so a lab also works when opened straight from disk.
(function () {
  'use strict';
  const HB = (window.HB = {});

  // ---------- storage (silently in memory when the browser refuses) ----------
  const mem = {};
  HB.get = (k) => { try { const v = localStorage.getItem(k); return v === null ? mem[k] ?? null : JSON.parse(v); } catch (e) { return mem[k] ?? null; } };
  HB.set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* memory only */ } };

  // ---------- languages ----------
  const fromUrl = new URLSearchParams(location.search).get('lang');
  const fromNav = (navigator.language || '').toLowerCase().startsWith('it') ? 'it' : 'en';
  HB.lang = [fromUrl, HB.get('hb-lang'), fromNav].find((l) => l === 'en' || l === 'it');
  const dict = {};
  HB.strings = (d) => Object.assign(dict, d);
  HB.t = (k, vars) => {
    const e = dict[k];
    let s = e ? (e[HB.lang] ?? e.en) : k;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, n) => (vars[n] ?? ''));
    return s;
  };
  HB.applyLang = (root = document) => {
    document.documentElement.lang = HB.lang;
    root.querySelectorAll('[data-t]').forEach((el) => { el.innerHTML = HB.t(el.dataset.t); });
  };
  HB.setLang = (l) => {
    HB.set('hb-lang', l);
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    location.href = u.toString();
  };

  HB.strings({
    langSwitch: { en: 'Italiano', it: 'English' },
    next: { en: 'Next', it: 'Avanti' },
    restart: { en: 'Restart level', it: 'Ricomincia il livello' },
    nextLevel: { en: 'Next level', it: 'Livello successivo' },
    export: { en: 'Export progress', it: 'Esporta i progressi' },
    exported: { en: 'Copied to the clipboard', it: 'Copiato negli appunti' },
    predict: { en: 'Predict first', it: 'Prima prevedi' },
    explain: { en: 'Now say it in your words', it: 'Ora dillo a parole tue' },
    howSure: { en: 'How sure are you?', it: 'Quanto sei sicuro?' },
    sure: { en: 'sure', it: 'sicuro' },
    unsure: { en: 'not really', it: 'così così' },
    guess: { en: 'guessing', it: 'a caso' },
    right: { en: 'Right.', it: 'Giusto.' },
    wrong: { en: 'Wrong.', it: 'Sbagliato.' },
    sureWrong: { en: 'A confident mistake: these are the ones worth reviewing first.', it: 'Errore dato per sicuro: sono quelli da ripassare per primi.' },
    writeHere: { en: 'Write it as you would in an exam, without looking anything up', it: "Scrivilo come all'esame, senza guardare niente" },
    compare: { en: 'Compare with the key points', it: 'Confronta con i punti chiave' },
    writeFirst: { en: 'Write your answer first', it: 'Prima scrivi la tua risposta' },
    keyPoints: { en: 'Key points. Which ones did you write?', it: 'Punti chiave. Quali hai scritto?' },
    levelDone: { en: 'Level complete.', it: 'Livello completato.' },
    level: { en: 'Level', it: 'Livello' },
  });

  // ---------- runs: switching level cancels whatever the old one was waiting for ----------
  class Cancel extends Error {}
  HB.Cancel = Cancel;
  let run = 0;
  let pending = [];
  HB.newRun = () => { run++; const p = pending; pending = []; p.forEach((rej) => rej(new Cancel())); return run; };
  const hold = (fn) => new Promise((res, rej) => { pending.push(rej); fn(res, rej); });
  HB.sleep = (ms) => { const id = run; return hold((res) => setTimeout(() => { if (id === run) res(); }, ms)); };
  HB.click = (el) => hold((res) => {
    const h = () => { el.removeEventListener('click', h); el.classList.remove('waiting'); res(); };
    el.disabled = false;
    el.classList.add('waiting');
    el.addEventListener('click', h);
    pending.push(() => { el.removeEventListener('click', h); el.classList.remove('waiting'); });
  });
  const waiters = [];
  HB.emit = (ev) => { waiters.slice().forEach((w) => { if (w.pred(ev)) { waiters.splice(waiters.indexOf(w), 1); w.res(ev); } }); };
  HB.until = (pred) => hold((res) => {
    const w = { pred, res };
    waiters.push(w);
    pending.push(() => { const i = waiters.indexOf(w); if (i >= 0) waiters.splice(i, 1); });
  });
  HB.ignoreCancel = (e) => { if (!(e instanceof Cancel)) throw e; };

  // ---------- progress log ----------
  HB.log = (labId) => {
    const key = 'hb-log-' + labId;
    const data = HB.get(key) || { answers: {}, done: {} };
    const save = () => HB.set(key, data);
    return {
      data,
      answer(id, v) { const old = data.answers[id]; data.answers[id] = old ? { ...v, first: old.first || old } : { ...v, first: { pick: v.pick, conf: v.conf, correct: v.correct } }; save(); },
      done(level) { data.done[level] = true; save(); },
      isDone(level) { return !!data.done[level]; },
    };
  };

  // ---------- prediction with confidence ----------
  HB.ask = (box, q, log) => hold((resolve) => {
    const el = document.createElement('div');
    el.className = 'ask';
    el.innerHTML = `<div class="ask-tag">${HB.t('predict')}</div><div class="ask-q">${q.q}</div><div class="ask-opts"></div>`
      + `<div class="ask-conf" hidden><span>${HB.t('howSure')}</span></div><div class="ask-fb" hidden></div>`;
    box.appendChild(el);
    const opts = el.querySelector('.ask-opts'), conf = el.querySelector('.ask-conf'), fb = el.querySelector('.ask-fb');
    let pick = -1, locked = false;
    q.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.innerHTML = o;
      b.onclick = () => {
        if (locked) return;
        pick = i;
        opts.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b));
        conf.hidden = false;
      };
      opts.appendChild(b);
    });
    ['sure', 'unsure', 'guess'].forEach((c) => {
      const b = document.createElement('button');
      b.textContent = HB.t(c);
      b.onclick = () => {
        if (locked || pick < 0) return;
        locked = true;
        const correct = pick === q.ok;
        opts.querySelectorAll('button').forEach((x, i) => { x.classList.toggle('right', i === q.ok); x.classList.toggle('wrong', i === pick && !correct); });
        conf.hidden = true;
        fb.hidden = false;
        fb.innerHTML = `<b class="${correct ? 'ok' : 'ko'}">${HB.t(correct ? 'right' : 'wrong')}</b> `
          + (!correct && c === 'sure' ? HB.t('sureWrong') + ' ' : '') + q.why;
        log && log.answer(q.id, { type: 'ask', q: q.q, pick, conf: c, correct, answer: q.opts[pick] });
        resolve({ correct, conf: c });
      };
      conf.appendChild(b);
    });
    HB.reveal(el);
  });

  // ---------- reflection: free text, then the key points (no self-scoring) ----------
  HB.reflect = (box, r, log) => hold((resolve) => {
    const el = document.createElement('div');
    el.className = 'reflect';
    el.innerHTML = `<div class="ask-tag">${HB.t('explain')}</div><div class="ask-q">${r.q}</div>`
      + `<textarea placeholder="${HB.t('writeHere')}"></textarea><div class="err"></div><button>${HB.t('compare')}</button>`;
    box.appendChild(el);
    const ta = el.querySelector('textarea'), err = el.querySelector('.err'), btn = el.querySelector('button');
    ta.oninput = () => { err.textContent = ''; };
    btn.onclick = () => {
      if (!ta.value.trim()) { err.textContent = HB.t('writeFirst'); ta.focus(); return; }
      ta.readOnly = true;
      btn.remove();
      const ul = document.createElement('div');
      ul.innerHTML = `<div class="ask-tag" style="margin-top:10px">${HB.t('keyPoints')}</div><ul>${r.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
      el.appendChild(ul);
      log && log.answer(r.id, { type: 'reflect', q: r.q, text: ta.value.trim() });
      resolve(ta.value.trim());
    };
    HB.reveal(el);
    ta.focus({ preventScroll: true });
  });

  // ---------- export: plain text to paste in a study chat or a notebook ----------
  HB.exportText = (title, log) => {
    const lines = [`${title} - progress`];
    Object.entries(log.data.answers).forEach(([id, a]) => {
      if (a.type === 'ask') {
        const f = a.first;
        lines.push(`${id} ${f.correct ? 'RIGHT' : 'WRONG'} (confidence: ${f.conf}) - ${a.q.replace(/<[^>]+>/g, '')} -> ${String(a.answer).replace(/<[^>]+>/g, '')}`);
      } else {
        lines.push(`${id} written - ${a.q.replace(/<[^>]+>/g, '')}\n   ${a.text.replace(/\n/g, ' ')}`);
      }
    });
    return lines.join('\n');
  };
  HB.copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    }
  };

  // ---------- jump arrows on an SVG overlay ----------
  HB.clearArrows = (svg) => { svg.querySelectorAll('path').forEach((p) => p.remove()); };
  HB.arrow = (svg, from, fromSide, to, toSide, cls) => {
    const s = svg.getBoundingClientRect();
    const pt = (el, side) => {
      const r = el.getBoundingClientRect();
      return [(side === 'left' ? r.left - 6 : r.right + 6) - s.left, r.top + r.height / 2 - s.top];
    };
    const [x1, y1] = pt(from, fromSide), [x2, y2] = pt(to, toSide);
    const same = fromSide === toSide && fromSide === 'right';
    const bend = same ? Math.min(56, 24 + Math.abs(y2 - y1) * 0.15) : Math.max(70, Math.abs(y2 - y1) * 0.35);
    const c1 = x1 + (fromSide === 'left' ? -bend : bend), c2 = x2 + (toSide === 'left' ? -bend : bend);
    const ns = 'http://www.w3.org/2000/svg';
    if (!svg.querySelector('marker')) {
      svg.innerHTML = '<defs>' + ['ok', 'ko', 'hi'].map((k) => `<marker id="hb-head-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9z" class="jump-${k}" style="fill:currentColor;stroke:none"/></marker>`).join('') + '</defs>';
      svg.querySelectorAll('marker path').forEach((p) => { p.style.fill = getComputedStyle(document.documentElement).getPropertyValue(p.classList.contains('jump-ok') ? '--guard' : p.classList.contains('jump-ko') ? '--out' : '--crit'); });
    }
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', `M${x1},${y1} C${c1},${y1} ${c2},${y2} ${x2},${y2}`);
    p.setAttribute('class', 'jump-' + cls);
    p.setAttribute('marker-end', `url(#hb-head-${cls})`);
    svg.appendChild(p);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    p.style.strokeDashoffset = len;
    p.getBoundingClientRect();
    p.style.strokeDashoffset = 0;
    return p;
  };

  // bring a new card into view inside its own scrolling column, without moving the page
  HB.reveal = (el) => {
    const box = el.closest('.side');
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
  };

  HB.hex = (n) => '0x' + (n >>> 0).toString(16).padStart(8, '0');
  HB.esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
})();
