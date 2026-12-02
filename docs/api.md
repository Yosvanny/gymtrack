# API REST de GymTrack

Documentación de los endpoints que consume la app móvil (Unidad II). El código está en [`server/`](../server/README.md); se inicia con `npm run api` desde la raíz del proyecto.

- **URL base:** `http://<servidor>:3000/api`
- **Formato:** JSON (`Content-Type: application/json`)
- **Fechas:** ISO 8601 en UTC (`2026-12-01T19:30:00.000Z`)

![Arquitectura cliente-servidor](diagrama-cliente-servidor.png)

| Desde | URL base |
| --- | --- |
| Navegador (`ionic serve`) | `http://localhost:3000/api` |
| Emulador de Android | `http://10.0.2.2:3000/api` |
| Teléfono en la misma red Wi-Fi | `http://<IP de la PC>:3000/api` |

## Endpoints

| Método | Endpoint | Descripción | Respuesta correcta |
| --- | --- | --- | --- |
| GET | `/api/health` | Comprueba que la API está en línea | `200` |
| GET | `/api/exercises` | Catálogo de ejercicios | `200` |
| GET | `/api/exercises/:id` | Un ejercicio | `200` / `404` |
| GET | `/api/routines` | Lista de rutinas con sus ejercicios. Acepta `?updatedSince=<fecha>` | `200` |
| GET | `/api/routines/:id` | Una rutina | `200` / `404` |
| POST | `/api/routines` | Crea una rutina | `201` / `400` |
| PUT | `/api/routines/:id` | Reemplaza una rutina completa | `200` / `400` / `404` |
| PATCH | `/api/routines/:id` | Modifica solo los campos enviados (por ejemplo el nombre) | `200` / `400` / `404` |
| DELETE | `/api/routines/:id` | Elimina una rutina | `204` / `404` |
| GET | `/api/sessions` | Entrenamientos registrados. Acepta `?updatedSince=<fecha>` | `200` |
| POST | `/api/sessions` | Registra un entrenamiento | `201` / `400` |
| DELETE | `/api/sessions/:id` | Elimina un entrenamiento | `204` / `404` |
| GET | `/api/checkins` | Últimas 20 asistencias al gimnasio | `200` |
| POST | `/api/checkins` | Registra una asistencia (regla R1: en el gimnasio y con conexión) | `201` / `400` |

## Métodos HTTP

| Método | Uso en GymTrack | ¿Idempotente? |
| --- | --- | --- |
| GET | Consultar rutinas, ejercicios y entrenamientos | Sí |
| POST | Crear una rutina o registrar un entrenamiento | No |
| PUT | Guardar una rutina editada desde el formulario (se envía completa) | Sí |
| PATCH | Cambiar un dato suelto, como el nombre o la duración | No necesariamente |
| DELETE | Eliminar una rutina o un entrenamiento | Sí |

## Modelo JSON

### Rutina (`Routine`)

Respuesta de `GET /api/routines/1`:

```json
{
  "id": 1,
  "name": "Pierna A",
  "description": "Fuerza en tren inferior con básicos de barra y trabajo en máquina.",
  "muscleGroup": "Pierna",
  "level": "Intermedio",
  "durationMin": 60,
  "exercises": [
    { "exerciseId": 1, "sets": 4, "repetitions": 8, "weight": 60, "restSec": 120 },
    { "exerciseId": 2, "sets": 3, "repetitions": 10, "weight": 50, "restSec": 90 }
  ],
  "updatedAt": "2026-12-01T19:30:00.000Z"
}
```

Cuerpo de `POST /api/routines` y `PUT /api/routines/:id` (sin `id` ni `updatedAt`, los asigna el servidor):

```json
{
  "name": "Espalda y bíceps",
  "description": "Jalón y remo con trabajo de bíceps al final.",
  "muscleGroup": "Espalda",
  "level": "Principiante",
  "durationMin": 55,
  "exercises": [
    { "exerciseId": 14, "sets": 4, "repetitions": 10, "weight": 45, "restSec": 90 },
    { "exerciseId": 16, "sets": 3, "repetitions": 12, "weight": 20, "restSec": 60 }
  ]
}
```

