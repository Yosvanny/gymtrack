# Bitácora de uso de IA

Herramienta utilizada: Claude (Anthropic), en conversación dentro del proyecto "App móvil".

Las capturas de cada conversación están en `docs/evidencias/prompts/`.

---

## Sección 1: Creación del proyecto Ionic asistido por IA

### Prompt 1: Definición y revisión del proyecto

**Fecha:** 19 de noviembre de 2026

**Prompt (resumen):** Le compartí a la IA la definición completa del proyecto: nombre (GymTrack), objetivo, tecnologías (Ionic, Angular, TypeScript, Git), las tres vistas planeadas (Inicio, Mis rutinas, Detalle de rutina), la estructura de carpetas, un primer modelo de datos con `User`, `Routine` y `Exercise`, y le pedí: *"quiero aterrizar la idea, cómo ves la idea, ya que este es un proyecto de desarrollo de una app móvil de una materia de la universidad"*. También adjunté cuatro capturas de apps de gimnasio como referencia de diseño.

**Respuesta de la IA:** Validó el alcance y señaló tres problemas en el modelo de datos, además de proponer un calendario por semanas.

| Propuesta de la IA | Decisión | Motivo |
| --- | --- | --- |
| Separar `Exercise` (catálogo) de `RoutineExercise` (series, repeticiones, peso) | **Aceptado** | En mi modelo original, si "Sentadilla" aparecía en dos rutinas con distinto peso había que duplicarla. |
| Agregar la entidad `WorkoutSession` para registrar entrenamientos | **Aceptado** | El objetivo de la app es registrar entrenamientos y el modelo no tenía dónde guardarlos. |
| Cambiar `duration` por `durationMin` y `muscleGroup` de `string` a un tipo cerrado (`MuscleGroup`) | **Aceptado** | Evita valores inválidos y deja clara la unidad. |
| Quitar la relación usuario → rutinas (`userId`) mientras no haya login | **Aceptado** | Con un solo usuario simulado esa relación no aporta nada todavía. |
| Usar tema oscuro con un solo color de acento e iconos en lugar de fotos | **Aceptado** | Elegí el lima de la primera referencia. |
| Cuarta vista "Entrenamiento en curso" | **Pospuesto** | Se implementa junto con el registro de entrenamientos (secciones 2 y 3). |

### Prompt 2: Generación del proyecto base

**Fecha:** 1 de diciembre de 2026

**Prompt:** *"Empieza con la sección 1"*, después de pasarle a la IA los requisitos de la sección: proyecto Ionic + Angular funcionando, repositorio Git, al menos tres páginas, modelo inicial de datos, capturas, README, evidencia de prompts y explicación del código aceptado, modificado o descartado.

**Respuesta de la IA:** Generó el proyecto completo: configuración de Ionic, rutas con tabs, los modelos, datos simulados, `RoutineService`, las tres páginas, una tarjeta reutilizable de rutina, el tema oscuro y este README.

| Código generado | Decisión | Detalle |
| --- | --- | --- |
| Modelos en `core/models` y datos simulados en `core/data/mock-data.ts` | **Aceptado** | 13 ejercicios, 3 rutinas y 4 entrenamientos de ejemplo. |
| `RoutineService` como único acceso a los datos | **Aceptado** | Las páginas no leen los datos simulados directamente; en la sección 3 solo cambia el servicio. |
| Rutas con tabs (`/tabs/home`, `/tabs/routines`, `/tabs/routines/:id`) | **Aceptado** | El detalle queda dentro del tab de Rutinas y conserva la barra inferior. |
| Creación con `ionic start gymtrack tabs` | **Descartado** | La descarga de la plantilla falló (`TAR_BAD_ARCHIVE`). Se creó con Angular CLI y se agregó `@ionic/angular` manualmente; el resultado es la misma estructura. |
| Imports desde `@ionic/angular/standalone` | **Modificado** | Daba error de compilación: en Ionic 9 los componentes standalone se importan desde `@ionic/angular`. |
| Botón "Ver rutina" con `color="dark"` | **Modificado** | Con la paleta oscura de Ionic el color `dark` se ve blanco; se cambió por un botón negro con estilos propios. |
| Fechas con el pipe `date` | **Modificado** | Salían en inglés ("Mon 30 Nov"); se registró el idioma `es-MX` en `app.config.ts`. |
| Cuatro recuadros de resumen en el detalle (duración, ejercicios, series, nivel) | **Modificado** | La palabra "Principiante" no cabía; el nivel pasó a una etiqueta bajo el título. |
| Botón "Comenzar entrenamiento" funcional | **Pospuesto** | Por ahora muestra un aviso; el registro real llega en las secciones 2 y 3. |

