import { Exercise, User } from '../models';

// Desde la Unidad II las rutinas y los entrenamientos vienen de la API (server/).
// Aquí solo queda lo que la app necesita antes de la primera conexión.

export const MOCK_USER: User = {
  id: 1,
  name: 'Yosvanny',
  weeklyGoal: 4,
};

/** Catálogo incluido en la app: se usa hasta que se descarga el del servidor. */
export const MOCK_EXERCISES: Exercise[] = [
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
];
