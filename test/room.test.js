import test from 'node:test';
import assert from 'node:assert/strict';
import { roomLevel, roomPlan, roomTail } from '../src/audio/room.js';
import { mulberry32 } from '../src/rng.js';

const db = (x) => 10 * Math.log10(x);
const power = (data, rate, from, to) => { let sum = 0; const a = Math.round(from * rate), b = Math.round(to * rate); for (let i = a; i < b; i++) sum += data[i] ** 2; return sum / (b - a); };

test('a long room computes only the start of its tail, and a short room has nothing to repeat', () => {
  const long = roomPlan({ size: 9 });
  assert.equal(long.loop, 1.6);
  assert.ok(Math.abs(20 * Math.log10(long.again) + (60 * 1.6) / 9) < 1e-6);
  const short = roomPlan({ size: 1.2 });
  assert.equal(short.loop, 1.2);
  assert.equal(short.again, 0);
});

test('one pass hands over to the next at a constant loudness', () => {
  const rate = 24000, plan = roomPlan({ size: 6, rate, lp: 0 }), pass = roomTail(plan, mulberry32(3));
  const whole = new Float32Array(Math.round(4.8 * rate));
  for (let k = 0; k < 4; k++) for (let i = 0; i < pass.length; i++) { const at = i + Math.round(k * plan.loop * rate); if (at < whole.length) whole[at] += pass[i] * plan.again ** k; }
  const start = db(power(whole, rate, 0.15, 0.25));
  for (let t = 0.3; t < 4.6; t += 0.1) assert.ok(Math.abs(db(power(whole, rate, t, t + 0.1)) - start + 10 * (t - 0.15)) < 1, `at ${t.toFixed(1)} seconds`);
});

test('a longer room gets the same loudness that the browser would give the full tail', () => {
  const plan = roomPlan({ size: 6, rate: 24000 }), pass = [roomTail(plan, mulberry32(1)), roomTail(plan, mulberry32(2))];
  const level = roomLevel(pass, plan), twice = roomLevel(pass.map((data) => data.map((v) => v * 2)), plan);
  assert.ok(level > 0 && Math.abs(level / twice - 2) < 1e-6);
});
