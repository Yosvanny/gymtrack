# Bitácora de problemas

Problemas reales encontrados durante el desarrollo de GymTrack y cómo se solucionaron.

| # | Fecha | Problema | Solución | ¿Con IA? |
| --- | --- | --- | --- | --- |
| 1 | 1 dic 2026 | La plantilla de `ionic start` no se descargó | Crear el proyecto con Angular CLI y agregar Ionic | Sí |
| 2 | 1 dic 2026 | Error de compilación en los imports de Ionic 9 | Importar desde `@ionic/angular` | Sí |
| 3 | 1 dic 2026 | `git push` respondía "Repository not found" | Crear el repo y corregir el remoto con `set-url` | Sí |
| 4 | 1 dic 2026 | Error 504 "Outdated Optimize Dep" al agregar el idioma español | Recargar la página después de que Vite reoptimizó | Sí |
| 5 | 1 dic 2026 | El aviso "Sin conexión" tapaba el botón "Crear rutina" | Mover el aviso arriba y hacerlo transparente a los toques | Sí |
| 6 | 1 dic 2026 | `cap add android` falló: "The Capacitor CLI requires NodeJS >=24.0.0" | Usar Node 24 para los comandos de Capacitor | Sí |
| 7 | 1 dic 2026 | El zip de la sección 3 se descomprimió en una subcarpeta y se subió duplicado al repo | Borrar la subcarpeta con `git rm -r` | Sí |
| 8 | 1 dic 2026 | La API no encontraba la base de datos en Windows | Construir la ruta con `fileURLToPath` | Sí |
| 9 | 1 dic 2026 | El ícono del botón "Agregar foto" no se veía (lima sobre lima) | Limitar el estilo a `.empty > ion-icon` | Sí |
| 10 | 1 dic 2026 | Los selectores Antes/Después se salían de la pantalla del teléfono | `min-width: 0` y mostrar solo la nota o la fecha | Sí |
| 11 | 1 dic 2026 | Prueba de distancia con un valor esperado incorrecto (750 km en vez de 764.7) | Verificar con el elipsoide WGS84 y corregir la prueba | Sí |
| 12 | 1 dic 2026 | El acelerómetro no daba datos en Chrome: también pide permiso, no solo iOS | Pedirlo en iOS y navegador; en Android no | Sí |
| 13 | 1 dic 2026 | Sin acelerómetro no aparecía el aviso | Pasar el estado final a `stop()` | Sí |
| 14 | 1 dic 2026 | Aviso de error de ubicación con coordenadas válidas en pantalla | Ignorar errores pasajeros si ya hay ubicación | Sí |
| 15 | 1 dic 2026 | El seguimiento de ubicación seguía activo en segundo plano | Detenerlo con `visibilitychange` | Sí |
| 16 | 1 dic 2026 | "Ubicación aproximada" de Android 12+ se tomaba como permiso rechazado | Aceptar `coarseLocation` | Sí |

---

## 1. La plantilla de `ionic start` no se descargó

**Síntoma:** al crear el proyecto con `ionic start gymtrack tabs --type=angular`, la descarga de la plantilla terminó con `TAR_BAD_ARCHIVE` y no se creó nada.

**Causa:** el archivo de la plantilla llegó incompleto o bloqueado por la red.

**Solución:** se creó el proyecto con Angular CLI (`ng new`), se instaló `@ionic/angular` y se configuró a mano lo que trae la plantilla: `provideIonicAngular`, `IonicRouteStrategy`, los estilos de Ionic en `global.scss`, `ionic.config.json` y `capacitor.config.ts`. El proyecto de Angular se renombró a `app` para que `ionic serve` funcione.

## 2. Error de compilación en los imports de Ionic 9

**Síntoma:** `TS2307: Cannot find module '@ionic/angular/standalone'` y `NG1010: 'imports' must be an array of components`.

**Causa:** en Ionic 7 y 8 los componentes standalone se importaban desde `@ionic/angular/standalone`. En Ionic 9 esa ruta ya no existe: los componentes standalone son la exportación principal.

**Solución:** cambiar todos los imports a `@ionic/angular`. Se confirmó revisando el campo `exports` del `package.json` del paquete.