### Prompt 3: Error al subir el repositorio

**Fecha:** 1 de diciembre de 2026

**Prompt:** Compartí la salida de la terminal al intentar subir el proyecto:

```
$ git push -u origin main
remote: Repository not found.
fatal: repository 'https://github.com/yosvanny/gymtrack.git/' not found

$ git remote add origin https://github.com/Yosvanny/gymtrack.git
error: remote origin already exists.
```

**Respuesta de la IA:** Explicó que `git push` no crea el repositorio y que `origin` ya existía, así que debía corregirse con `git remote set-url` en lugar de volver a agregarlo. Como segunda causa posible señaló credenciales guardadas de otra cuenta.

| Propuesta | Decisión | Motivo |
| --- | --- | --- |
| Crear el repositorio en GitHub antes de hacer push | **Aceptado** | El repositorio no existía todavía. |
| Corregir el remoto con `git remote set-url origin ...` | **Aceptado** | Resolvió el error "Repository not found". |

---

## Sección 2: Modelado y objetos de acceso a datos

### Prompt 1: Implementación de servicios y CRUD

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> SECCIÓN 2: Modelado y objetos de acceso a datos. Diseñar las entidades que utilizará la aplicación e implementar una capa de acceso a datos utilizando servicios de Angular/Ionic. Entregarán: Modelo de datos. Interfaces TypeScript. Servicios para acceso a datos. Operaciones CRUD básicas. Código fuente actualizado en Git. Diagrama sencillo de clases o entidades. Documento breve explicando cómo se utilizó IA para generar o revisar el modelo.
>
> Empezamos la sección 2.

**Respuesta de la IA:** Dividió el acceso a datos en tres servicios, implementó el CRUD de rutinas con validaciones, agregó una página de formulario para crear y editar, botones de editar y eliminar (con confirmación) en el detalle, y probó el flujo completo en el navegador.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Separar el acceso a datos en `RoutineService`, `ExerciseService` y `WorkoutService` | **Aceptado** | Cada servicio tiene una sola responsabilidad; antes todo estaba en `RoutineService`. |
| Guardar las rutinas en un `signal` | **Aceptado** | Las páginas se actualizan solas después de crear, editar o eliminar. |
| Validaciones dentro de `RoutineService` | **Aceptado** | Los datos inválidos no entran aunque una página olvide validar. |
| Tipo `RoutineData` (`Omit<Routine, 'id'>`) | **Aceptado** | Al crear, el id lo asigna el servicio, no la página. |
| Una sola página de formulario para crear y editar | **Aceptado** | Evita duplicar el formulario; se distingue por la ruta. |
| Valores numéricos del formulario | **Modificado** | `ion-input` devuelve texto; se agregó la conversión con `Number()` antes de guardar. |
| `getTodayRoutine()` dentro del servicio | **Modificado** | Se movió a un `computed` en la página de Inicio porque es lógica de presentación. |
| Método `add()` en `WorkoutService` | **Descartado** | No se usa todavía; se implementa con el registro de entrenamientos en la sección 3. |

### Revisión del modelo con IA

El modelo de datos se revisó con IA desde la sección 1 (prompt 1). Esa revisión detectó que `Exercise` mezclaba los datos del catálogo con la configuración de cada rutina; separarlo en `Exercise` y `RoutineExercise` es lo que permite que el CRUD edite las series, repeticiones y peso de una rutina sin modificar el catálogo.

---

## Sección 3: Persistencia local en Ionic

### Prompt 1: Implementación de la persistencia

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> SECCIÓN 3: Persistencia local en Ionic. Agregar persistencia para evitar que la información desaparezca al cerrar la aplicación. Puede utilizarse, según el proyecto: Ionic Storage, Preferences, SQLite, almacenamiento de archivos o alguna tecnología equivalente aprobada. Entregarán: Aplicación funcional. Alta, consulta, modificación y eliminación de información persistente. Video corto demostrando que los datos permanecen después de cerrar/reabrir la aplicación. Código en repositorio. Prompts relevantes utilizados durante la implementación.
>
> Sección 3.