Cuerpo de `PATCH /api/routines/:id`:

```json
{ "name": "Espalda y bíceps B" }
```

### Ejercicio (`Exercise`)

```json
{ "id": 14, "name": "Jalón al pecho", "muscleGroup": "Espalda", "equipment": "Polea" }
```

### Entrenamiento (`WorkoutSession`)

```json
{
  "id": 5,
  "routineId": 1,
  "date": "2026-12-01T20:05:00.000Z",
  "durationMin": 58,
  "completed": true,
  "updatedAt": "2026-12-01T20:05:00.000Z"
}
```

### Asistencia (`Checkin`)

Cuerpo de `POST /api/checkins` (la fecha la pone el servidor):

```json
{ "latitude": 24.02415, "longitude": -104.66485, "distanceM": 35 }
```

Respuesta:

```json
{ "id": 1, "date": "2026-12-01T23:07:34.737Z", "latitude": 24.02415, "longitude": -104.66485, "distanceM": 35 }
```

### Errores

Todas las respuestas de error usan el mismo formato:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "La rutina necesita un nombre."
  }
}
```

| Código HTTP | `code` | Cuándo |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Faltan datos o tienen un valor inválido |
| 404 | `NOT_FOUND` | El recurso no existe |
| 500 | `SERVER_ERROR` | Error inesperado en el servidor |

Si la app no recibe respuesta (sin internet o servidor apagado), el error se maneja del lado del cliente como `NETWORK_ERROR`.

## Probar los endpoints

Con la API encendida (`npm run api`), los `GET` se pueden abrir directo en el navegador. Para los demás, usa **Git Bash** (viene con Git; en PowerShell las comillas del JSON se pierden):

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/routines/1

curl -X POST http://localhost:3000/api/routines -H "Content-Type: application/json" \
  -d '{"name":"Prueba","description":"","muscleGroup":"Core","level":"Principiante","durationMin":20,"exercises":[{"exerciseId":21,"sets":3,"repetitions":15,"weight":0,"restSec":45}]}'

# usa el "id" que devolvió el POST (4 con la base recién creada)
curl -X PATCH http://localhost:3000/api/routines/4 -H "Content-Type: application/json" -d '{"name":"Prueba B"}'
curl -X DELETE http://localhost:3000/api/routines/4 -i

curl -X POST http://localhost:3000/api/routines -H "Content-Type: application/json" -d '{}'   # 400 VALIDATION_ERROR
curl http://localhost:3000/api/routines/999                                                    # 404 NOT_FOUND
```

Cada petición aparece en la terminal de la API con su código y tiempo, por ejemplo `POST   /api/routines → 201 (4 ms)`.

Las pruebas automáticas de todos estos endpoints están en `server/test/api.test.js` (`npm run test:api`).

## Base de datos (SQLite)

![Modelo de la base de datos](diagrama-base-de-datos.png)

| Tabla | Columnas |
| --- | --- |
| `exercises` | `id`, `name`, `muscle_group`, `equipment` |
| `routines` | `id`, `name`, `description`, `muscle_group`, `level`, `duration_min`, `updated_at` |
| `routine_exercises` | `routine_id`, `position`, `exercise_id`, `sets`, `repetitions`, `weight`, `rest_sec` |
| `workout_sessions` | `id`, `routine_id`, `date`, `duration_min`, `completed`, `updated_at` |
| `checkins` | `id`, `date`, `latitude`, `longitude`, `distance_m` |

- `routine_exercises` relaciona rutinas y ejercicios (muchos a muchos) y guarda la configuración de cada ejercicio dentro de la rutina.
- Al eliminar una rutina se eliminan sus filas de `routine_exercises` (`ON DELETE CASCADE`).
- `updated_at` permite pedir solo lo que cambió (`?updatedSince=`). La app usa la descarga completa porque ese filtro no informa eliminaciones; ver la sección Sincronización del README.
