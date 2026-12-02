import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { classifyLocationError, distanceMeters, formatDistance } from './geo.ts';

describe('distanceMeters', () => {
  it('es 0 para el mismo punto', () => {
    assert.equal(distanceMeters({ latitude: 24.0277, longitude: -104.6532 }, { latitude: 24.0277, longitude: -104.6532 }), 0);
  });

  it('un grado de latitud mide unos 111.2 km', () => {
    const d = distanceMeters({ latitude: 0, longitude: 0 }, { latitude: 1, longitude: 0 });
    assert.ok(Math.abs(d - 111_195) < 50, `distancia: ${d}`);
  });

  it('Durango a Ciudad de México: 764.7 km según el elipsoide WGS84 (error menor al 0.5 %)', () => {
    const d = distanceMeters({ latitude: 24.0277, longitude: -104.6532 }, { latitude: 19.4326, longitude: -99.1332 });
    assert.ok(Math.abs(d - 764_669) / 764_669 < 0.005, `distancia: ${d}`);
  });
});

describe('formatDistance', () => {
  it('usa metros por debajo de 1 km y kilómetros con un decimal arriba', () => {
    assert.equal(formatDistance(35.4), '35 m');
    assert.equal(formatDistance(2345), '2.3 km');
  });
});

describe('classifyLocationError', () => {
  it('reconoce permiso rechazado en Android y en el navegador', () => {
    assert.equal(classifyLocationError({ code: 'OS-PLUG-GLOC-0003' }), 'denied');
    assert.equal(classifyLocationError({ code: 1, message: 'User denied Geolocation' }), 'denied');
  });

  it('reconoce ubicación apagada y tiempo agotado', () => {
    assert.equal(classifyLocationError({ code: 'OS-PLUG-GLOC-0007' }), 'disabled');
    assert.equal(classifyLocationError({ code: 'OS-PLUG-GLOC-0010' }), 'timeout');
    assert.equal(classifyLocationError({ code: 3, message: 'Timeout expired' }), 'timeout');
  });

  it('cualquier otro error es "unavailable"', () => {
    assert.equal(classifyLocationError(new Error('algo raro')), 'unavailable');
    assert.equal(classifyLocationError(undefined), 'unavailable');
  });
});
