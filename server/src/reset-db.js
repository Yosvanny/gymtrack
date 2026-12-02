// Borra todos los datos y vuelve a cargar los de ejemplo: npm run reset-db
import { db, seedIfEmpty } from './db.js';

db.exec('DELETE FROM routine_exercises; DELETE FROM routines; DELETE FROM workout_sessions; DELETE FROM exercises; DELETE FROM checkins;');
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('routines', 'workout_sessions', 'checkins');");
seedIfEmpty();
console.log('Listo.');
