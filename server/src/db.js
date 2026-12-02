import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { EXERCISES, ROUTINES, SESSIONS } from './seed.js';

// DB_FILE=:memory: se usa en las pruebas para no tocar los datos reales.
const DB_FILE = process.env.DB_FILE ?? fileURLToPath(new URL('../gymtrack.db', import.meta.url));

/** Conexión única a la base de datos (archivo server/gymtrack.db). */
export const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS exercises (
    id           INTEGER PRIMARY KEY,
    name         TEXT NOT NULL,
    muscle_group TEXT NOT NULL,
    equipment    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS routines (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    description  TEXT NOT NULL DEFAULT '',
    muscle_group TEXT NOT NULL,
    level        TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    updated_at   TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS routine_exercises (
    routine_id  INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
    position    INTEGER NOT NULL,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    sets        INTEGER NOT NULL,
    repetitions INTEGER NOT NULL,
    weight      REAL NOT NULL DEFAULT 0,
    rest_sec    INTEGER NOT NULL DEFAULT 60,
    PRIMARY KEY (routine_id, position)
  );

  CREATE TABLE IF NOT EXISTS workout_sessions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    routine_id   INTEGER NOT NULL,
    date         TEXT NOT NULL,
    duration_min INTEGER NOT NULL,
    completed    INTEGER NOT NULL DEFAULT 1,
    updated_at   TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS checkins (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    date       TEXT NOT NULL,
    latitude   REAL NOT NULL,
    longitude  REAL NOT NULL,
    distance_m INTEGER NOT NULL
  );
`);

/** Ejecuta varias operaciones como una sola: o se guardan todas o ninguna. */
export function transaction(work) {
  db.exec('BEGIN');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function seedIfEmpty() {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM exercises').get();
  if (total > 0) return;

  const now = new Date().toISOString();
  transaction(() => {
    const insertExercise = db.prepare('INSERT INTO exercises (id, name, muscle_group, equipment) VALUES (?, ?, ?, ?)');
    for (const e of EXERCISES) insertExercise.run(e.id, e.name, e.muscleGroup, e.equipment);

    const insertRoutine = db.prepare(
      'INSERT INTO routines (name, description, muscle_group, level, duration_min, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    );
    const insertItem = db.prepare(
      'INSERT INTO routine_exercises (routine_id, position, exercise_id, sets, repetitions, weight, rest_sec) VALUES (?, ?, ?, ?, ?, ?, ?)',
    );
    for (const r of ROUTINES) {
      const { lastInsertRowid } = insertRoutine.run(r.name, r.description, r.muscleGroup, r.level, r.durationMin, now);
      r.exercises.forEach((e, i) =>
        insertItem.run(lastInsertRowid, i, e.exerciseId, e.sets, e.repetitions, e.weight, e.restSec),
      );
    }

    const insertSession = db.prepare(
      'INSERT INTO workout_sessions (routine_id, date, duration_min, completed, updated_at) VALUES (?, ?, ?, ?, ?)',
    );
    for (const s of SESSIONS) insertSession.run(s.routineId, s.date, s.durationMin, s.completed ? 1 : 0, now);
  });
  console.log('Base de datos creada con datos de ejemplo.');
}
