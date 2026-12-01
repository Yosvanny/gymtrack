import { Router } from 'express';
import { db, transaction } from '../db.js';
import { invalid, notFound, parseId } from '../errors.js';

export const routinesRouter = Router();

const MUSCLE_GROUPS = ['Pecho', 'Espalda', 'Pierna', 'Hombro', 'Brazo', 'Core', 'Cuerpo completo'];
const LEVELS = ['Principiante', 'Intermedio', 'Avanzado'];

// ---------- Lectura ----------

function findRoutine(id) {
  const row = db
    .prepare(
      `SELECT id, name, description, muscle_group AS muscleGroup, level,
              duration_min AS durationMin, updated_at AS updatedAt
       FROM routines WHERE id = ?`,
    )
    .get(id);
  if (!row) return undefined;
  const exercises = db
    .prepare(
      `SELECT exercise_id AS exerciseId, sets, repetitions, weight, rest_sec AS restSec
       FROM routine_exercises WHERE routine_id = ? ORDER BY position`,
    )
    .all(id);
  return { ...row, exercises };
}

// GET /api/routines?updatedSince=2026-12-01T00:00:00.000Z
routinesRouter.get('/', (req, res) => {
  const since = req.query.updatedSince;
  const ids = since
    ? db.prepare('SELECT id FROM routines WHERE updated_at > ? ORDER BY id').all(String(since))
    : db.prepare('SELECT id FROM routines ORDER BY id').all();
  res.json(ids.map((r) => findRoutine(r.id)));
});

// GET /api/routines/:id
routinesRouter.get('/:id', (req, res) => {
  const routine = findRoutine(parseId(req.params.id));
  if (!routine) throw notFound('La rutina');
  res.json(routine);
});

// ---------- Escritura ----------

// POST /api/routines
routinesRouter.post('/', (req, res) => {
  const data = validate(req.body);
  const id = transaction(() => {
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO routines (name, description, muscle_group, level, duration_min, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(data.name, data.description, data.muscleGroup, data.level, data.durationMin, new Date().toISOString());
    saveExercises(lastInsertRowid, data.exercises);
    return lastInsertRowid;
  });
  res.status(201).json(findRoutine(id));
});

// PUT /api/routines/:id  (reemplaza la rutina completa)
routinesRouter.put('/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!findRoutine(id)) throw notFound('La rutina');
  const data = validate(req.body);
  transaction(() => {
    update(id, data);
    saveExercises(id, data.exercises);
  });
  res.json(findRoutine(id));
});

// PATCH /api/routines/:id  (modifica solo los campos enviados)
routinesRouter.patch('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const current = findRoutine(id);
  if (!current) throw notFound('La rutina');
  const merged = validate({ ...current, ...req.body });
  transaction(() => {
    update(id, merged);
    if (req.body.exercises) saveExercises(id, merged.exercises);
  });
  res.json(findRoutine(id));
});

// DELETE /api/routines/:id
routinesRouter.delete('/:id', (req, res) => {
  const id = parseId(req.params.id);
  const { changes } = db.prepare('DELETE FROM routines WHERE id = ?').run(id);
  if (changes === 0) throw notFound('La rutina');
  res.status(204).end();
});

// ---------- Auxiliares ----------

function update(id, data) {
  db.prepare(
    `UPDATE routines SET name = ?, description = ?, muscle_group = ?, level = ?, duration_min = ?, updated_at = ?
     WHERE id = ?`,
  ).run(data.name, data.description, data.muscleGroup, data.level, data.durationMin, new Date().toISOString(), id);
}

function saveExercises(routineId, exercises) {
  db.prepare('DELETE FROM routine_exercises WHERE routine_id = ?').run(routineId);
  const insert = db.prepare(
    `INSERT INTO routine_exercises (routine_id, position, exercise_id, sets, repetitions, weight, rest_sec)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  exercises.forEach((e, i) => insert.run(routineId, i, e.exerciseId, e.sets, e.repetitions, e.weight, e.restSec));
}

/** Revisa el cuerpo de la petición y devuelve solo los campos permitidos. */
function validate(body) {
  if (!body || typeof body !== 'object') throw invalid('El cuerpo de la petición debe ser un objeto JSON.');
  const name = String(body.name ?? '').trim();
  if (!name) throw invalid('La rutina necesita un nombre.');
  if (name.length > 40) throw invalid('El nombre no puede tener más de 40 caracteres.');
  if (!MUSCLE_GROUPS.includes(body.muscleGroup)) throw invalid(`Grupo muscular inválido: ${body.muscleGroup}.`);
  if (!LEVELS.includes(body.level)) throw invalid(`Nivel inválido: ${body.level}.`);
  const durationMin = Number(body.durationMin);
  if (!Number.isInteger(durationMin) || durationMin < 5 || durationMin > 240) {
    throw invalid('La duración debe estar entre 5 y 240 minutos.');
  }
  if (!Array.isArray(body.exercises) || body.exercises.length === 0) throw invalid('Agrega al menos un ejercicio.');

  const existsExercise = db.prepare('SELECT 1 FROM exercises WHERE id = ?');
  const exercises = body.exercises.map((e, i) => {
    const item = {
      exerciseId: Number(e.exerciseId),
      sets: Number(e.sets),
      repetitions: Number(e.repetitions),
      weight: Number(e.weight ?? 0),
      restSec: Number(e.restSec ?? 60),
    };
    if (!existsExercise.get(item.exerciseId)) throw invalid(`El ejercicio ${i + 1} no existe en el catálogo.`);
    if (!(item.sets >= 1) || !(item.repetitions >= 1)) {
      throw invalid(`El ejercicio ${i + 1} necesita al menos 1 serie y 1 repetición.`);
    }
    if (item.weight < 0 || item.restSec < 0) throw invalid(`El ejercicio ${i + 1} tiene peso o descanso negativo.`);
    return item;
  });

  return { name, description: String(body.description ?? '').trim(), muscleGroup: body.muscleGroup, level: body.level, durationMin, exercises };
}
