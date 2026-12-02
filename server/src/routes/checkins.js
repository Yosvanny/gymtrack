import { Router } from 'express';
import { db } from '../db.js';
import { invalid } from '../errors.js';

export const checkinsRouter = Router();

const SELECT = `SELECT id, date, latitude, longitude, distance_m AS distanceM FROM checkins`;

// GET /api/checkins → últimas 20 asistencias
checkinsRouter.get('/', (req, res) => {
  res.json(db.prepare(`${SELECT} ORDER BY date DESC LIMIT 20`).all());
});

// POST /api/checkins → registra una asistencia al gimnasio
checkinsRouter.post('/', (req, res) => {
  const { latitude, longitude, distanceM } = req.body ?? {};
  if (typeof latitude !== 'number' || latitude < -90 || latitude > 90) throw invalid('latitude debe estar entre -90 y 90.');
  if (typeof longitude !== 'number' || longitude < -180 || longitude > 180) throw invalid('longitude debe estar entre -180 y 180.');
  if (!Number.isInteger(distanceM) || distanceM < 0) throw invalid('distanceM debe ser un entero mayor o igual a 0.');

  // La fecha la pone el servidor: así la asistencia no depende del reloj del teléfono.
  const { lastInsertRowid } = db
    .prepare('INSERT INTO checkins (date, latitude, longitude, distance_m) VALUES (?, ?, ?, ?)')
    .run(new Date().toISOString(), latitude, longitude, distanceM);
  res.status(201).json(db.prepare(`${SELECT} WHERE id = ?`).get(lastInsertRowid));
});
