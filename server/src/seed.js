// Datos iniciales: se cargan solo cuando la base de datos está vacía.

export const EXERCISES = [
  { id: 1, name: 'Sentadilla', muscleGroup: 'Pierna', equipment: 'Barra' },
  { id: 2, name: 'Peso muerto rumano', muscleGroup: 'Pierna', equipment: 'Barra' },
  { id: 3, name: 'Prensa de piernas', muscleGroup: 'Pierna', equipment: 'Máquina' },
  { id: 4, name: 'Extensión de cuádriceps', muscleGroup: 'Pierna', equipment: 'Máquina' },
  { id: 5, name: 'Press de banca', muscleGroup: 'Pecho', equipment: 'Barra' },
  { id: 6, name: 'Press inclinado', muscleGroup: 'Pecho', equipment: 'Mancuernas' },
  { id: 7, name: 'Aperturas en polea', muscleGroup: 'Pecho', equipment: 'Polea' },
  { id: 8, name: 'Fondos en paralelas', muscleGroup: 'Brazo', equipment: 'Peso corporal' },
  { id: 9, name: 'Extensión de tríceps en polea', muscleGroup: 'Brazo', equipment: 'Polea' },
  { id: 10, name: 'Dominadas', muscleGroup: 'Espalda', equipment: 'Barra fija' },
  { id: 11, name: 'Remo con barra', muscleGroup: 'Espalda', equipment: 'Barra' },
  { id: 12, name: 'Press militar', muscleGroup: 'Hombro', equipment: 'Barra' },
  { id: 13, name: 'Plancha', muscleGroup: 'Core', equipment: 'Peso corporal' },
  { id: 14, name: 'Jalón al pecho', muscleGroup: 'Espalda', equipment: 'Polea' },
  { id: 15, name: 'Remo con mancuerna', muscleGroup: 'Espalda', equipment: 'Mancuernas' },
  { id: 16, name: 'Curl de bíceps con barra', muscleGroup: 'Brazo', equipment: 'Barra' },
  { id: 17, name: 'Curl martillo', muscleGroup: 'Brazo', equipment: 'Mancuernas' },
  { id: 18, name: 'Elevaciones laterales', muscleGroup: 'Hombro', equipment: 'Mancuernas' },
  { id: 19, name: 'Zancadas', muscleGroup: 'Pierna', equipment: 'Mancuernas' },
  { id: 20, name: 'Hip thrust', muscleGroup: 'Pierna', equipment: 'Barra' },
  { id: 21, name: 'Elevación de piernas colgado', muscleGroup: 'Core', equipment: 'Barra fija' },
  { id: 22, name: 'Curl femoral', muscleGroup: 'Pierna', equipment: 'Máquina' },
];

export const ROUTINES = [
  {
    name: 'Pierna A',
    description: 'Fuerza en tren inferior con básicos de barra y trabajo en máquina.',
    muscleGroup: 'Pierna',
    level: 'Intermedio',
    durationMin: 60,
    exercises: [
      { exerciseId: 1, sets: 4, repetitions: 8, weight: 60, restSec: 120 },
      { exerciseId: 2, sets: 3, repetitions: 10, weight: 50, restSec: 90 },
      { exerciseId: 3, sets: 3, repetitions: 12, weight: 120, restSec: 90 },
      { exerciseId: 4, sets: 3, repetitions: 15, weight: 35, restSec: 60 },
    ],
  },
  {
    name: 'Pecho y tríceps',
    description: 'Empuje horizontal con énfasis en pecho y aislamiento de tríceps.',
    muscleGroup: 'Pecho',
    level: 'Principiante',
    durationMin: 50,
    exercises: [
      { exerciseId: 5, sets: 4, repetitions: 10, weight: 50, restSec: 120 },
      { exerciseId: 6, sets: 3, repetitions: 10, weight: 18, restSec: 90 },
      { exerciseId: 7, sets: 3, repetitions: 12, weight: 15, restSec: 60 },
      { exerciseId: 8, sets: 3, repetitions: 10, weight: 0, restSec: 90 },
      { exerciseId: 9, sets: 3, repetitions: 12, weight: 20, restSec: 60 },
    ],
  },
  {
    name: 'Full body',
    description: 'Rutina de cuerpo completo para días con poco tiempo.',
    muscleGroup: 'Cuerpo completo',
    level: 'Principiante',
    durationMin: 45,
    exercises: [
      { exerciseId: 1, sets: 3, repetitions: 10, weight: 50, restSec: 90 },
      { exerciseId: 10, sets: 3, repetitions: 8, weight: 0, restSec: 90 },
      { exerciseId: 12, sets: 3, repetitions: 10, weight: 30, restSec: 90 },
      { exerciseId: 11, sets: 3, repetitions: 10, weight: 40, restSec: 90 },
      { exerciseId: 13, sets: 3, repetitions: 45, weight: 0, restSec: 45 },
    ],
  },
];

export const SESSIONS = [
  { routineId: 1, date: '2026-11-23T19:30:00.000Z', durationMin: 62, completed: true },
  { routineId: 2, date: '2026-11-25T19:40:00.000Z', durationMin: 48, completed: true },
  { routineId: 3, date: '2026-11-27T19:20:00.000Z', durationMin: 44, completed: true },
  { routineId: 1, date: '2026-11-30T19:35:00.000Z', durationMin: 58, completed: true },
];
