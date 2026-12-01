# API de GymTrack

API REST de la app GymTrack: Node.js + Express con base de datos SQLite (`node:sqlite`, incluido en Node 24).

## Ejecutar

Requisito: Node.js 24 o superior.

```bash
cd server
npm install
npm start          # o "npm run dev" para que se reinicie al guardar cambios
```

La API queda en `http://localhost:3000/api`. La primera vez se crea `gymtrack.db` con datos de ejemplo.

| Comando | Qué hace |
| --- | --- |
| `npm start` | Inicia la API |
| `npm run dev` | Inicia la API y la reinicia al guardar cambios |
| `npm run reset-db` | Borra los datos y vuelve a cargar los de ejemplo |
| `DELAY_MS=1500 npm start` | Simula una red lenta (en PowerShell: `$env:DELAY_MS=1500; npm start`) |

## Conectar desde el teléfono

1. La PC y el teléfono deben estar en la misma red Wi-Fi.
2. Busca la IP de la PC con `ipconfig` (por ejemplo `192.168.1.70`).
3. En `src/environments/environment.ts` cambia `nativeApiUrl` a `http://192.168.1.70:3000/api`.
4. Si Windows pregunta, permite que Node.js acepte conexiones en redes privadas.

Para el emulador de Android no hay que cambiar nada: `10.0.2.2` apunta a la PC.

## Estructura

```
server/src/
├── index.js            Express, CORS, registro de peticiones y manejo de errores
├── db.js               Conexión a SQLite, creación de tablas y datos de ejemplo
├── seed.js             Datos de ejemplo
├── errors.js           HttpError, notFound, invalid, parseId
└── routes/
    ├── exercises.js    GET /api/exercises
    ├── routines.js     GET, POST, PUT, PATCH, DELETE /api/routines
    └── sessions.js     GET, POST, DELETE /api/sessions
```

La documentación de cada endpoint está en [../docs/api.md](../docs/api.md).

## Agregar un endpoint

1. Crea o abre el archivo en `src/routes/`.
2. Agrega la ruta, por ejemplo:
   ```js
   // GET /api/routines/:id/exercises/count
   routinesRouter.get('/:id/exercises/count', (req, res) => {
     const { total } = db
       .prepare('SELECT COUNT(*) AS total FROM routine_exercises WHERE routine_id = ?')
       .get(parseId(req.params.id));
     res.json({ total });
   });
   ```
3. Si es un archivo nuevo, regístralo en `src/index.js` con `app.use('/api/...', router)`.
4. En la app, agrega el método correspondiente en `src/app/core/api/gym-api.service.ts`.