## 3. `git push` respondía "Repository not found"

**Síntoma:**

```
remote: Repository not found.
fatal: repository 'https://github.com/yosvanny/gymtrack.git/' not found
error: remote origin already exists.
```

**Causa:** el repositorio todavía no existía en GitHub; `git push` no lo crea. Además, `origin` ya estaba configurado, por eso no se podía volver a agregar.

**Solución:** crear el repositorio en GitHub y corregir la URL con `git remote set-url origin https://github.com/Yosvanny/gymtrack.git`.

## 4. Error 504 "Outdated Optimize Dep"

**Síntoma:** después de registrar el idioma `es-MX`, el navegador mostró `504 (Outdated Optimize Dep)` y `Failed to fetch dynamically imported module`.

**Causa:** Vite (el servidor de desarrollo de Angular) detectó un import nuevo (`@angular/common/locales/es-MX`) y volvió a optimizar las dependencias mientras la página seguía usando las anteriores.

**Solución:** esperar a que termine la optimización y recargar la página. No requirió cambios en el código; si se repite, borrar la carpeta `.angular/cache`.

## 5. El aviso "Sin conexión" tapaba el botón "Crear rutina"

**Síntoma:** en la prueba sin conexión no se podía presionar "Crear rutina". La prueba automatizada reportó que el aviso interceptaba los toques.

**Causa:** el aviso estaba fijo en la parte de abajo, justo encima de la barra de pestañas, que es donde están los botones principales de cada pantalla.

**Solución:** moverlo a la parte de arriba, debajo de la barra de título, y agregar `pointer-events: none` para que nunca bloquee lo que haya debajo.

## 6. La CLI de Capacitor pedía Node 24

**Síntoma:** al ejecutar `npx cap add android` apareció `[fatal] The Capacitor CLI requires NodeJS >=24.0.0`.

**Causa:** Capacitor 9 exige Node 24, aunque Angular 22 funciona desde Node 22.22, por eso el proyecto había corrido sin problema hasta ese momento.

**Solución:** ejecutar los comandos de Capacitor con Node 24 y actualizar el requisito en el README.

## 7. Carpeta duplicada en el repositorio

**Síntoma:** el repositorio tenía una carpeta `gymtrack-seccion3/` con copias de archivos de la sección 3.

**Causa:** el zip con los cambios de la sección 3 se descomprimió dentro de una carpeta nueva en lugar de encima del proyecto. Los archivos correctos sí se habían actualizado en `src/`, así que la carpeta solo era una copia.

**Solución:** `git rm -r gymtrack-seccion3` y un commit. Al descomprimir cambios, extraer directamente en la raíz del proyecto.

## 8. La API no encontraba la base de datos en Windows

**Síntoma:** la ruta de `gymtrack.db` quedaba como `/C:/dev/...`, con una diagonal de más al inicio.

**Causa:** `new URL(import.meta.url).pathname` devuelve la ruta en formato URL, que en Windows no es una ruta válida del sistema.

**Solución:** convertirla con `fileURLToPath` de `node:url`, que da la ruta correcta en Windows, Linux y macOS.

## 9. El ícono del botón "Agregar foto" no se veía

**Síntoma:** en la pestaña Progreso vacía, el botón aparecía lima sin ícono.

**Causa:** el estilo `.empty ion-icon` (ícono grande y lima del estado vacío) también se aplicaba al ícono dentro del botón, que es lima.

**Solución:** cambiar el selector a `.empty > ion-icon` para que solo afecte al ícono directo del estado vacío.

## 10. Los selectores Antes/Después se salían de la pantalla

**Síntoma:** en un teléfono de 390 px, los selectores del comparador empujaban el contenido fuera de la pantalla.

**Causa:** cada opción mostraba fecha y nota completas, y los elementos flex no se encogen por debajo de su contenido.

**Solución:** `min-width: 0` en los selectores y mostrar solo la nota (o la fecha si no hay nota), recortada con puntos suspensivos.

## 11 a 16. Unidad III

El detalle de cada uno (dónde estaba, cómo se detectó y el código antes y después) está en [auditoria.md](auditoria.md).
