import cors from 'cors';
import express from 'express';
import { seedIfEmpty } from './db.js';
import { HttpError } from './errors.js';
import { checkinsRouter } from './routes/checkins.js';
import { exercisesRouter } from './routes/exercises.js';
import { routinesRouter } from './routes/routines.js';
import { sessionsRouter } from './routes/sessions.js';

const PORT = Number(process.env.PORT ?? 3000);

seedIfEmpty();

const app = express();
app.use(cors()); // permite peticiones desde la app (otro origen)
app.use(express.json());

// Opcional: simula una red lenta para ver los "Cargando..." de la app. Ej.: DELAY_MS=1500 npm start
const DELAY_MS = Number(process.env.DELAY_MS ?? 0);
if (DELAY_MS > 0) app.use((req, res, next) => setTimeout(next, DELAY_MS));

// Registro de cada petición en la terminal: método, ruta, código y tiempo.
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method.padEnd(6)} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start} ms)`));
  next();
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api/exercises', exercisesRouter);
app.use('/api/routines', routinesRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/checkins', checkinsRouter);

// Ruta inexistente
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: `No existe ${req.method} ${req.originalUrl}.` } });
});

// Cualquier error lanzado en las rutas termina aquí y se responde con el formato de docs/api.md
app.use((err, req, res, next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'El JSON enviado no es válido.' } });
  }
  console.error(err);
  res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Error inesperado en el servidor.' } });
});

// 0.0.0.0 para que el emulador y el teléfono (misma red Wi-Fi) también puedan conectarse.
app.listen(PORT, '0.0.0.0', () => {
  console.log(`API de GymTrack en http://localhost:${PORT}/api`);
});
