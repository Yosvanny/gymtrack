# Guía para la defensa

En el examen hay que **resolver una modificación en vivo**: agregar o modificar un endpoint, un consumo o una regla de contexto. Esta guía resume el recorrido de una petición en GymTrack y trae tres ejercicios de práctica (probados) para llegar preparado.

## Antes de empezar

```bash
npm run api:dev    # terminal 1: la API se reinicia sola al guardar cambios
npm start          # terminal 2: la app en http://localhost:4200
```

Con `api:dev` cada cambio en `server/src/` se aplica al guardar, y la terminal muestra cada petición con su código y tiempo (`GET /api/stats → 200 (2 ms)`), lo que sirve para explicar en vivo qué está pasando.

## El recorrido de una petición

| Paso | Archivo | Qué hace |
| --- | --- | --- |
| 1 | `server/src/routes/*.js` | Define la ruta, valida y consulta SQLite |
| 2 | `server/src/index.js` | Registra el router con `app.use('/api/...', router)` (solo si el archivo es nuevo) |
| 3 | `docs/api.md` | Documenta el endpoint (método, ruta, respuesta) |
| 4 | `src/app/core/api/gym-api.service.ts` | Un método que llama al endpoint con `this.send(this.http.get(...))` |
| 5 | La página (`src/app/pages/...`) | Llama al método, guarda el resultado en un `signal` y lo muestra |

Reglas que ya sigue todo el proyecto y conviene respetar:

- Los errores se lanzan con `notFound('La rutina')` o `invalid('mensaje')` (de `errors.js`); el manejador central responde con `{ "error": { "code", "message" } }`.
- Las columnas de SQLite van en `snake_case` y se convierten a `camelCase` con `AS` (`duration_min AS durationMin`).
- En la app nunca se usa `HttpClient` directo en una página: siempre a través de `GymApiService`, que ya aplica el límite de tiempo y convierte los errores a `ApiError`.
- Si el consumo es solo de lectura y puede fallar sin conexión, se usa `try/catch` y no se muestra nada si falla.

## Ejercicio 1: agregar `GET /api/stats` y mostrarlo en Inicio

**Objetivo:** un endpoint nuevo con totales calculados en el servidor.

1. Crear `server/src/routes/stats.js`:
   ```js
   import { Router } from 'express';
   import { db } from '../db.js';

   export const statsRouter = Router();

   // GET /api/stats
   statsRouter.get('/', (req, res) => {
     const { routines } = db.prepare('SELECT COUNT(*) AS routines FROM routines').get();
     const { sessions, totalMinutes } = db
       .prepare('SELECT COUNT(*) AS sessions, COALESCE(SUM(duration_min), 0) AS totalMinutes FROM workout_sessions')
       .get();
     res.json({ routines, sessions, totalMinutes });
   });
   ```
2. Registrarlo en `server/src/index.js`:
   ```js
   import { statsRouter } from './routes/stats.js';
   // ...
   app.use('/api/stats', statsRouter);
   ```
3. Probarlo en el navegador: `http://localhost:3000/api/stats` → `{"routines":3,"sessions":4,"totalMinutes":212}`.
4. En `gym-api.service.ts`:
   ```ts
   // GET /api/stats
   getStats(): Promise<{ routines: number; sessions: number; totalMinutes: number }> {
     return this.send(this.http.get<{ routines: number; sessions: number; totalMinutes: number }>(`${this.base}/stats`));
   }
   ```
5. En `home.page.ts` (agregar `signal` al import de `@angular/core` y el import de `GymApiService`):
   ```ts
   private api = inject(GymApiService);
   serverStats = signal<{ routines: number; sessions: number; totalMinutes: number } | null>(null);

   async ionViewWillEnter(): Promise<void> {
     try {
       this.serverStats.set(await this.api.getStats());
     } catch {
       this.serverStats.set(null); // sin conexión: no se muestra
     }
   }
   ```
6. En `home.page.html`, antes de la tarjeta del catálogo:
   ```html
   @if (serverStats(); as stats) {
     <p class="muted">En el servidor: {{ stats.routines }} rutinas · {{ stats.sessions }} entrenamientos · {{ stats.totalMinutes }} min</p>
   }
   ```

**Qué explicar:** `ionViewWillEnter` se ejecuta cada vez que se entra a la pestaña, así el dato se actualiza; si el servidor está apagado, la línea simplemente no aparece y el resto de la pantalla sigue funcionando con los datos locales.

## Ejercicio 2: modificar `GET /api/routines` para filtrar por grupo muscular

**Objetivo:** cambiar un endpoint existente sin romper a la app.

En `server/src/routes/routines.js`, dentro de `routinesRouter.get('/', ...)`, cambiar la última línea:

```js
let routines = ids.map((r) => findRoutine(r.id));
if (req.query.muscleGroup) routines = routines.filter((r) => r.muscleGroup === req.query.muscleGroup);
res.json(routines);
```

Probar: `http://localhost:3000/api/routines?muscleGroup=Pierna` → solo "Pierna A".

**Qué explicar:** el parámetro es opcional, así que la app (que no lo manda) sigue recibiendo todas las rutinas. Es un cambio compatible.

## Ejercicio 3: agregar `GET /api/routines/:id/sessions` y mostrarlo en el detalle

