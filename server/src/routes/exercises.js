import { Router } from 'express';
import { db } from '../db.js';
import { notFound, parseId } from '../errors.js';

export const exercisesRouter = Router();

const SELECT = 'SELECT id, name, muscle_group AS muscleGroup, equipment FROM exercises';

// GET /api/exercises
exercisesRouter.get('/', (req, res) => {
  res.json(db.prepare(`${SELECT} ORDER BY name`).all());
});

// GET /api/exercises/:id
exercisesRouter.get('/:id', (req, res) => {
  const exercise = db.prepare(`${SELECT} WHERE id = ?`).get(parseId(req.params.id));
  if (!exercise) throw notFound('El ejercicio');
  res.json(exercise);
});
