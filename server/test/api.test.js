// Pruebas de la API: levanta el servidor con una base de datos en memoria y prueba cada endpoint.
// Ejecutar: npm test (dentro de server/) o npm run test:api (desde la raíz).
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, describe, it } from 'node:test';

const PORT = 3101;
const BASE = `http://localhost:${PORT}/api`;
let server;

async function api(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

const routine = {
  name: 'Prueba',
  description: '',
  muscleGroup: 'Core',
  level: 'Principiante',
  durationMin: 20,
  exercises: [{ exerciseId: 21, sets: 3, repetitions: 15, weight: 0, restSec: 45 }],
};

before(async () => {
  server = spawn(process.execPath, ['src/index.js'], {
    env: { ...process.env, PORT: String(PORT), DB_FILE: ':memory:' },
    stdio: 'ignore',
  });
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(`${BASE}/health`)).ok) return;
    } catch {
      /* todavía arrancando */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('La API no arrancó');
});

after(() => server?.kill());

describe('Rutinas', () => {
  it('GET /routines devuelve las 3 rutinas de ejemplo', async () => {
    const { status, body } = await api('GET', '/routines');
    assert.equal(status, 200);
    assert.equal(body.length, 3);
  });

  it('POST, PATCH, PUT y DELETE completan el ciclo de vida', async () => {
    const created = await api('POST', '/routines', routine);
    assert.equal(created.status, 201);
    const id = created.body.id;

    const patched = await api('PATCH', `/routines/${id}`, { name: 'Prueba B' });
    assert.equal(patched.status, 200);
    assert.equal(patched.body.name, 'Prueba B');
    assert.equal(patched.body.durationMin, 20, 'PATCH conserva los demás campos');

    const replaced = await api('PUT', `/routines/${id}`, { ...routine, name: 'Prueba C', durationMin: 30 });
    assert.equal(replaced.status, 200);
    assert.equal(replaced.body.durationMin, 30);

    assert.equal((await api('DELETE', `/routines/${id}`)).status, 204);
    assert.equal((await api('GET', `/routines/${id}`)).status, 404);
  });

  it('POST con datos inválidos responde 400 con el formato de error', async () => {
    const { status, body } = await api('POST', '/routines', {});
    assert.equal(status, 400);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('un id que no es número responde 400', async () => {
    assert.equal((await api('GET', '/routines/abc')).status, 400);
  });
});

describe('Entrenamientos', () => {
  it('POST /sessions registra un entrenamiento', async () => {
    const { status, body } = await api('POST', '/sessions', { routineId: 1, date: new Date().toISOString(), durationMin: 45 });
    assert.equal(status, 201);
    assert.equal(body.completed, true);
  });

  it('POST /sessions rechaza una duración de 0', async () => {
    assert.equal((await api('POST', '/sessions', { routineId: 1, date: new Date().toISOString(), durationMin: 0 })).status, 400);
  });
});

describe('Asistencias (regla R1)', () => {
  it('POST /checkins guarda la asistencia con la fecha del servidor', async () => {
    const { status, body } = await api('POST', '/checkins', { latitude: 24.0277, longitude: -104.6532, distanceM: 35 });
    assert.equal(status, 201);
    assert.ok(Math.abs(Date.parse(body.date) - Date.now()) < 5000);
    const list = await api('GET', '/checkins');
    assert.equal(list.body[0].id, body.id);
  });

  it('POST /checkins rechaza coordenadas fuera de rango', async () => {
    assert.equal((await api('POST', '/checkins', { latitude: 124, longitude: 0, distanceM: 1 })).status, 400);
    assert.equal((await api('POST', '/checkins', { latitude: 24, longitude: -104, distanceM: -5 })).status, 400);
  });
});

describe('Errores generales', () => {
  it('una ruta inexistente responde 404 con el formato de error', async () => {
    const { status, body } = await api('GET', '/no-existe');
    assert.equal(status, 404);
    assert.equal(body.error.code, 'NOT_FOUND');
  });
});
