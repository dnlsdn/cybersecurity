// Buffer overflow lab: eight levels on one vulnerable function.
(function () {
  'use strict';
  const M = window.BOModel;
  const t = HB.t;
  const $ = (s) => document.querySelector(s);
  const log = HB.log('buffer-overflow');
  const L = (en, it) => ({ en, it });

  // ------------------------------------------------------------------ strings
  HB.strings({
    high: L('high addresses', 'indirizzi alti'),
    low: L('low addresses · the stack grows down, the buffer fills up', 'indirizzi bassi · lo stack cresce in giù, il buffer si riempie in su'),
    tlCall: L('1 · call', '1 · chiamata'), tlScanf: L('2 · scanf', '2 · scanf'), tlPrint: L('3 · print', '3 · stampa'), tlReturn: L('4 · return', '4 · return'), tlReturn3: L('3 · return', '3 · return'),
    tlBuild: L('1 · build the input', "1 · costruisci l'input"), tlJump: L('4 · where the CPU goes', '4 · dove va la CPU'),
    rMain: L("main's frame", 'frame di main'), rRP: L('return pointer', 'return pointer'), rCanary: L('canary', 'canary'),
    rI: L('int i', 'int i'), rAbove: L('stack above', 'stack sopra'),
    input: L('input', 'input'),
    retMain: L('back to main', 'ritorno in main'), canaryVal: L('secret value', 'valore segreto'),
    bFill: L('AAAA', 'AAAA'), bFake: L('fake RP', 'fake RP'), bNop: L('NOP', 'NOP'), bData: L('"/bin/sh"', '"/bin/sh"'), bPay: L('payload', 'payload'),
    addFill: L('+ filler AAAA', '+ riempimento AAAA'), addFake: L('+ fake RP', '+ fake RP'), addNop: L('+ NOP', '+ NOP'), addData: L('+ data "/bin/sh"', '+ dati "/bin/sh"'), addPay: L('+ payload', '+ payload'),
    undo: L('remove last', "togli l'ultimo"), clear: L('clear', 'svuota'),
    fakeIs: L('fake RP =', 'fake RP ='), launch: L('Launch the input', "Lancia l'input"), auto: L('Automated search', 'Prova automatica'),
    reveal: L('show B (cheat)', 'mostra B (barare)'), newTarget: L('new target process', 'nuovo processo bersaglio'),

    capCall: L('<code>main</code> calls <code>f</code>: a new frame is born. Right above the buffer sits the <em>return pointer</em>: where to go back when <code>f</code> ends.',
      "<code>main</code> chiama <code>f</code>: nasce un nuovo frame. Subito sopra il buffer c'è il <em>return pointer</em>: dove tornare quando <code>f</code> finisce."),
    capScanf: L('<code>scanf</code> copies the input one byte at a time. It only got the address of the buffer, not its size.',
      "<code>scanf</code> copia l'input un byte alla volta. Ha ricevuto solo l'indirizzo del buffer, non la sua dimensione."),
    capFull: L('The buffer is full, but <code>scanf</code> does not know it and keeps going: <strong>now it writes over the return pointer</strong>.',
      'Il buffer è pieno, ma <code>scanf</code> non lo sa e continua: <strong>ora scrive sopra il return pointer</strong>.'),
    capMain: L("Past the return pointer too, into <code>main</code>'s frame. No error so far: <code>scanf</code> ends happily.",
      'Oltre il return pointer, dentro il frame di <code>main</code>. Nessun errore finora: <code>scanf</code> finisce tranquilla.'),
    capFits: L('Everything fits, the final zero included. The return pointer is intact.', 'Tutto dentro, zero finale compreso. Il return pointer è intatto.'),
    capTrunc: L('<code>%s</code> stopped at the first whitespace: only <code>{w}</code> reached memory. The rest of the line never left the input.',
      '<code>%s</code> si è fermato al primo spazio: in memoria è arrivato solo <code>{w}</code>. Il resto della riga non è mai entrato.'),
    capScanfCrash: L('The string ran past the valid stack: the program dies <strong>inside scanf</strong>, before even printing.',
      'La stringa ha sforato la zona valida dello stack: il programma muore <strong>dentro scanf</strong>, prima ancora di stampare.'),
    capPrint: L('The loop prints every character + 1. It works: the program <em>looks perfectly normal</em>.',
      'Il ciclo stampa ogni carattere + 1. Funziona: il programma <em>sembra del tutto normale</em>.'),
    capRet: L('<code>f</code> executes <code>return</code>: the CPU reads the return pointer to know where to go.',
      '<code>f</code> esegue <code>return</code>: la CPU legge il return pointer per sapere dove andare.'),
    capRetOk: L('The return pointer is intact: back in <code>main</code>, right after the call. Everything ends well.',
      'Il return pointer è intatto: si torna in <code>main</code>, subito dopo la chiamata. Tutto finisce bene.'),
    capRetCrash: L('The CPU jumps to <strong>{a}</strong>: your bytes, read backwards (little endian). There is no code there: <strong>the crash happens now</strong>, at return, not during scanf.',
      'La CPU salta a <strong>{a}</strong>: i tuoi byte, letti al contrario (little endian). Lì non c\'è codice: <strong>il crash avviene adesso</strong>, al return, non durante scanf.'),
    capRetAnom: L('Only the low byte changed: the CPU lands at <strong>{a}</strong> instead of <code>0x08049a1c</code>, in the middle of <code>main</code>. Odd behaviour or a crash.',
      'È cambiato solo il byte basso: la CPU arriva a <strong>{a}</strong> invece di <code>0x08049a1c</code>, in mezzo a <code>main</code>. Comportamento anomalo o crash.'),
    voidAt: L('{a} · no code here', '{a} · qui non c\'è codice'),

    capBuild: L('Build your input from 4-byte blocks. You do not see where the buffer is: addresses are offsets from <em>B</em>, the unknown address of <code>buffer[0]</code>.',
      "Costruisci l'input a blocchi da 4 byte. Non vedi dove sta il buffer: gli indirizzi sono scostamenti da <em>B</em>, l'indirizzo ignoto di <code>buffer[0]</code>."),
    aScanfCrash: L('{n} blocks, but only {cap} fit in the valid stack: the program dies <strong>inside scanf</strong>, before the return.',
      '{n} blocchi, ma nella zona valida dello stack ne stanno {cap}: il programma muore <strong>dentro scanf</strong>, prima del return.'),
    aCanary: L('The canary changed. The check before <code>return</code> stops the program: <em>the fake RP is never used</em>.',
      'Il canary è cambiato. Il controllo prima del <code>return</code> ferma il programma: <em>il fake RP non viene mai usato</em>.'),
    aUntouched: L('The return pointer was not reached: <code>f</code> returns to <code>main</code>. No hijack.',
      'Il return pointer non è stato raggiunto: <code>f</code> torna in <code>main</code>. Nessun dirottamento.'),
    aBadRp: L('The block "{b}" landed in the return pointer: the CPU jumps to <strong>{a}</strong> and crashes. The fake RP must fall exactly on the RP.',
      'Nel return pointer è finito il blocco "{b}": la CPU salta a <strong>{a}</strong> e va in crash. Il fake RP deve cadere esattamente sull\'RP.'),
    aOutside: L('The CPU jumps to <strong>{a}</strong>, outside the bytes you wrote. Crash. Try another address.',
      'La CPU salta a <strong>{a}</strong>, fuori dai byte che hai scritto. Crash. Prova un altro indirizzo.'),
    aNx: L('The CPU jumps to {a}, on the stack. <em>NX</em>: the stack is not executable, the process is killed.',
      'La CPU salta a {a}, sullo stack. <em>NX</em>: lo stack non è eseguibile, il processo viene terminato.'),
    aShell: L('The CPU jumps to {a}{s} and reaches the payload. <code>execve</code> replaces the process with a shell: <strong>attack succeeded</strong>.',
      'La CPU salta a {a}{s} e arriva al payload. <code>execve</code> sostituisce il processo con una shell: <strong>attacco riuscito</strong>.'),
    aSlid: L(', slides over {n} NOP', ', scivola su {n} NOP'),
    aNotCode: L('The CPU jumps to {a}{s} and finds "{b}": that is not code. Crash.', 'La CPU salta a {a}{s} e trova "{b}": non è codice. Crash.'),
    autoHead: L('automated search: from {a} in steps of {s} bytes ({n} NOP + payload = {w} valid entry points)', 'prova automatica: da {a} a passi di {s} byte ({n} NOP + payload = {w} entry point validi)'),
    autoOk: L('Success at try {k}: {c} crashes first. Worst case with this input: {m}.', 'Riuscita al tentativo {k}: prima {c} crash. Caso peggiore con questo input: {m}.'),
    autoKo: L('No success after {k} tries.', 'Nessun successo dopo {k} tentativi.'),
    autoNeed: L('The input needs at least a fake RP and a payload.', "Nell'input servono almeno un fake RP e un payload."),
    shellOpen: L('$ whoami\nwww-data   <- the shell runs as the user of the attacked process', '$ whoami\nwww-data   <- la shell gira con l\'utente del processo attaccato'),
    bHint: L('Without ASLR, B is fixed but unknown: one of {n} addresses from {a} to {b}.', 'Senza ASLR, B è fisso ma ignoto: uno di {n} indirizzi da {a} a {b}.'),
    bHintAslr: L('ASLR is on: B moves at every exec, over about 4 million positions.', 'ASLR acceso: B cambia a ogni exec, su circa 4 milioni di posizioni.'),
  });

  // ------------------------------------------------------------------ the program
  const CODE = [
    ['m0', 'int main() {', 'fn'], ['mcall', '    f();'], ['mret', '    puts("bye");     // 0x08049a1c'], ['m9', '}'], ['sp', ''],
    ['f0', 'void f() {', 'fn'], ['fbuf', '    char buffer[16];'], ['fi', '    int i;'], ['fscanf', '    scanf("%s", buffer);'],
    ['floop', '    for (i = 0; buffer[i] != 0; i++)'], ['floop2', '        putchar(buffer[i] + 1);'], ['fret', '    return;'], ['f9', '}'],
  ];
  $('#code').innerHTML = CODE.map(([id, txt, cls]) => `<div id="ln-${id}" class="${cls || ''}">${HB.esc(txt) || ' '}</div>`).join('');
  const line = (...ids) => { document.querySelectorAll('#code div').forEach((d) => d.classList.remove('on', 'target')); ids.forEach((id) => $('#ln-' + id).classList.add('on')); };
  const target = (id) => $('#ln-' + id).classList.add('target');

  // ------------------------------------------------------------------ state and drawing
  const S = { mode: 'normal', bytes: [], shown: 99, slots: [], fake: M.LOW + 16, Bfix: M.randB(), B: 0, reveal: false, opts: { nx: false, aslr: false, canary: false }, busy: false, pc: -1, dead: -1, pops: -1 };
  S.B = S.Bfix;
  const svg = $('#overlay');
  const caption = (html) => { $('#caption').innerHTML = html; };
  const term = { set: (h) => { $('#term').innerHTML = h; }, add: (h) => { $('#term').innerHTML += (($('#term').innerHTML) ? '\n' : '') + h; } };
  const showVoid = (txt) => { const v = $('#void'); v.textContent = txt; v.classList.toggle('show', !!txt); };
  const cellsOf = (row) => row.querySelector('.cells');
  const ch = (v) => (v === 0 ? '\\0' : HB.esc(String.fromCharCode(v)));

  function timeline(keys, idx) {
    $('#timeline').innerHTML = keys.map((k, i) => `<div class="${i < idx ? 'past' : i === idx ? 'on' : ''}">${t(k)}</div>`).join('');
  }

  function normalRows() {
    return [
      { k: 'main', o: 24 }, { k: 'main', o: 20 }, { k: 'rp', o: 16 },
      { k: 'buf', o: 12 }, { k: 'buf', o: 8 }, { k: 'buf', o: 4 }, { k: 'buf', o: 0 }, { k: 'i', o: -4 },
    ];
  }
  function attackRows() {
    const { rpSlot, canarySlot } = M.layout(S.opts.canary);
    const rows = [];
    for (let j = rpSlot + M.ABOVE; j > rpSlot; j--) rows.push({ k: 'above', j });
    rows.push({ k: 'rp', j: rpSlot });
    if (canarySlot >= 0) rows.push({ k: 'canary', j: canarySlot });
    for (let j = 3; j >= 0; j--) rows.push({ k: 'buf', j });
    rows.push({ k: 'i', j: -1 });
    return rows;
  }

  function draw() {
    const tape = $('#tape');
    if (S.mode === 'normal') {
      tape.innerHTML = normalRows().map((r, ri) => {
        const hidden = ri >= S.shown ? '' : '';
        const name = r.k === 'main' ? (r.o === 24 ? t('rMain') : '') : r.k === 'rp' ? t('rRP') : r.k === 'i' ? t('rI') : `buffer[${r.o}..${r.o + 3}]`;
        let hit = false;
        const cells = [0, 1, 2, 3].map((b) => {
          const o = r.o + b;
          let txt = '·', cls = '';
          if (r.k === 'rp') { txt = M.RP_BYTES[b].toString(16).padStart(2, '0'); cls = 'crit'; }
          if (r.k === 'i') txt = '00';
          if (r.k !== 'i' && o < S.bytes.length) {
            const v = S.bytes[o];
            txt = ch(v);
            cls = o < M.BUF ? 'data' : v === 0 ? 'zero' : 'out';
            if (r.k === 'rp') hit = true;
          }
          return `<div class="cell ${cls}${o === S.pops ? ' pop' : ''}">${txt}</div>`;
        }).join('');
        return `<div class="row ${r.k === 'rp' ? 'rp' : ''} ${hit ? 'hit' : ''} ${hidden}" id="r-${r.o}"><div class="nm">${name}</div><div class="cells">${cells}</div><div class="ad">${r.o >= 0 ? '+' : ''}${r.o}</div></div>`;
      }).join('');
    } else {
      tape.innerHTML = attackRows().map((r) => {
        const off = r.j * 4;
        let name = r.k === 'above' ? (r.j === M.layout(S.opts.canary).rpSlot + M.ABOVE ? t('rAbove') : '') : r.k === 'rp' ? t('rRP') : r.k === 'canary' ? t('rCanary') : r.k === 'i' ? t('rI') : `buffer[${off}..${off + 3}]`;
        let txt = '·', cls = '';
        if (r.k === 'rp') { txt = t('retMain'); cls = 'crit'; }
        if (r.k === 'canary') { txt = t('canaryVal'); cls = 'guard'; }
        if (r.k === 'i') txt = 'int i';
        if (r.j >= 0 && r.j < S.slots.length) {
          const s = S.slots[r.j];
          cls = { fill: 'out', fake: 'fake', nop: 'nop', data: 'out', pay: 'pay' }[s];
          txt = s === 'fake' ? `${t('bFake')} → ${HB.hex(S.fake)}` : t({ fill: 'bFill', nop: 'bNop', data: 'bData', pay: 'bPay' }[s]);
        }
        if (r.j === S.pc) cls += ' pc';
        if (r.j === S.dead) cls += ' dead';
        const hit = (r.k === 'rp' || r.k === 'canary') && r.j < S.slots.length;
        const ad = r.k === 'i' ? '' : S.reveal ? HB.hex(S.B + off) : `B+${off}`;
        return `<div class="row ${r.k === 'rp' ? 'rp' : ''} ${hit ? 'hit' : ''}" id="s-${r.j}"><div class="nm">${name}</div><div class="cells"><div class="cell wide ${cls}">${txt}</div></div><div class="ad">${ad}</div></div>`;
      }).join('');
      const hint = $('#bhint');
      if (hint) hint.textContent = S.opts.aslr ? t('bHintAslr') : t('bHint', { n: M.SPAN, a: HB.hex(M.LOW), b: HB.hex(M.LOW + 4 * (M.SPAN - 1)) });
      const f = $('#fakeval');
      if (f && document.activeElement !== f) f.value = HB.hex(S.fake);
    }
  }

  function setMode(mode) {
    S.mode = mode;
    S.bytes = []; S.pc = -1; S.dead = -1; S.pops = -1;
    HB.clearArrows(svg); showVoid(''); line(); term.set('');
    $('#next').style.display = mode === 'normal' ? '' : 'none';
    timeline(mode === 'normal' ? ['tlCall', 'tlScanf', 'tlPrint', 'tlReturn'] : ['tlBuild', 'tlScanf', 'tlReturn3', 'tlJump'], -1);
    draw();
  }

  // ------------------------------------------------------------------ normal mode: run the program step by step
  function normalControls(preset) {
    $('#controls').innerHTML = `<span class="lab-l">${t('input')}</span><input type="text" id="inp" size="34" maxlength="60">`;
    $('#inp').value = preset;
  }

  async function runNormal(hooks = {}) {
    const next = $('#next');
    S.bytes = []; S.pops = -1; HB.clearArrows(svg); showVoid(''); term.set(''); draw();
    timeline(['tlCall', 'tlScanf', 'tlPrint', 'tlReturn'], 0); line('mcall', 'f0');
    caption(t('capCall'));
    if (hooks.afterCall) await hooks.afterCall();
    await HB.click(next);

    const raw = $('#inp').value;
    $('#inp').disabled = true;
    const r = M.writeInput(raw);
    timeline(['tlCall', 'tlScanf', 'tlPrint', 'tlReturn'], 1); line('fscanf');
    caption(t('capScanf'));
    term.set(`<span class="hi">input&gt; ${HB.esc(raw)}</span>`);
    if (hooks.beforeScanf) await hooks.beforeScanf();
    for (let k = 0; k < r.bytes.length; k++) {
      S.bytes = r.bytes.slice(0, k + 1); S.pops = k; draw();
      if (k === M.BUF) caption(t('capFull'));
      if (k === M.BUF + 4) caption(t('capMain'));
      await HB.sleep(k >= M.BUF - 1 ? 380 : 120);
    }
    S.pops = -1; draw();
    if (r.scanfCrash) { caption(t('capScanfCrash')); term.add('<span class="ko">Segmentation fault</span>'); return { kind: 'scanf-crash' }; }
    if (r.truncated) caption(t('capTrunc', { w: HB.esc(r.word) }));
    else if (r.total <= M.BUF) caption(t('capFits'));
    await HB.click(next);

    timeline(['tlCall', 'tlScanf', 'tlPrint', 'tlReturn'], 2); line('floop', 'floop2');
    caption(t('capPrint'));
    term.add(HB.esc(M.printed(r.word)));
    await HB.click(next);

    timeline(['tlCall', 'tlScanf', 'tlPrint', 'tlReturn'], 3); line('fret');
    caption(t('capRet'));
    if (hooks.beforeReturn) await hooks.beforeReturn();
    const res = M.classifyReturn(S.bytes);
    const rp = $('#r-16');
    await HB.sleep(300);
    if (res.kind === 'normal') {
      line(); target('mret');
      HB.arrow(svg, rp, 'left', $('#ln-mret'), 'right', 'ok');
      caption(t('capRetOk')); term.add('bye');
    } else if (res.kind === 'anomalous') {
      line(); target('mcall');
      HB.arrow(svg, rp, 'left', $('#ln-mcall'), 'right', 'hi');
      caption(t('capRetAnom', { a: HB.hex(res.rp) })); term.add('<span class="ko">???</span>');
    } else {
      line();
      showVoid(t('voidAt', { a: HB.hex(res.rp) }));
      HB.arrow(svg, cellsOf(rp), 'right', $('#void'), 'right', 'ko');
      caption(t('capRetCrash', { a: HB.hex(res.rp) })); term.add('<span class="ko">Segmentation fault</span>');
    }
    return res;
  }

  // ------------------------------------------------------------------ attacker mode
  function attackControls(o = {}) {
    const blocks = ['Fill', 'Fake', 'Nop', 'Data', 'Pay'];
    $('#controls').innerHTML =
      blocks.map((b) => `<button data-add="${b.toLowerCase()}">${t('add' + b)}</button>`).join('') +
      `<button id="undo">${t('undo')}</button><button id="clr">${t('clear')}</button>` +
      `<span style="flex-basis:100%"></span><span class="lab-l">${t('fakeIs')}</span><button id="dn">-4</button><input type="text" id="fakeval" size="11"><button id="up">+4</button>` +
      `<button class="primary" id="launch">${t('launch')}</button>` + (o.auto ? `<button id="auto">${t('auto')}</button>` : '') +
      `<span style="flex-basis:100%"></span>` +
      (o.toggles ? ['nx', 'aslr', 'canary'].map((k) => `<label><input type="checkbox" data-opt="${k}" ${S.opts[k] ? 'checked' : ''}> ${k === 'canary' ? 'canaries' : k.toUpperCase()}</label>`).join('') : '') +
      `<label><input type="checkbox" id="rev" ${S.reveal ? 'checked' : ''}> ${t('reveal')}</label><button id="newp">${t('newTarget')}</button>` +
      `<span class="lab-l" id="bhint" style="flex-basis:100%"></span>`;
    const reset = () => { S.pc = -1; S.dead = -1; HB.clearArrows(svg); showVoid(''); };
    document.querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => { if (S.busy) return; S.slots.push(b.dataset.add); reset(); draw(); }; });
    $('#undo').onclick = () => { if (S.busy) return; S.slots.pop(); reset(); draw(); };
    $('#clr').onclick = () => { if (S.busy) return; S.slots = []; reset(); draw(); };
    $('#up').onclick = () => { S.fake += 4; reset(); draw(); };
    $('#dn').onclick = () => { S.fake -= 4; reset(); draw(); };
    $('#fakeval').onchange = (e) => { const v = parseInt(e.target.value, 16); if (!isNaN(v)) S.fake = ((v >>> 0) & ~3) >>> 0; reset(); draw(); };
    $('#launch').onclick = () => launch().catch(HB.ignoreCancel);
    if (o.auto) $('#auto').onclick = () => autoSearch().catch(HB.ignoreCancel);
    document.querySelectorAll('[data-opt]').forEach((c) => { c.onchange = () => { S.opts[c.dataset.opt] = c.checked; if (!S.opts.aslr) S.B = S.Bfix; reset(); draw(); }; });
    $('#rev').onchange = (e) => { S.reveal = e.target.checked; draw(); };
    $('#newp').onclick = () => { S.Bfix = S.B = M.randB(); reset(); draw(); term.set(t('newTarget')); };
  }

  const blockName = (b) => t({ fill: 'bFill', fake: 'bFake', nop: 'bNop', data: 'bData', pay: 'bPay' }[b] || 'bFill');

  async function launch() {
    if (S.busy) return;
    S.busy = true;
    try {
      S.B = S.opts.aslr ? M.randBig() : S.Bfix;
      S.pc = -1; S.dead = -1; HB.clearArrows(svg); showVoid('');
      const all = S.slots.slice();
      const res = M.evalAttack(S.B, S.fake, all, S.opts);
      timeline(['tlBuild', 'tlScanf', 'tlReturn3', 'tlJump'], 1); line('fscanf');
      term.set(`<span class="hi">$ ./target &lt; exploit</span>`);
      S.slots = [];
      draw();
      for (let k = 0; k < all.length; k++) { S.slots = all.slice(0, k + 1); draw(); await HB.sleep(130); }
      if (res.result === 'scanf-crash') {
        caption(t('aScanfCrash', { n: all.length, cap: res.cap })); term.add('<span class="ko">Segmentation fault</span>');
        HB.emit({ type: 'launch', res, opts: { ...S.opts }, slots: all }); return res;
      }
      timeline(['tlBuild', 'tlScanf', 'tlReturn3', 'tlJump'], 2); line('fret');
      await HB.sleep(350);
      const rpRow = $('#s-' + M.layout(S.opts.canary).rpSlot);
      if (res.result === 'canary') {
        caption(t('aCanary')); term.add('<span class="ko">*** stack smashing detected ***: terminated</span>');
      } else if (res.result === 'untouched') {
        line(); target('mret'); HB.arrow(svg, rpRow, 'left', $('#ln-mret'), 'right', 'ok'); caption(t('aUntouched')); term.add('bye');
      } else if (res.result === 'bad-rp') {
        showVoid(t('voidAt', { a: HB.hex(res.value) })); HB.arrow(svg, cellsOf(rpRow), 'right', $('#void'), 'right', 'ko');
        caption(t('aBadRp', { b: blockName(res.block), a: HB.hex(res.value) })); term.add('<span class="ko">Segmentation fault</span>');
      } else if (res.result === 'outside') {
        showVoid(t('voidAt', { a: HB.hex(S.fake) })); HB.arrow(svg, cellsOf(rpRow), 'right', $('#void'), 'right', 'ko');
        caption(t('aOutside', { a: HB.hex(S.fake) })); term.add('<span class="ko">Segmentation fault</span>');
      } else {
        timeline(['tlBuild', 'tlScanf', 'tlReturn3', 'tlJump'], 3); line();
        const j = res.jumpOff / 4;
        HB.arrow(svg, cellsOf(rpRow), 'right', cellsOf($('#s-' + j)), 'right', res.result === 'shell' ? 'hi' : 'ko');
        await HB.sleep(700);
        if (res.result === 'nx') {
          S.dead = j; draw(); caption(t('aNx', { a: HB.hex(S.fake) })); term.add('<span class="ko">Segmentation fault (NX)</span>');
        } else {
          for (let k = j; k <= j + res.slid; k++) { S.pc = k; draw(); await HB.sleep(260); }
          const s = res.slid ? t('aSlid', { n: res.slid }) : '';
          if (res.result === 'shell') { caption(t('aShell', { a: HB.hex(S.fake), s })); term.add(`<span class="ok">${t('shellOpen')}</span>`); }
          else { S.dead = S.pc; S.pc = -1; draw(); caption(t('aNotCode', { a: HB.hex(S.fake), s, b: blockName(res.block) })); term.add('<span class="ko">Illegal instruction</span>'); }
        }
      }
      HB.emit({ type: 'launch', res, opts: { ...S.opts }, slots: all });
      return res;
    } finally { S.busy = false; }
  }

  async function autoSearch() {
    if (S.busy) return;
    const r = M.autoSearch(S.slots, S.opts, Math.random, S.Bfix);
    if (r.result === 'incomplete') { term.set(`<span class="ko">${t('autoNeed')}</span>`); return; }
    S.busy = true;
    try {
      term.set(t('autoHead', { a: HB.hex(M.LOW + 4 * (S.slots.indexOf('pay') - r.n) + 4 * r.n), s: r.step, n: r.n, w: r.n + 1 }));
      for (let k = 1; k <= r.tries; k += Math.max(1, Math.floor(r.tries / 40))) { term.set($('#term').innerHTML.split('\n')[0] + `\n${k} / ${r.tries}`); await HB.sleep(25); }
      term.set($('#term').innerHTML.split('\n')[0]);
      if (r.result === 'shell') {
        S.fake = r.guess; draw();
        term.add(`<span class="ok">${t('autoOk', { k: r.tries, c: r.tries - 1, m: r.maxTries })}</span>`);
      } else term.add(`<span class="ko">${t('autoKo', { k: r.tries })}</span>`);
      HB.emit({ type: 'auto', ...r, opts: { ...S.opts } });
    } finally { S.busy = false; }
  }

  // ------------------------------------------------------------------ levels
  const talk = () => $('#talk');
  const ask = (q) => HB.ask(talk(), q, log);
  const reflect = (r) => HB.reflect(talk(), r, log);
  const EXPLOIT = (n) => ['fill', 'fill', 'fill', 'fill', 'fake', ...Array(n).fill('nop'), 'pay'];

  const LEVELS = [
    {
      id: 'frame', mode: 'normal',
      title: L('The stack frame', 'Il frame sullo stack'),
      intro: L('Run a harmless input and look at where each byte lands. Press Next at every step.', 'Esegui un input innocuo e guarda dove finisce ogni byte. Premi Avanti a ogni passo.'),
      async run() {
        normalControls('CIAO');
        await runNormal({
          beforeScanf: () => ask({ id: 'frame-q1', q: t('q1'), opts: [t('q1a'), t('q1b')], ok: 0, why: t('q1w') }),
        });
        await reflect({ id: 'frame-r', q: t('r1'), points: [t('r1p1'), t('r1p2'), t('r1p3')] });
      },
    },
    {
      id: 'overflow', mode: 'normal',
      title: L('Too long', 'Troppo lungo'),
      intro: L('Twenty A in a sixteen byte buffer. Watch the moment the bytes leave the buffer.', 'Venti A in un buffer da sedici byte. Guarda il momento in cui i byte escono dal buffer.'),
      async run() {
        normalControls('AAAAAAAAAAAAAAAAAAAA');
        await runNormal({
          beforeReturn: () => ask({ id: 'overflow-q1', q: t('q2'), opts: [t('q2a'), t('q2b'), t('q2c')], ok: 1, why: t('q2w') }),
        });
        await reflect({ id: 'overflow-r', q: t('r2'), points: [t('r2p1'), t('r2p2'), t('r2p3'), t('r2p4'), t('r2p5')] });
      },
    },
    {
      id: 'offbyone', mode: 'normal',
      title: L('Exactly sixteen', 'Esattamente sedici'),
      intro: L('Sixteen characters for a sixteen byte buffer. Sounds safe.', 'Sedici caratteri per un buffer da sedici byte. Sembra sicuro.'),
      async run() {
        normalControls('ABCDEFGHIJKLMNOP');
        await runNormal({
          beforeScanf: () => ask({ id: 'offbyone-q1', q: t('q3'), opts: [t('q3a'), t('q3b')], ok: 1, why: t('q3w') }),
        });
        await reflect({ id: 'offbyone-r', q: t('r3'), points: [t('r3p1'), t('r3p2'), t('r3p3')] });
      },
    },
    {
      id: 'space', mode: 'normal',
      title: L('The space stops scanf', 'Lo spazio ferma scanf'),
      intro: L('A long line with a space in the middle.', 'Una riga lunga con uno spazio in mezzo.'),
      async run() {
        normalControls('AAAA BBBBBBBBBBBBBBBBBBBBBBBB');
        await runNormal({
          beforeScanf: () => ask({ id: 'space-q1', q: t('q4'), opts: [t('q4a'), t('q4b'), t('q4c')], ok: 1, why: t('q4w') }),
        });
        await reflect({ id: 'space-r', q: t('r4'), points: [t('r4p1'), t('r4p2'), t('r4p3')] });
      },
    },
    {
      id: 'hijack', mode: 'attack',
      title: L('Hijack the return', 'Dirottare il ritorno'),
      intro: L('Now you are the attacker. Goal: open a shell by sending one input string.', "Ora sei l'attaccante. Obiettivo: aprire una shell mandando una sola stringa di input."),
      async run() {
        attackControls();
        caption(t('capBuild'));
        await ask({ id: 'hijack-q1', q: t('q5'), opts: [t('q5a'), t('q5b'), t('q5c')], ok: 1, why: t('q5w') });
        caption(t('capHijack'));
        let fails = 0;
        await HB.until((e) => {
          if (e.type !== 'launch') return false;
          if (e.res.result === 'shell') return true;
          if (++fails === 6) caption(t('capHijackHint'));
          return false;
        });
        await reflect({ id: 'hijack-r', q: t('r5'), points: [t('r5p1'), t('r5p2'), t('r5p3'), t('r5p4')] });
      },
    },
    {
      id: 'nops', mode: 'attack',
      title: L('The NOP sled', 'La scivolata di NOP'),
      intro: L('Guessing by hand is slow, and every wrong guess crashes the target. Automate it, then make the target wider.', "Indovinare a mano è lento, e ogni tentativo sbagliato fa crashare il bersaglio. Automatizza, poi allarga il bersaglio."),
      async run() {
        S.slots = EXPLOIT(0); attackControls({ auto: true }); draw();
        await ask({ id: 'nops-q1', q: t('q6'), opts: [t('q6a'), t('q6b'), t('q6c')], ok: 1, why: t('q6w') });
        caption(t('capNop0'));
        const a0 = await HB.until((e) => e.type === 'auto' && e.result === 'shell' && e.n === 0);
        caption(t('capNop4'));
        const a4 = await HB.until((e) => e.type === 'auto' && e.result === 'shell' && e.n >= 4);
        caption(t('capNopCmp', { a: a0.tries, b: a4.tries, n: a4.n, m0: a0.maxTries, m4: a4.maxTries }));
        await ask({ id: 'nops-q2', q: t('q7'), opts: [t('q7a'), t('q7b'), t('q7c')], ok: 1, why: t('q7w') });
        caption(t('capNop6'));
        await HB.until((e) => e.type === 'launch' && e.res.result === 'scanf-crash');
        await reflect({ id: 'nops-r', q: t('r6'), points: [t('r6p1'), t('r6p2'), t('r6p3'), t('r6p4')] });
      },
    },
    {
      id: 'defenses', mode: 'attack',
      title: L('Countermeasures', 'Le contromisure'),
      intro: L('A working exploit is loaded. Switch on one protection at a time and launch it again.', 'È caricato un exploit che funziona. Accendi una protezione alla volta e rilancialo.'),
      async run() {
        S.opts = { nx: false, aslr: false, canary: false }; S.B = S.Bfix;
        S.slots = EXPLOIT(4); S.fake = S.Bfix + 24; attackControls({ toggles: true, auto: true }); draw();
        caption(t('capDef0'));
        await HB.until((e) => e.type === 'launch' && e.res.result === 'shell' && !e.opts.nx && !e.opts.aslr && !e.opts.canary);
        await ask({ id: 'def-q1', q: t('q8'), opts: [t('q8a'), t('q8b'), t('q8c')], ok: 1, why: t('q8w') });
        caption(t('capDefAslr'));
        await HB.until((e) => (e.type === 'launch' || e.type === 'auto') && e.opts.aslr && !e.opts.nx && !e.opts.canary);
        await ask({ id: 'def-q2', q: t('q9'), opts: [t('q9a'), t('q9b'), t('q9c')], ok: 1, why: t('q9w') });
        caption(t('capDefCanary'));
        await HB.until((e) => e.type === 'launch' && e.opts.canary && !e.opts.nx && !e.opts.aslr);
        await ask({ id: 'def-q3', q: t('q10'), opts: [t('q10a'), t('q10b'), t('q10c')], ok: 0, why: t('q10w') });
        caption(t('capDefNx'));
        await HB.until((e) => e.type === 'launch' && e.opts.nx && !e.opts.canary && !e.opts.aslr && e.res.result === 'nx');
        await reflect({ id: 'def-r', q: t('r7'), points: [t('r7p1'), t('r7p2'), t('r7p3'), t('r7p4'), t('r7p5'), t('r7p6')] });
      },
    },
    {
      id: 'sandbox', mode: 'attack',
      title: L('Free bench', 'Banco libero'),
      intro: L('Everything unlocked. Try what you could not try in the levels.', 'Tutto sbloccato. Prova quello che nei livelli non hai provato.'),
      async run() {
        attackControls({ toggles: true, auto: true });
        caption(t('capSandbox'));
        await HB.until(() => false);
      },
    },
  ];

  HB.strings({
    q1: L('<code>scanf</code> writes <code>CIAO</code> and the final zero. Where does <code>buffer[0]</code> sit?', '<code>scanf</code> scrive <code>CIAO</code> e lo zero finale. Dove sta <code>buffer[0]</code>?'),
    q1a: L('At the bottom of the buffer, the lowest address', 'In fondo al buffer, all\'indirizzo più basso'), q1b: L('At the top, right under the return pointer', 'In cima, subito sotto il return pointer'),
    q1w: L('Arrays grow towards higher addresses: the buffer fills upwards, towards the return pointer, while the stack grows downwards.', 'Gli array crescono verso gli indirizzi alti: il buffer si riempie verso l\'alto, verso il return pointer, mentre lo stack cresce verso il basso.'),
    r1: L('In what order do arguments, return pointer and local variables sit in a frame, and why in that order?', 'In che ordine stanno argomenti, return pointer e variabili locali in un frame, e perché proprio così?'),
    r1p1: L('the caller pushes the arguments first, then the call saves the return pointer, then the function reserves its locals', 'prima il chiamante mette gli argomenti, poi la call salva il return pointer, infine la funzione si riserva le locali'),
    r1p2: L('the stack grows downwards, so from the top: arguments, return pointer, locals', 'lo stack cresce verso il basso, quindi dall\'alto: argomenti, return pointer, locali'),
    r1p3: L('the order among locals is the compiler\'s choice; a buffer fills upwards, towards the return pointer', 'l\'ordine fra le locali lo sceglie il compilatore; un buffer si riempie verso l\'alto, verso il return pointer'),
    q2: L('<code>f</code> is about to return. What happens?', '<code>f</code> sta per fare return. Cosa succede?'),
    q2a: L('It goes back to <code>main</code>', 'Torna in <code>main</code>'), q2b: L('It jumps to the address now written in the return pointer', 'Salta all\'indirizzo che ora è scritto nel return pointer'), q2c: L('Nothing: the program already stopped when the buffer was full', 'Niente: il programma si era già fermato a buffer pieno'),
    q2w: L('Nothing checks the buffer, so <code>scanf</code> and the loop run fine. The overwritten return pointer is only read at <code>return</code>.', 'Nessuno controlla il buffer, quindi <code>scanf</code> e il ciclo vanno bene. Il return pointer sovrascritto viene letto solo al <code>return</code>.'),
    r2: L('Why does a too long input crash the program exactly when <code>f</code> returns, and not during <code>scanf</code>?', 'Perché un input troppo lungo fa crashare il programma proprio quando <code>f</code> ritorna, e non durante <code>scanf</code>?'),
    r2p1: L('<code>scanf</code> only receives the address of the buffer, not its size: it cannot notice the overflow', '<code>scanf</code> riceve solo l\'indirizzo del buffer, non la dimensione: non può accorgersi dello sforamento'),
    r2p2: L('the buffer is written upwards, towards the older frames', 'il buffer si scrive verso l\'alto, verso i frame più vecchi'),
    r2p3: L('right above the buffer sits the return pointer of <code>f</code>, which gets overwritten', 'subito sopra il buffer c\'è il return pointer di <code>f</code>, che viene sovrascritto'),
    r2p4: L('the return pointer is read only at <code>return</code>: until then everything looks normal', 'il return pointer si legge solo al <code>return</code>: fino ad allora tutto sembra normale'),
    r2p5: L('the CPU jumps to the address made by the input bytes (0x41414141): crash or odd behaviour', 'la CPU salta all\'indirizzo formato dai byte dell\'input (0x41414141): crash o comportamento anomalo'),
    q3: L('Sixteen characters in a sixteen byte buffer: does the return pointer survive?', 'Sedici caratteri in un buffer da sedici byte: il return pointer sopravvive?'),
    q3a: L('Yes, they fit exactly', 'Sì, ci stanno esatti'), q3b: L('No: the final zero written by <code>scanf</code> is the seventeenth byte', 'No: lo zero finale scritto da <code>scanf</code> è il diciassettesimo byte'),
    q3w: L('A string of 16 characters takes 17 bytes. The zero lands on the first byte of the return pointer, which in little endian is its lowest byte.', 'Una stringa di 16 caratteri occupa 17 byte. Lo zero finisce sul primo byte del return pointer, che in little endian è il suo byte più basso.'),
    r3: L('Why are sixteen characters already too many for <code>char buffer[16]</code>, and what exactly changes in the return pointer?', 'Perché sedici caratteri sono già troppi per <code>char buffer[16]</code>, e cosa cambia esattamente nel return pointer?'),
    r3p1: L('<code>scanf</code> always appends the zero terminator: 16 characters are 17 bytes', '<code>scanf</code> aggiunge sempre lo zero finale: 16 caratteri sono 17 byte'),
    r3p2: L('the seventeenth byte overwrites the first byte above the buffer, the lowest byte of the return pointer (little endian)', 'il diciassettesimo byte sovrascrive il primo byte sopra il buffer, il byte basso del return pointer (little endian)'),
    r3p3: L('0x08049a1c becomes 0x08049a00: the return lands in the wrong place of <code>main</code>', '0x08049a1c diventa 0x08049a00: il ritorno finisce nel punto sbagliato di <code>main</code>'),
    q4: L('The input is <code>AAAA BBBB…</code>. What reaches memory?', "L'input è <code>AAAA BBBB…</code>. Cosa arriva in memoria?"),
    q4a: L('All of it, the space included', 'Tutto, spazio compreso'), q4b: L('Only <code>AAAA</code>', 'Solo <code>AAAA</code>'), q4c: L('<code>AAAA</code>, a gap, then the B', '<code>AAAA</code>, un buco, poi le B'),
    q4w: L('<code>%s</code> reads one word: it stops at the first space, tab or newline. The B never reach the buffer.', '<code>%s</code> legge una parola: si ferma al primo spazio, tab o a capo. Le B non arrivano mai nel buffer.'),
    r4: L('Why can an exploit sent to <code>scanf("%s")</code> not contain bytes like 0x20 or 0x0a, and how do attackers get around it?', 'Perché un exploit mandato a <code>scanf("%s")</code> non può contenere byte come 0x20 o 0x0a, e come lo aggirano gli attaccanti?'),
    r4p1: L('<code>%s</code> stops at whitespace (0x20, 0x09, 0x0a, ...): everything after it is lost', '<code>%s</code> si ferma ai whitespace (0x20, 0x09, 0x0a, ...): tutto quello che segue si perde'),
    r4p2: L('so the whole input, payload included, must avoid those bytes (and 0x00 if <code>strcpy</code> copies it first)', 'quindi tutto l\'input, payload compreso, deve evitare quei byte (e 0x00 se prima lo copia <code>strcpy</code>)'),
    r4p3: L('workaround: equivalent code that builds the forbidden value at run time (e.g. 0x6f minus 0x64 gives 0x0b)', 'aggiramento: codice equivalente che costruisce a runtime il valore proibito (es. 0x6f meno 0x64 dà 0x0b)'),
    capHijack: L('Build: four filler blocks, a fake RP, a payload. Then guess where the payload will be: change the fake RP and launch.', 'Costruisci: quattro blocchi di riempimento, un fake RP, un payload. Poi indovina dove sarà il payload: cambia il fake RP e lancia.'),
    capHijackHint: L('Hard by hand, right? Every crash is a failed attempt the defender could notice. Tick "show B" to see the real address once, then aim.', "Difficile a mano, vero? Ogni crash è un tentativo fallito che il difensore potrebbe notare. Spunta \"mostra B\" per vedere una volta l'indirizzo vero, poi mira."),
    q5: L('You know the payload will be 20 bytes above the start of the buffer. Is that enough to write the fake RP?', 'Sai che il payload sarà 20 byte sopra l\'inizio del buffer. Basta per scrivere il fake RP?'),
    q5a: L('Yes: write B+20', 'Sì: scrivo B+20'), q5b: L('No: the RP needs an absolute address, and B is unknown', "No: nell'RP serve un indirizzo assoluto, e B non lo conosco"), q5c: L('No: I also need the size of the buffer', 'No: mi serve anche la dimensione del buffer'),
    q5w: L('An offset is relative, the return pointer wants an absolute address. Where the buffer is depends on configuration, input and environment: it must be searched for.', "Lo scostamento è relativo, il return pointer vuole un indirizzo assoluto. Dove sta il buffer dipende da configurazione, input e ambiente: va cercato."),
    r5: L('Describe the input string of a stack based attack: which pieces, in which order, and where does the fake RP point?', 'Descrivi la stringa di input di un attacco stack based: quali pezzi, in che ordine, e dove punta il fake RP?'),
    r5p1: L('filler for the whole buffer, then the fake RP, often repeated because the exact position of the RP is not known', 'riempimento per tutto il buffer, poi il fake RP, spesso ripetuto perché la posizione esatta dell\'RP non è nota'),
    r5p2: L('then the payload data (e.g. "/bin/sh"), the NOPs and the payload, all in one string', 'poi i dati del payload (es. "/bin/sh"), i NOP e il payload, tutto in un\'unica stringa'),
    r5p3: L('the fake RP points to the payload, or into the NOPs before it', 'il fake RP punta al payload, o dentro i NOP che lo precedono'),
    r5p4: L('the payload starts only when <code>f</code> returns', 'il payload parte solo quando <code>f</code> ritorna'),
    q6: L('Four NOPs before the payload instead of none. The worst case number of tries...', 'Quattro NOP prima del payload invece di nessuno. Il numero di tentativi nel caso peggiore...'),
    q6a: L('stays the same', 'resta uguale'), q6b: L('is divided by about five (n+1)', 'si divide per circa cinque (n+1)'), q6c: L('grows, because the string is longer', 'aumenta, perché la stringa è più lunga'),
    q6w: L('Any address that lands on a NOP works: there are n+1 valid entry points instead of one. p\' = p/(n+1), as long as the memory layout is the same at every try.', "Qualsiasi indirizzo che cade su un NOP va bene: ci sono n+1 entry point validi invece di uno. p' = p/(n+1), purché il layout di memoria sia uguale a ogni tentativo."),
    capNop0: L('The input has no NOPs. Press <em>Automated search</em> and look at the number of tries.', "L'input non ha NOP. Premi <em>Prova automatica</em> e guarda il numero di tentativi."),
    capNop4: L('Now add four NOPs right before the payload (remove the payload, add the NOPs, add it back) and search again.', 'Ora aggiungi quattro NOP subito prima del payload (togli il payload, aggiungi i NOP, rimettilo) e rilancia la ricerca.'),
    capNopCmp: L('Without NOPs: success at try {a}, at most {m0}. With {n} NOPs: success at try {b}, at most {m4}. Luck changes the single run, the worst case does not: the window is n+1 addresses wide.', 'Senza NOP: riuscita al tentativo {a}, al massimo {m0}. Con {n} NOP: riuscita al tentativo {b}, al massimo {m4}. La fortuna cambia il singolo lancio, il caso peggiore no: la finestra è larga n+1 indirizzi.'),
    q7: L('So why not use many more NOPs?', 'Allora perché non mettere tantissimi NOP?'),
    q7a: L('No reason, more is always better', 'Nessun motivo, più sono meglio è'), q7b: L('The string can run past the valid stack and crash scanf itself', 'La stringa può sforare la zona valida dello stack e far crashare la stessa scanf'), q7c: L('NOPs slow the payload down', 'I NOP rallentano il payload'),
    q7w: L('The stack above has a limit. A too long string makes <code>scanf</code> write outside the valid zone: the crash comes before the return.', 'Lo stack sopra ha un limite. Una stringa troppo lunga fa scrivere <code>scanf</code> fuori dalla zona valida: il crash arriva prima del return.'),
    capNop6: L('Try it: six NOPs and a payload, then launch.', 'Provalo: sei NOP e un payload, poi lancia.'),
    r6: L('What are NOPs for in a stack based attack, how much do they save, and on which assumption does that rest?', 'A cosa servono i NOP in un attacco stack based, quanto fanno risparmiare e su quale ipotesi si regge?'),
    r6p1: L('the attacker knows only offsets, not the absolute address of the buffer: the entry point must be searched', "l'attaccante conosce solo scostamenti, non l'indirizzo assoluto del buffer: l'entry point va cercato"),
    r6p2: L('n NOPs turn one entry point into a window of n+1: p\' = p/(n+1)', "n NOP trasformano un entry point in una finestra di n+1: p' = p/(n+1)"),
    r6p3: L('assumption: the memory layout is the same at every try (what ASLR breaks)', 'ipotesi: il layout di memoria è uguale a ogni tentativo (quello che ASLR rompe)'),
    r6p4: L('too many NOPs run past the valid stack and crash scanf', 'troppi NOP sforano la zona valida dello stack e fanno crashare scanf'),
    capDef0: L('First launch it as it is: it should open the shell.', 'Prima lancialo così: deve aprire la shell.'),
    q8: L('Switch on ASLR only. Does the same input, with the same fake RP, still work?', 'Accendi solo ASLR. Lo stesso input, con lo stesso fake RP, funziona ancora?'),
    q8a: L('Yes, ASLR only moves the libraries', 'Sì, ASLR sposta solo le librerie'), q8b: L('Almost never: B changes at every exec', 'Quasi mai: B cambia a ogni exec'), q8c: L('Yes, the NOPs cover it', 'Sì, i NOP lo coprono'),
    q8w: L('ASLR randomizes where the stack starts at every exec: the fixed layout assumption is gone. Exception to remember: process pooling (Apache), where clones made by fork inherit the same stack.', 'ASLR rende casuale l\'inizio dello stack a ogni exec: cade l\'ipotesi del layout fisso. Eccezione da ricordare: il process pooling (Apache), dove i cloni fatti con fork ereditano lo stesso stack.'),
    capDefAslr: L('Tick ASLR only, then launch or run the automated search.', 'Spunta solo ASLR, poi lancia o usa la prova automatica.'),
    q9: L('Canaries only. When does the program notice?', 'Solo i canaries. Quando se ne accorge il programma?'),
    q9a: L('During scanf', 'Durante scanf'), q9b: L('Right before <code>f</code> returns, when it checks the canary', 'Subito prima del return di <code>f</code>, quando controlla il canary'), q9c: L('Never, the canary sits below the buffer', 'Mai, il canary sta sotto il buffer'),
    q9w: L('The canary sits between the buffer and the return pointer: to reach the RP the overflow must go over it. Its value is checked before every return.', 'Il canary sta tra il buffer e il return pointer: per arrivare all\'RP l\'overflow deve passarci sopra. Il valore si controlla prima di ogni return.'),
    capDefCanary: L('Untick ASLR, tick canaries only, launch. Look at the new row in the stack.', 'Togli ASLR, spunta solo canaries, lancia. Guarda la nuova riga nello stack.'),
    q10: L('NX only. Why will it fail, and which protection still stops ROP?', 'Solo NX. Perché fallirà, e quale protezione ferma ancora ROP?'),
    q10a: L('The payload on the stack cannot run; canaries still stop ROP', 'Il payload sullo stack non può essere eseguito; ROP lo fermano ancora i canaries'), q10b: L('The fake RP is not written; ASLR still stops ROP', 'Il fake RP non viene scritto; ROP lo ferma ancora ASLR'), q10c: L('The payload does not fit; NX still stops ROP', 'Il payload non entra; ROP lo ferma ancora NX'),
    q10w: L('NX removes the x from the stack, but code already present (program and libraries) still runs: ROP chains pieces of it. ROP still corrupts the stack, so canaries catch it.', "NX toglie la x allo stack, ma il codice già presente (programma e librerie) si esegue ancora: ROP ne concatena dei pezzi. ROP sporca comunque lo stack, quindi i canaries lo fermano."),
    capDefNx: L('Untick canaries, tick NX only, launch.', 'Togli canaries, spunta solo NX, lancia.'),
    r7: L('The three system countermeasures: what each one does and what it does not cover.', 'Le tre contromisure di sistema: cosa fa ciascuna e cosa non copre.'),
    r7p1: L('NX: non-executable stack (NX bit, DEP on Windows)', 'NX: stack non eseguibile (bit NX, DEP su Windows)'),
    r7p2: L('NX does not cover code already in .text and in libraries: that is the road to ROP', 'NX non copre il codice già presente in .text e nelle librerie: è la strada per ROP'),
    r7p3: L('ASLR: random stack position at every exec', 'ASLR: posizione dello stack casuale a ogni exec'),
    r7p4: L('ASLR does not cover process pooling: fork clones inherit the same stack', 'ASLR non copre il process pooling: i cloni da fork ereditano lo stesso stack'),
    r7p5: L('canaries: a check value tested before every return; if it changed the program stops', 'canaries: un valore di controllo verificato prima di ogni return; se è cambiato il programma termina'),
    r7p6: L('canaries still work against ROP', 'i canaries funzionano anche contro ROP'),
    capSandbox: L('Free bench: build any input, switch protections on and off, search automatically.', 'Banco libero: costruisci qualsiasi input, accendi e spegni le protezioni, cerca in automatico.'),
  });

  // ------------------------------------------------------------------ level switching
  let current = 0;
  function nav() {
    $('#levels').innerHTML = LEVELS.map((lv, i) => `<li><button class="${i === current ? 'on' : ''} ${log.isDone(lv.id) ? 'done' : ''}" data-l="${i}" title="${lv.title[HB.lang]}">${String(i + 1).padStart(2, '0')}</button></li>`).join('');
    document.querySelectorAll('#levels button').forEach((b) => { b.onclick = () => start(+b.dataset.l); });
  }
  function start(i) {
    current = i;
    HB.newRun();
    S.busy = false;
    const lv = LEVELS[i];
    if (lv.mode === 'attack' && lv.id !== 'sandbox') { S.opts = { nx: false, aslr: false, canary: false }; }
    if (lv.id === 'hijack') { S.slots = []; S.fake = M.LOW + 16; S.reveal = false; }
    nav();
    $('#lvlnum').textContent = `${t('level')} ${String(i + 1).padStart(2, '0')} / ${String(LEVELS.length).padStart(2, '0')}`;
    $('#goal').textContent = lv.title[HB.lang];
    $('#intro').textContent = lv.intro[HB.lang];
    $('#talk').innerHTML = '';
    caption('');
    setMode(lv.mode);
    lv.run().then(() => {
      log.done(lv.id); nav();
      const box = document.createElement('div');
      box.className = 'done-box';
      box.innerHTML = `${t('levelDone')} ` + (i + 1 < LEVELS.length ? `<button class="primary" id="go-next">${t('nextLevel')}</button>` : '');
      $('#talk').appendChild(box);
      HB.reveal(box);
      if (i + 1 < LEVELS.length) $('#go-next').onclick = () => start(i + 1);
    }).catch(HB.ignoreCancel);
  }

  $('#restart').onclick = () => start(current);
  $('#lang').onclick = () => HB.setLang(HB.lang === 'it' ? 'en' : 'it');
  $('#export').onclick = async () => {
    const ok = await HB.copy(HB.exportText('hexbench / buffer overflow', log));
    $('#copied').textContent = ok ? t('exported') : '';
    setTimeout(() => { $('#copied').textContent = ''; }, 2500);
  };
  window.addEventListener('resize', () => HB.clearArrows(svg));
  HB.applyLang();
  const firstOpen = LEVELS.findIndex((lv) => !log.isDone(lv.id));
  start(firstOpen < 0 ? 0 : firstOpen);
})();
