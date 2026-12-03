// Run with: node tests/buffer-overflow.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../labs/buffer-overflow/model.js');

const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
const exploit = (nops) => ['fill', 'fill', 'fill', 'fill', 'fake', ...Array(nops).fill('nop'), 'pay'];

test('short input stays in the buffer and returns to main', () => {
  const r = M.writeInput('CIAO');
  assert.equal(r.total, 5);
  assert.equal(M.classifyReturn(r.bytes).kind, 'normal');
  assert.equal(M.printed('CIAO'), 'DJBP');
});

test('20 characters overwrite the return pointer with 0x41414141', () => {
  const r = M.writeInput('A'.repeat(20));
  assert.deepEqual(M.classifyReturn(r.bytes), { kind: 'crash', rp: 0x41414141 });
});

test('exactly 16 characters: the final zero lands in the low byte of the RP', () => {
  const r = M.writeInput('ABCDEFGHIJKLMNOP');
  assert.deepEqual(M.classifyReturn(r.bytes), { kind: 'anomalous', rp: 0x08049a00 });
});

test('scanf %s stops at whitespace', () => {
  const r = M.writeInput('  AAAA BBBBBBBBBBBBBBBBBBBB');
  assert.equal(r.word, 'AAAA');
  assert.equal(r.truncated, true);
  assert.equal(M.classifyReturn(r.bytes).kind, 'normal');
});

test('input longer than the drawn stack crashes inside scanf', () => {
  assert.equal(M.writeInput('A'.repeat(40)).scanfCrash, true);
  assert.equal(M.writeInput('A'.repeat(27)).scanfCrash, false);
});

test('fake RP on the payload opens the shell', () => {
  const B = M.LOW + 40;
  assert.equal(M.evalAttack(B, B + 20, exploit(0)).result, 'shell');
});

test('landing on a NOP slides to the payload', () => {
  const B = M.LOW;
  const r = M.evalAttack(B, B + 20, exploit(4));
  assert.equal(r.result, 'shell');
  assert.equal(r.slid, 4);
});

test('data between the NOPs and the payload is not code', () => {
  const B = M.LOW;
  const slots = ['fill', 'fill', 'fill', 'fill', 'fake', 'nop', 'nop', 'data', 'pay'];
  assert.equal(M.evalAttack(B, B + 20, slots).result, 'not-code');
});

test('wrong block in the RP, untouched RP, outside target', () => {
  const B = M.LOW;
  assert.equal(M.evalAttack(B, B, ['fill', 'fill', 'fill', 'fill', 'fill']).result, 'bad-rp');
  assert.equal(M.evalAttack(B, B, ['fill', 'fill']).result, 'untouched');
  assert.equal(M.evalAttack(B, B + 400, exploit(0)).result, 'outside');
});

test('countermeasures: canary, NX, too many NOPs', () => {
  const B = M.LOW;
  assert.equal(M.evalAttack(B, B + 20, exploit(4), { canary: true }).result, 'canary');
  assert.equal(M.evalAttack(B, B + 20, exploit(4), { nx: true }).result, 'nx');
  assert.equal(M.evalAttack(B, B + 20, exploit(6)).result, 'scanf-crash');
});

test('auto search never needs more than ceil(64/(n+1)) tries, for every B', () => {
  for (const n of [0, 1, 4, 5]) {
    for (let b = 0; b < M.SPAN; b++) {
      const r = M.autoSearch(exploit(n), {}, Math.random, M.LOW + 4 * b);
      assert.equal(r.result, 'shell', `n=${n} b=${b}`);
      assert.ok(r.tries <= Math.ceil(M.SPAN / (n + 1)), `n=${n} b=${b} tries=${r.tries}`);
    }
  }
});

test('auto search with ASLR almost never succeeds', () => {
  let wins = 0;
  for (let i = 0; i < 20; i++) if (M.autoSearch(exploit(4), { aslr: true }).result === 'shell') wins++;
  assert.ok(wins <= 2, `wins=${wins}`);
});

test('random helpers stay aligned and in range', () => {
  const b = M.randB(seq(0.999));
  assert.equal(b % 4, 0);
  assert.ok(b >= M.LOW && b < M.LOW + 4 * M.SPAN);
  assert.equal(M.randBig(seq(0.5)) % 4, 0);
});
