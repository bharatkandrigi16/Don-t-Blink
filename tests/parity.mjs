import {
  readFileSync
} from 'node:fs';
import {
  execFileSync
} from 'node:child_process';
import assert from 'node:assert/strict';
const {
  instance
} = await WebAssembly.instantiate(readFileSync('public/duel.wasm'));
const {
  reset,
  step,
  get
} = instance.exports;
let lines = [];
for (let s = 0; s < 4; s++) {
  reset(7319, s);
  for (let t = 1; t < 700 && !get(3); t++) {
    step((t % 7 === 0 ? 1 : 0) | (get(5) ? 4 : 0) | (get(2) === 0 ? 2 : 0));
    lines.push(Array.from({
      length: 7
    }, (_, i) => get(i)).join(','));
  }
  assert.equal(get(3), 1);
}
assert.equal(lines.join('\n') + '\n', execFileSync('./tests/native', {
  encoding: 'utf8'
}));
reset(1, 0);
step(2);
assert.equal(get(3), 3);
reset(1, 0);
while (!get(3)) step(0);
assert.equal(get(3), 2);
console.log('Native/WASM tick parity: ' + lines.length + ' ticks; four wins, early call and exhaustion PASS');