**Respuesta de la IA:** Eligió Capacitor Preferences, creó `StorageService`, hizo que `RoutineService` y `WorkoutService` carguen los datos al abrir la app y guarden después de cada cambio, y agregó la vista "Entrenamiento en curso" para registrar entrenamientos. Probó en el navegador que los datos siguen después de recargar y de abrir una pestaña nueva.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Capacitor Preferences en lugar de Ionic Storage o SQLite | **Aceptado** | Los datos son pocos y con forma de listas; Preferences no necesita configuración extra y funciona igual en navegador y Android. SQLite sería excesivo para este volumen. |
| `StorageService` como única clase que toca el almacenamiento | **Aceptado** | Si después se cambia a SQLite, solo cambia este servicio. |
| Cargar los datos con `provideAppInitializer` | **Aceptado** | Evita que una página se muestre vacía mientras se leen los datos. |
| Guardar las rutinas de ejemplo la primera vez | **Aceptado** | La app no arranca vacía, pero después ya solo usa lo guardado. |
| Métodos `create`, `update` y `delete` síncronos | **Modificado** | Pasaron a `async` porque guardar en almacenamiento es asíncrono; el formulario y el detalle ahora usan `await`. |
| Método `add()` en `WorkoutService` (descartado en la sección 2) | **Aceptado** | Ahora sí se usa: guarda el entrenamiento al terminarlo. |
| Método `delete()` para entrenamientos | **Descartado** | No hay ninguna pantalla que lo use todavía. |
| Vista "Entrenamiento en curso" | **Aceptado** | Cumple el objetivo de registrar entrenamientos y permite demostrar la persistencia en el video. |

---

## Sección 4: Aplicación offline y recuperación de fallos

### Prompt 1: Implementación del modo sin conexión

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> SECCIÓN 4: Aplicación offline y recuperación de fallos. Implementar una estrategia básica para que la aplicación pueda reaccionar ante problemas de conexión o fallos en el acceso a los datos. Entregarán: Detección de estado de conexión. Manejo de errores. Mensajes adecuados al usuario. Estrategia de caché o almacenamiento temporal. Prueba de funcionamiento sin conexión. Bitácora con al menos tres problemas encontrados y cómo fueron solucionados con o sin ayuda de IA.
>
> Sección 4.

**Respuesta de la IA:** Propuso que el catálogo de ejercicios se descargue de un JSON publicado en el repositorio y se guarde en caché, agregó `NetworkService` con Capacitor Network, el aviso de "Sin conexión", la recuperación de errores al guardar y un manejador global de errores. Probó la app sin conexión, con el servidor respondiendo error 500 y con el almacenamiento fallando.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Catálogo de ejercicios remoto (JSON en GitHub) con caché | **Aceptado** | Sin algo que venga de internet, la parte offline no tendría nada que demostrar. |
| Mostrar primero la caché y actualizar en segundo plano | **Aceptado** | La app abre al instante aunque la red esté lenta. |
| Límite de 6 segundos para la descarga | **Aceptado** | Con una conexión mala la app no se queda esperando. |
| Revertir el cambio en pantalla si falla el guardado | **Aceptado** | Lo que se ve siempre coincide con lo guardado. |
| `GlobalErrorHandler` | **Aceptado** | Ningún error deja la app sin respuesta ni sin mensaje. |
| Aviso de "Sin conexión" abajo, sobre la barra de pestañas | **Modificado** | Tapaba el botón "Crear rutina"; se movió arriba con `pointer-events: none` (problema 5 de la bitácora). |
| Selector de ejercicios con el botón "Cancel" | **Modificado** | Se agregó `cancelText="Cancelar"`. |

---

## Sección 6: Versión 1.0

### Prompt 1: Preparación de la versión 1.0

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> Ahora la sección que sigue, la 6.

(Requisitos de la sección: proyecto Ionic funcional, navegación, modelo de datos, CRUD, persistencia, manejo de errores, operación offline básica, repositorio Git, APK o ejecución demostrable, video de máximo 5 minutos, README.md y bitácora de desarrollo asistido por IA.)

