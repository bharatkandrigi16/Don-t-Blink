import {
  paint
} from "./cast.js";
const el = < T extends HTMLElement > (id: string) => document.getElementById(id) as T;
const canvas = el < HTMLCanvasElement > ('arena'),
  c = canvas.getContext('2d') !,
  status = el('status'),
  stage = el < HTMLSelectElement > ('stage');
const {
  instance
} = await WebAssembly.instantiate(await (await fetch('duel.wasm')).arrayBuffer());
const {
  reset,
  step,
  get
} = instance.exports as unknown as {
  reset: (s: number, l: number) => void,
  step: (a: number) => void,
  get: (k: number) => number
};
let seed = crypto.getRandomValues(new Uint32Array(1))[0],
  level = 0,
  running = false,
  pending = 0,
  last = 0,
  acc = 0,
  log: number[][] = [],
  replay: Map < number, number > | null = null;

function restart() {
  level = stage.selectedIndex;
  reset(seed, level);
  running = false;
  pending = 0;
  acc = 0;
  log = [];
  replay = null;
  status.textContent = 'Tap to start. Keep your eyes open!';
}

function action(a: number) {
  if (get(3) || replay) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    beep(a === 1 ? 260 : a === 4 ? 440 : 550)
  } catch {}
  if (!running) {
    if (a !== 1) return;
    running = true;
    last = performance.now();
  }
  if (a === 2 && get(2) !== 0) {
    pending |= 2;
    return;
  }
  pending |= a;
}
let audio: AudioContext | undefined;
let lastResult = 0,
  lastProp = 0;

function beep(freq: number, duration = .07) {
  if (!audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  g.gain.setValueAtTime(.045, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
  o.connect(g);
  g.connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + duration);
}

function draw() {
  paint(c, get(0), level, get(1), get(2) === 0, !!get(4), get(5), get(3), get(6));
  if (get(3) && !lastResult) beep(get(3) === 1 ? 740 : 130, .25);
  if (get(5) && !lastProp) beep(350, .12);
  lastResult = get(3);
  lastProp = get(5);
}

function frame(now: number) {
  if (running) {
    acc += Math.min(100, now - last);
    while (acc >= 1000 / 60 && !get(3)) {
      const tick = get(0) + 1,
        a = replay ? replay.get(tick) || 0 : pending;
      pending = 0;
      if (a) log.push([tick, a]);
      step(a);
      acc -= 1000 / 60;
    }
    if (get(3)) {
      running = false;
      status.textContent = ['', 'YOU WIN!', 'Your eyes closed.', 'FALSE CALL! 🐔', 'Too slow!'][get(3)];
    }
  }
  last = now;
  draw();
  requestAnimationFrame(frame);
}
for (const [id, a] of [
    ['tap', 1],
    ['call', 2],
    ['deflect', 4]
  ] as
  const) el(id).addEventListener('pointerdown', e => {
  e.preventDefault();
  action(a)
});
let x = 0;
canvas.addEventListener('pointerdown', e => {
  x = e.clientX;
  canvas.setPointerCapture(e.pointerId)
});
canvas.addEventListener('pointerup', e => {
  if (Math.abs(e.clientX - x) > 20) action(4)
});
document.addEventListener('keydown', e => {
  if (e.repeat) return;
  const a = e.code === 'Space' ? 1 : e.code === 'Enter' ? 2 : e.code === 'KeyD' ? 4 : 0;
  if (a) {
    e.preventDefault();
    action(a)
  }
});
el('retry').onclick = () => {
  seed = crypto.getRandomValues(new Uint32Array(1))[0];
  history.replaceState(null, '', location.pathname + location.search);
  restart()
};
stage.onchange = () => {
  history.replaceState(null, '', location.pathname + location.search);
  restart()
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) restart()
});
el('share').onclick = async () => {
  if (!get(3)) return;
  const payload = JSON.stringify({
    seed,
    level,
    log
  });
  const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload))), b => b.toString(16).padStart(2, '0')).join('');
  const url = location.href.split('#')[0] + '#' + encodeURIComponent(JSON.stringify({
    payload,
    digest
  }));
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = 'Replay copied!'
  } catch {
    prompt('Copy replay URL', url)
  }
};
restart();
if (location.hash) {
  try {
    const {
      payload,
      digest
    } = JSON.parse(decodeURIComponent(location.hash.slice(1)));
    const actual = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload))), b => b.toString(16).padStart(2, '0')).join('');
    if (actual !== digest) throw Error();
    const p = JSON.parse(payload);
    if (!Number.isInteger(p.seed) || p.seed < 0 || p.seed > 4294967295 || !Number.isInteger(p.level) || p.level < 0 || p.level > 3 || !Array.isArray(p.log) || p.log.length > 600 || !p.log.every((e: number[], i: number) => Array.isArray(e) && e.length === 2 && Number.isInteger(e[0]) && e[0] > 0 && e[0] <= 600 && (!i || e[0] > p.log[i - 1][0]) && Number.isInteger(e[1]) && e[1] >= 1 && e[1] <= 7)) throw Error();
    seed = p.seed;
    stage.selectedIndex = p.level;
    restart();
    replay = new Map(p.log);
    running = true;
    last = performance.now();
  } catch {
    status.textContent = 'Invalid replay link';
  }
}
requestAnimationFrame(frame);
export {};
