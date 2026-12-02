import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { type AppContext, decide } from './rules.ts';

const base: AppContext = { inGym: false, online: true, batteryLevel: 0.8, charging: false };

describe('Reglas de contexto', () => {
  it('R1 y R2: en el gimnasio y con conexión se habilita la asistencia y el modo gimnasio', () => {
    const d = decide({ ...base, inGym: true });
    assert.deepEqual(d.active, ['R1', 'R2']);
    assert.equal(d.checkIn, true);
    assert.equal(d.checkInBlockedReason, null);
  });

  it('R2 sin R1: en el gimnasio sin conexión no se puede registrar asistencia', () => {
    const d = decide({ ...base, inGym: true, online: false });
    assert.deepEqual(d.active, ['R2']);
    assert.equal(d.checkIn, false);
    assert.match(d.checkInBlockedReason ?? '', /conexión/);
  });

  it('fuera del gimnasio no se activa ninguna regla de ubicación', () => {
    const d = decide(base);
    assert.deepEqual(d.active, []);
    assert.match(d.checkInBlockedReason ?? '', /gimnasio/);
  });

  it('sin gimnasio guardado o sin ubicación pide configurarlo', () => {
    assert.match(decide({ ...base, inGym: null }).checkInBlockedReason ?? '', /Guarda tu gimnasio/);
  });

  it('R3: batería menor a 20 % y sin cargar activa el ahorro', () => {
    assert.equal(decide({ ...base, batteryLevel: 0.15 }).powerSaving, true);
  });

  it('R3 no se activa si está cargando, si la batería es 20 % exacto o si no hay datos', () => {
    assert.equal(decide({ ...base, batteryLevel: 0.15, charging: true }).powerSaving, false);
    assert.equal(decide({ ...base, batteryLevel: 0.2 }).powerSaving, false);
    assert.equal(decide({ ...base, batteryLevel: null, charging: null }).powerSaving, false);
  });
});