**Respuesta de la IA:** Agregó la plataforma Android con Capacitor, subió la versión a 1.0.0, actualizó el README con los pasos para generar el APK y escribió el CHANGELOG.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Agregar la plataforma Android con `cap add android` | **Aceptado** | Es lo que permite generar el APK. |
| Generar el APK en la nube | **Descartado** | El entorno de la IA no tiene acceso a las descargas del SDK de Android ni de Gradle; el APK se genera con Android Studio en la computadora del alumno. |
| Requisito de Node 22.22 en el README | **Modificado** | Al agregar Android se encontró que la CLI de Capacitor 9 exige Node 24; se actualizó el requisito. |
| Script `npm run build:android` | **Aceptado** | Junta en un comando la compilación y la sincronización con Android. |

---

# Unidad II: Arquitectura cliente-servidor

## Subsección 1: Diseño de arquitectura cliente-servidor

### Prompt 1: Diseño de la arquitectura

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> Ahora empezaremos con esta sección "Arquitectura Cliente-Servidor en los móviles" que se divide en varias subsecciones [...] 1.- Diseño de arquitectura cliente-servidor. Convertir la aplicación de la Unidad I en un cliente móvil conectado a un servicio web. Entregarán: Diagrama Cliente → API → Base de datos. Lista de endpoints requeridos. Métodos HTTP utilizados. Modelo JSON de intercambio de información. Servicio Angular preparado para consumir la API. Explicación de la arquitectura propuesta. Evidencia de uso de IA para analizar o mejorar la arquitectura.

**Respuesta de la IA:** Comparó opciones de backend, propuso Node.js + Express con SQLite, diseñó los endpoints, el formato JSON y de errores, las tablas de la base de datos, y creó `GymApiService` y `ApiError` en la app.

**Análisis de alternativas hecho con IA:**

| Opción | Ventajas | Desventajas | Decisión |
| --- | --- | --- | --- |
| Node.js + Express + SQLite | Mismo lenguaje que la app; la base de datos es un archivo y SQLite ya viene en Node 24; fácil de modificar en el examen | Para producción real se cambiaría a una base de datos de servidor | **Elegida** |
| PHP + MySQL (XAMPP) | Ya lo usé en otros proyectos | Hay que tener XAMPP corriendo y otro lenguaje en el proyecto | Descartada |
| Firebase / Supabase | No hay que programar servidor | No hay endpoints propios que mostrar ni modificar en el examen | Descartada |
| json-server | Muy rápido de montar | No permite validaciones ni reglas propias | Descartada |

**Mejoras a la arquitectura que salieron del análisis:**

| Propuesta | Decisión | Motivo |
| --- | --- | --- |
| Campo `updatedAt` en rutinas y entrenamientos y filtro `?updatedSince=` | **Aceptado** | Permite que la sincronización (subsección 3) pida solo lo que cambió. |
| Formato de error único `{ error: { code, message } }` | **Aceptado** | La app muestra el mensaje del servidor sin casos especiales. |
| PUT para guardar el formulario y PATCH para cambios sueltos | **Aceptado** | Cada método se usa para lo que está pensado. |
| Tabla `routine_exercises` en lugar de guardar los ejercicios como texto JSON | **Aceptado** | Mantiene la relación con `exercises` y permite consultarla con SQL. |
| Límite de 8 segundos por petición y `ApiError.isConnectionProblem` | **Aceptado** | Distinguir "sin conexión" de "error del servidor" es la base de la sincronización. |
| Autenticación con usuario y contraseña | **Descartado por ahora** | La app tiene un solo usuario; no está en los requisitos de la unidad. |

### Video de bienvenida en Inicio

**Prompt:** "En la pantalla de inicio pondrás un video de un meme, en este caso me dirás dónde y cómo agregarlo, solo que esté en el inicio unos segundos y se quite."

| Propuesta | Decisión | Motivo |
| --- | --- | --- |
| Componente `IntroVideoComponent` que se quita solo a los 5 segundos o al tocarlo | **Aceptado** | Cumple lo pedido sin estorbar el uso de la app. |
| Mostrarlo solo una vez por apertura de la app | **Aceptado** | Si saliera cada vez que se regresa a Inicio, sería molesto. |
| Si el navegador bloquea el sonido, reproducir sin sonido | **Aceptado** | Los navegadores no dejan reproducir con sonido sin un toque previo. |

## Subsección 2: Consumo de API REST desde Ionic

