// Pure model of the buffer overflow lab: no DOM, no timers.
// Loaded by the page as a classic script (window.BOModel) and by the node tests (module.exports).
// The model is symbolic: attacker blocks are named, never real machine code.
(function (root) {
  'use strict';

  // ---- the vulnerable program: char buffer[16]; scanf("%s", buffer); return ----
  const BUF = 16;
  const RP_BYTES = [0x1c, 0x9a, 0x04, 0x08]; // little endian
  const RP_VALUE = 0x08049a1c;               // the instruction after f() in main
  const MAIN_ABOVE = 8;                       // bytes of main's frame drawn above the RP
  const NORMAL_CAP = BUF + 4 + MAIN_ABOVE;    // the drawn stack ends here

  // scanf("%s"): skip leading whitespace, then read up to the next whitespace
  function scanfWord(raw) {
    const s = raw.replace(/^\s+/, '');
    const word = s.match(/^\S*/)[0];
    return { word, truncated: s.length > word.length };
  }

  // What scanf leaves in memory, from buffer[0] upwards (the final zero included)
  function writeInput(raw) {
    const { word, truncated } = scanfWord(raw);
    const all = Array.from(word, c => c.charCodeAt(0) & 0xff).concat(0);
    return {
      word,
      truncated,
      total: all.length,
      bytes: all.slice(0, NORMAL_CAP),
      scanfCrash: all.length > NORMAL_CAP,
    };
  }

  function readRP(bytes) {
    const b = RP_BYTES.map((v, k) => (BUF + k < bytes.length ? bytes[BUF + k] : v));
    return (b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24)) >>> 0;
  }

  // normal: back to main; anomalous: only the low byte changed; crash: jump to garbage
  function classifyReturn(bytes) {
    const rp = readRP(bytes);
    if (rp === RP_VALUE) return { kind: 'normal', rp };
    const lowOnly = (rp & 0xffffff00) === (RP_VALUE & 0xffffff00);
    return { kind: lowOnly ? 'anomalous' : 'crash', rp };
  }

  // the loop in f(): print every character + 1
  function printed(word) {
    return Array.from(word, c => String.fromCharCode((c.charCodeAt(0) + 1) & 0xff)).join('');
  }

  // ---- the attacker's view: 4-byte blocks, absolute address of buffer[0] (B) unknown ----
  const LOW = 0xbffff100;   // without ASLR, B is one of SPAN fixed but unknown addresses
  const SPAN = 64;
  const ABOVE = 6;          // blocks of valid stack above the RP
  const BLOCKS = ['fill', 'fake', 'nop', 'data', 'pay'];
  const BLOCK_VALUE = { fill: 0x41414141, nop: 0x90909090, data: 0x6e69622f, pay: 0x895e1feb };

  const randB = (rng = Math.random) => LOW + 4 * Math.floor(rng() * SPAN);
  // with ASLR the stack moves over a much wider range at every exec
  const randBig = (rng = Math.random) => (0xbf000000 + 4 * Math.floor(rng() * 0x3fff00)) >>> 0;

  function layout(canary) {
    const rpSlot = canary ? 5 : 4;
    return { rpSlot, canarySlot: canary ? 4 : -1, cap: rpSlot + 1 + ABOVE };
  }

  function nopsBeforePayload(slots) {
    const p = slots.indexOf('pay');
    if (p < 0) return 0;
    let n = 0;
    for (let j = p - 1; j >= 0 && slots[j] === 'nop'; j--) n++;
    return n;
  }

  // One launch. `fixed: true` marks outcomes that do not depend on the guessed address.
  function evalAttack(B, fake, slots, o = {}) {
    const { rpSlot, cap } = layout(o.canary);
    if (slots.length > cap) return { result: 'scanf-crash', fixed: true, cap };
    if (o.canary && slots.length > 4) return { result: 'canary', fixed: true };
    if (slots.length <= rpSlot) return { result: 'untouched', fixed: true };
    const inRP = slots[rpSlot];
    if (inRP !== 'fake') return { result: 'bad-rp', fixed: true, block: inRP, value: BLOCK_VALUE[inRP] };
    const off = fake - B;
    const j = off / 4;
    if (off < 0 || off % 4 !== 0 || j >= slots.length) return { result: 'outside', jumpOff: off };
    if (o.nx) return { result: 'nx', jumpOff: off };
    let k = j;
    while (k < slots.length && slots[k] === 'nop') k++;
    const slid = k - j;
    if (slots[k] === 'pay') return { result: 'shell', jumpOff: off, slid };
    return { result: 'not-code', jumpOff: off, slid, block: slots[k] };
  }

  // Automated search: the attacker steps over candidate addresses by the size of the NOP window
  function autoSearch(slots, o = {}, rng = Math.random, Bfix = randB(rng)) {
    const p = slots.indexOf('pay');
    if (p < 0 || !slots.includes('fake')) return { result: 'incomplete', tries: 0 };
    const n = nopsBeforePayload(slots);
    const first = p - n;
    const step = 4 * (n + 1);
    const start = LOW + 4 * first;
    const end = LOW + 4 * (SPAN - 1) + 4 * first + 4 * n;
    const limit = o.aslr ? 300 : Math.ceil(SPAN / (n + 1)) + 1;
    // the first guess sits at the top of the lowest window, so each try covers n+1 positions of B
    let guess = start + 4 * n, tries = 0, res = null;
    while (tries < limit) {
      const B = o.aslr ? randBig(rng) : Bfix;
      tries++;
      res = evalAttack(B, guess, slots, o);
      if (res.result === 'shell' || res.fixed) break;
      guess += step;
      if (guess > end) {
        if (!o.aslr) break;
        guess = start + 4 * n;
      }
    }
    return { result: res.result, tries, guess, n, step, maxTries: Math.ceil(SPAN / (n + 1)), last: res };
  }

  const api = {
    BUF, RP_BYTES, RP_VALUE, MAIN_ABOVE, NORMAL_CAP, LOW, SPAN, ABOVE, BLOCKS, BLOCK_VALUE,
    scanfWord, writeInput, readRP, classifyReturn, printed,
    randB, randBig, layout, nopsBeforePayload, evalAttack, autoSearch,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BOModel = api;
})(this);