**Objetivo:** un endpoint que relaciona dos tablas y su consumo en otra vista.

1. En `server/src/routes/routines.js`:
   ```js
   // GET /api/routines/:id/sessions
   routinesRouter.get('/:id/sessions', (req, res) => {
     const id = parseId(req.params.id);
     if (!findRoutine(id)) throw notFound('La rutina');
     const sessions = db
       .prepare('SELECT id, date, duration_min AS durationMin FROM workout_sessions WHERE routine_id = ? ORDER BY date DESC')
       .all(id);
     res.json(sessions);
   });
   ```
   Probar con `/api/routines/1/sessions` (lista) y `/api/routines/999/sessions` (404 con el formato de error).
2. En `gym-api.service.ts`:
   ```ts
   // GET /api/routines/:id/sessions
   getRoutineSessions(id: number): Promise<{ id: number; date: string; durationMin: number }[]> {
     return this.send(this.http.get<{ id: number; date: string; durationMin: number }[]>(`${this.base}/routines/${id}/sessions`));
   }
   ```
3. En `routine-detail.page.ts` (agregar `signal`, `GymApiService` y `DatePipe` en `imports` del componente):
   ```ts
   private api = inject(GymApiService);
   history = signal<{ id: number; date: string; durationMin: number }[] | null>(null);

   async ionViewWillEnter(): Promise<void> {
     if (this.id < 0) return; // rutina aún no enviada al servidor
     try {
       this.history.set(await this.api.getRoutineSessions(this.id));
     } catch {
       this.history.set(null);
     }
   }
   ```
4. En `routine-detail.page.html`, antes de "Ejercicios":
   ```html
   @if (history(); as h) {
     <p class="muted">Historial en el servidor: {{ h.length }} entrenamientos
       @if (h[0]; as last) { · último {{ last.date | date: 'd MMM' }} }
     </p>
   }
   ```

**Qué explicar:** las rutinas creadas sin conexión tienen id negativo (temporal), por eso no se consulta al servidor hasta que se sincronizan.

## Ejercicio 4: agregar una regla de contexto (R4)

**Objetivo:** cambiar el comportamiento según el contexto sin tocar la interfaz.

En `src/app/core/context/rules.ts`, agregar `'R4'` al tipo `RuleId` y una entrada al final de `RULES`:

```ts
export type RuleId = 'R1' | 'R2' | 'R3' | 'R4';

// ...dentro de RULES, después de R3:
{
  id: 'R4',
  name: 'Fuera y sin conexión',
  condition: 'Fuera del gimnasio Y sin conexión',
  effect: 'Se avisa que los cambios se enviarán al recuperar la conexión.',
  applies: (ctx) => ctx.inGym === false && !ctx.online,
},
```

La pestaña Gym → Contexto recorre `RULES`, así que R4 aparece sola. Para demostrarla, agregar una prueba en `rules.test.ts` y correr `npm run test:unit` (pasan 19):

```ts
it('R4: fuera del gimnasio y sin conexión', () => {
  assert.deepEqual(decide({ ...base, online: false }).active, ['R4']);
});
```

**Cambios rápidos que también pueden pedir:**

| Cambio | Dónde |
| --- | --- |
| Radio del gimnasio (150 m) | `GYM_RADIUS_M` en `location.service.ts` |
| Umbral de batería (20 %) | `LOW_BATTERY` en `rules.ts` (actualizar la prueba del 20 % exacto) |
| Sensibilidad del contador | En `motion.service.ts`, `new RepCounter()` acepta `(umbralAlto, umbralBajo, msMínimos)`; por defecto `(3, 1.2, 500)` |
| Que R1 no pida conexión | Quitar `&& ctx.online` en R1 (y la prueba de E2 dejará de pasar: explicar por qué) |

## Si piden otra cosa

| Petición del profesor | Dónde tocar |
| --- | --- |
| Agregar un campo a la rutina | `db.js` (columna), `routines.js` (`findRoutine`, `validate`, INSERT/UPDATE), `routine.model.ts`, formulario |
| Cambiar una validación | Función `validate` en `routines.js` o el `POST` de `sessions.js`; y la misma regla en `RoutineService` |
| Agregar `DELETE` o `PATCH` a entrenamientos | `sessions.js` + método en `GymApiService` (ya existe `deleteSession`) |
| Cambiar la URL o el tiempo de espera | `src/environments/environment.ts` |
| Mostrar que el servidor está caído | Detener `npm run api`: el indicador cambia a "Servidor no disponible" y los cambios quedan pendientes |

## Preguntas probables

- **¿Por qué la app no se rompe sin servidor?** Porque lee y escribe primero en Preferences; la API se usa en segundo plano a través de la cola de pendientes.
- **¿Qué pasa si creo y renombro una rutina sin conexión?** `OutboxService` junta ambos cambios y al reconectar envía un solo `POST` con el nombre nuevo.
- **¿Por qué `10.0.2.2`?** En el emulador de Android esa IP apunta a la PC; `localhost` sería el propio emulador.
- **¿Diferencia entre PUT y PATCH?** PUT reemplaza la rutina completa (formulario de edición); PATCH cambia solo los campos enviados (renombrar).
- **¿Por qué 201 y 204?** 201 indica que se creó un recurso (POST); 204 que se eliminó y no hay contenido que devolver (DELETE).