### Prompt 1: Construir la API y conectar la app

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> 2.- Consumo de API REST desde Ionic. Conectar la aplicación Ionic con una API REST. Entregarán: Petición GET. Petición POST. PUT/PATCH. DELETE. Servicios Angular. Manejo de respuestas y errores. Loading durante las solicitudes. Capturas o video del funcionamiento. Código subido a Git.
>
> Ahora la 2.

**Respuesta de la IA:** Construyó la API en `server/` con los endpoints diseñados en la subsección 1, la probó con curl (respuestas 200, 201, 204, 400 y 404), conectó los servicios de la app a `GymApiService`, agregó "Cargando…" y mensajes en cada operación y probó el flujo completo en el navegador, incluido el caso con el servidor apagado.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| API en JavaScript (no TypeScript) dentro de `server/` | **Aceptado** | Se ejecuta con `node` sin paso de compilación; más rápido de modificar en el examen. |
| SQLite con `node:sqlite` en lugar de `better-sqlite3` | **Aceptado** | No requiere compilar módulos nativos en Windows. |
| La API como fuente de verdad y Preferences como caché | **Aceptado** | La app abre con datos aunque la API tarde o no responda. |
| Quitar la lógica de "revertir si falla el guardado" de la sección 4 | **Modificado** | Ahora la operación solo se aplica en pantalla cuando la API responde bien, así que no hay nada que revertir. La cola sin conexión llega en la subsección 3. |
| PATCH al tocar el nombre de la rutina | **Aceptado** | Un caso real de "cambiar un solo campo" que justifica PATCH frente a PUT. |
| `UiFeedbackService` para el "Cargando…" y los mensajes | **Aceptado** | Evita repetir el mismo código en cada página. |
| Variable `DELAY_MS` en el servidor | **Aceptado** | Permite ver las pantallas de carga en capturas y en el video. |
| `androidScheme: 'http'` y `cleartext: true` en Capacitor | **Aceptado** | Android bloquea peticiones `http://` desde una app servida por `https://`; solo para desarrollo. |
| Catálogo de ejercicios desde GitHub (sección 4) | **Modificado** | Ahora se pide a `GET /api/exercises`; se conserva la misma caché. |

## Subsección 3: Sincronización local-remota

### Prompt 1: Sincronización

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> 3.- Sincronización local-remota. Integrar los conocimientos de las unidades I y II para mantener información local y remota. Entregarán: Persistencia local. Consulta remota. Sincronización de información. Manejo de pérdida de Internet. Recuperación de conexión. Identificación visual de estado offline/online. Diagrama del proceso de sincronización.
>
> Ahora lo que sigue, que es la parte 3.

**Respuesta de la IA:** Propuso un modelo "primero local" con cola de pendientes (outbox), implementó `OutboxService` y `SyncService`, el indicador de estado y la etiqueta "Pendiente", y lo probó sin conexión, al reconectar y con el servidor caído, revisando la base de datos del servidor después de cada caso.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Aplicar cada cambio primero en el teléfono y después enviarlo (outbox) | **Aceptado** | La app funciona igual con o sin conexión. |
| Juntar en la cola los cambios de la misma rutina | **Aceptado** | Crear y renombrar sin conexión llega como un solo POST; crear y eliminar sin conexión no llega al servidor. |
| Ids temporales negativos que se cambian por el id del servidor | **Aceptado** | Permite abrir y editar una rutina creada sin conexión. |
| Descarga completa (GET) en lugar de `?updatedSince=` | **Modificado** | `updatedSince` no informa rutinas eliminadas en el servidor; con pocos datos, la descarga completa es más simple y correcta. El filtro sigue disponible en la API. |
| Política "el último cambio gana" ante conflictos | **Aceptado** | Hay un solo usuario; no se justifica resolver conflictos por campo. |
| Descartar cambios que el servidor rechaza (400/404) | **Aceptado** | Un cambio inválido no debe bloquear el resto de la cola. |
| Reintento automático cada 30 s si quedan pendientes | **Aceptado** | Cubre el caso de "hay internet pero el servidor está caído", que no dispara el evento de reconexión. |
| `refresh()` en `RoutineService` y `WorkoutService` (subsección 2) | **Descartado** | La descarga ahora la hace `SyncService` para respetar los pendientes. |

## Subsección 4: Multimedia e integración gráfica

