import { Router } from 'express';
import { db } from '../db.js';
import { invalid, notFound, parseId } from '../errors.js';

export const sessionsRouter = Router();

const SELECT = `SELECT id, routine_id AS routineId, date, duration_min AS durationMin,
                       completed, updated_at AS updatedAt FROM workout_sessions`;
const toJson = (row) => ({ ...row, completed: row.completed === 1 });

// GET /api/sessions?updatedSince=...
sessionsRouter.get('/', (req, res) => {
  const since = req.query.updatedSince;
  const rows = since
    ? db.prepare(`${SELECT} WHERE updated_at > ? ORDER BY date DESC`).all(String(since))
    : db.prepare(`${SELECT} ORDER BY date DESC`).all();
  res.json(rows.map(toJson));
});

// POST /api/sessions
sessionsRouter.post('/', (req, res) => {
  const { routineId, date, durationMin, completed = true } = req.body ?? {};
  if (!Number.isInteger(routineId)) throw invalid('routineId es obligatorio.');
  if (Number.isNaN(Date.parse(date))) throw invalid('date debe ser una fecha ISO válida.');
  if (!Number.isInteger(durationMin) || durationMin < 1) throw invalid('durationMin debe ser un entero mayor a 0.');

  const { lastInsertRowid } = db
    .prepare('INSERT INTO workout_sessions (routine_id, date, duration_min, completed, updated_at) VALUES (?, ?, ?, ?, ?)')
    .run(routineId, new Date(date).toISOString(), durationMin, completed ? 1 : 0, new Date().toISOString());
  res.status(201).json(toJson(db.prepare(`${SELECT} WHERE id = ?`).get(lastInsertRowid)));
});

// DELETE /api/sessions/:id
sessionsRouter.delete('/:id', (req, res) => {
  const { changes } = db.prepare('DELETE FROM workout_sessions WHERE id = ?').run(parseId(req.params.id));
  if (changes === 0) throw notFound('El entrenamiento');
  res.status(204).end();
});
