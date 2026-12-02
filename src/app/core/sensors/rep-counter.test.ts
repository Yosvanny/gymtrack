import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GRAVITY, RepCounter } from './rep-counter.ts';

/** Simula una repetición: reposo, pico de fuerza y vuelta al reposo. */
function rep(counter: RepCounter, start: number): number {
  const samples = [GRAVITY, GRAVITY + 1, GRAVITY + 4.5, GRAVITY + 2, GRAVITY + 0.3, GRAVITY];
  samples.forEach((m, i) => counter.feed(m, start + i * 100));
  return start + samples.length * 100;
}

describe('RepCounter', () => {
  it('no cuenta nada con el teléfono en reposo', () => {
    const c = new RepCounter();
    for (let t = 0; t < 3000; t += 50) c.feed(GRAVITY + (Math.random() - 0.5) * 0.4, t);
    assert.equal(c.count, 0);
  });

  it('cuenta una repetición por cada pico', () => {
    const c = new RepCounter();
    let t = 0;
    for (let i = 0; i < 5; i++) t = rep(c, t);
    assert.equal(c.count, 5);
  });

  it('no cuenta dos veces un pico que se mantiene (histéresis)', () => {
    const c = new RepCounter();
    [GRAVITY + 5, GRAVITY + 4, GRAVITY + 5, GRAVITY + 4.5].forEach((m, i) => c.feed(m, i * 600));
    assert.equal(c.count, 1);
  });

  it('respeta el tiempo mínimo entre repeticiones', () => {
    const c = new RepCounter();
    c.feed(GRAVITY + 5, 0);
    c.feed(GRAVITY, 100);
    c.feed(GRAVITY + 5, 200); // demasiado pronto
    assert.equal(c.count, 1);
  });

  it('reset vuelve a cero', () => {
    const c = new RepCounter();
    rep(c, 0);
    c.reset();
    assert.equal(c.count, 0);
  });
});