### Prompt 1: Elemento multimedia

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> 4.- Multi e integración gráfica. Agregar a la aplicación un elemento multimedia o una interacción gráfica relacionada con su proyecto. Ejemplos: cámara, fotografías, galería, audio, archivos, animaciones, gráficos, componentes visuales interactivos. Entregarán: Funcionalidad integrada en la aplicación. Interfaz Ionic responsiva. Evidencia en dispositivo/emulador. Código fuente. Video corto. Registro del proceso seguido con IA.
>
> Ahora la que sigue, la 4.

**Proceso seguido con la IA:**

1. La IA propuso fotos de progreso (cámara + galería) con un comparador antes/después, porque es lo que más se relaciona con una app de gimnasio y cubre multimedia e interacción gráfica a la vez.
2. Al instalar `@capacitor/camera@9` revisó sus definiciones y encontró que `getPhoto` está marcado como obsoleto; usó la API nueva (`takePhoto` y `chooseFromGallery`).
3. Revisó la documentación del plugin para Android: no requiere permisos porque usa el selector de fotos del sistema.
4. Probó el flujo en el navegador con imágenes de prueba (siluetas, sin fotos de personas), en tamaño de teléfono y de tablet. Encontró dos errores visuales y los corrigió.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Fotos de progreso con cámara y galería | **Aceptado** | Relacionado directamente con el objetivo de la app. |
| Comparador antes/después arrastrable | **Aceptado** | Cubre la parte de "componente visual interactivo". |
| `Camera.getPhoto` | **Descartado** | Está obsoleto en Camera 9; se usaron `takePhoto` y `chooseFromGallery`. |
| Copiar la imagen a la carpeta de la app con Filesystem | **Aceptado** | La foto no se pierde si el usuario la borra de su galería. |
| Subir las fotos al servidor | **Descartado** | No lo pide la subsección y las fotos de progreso son privadas; se puede agregar después. |
| Estilo `.empty ion-icon` del estado vacío | **Modificado** | También afectaba al ícono del botón (quedaba lima sobre lima); se cambió a `.empty > ion-icon`. |
| Selectores Antes/Después con fecha y nota completas | **Modificado** | Se salían de la pantalla en teléfono; ahora muestran solo la nota (o la fecha) y se recortan. |

## Subsección 5: Examen-proyecto, versión 2.0

### Prompt 1: Cierre de la versión 2.0

**Fecha:** 1 de diciembre de 2026

**Prompt:**

> 5.- Examen-proyecto unidad II: Connected Ionic App, versión 2.0. […] Entregables: lo de la unidad I, arquitectura cliente-servidor, API REST, CRUD remoto, persistencia local, sincronización, manejo de errores de red, elemento multimedia, interfaz funcional, repositorio, APK o demo, documentación de endpoints y bitácora de IA. En el examen se hace demo y defensa del código modificando o agregando un endpoint o consumo en vivo.
>
> Hay que hacer lo último, la 5.

**Proceso seguido con la IA:**

1. La IA revisó el repositorio: los commits de las subsecciones 3 y 4 estaban subidos y quedaban sin subir los archivos de Android que genera `cap sync` al registrar la cámara y Filesystem. Se revisaron y se incluyeron en la versión.
2. Comparó cada entregable con el proyecto. Todo estaba implementado; lo que faltaba era documentación al día (el README todavía describía la versión 1.0) y preparación para la defensa.
3. Propuso tres ejercicios de práctica para la parte en vivo, los implementó en una copia aparte, los probó con `curl` y en la app, y después los quitó para que se hagan durante el examen.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Versión 2.0.0 en `package.json`, la API y Android (`versionCode 2`) | **Aceptado** | Identifica la entrega del examen. |
| Reescribir el README con la tabla de requisitos | **Aceptado** | El README anterior hablaba del catálogo en GitHub y de datos simulados, que ya no aplica. |
| Sección "Probar los endpoints" con `curl` en `docs/api.md` | **Modificado** | Se agregó la nota de usar Git Bash, porque en PowerShell se pierden las comillas del JSON. |
| Guía de defensa con tres ejercicios (`/api/stats`, filtro por grupo muscular, historial por rutina) | **Aceptado** | Cubre agregar un endpoint, modificar uno existente y consumirlos en dos vistas distintas. |
| Dejar los ejercicios ya implementados en el código | **Descartado** | En el examen hay que hacerlos en vivo; quedan como práctica en `docs/guia-defensa.md`. |
| Mostrar en la app el error cuando el servidor rechaza un cambio pendiente | **Descartado** | La app valida lo mismo antes de guardar, así que casi no ocurre; se documentó como registro en consola. |


# Unidad III: Context-Aware Ionic App

**Fecha:** 1 de diciembre de 2026

Las cinco secciones de la unidad se pidieron en un solo mensaje. Inicio del prompt:

> Ahora falta lo último, que es lo siguiente: Última sección: 1.- Geolocalización con Capacitor. Incorporar geolocalización real a la aplicación. […] 2.- Sensores del dispositivo. Investigar e implementar al menos un sensor o capacidad física disponible desde Capacitor/web APIs. […] 3.- Aplicación dependiente del contexto. Crear reglas para que el comportamiento de la aplicación cambie dependiendo del contexto. […] 4.- Integración, pruebas y auditoría del código generado por IA. […] 5.- Examen-proyecto Unidad III / proyecto final. Entrega final: Context-Aware Ionic App. […]
>
> El examen final se realizará en una expo explicando la app primero, cómo funciona, qué hace, etc., y al último la funcionalidad de la arquitectura y todo lo del backend. En este caso realizaré un video explicando, pero me generarás una guía para poder explicarlo.

## Sección 1: Geolocalización

**Proceso:** la IA revisó la API de `@capacitor/geolocation@9` en el paquete instalado (`definitions.d.ts`, `README.md`, `web.js`) antes de programar. Encontró que en el navegador `requestPermissions` no está implementado y que Android 12+ permite elegir ubicación aproximada.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Pestaña Gym con "mi gimnasio" y distancia | **Aceptado** | Funcionalidad por ubicación relacionada con la app. |
| Pedir el permiso al abrir la app | **Descartado** | Se pide al tocar el botón, para que se entienda para qué es. |
| `requestPermissions` también en el navegador | **Descartado** | No está implementado en web y lanza un error. |
| Aceptar solo ubicación precisa | **Modificado** | Android 12+ permite elegir aproximada; también se acepta. |
| Mostrar cualquier error de `watchPosition` | **Modificado** | Daba avisos falsos; los errores pasajeros se ignoran si hay ubicación. |
| Seguir la ubicación siempre | **Modificado** | Se pausa en segundo plano para ahorrar batería. |

## Sección 2: Sensores

**Proceso:** la IA investigó `@capacitor/motion@9` (en web solo escucha `devicemotion`), `@capacitor/device` (batería) y `@capacitor/haptics`. Validación: pruebas unitarias del contador, eventos simulados en el navegador y prueba sin sensor.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| Acelerómetro con contador de repeticiones | **Aceptado** | Uso real en el gimnasio. |
| Usar la magnitud total en lugar de un eje | **Aceptado** | Funciona sin importar cómo se sostenga el teléfono. |
| Pedir permiso de movimiento solo en iOS | **Modificado** | Chrome 158 también lo pide; en Android no se llama para evitar un rechazo sin diálogo. |
| `void this.stop(); this.status.set('unavailable')` | **Modificado** | Error de orden asíncrono; ahora `this.stop('unavailable')`. |

## Sección 3: Contexto

**Proceso:** la IA propuso usar variables que la app ya medía (conexión) o que venían de la sección 1 (ubicación), y agregar la batería; escribir las reglas como funciones puras en `rules.ts`; y cuidar el estado "sin datos". Ver la sección 6 del documento U3_3.

| Propuesta o código | Decisión | Motivo |
| --- | --- | --- |
| R1 asistencia (gimnasio + conexión) | **Aceptado** | Es el ejemplo de la consigna. |
| R2 modo gimnasio y R3 ahorro de batería | **Aceptado** | Efectos visibles y verificables. |
| Guardar la asistencia en la cola de pendientes | **Descartado** | La asistencia debe registrarse en el momento; la fecha la pone el servidor. |
| Reglas dentro de los componentes | **Descartado** | Separadas en `rules.ts` para probarlas y mostrarlas en pantalla. |

## Sección 4: Integración y auditoría

Ver [auditoria.md](auditoria.md): 42 pruebas, 6 errores encontrados y corregidos, y el ejemplo de código incorrecto de la IA.

## Sección 5: Versión 3.0

**Proceso:** se subió la versión a 3.0.0, se reescribió el README como documento técnico, se agregó el diagrama de arquitectura v3 y se preparó la guía de exposición para el video.
