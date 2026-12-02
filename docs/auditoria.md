# Integración, pruebas y auditoría del código generado con IA

Unidad III · sección 4. Resultado de integrar geolocalización, sensores y reglas de contexto con lo de las unidades I y II, y de revisar técnicamente el código escrito con ayuda de IA.

## Cómo ejecutar las pruebas

```bash
npm run test:unit   # 18 pruebas: distancia, errores de ubicación, reglas de contexto y contador de repeticiones
npm run test:api    # 9 pruebas: endpoints de la API con una base de datos en memoria (no toca tus datos)
```

Ambas usan el ejecutor de pruebas incluido en Node.js (`node --test`), sin instalar nada extra.

## Lista de pruebas realizadas

### Pruebas automáticas

| # | Tipo | Prueba | Resultado |
| --- | --- | --- | --- |
| 1-3 | Unitaria | `distanceMeters`: mismo punto, 1° de latitud, Durango–CDMX contra el elipsoide WGS84 | Pasa |
| 4 | Unitaria | `formatDistance`: metros y kilómetros | Pasa |
| 5-7 | Unitaria | `classifyLocationError`: permiso rechazado, GPS apagado, tiempo agotado, otros | Pasa |
| 8-13 | Unitaria | Reglas R1, R2 y R3, incluidos los casos límite (batería en 20 %, cargando, sin datos) | Pasa |
| 14-18 | Unitaria | `RepCounter`: reposo, picos, histéresis, tiempo mínimo, reinicio | Pasa |
| 19-22 | API | Rutinas: GET, ciclo POST → PATCH → PUT → DELETE, 400 con datos inválidos, id no numérico | Pasa |
| 23-24 | API | Entrenamientos: POST correcto y duración 0 rechazada | Pasa |
| 25-26 | API | Asistencias: POST con fecha del servidor y coordenadas fuera de rango rechazadas | Pasa |
| 27 | API | Ruta inexistente: 404 con el formato de error | Pasa |

### Pruebas de integración en el navegador

| # | Prueba | Resultado |
| --- | --- | --- |
| 28 | Navegación por las 4 pestañas sin errores | Pasa |
| 29 | Renombrar una rutina en línea llega al servidor (PATCH) | Pasa |
| 30 | Sin conexión, el cambio queda "Pendiente" y no llega al servidor | Pasa |
| 31 | Al recuperar la conexión, el pendiente se envía solo | Pasa |
| 32 | Eliminar una rutina la borra del servidor (DELETE) | Pasa |
| 33 | La lista se conserva al recargar la app (Preferences) | Pasa |
| 34 | Ubicación: permiso concedido, coordenadas, guardar gimnasio, dentro y fuera de la zona | Pasa |
| 35 | Ubicación: permiso rechazado muestra cómo activarlo | Pasa |
| 36 | Acelerómetro: 4 repeticiones simuladas se cuentan como 4 | Pasa |
| 37 | Acelerómetro: sin sensor se avisa a los 3 s | Pasa (después de corregir E3) |
| 38 | Contexto E1: en el gimnasio y en línea → R1 y R2, asistencia registrada | Pasa |
| 39 | Contexto E2: en el gimnasio sin conexión → solo R2, botón deshabilitado con motivo | Pasa |
| 40 | Contexto E3: batería al 15 % → R3, sin video y sensor pausado | Pasa |
| 41 | La ubicación deja de seguirse con la app en segundo plano y se reanuda al volver | Pasa (después de corregir E5) |
| 42 | Ninguna dependencia con vulnerabilidades conocidas (`npm audit`) | 0 vulnerabilidades |

## Errores encontrados y correcciones

| # | Dónde | Error | Cómo se detectó | Corrección |
| --- | --- | --- | --- | --- |
| E1 | `geo.test.ts` | La prueba esperaba 740–760 km entre Durango y CDMX; la distancia real es 764.7 km. La función estaba bien, el valor esperado no. | La prueba falló | Se comprobó con otra fórmula y con el elipsoide WGS84; se corrigió el valor esperado |
| E2 | `motion.service.ts` | Se asumía que `DeviceMotionEvent.requestPermission` solo existe en iOS (así lo dice la documentación del plugin). Chrome 158 también lo tiene y sin permiso responde `denied`. | El contador marcó 0 en la prueba del navegador | En Android no se pide (no hace falta); en iOS y navegador se pide y el rechazo se muestra |
| E3 | `motion.service.ts` | Sin acelerómetro el aviso no aparecía: `stop()` es asíncrona y al terminar ponía "Apagado" encima de "No disponible" | Captura de la prueba sin sensor | `this.stop('unavailable')` |
| E4 | `location.service.ts` | Un error pasajero de `watchPosition` mostraba "No se pudo obtener la ubicación" aunque en pantalla hubiera coordenadas válidas | Captura de la prueba de ubicación | Los errores pasajeros se ignoran si ya hay una ubicación reciente |
| E5 | `location.service.ts` | `watchPosition` nunca se detenía, ni con la app en segundo plano (gasto de batería) | Revisión de código | Se detiene con `visibilitychange` al ocultarse la app y se reanuda al volver |
| E6 | `location.service.ts` | En Android 12+ el usuario puede elegir "ubicación aproximada"; el código lo trataba como permiso rechazado | Revisión de la documentación del plugin | Se acepta también `coarseLocation` |

Los problemas de las unidades anteriores están en [bitacora-problemas.md](bitacora-problemas.md).

## Ejemplo de código incorrecto sugerido por la IA

**E3.** Al no recibir datos del acelerómetro en 3 segundos, la IA escribió:

```ts
this.noDataTimer = setTimeout(() => {
  if (this.status() === 'waiting') {
    void this.stop();               // asíncrona: termina después
    this.status.set('unavailable');
  }
}, 3000);

async stop(status: MotionStatus = 'off'): Promise<void> {
  await this.handle?.remove();      // espera...
  this.status.set(status);          // ...y pone 'off' encima de 'unavailable'
}
```

El código parece correcto al leerlo: primero se detiene y luego se marca "no disponible". Pero `stop()` no se espera (`void`), así que `status.set('unavailable')` se ejecuta primero y, cuando `stop()` termina, lo sobrescribe con `'off'`. El usuario veía "Apagado" en lugar del aviso. Corrección: pasar el estado final a `stop()`.

```ts
if (this.status() === 'waiting') void this.stop('unavailable');
```

## Identificación del código generado con IA

Todo el código del proyecto se escribió con ayuda de Claude (Anthropic). Lo que cambia es cómo se verificó cada parte:

| Parte | Archivos | Cómo se verificó |
| --- | --- | --- |
| Reglas y cálculos puros | `context/rules.ts`, `context/geo.ts`, `sensors/rep-counter.ts` | Pruebas unitarias (18) |
| API REST | `server/src/**` | Pruebas de API (9) y `curl` |
| Ubicación, sensor, batería y contexto | `location.service.ts`, `motion.service.ts`, `battery.service.ts`, `context.service.ts` | Pruebas en navegador con datos simulados; revisión contra la documentación y el código del plugin instalado |
| Sincronización y CRUD | `core/sync/**`, `core/services/**` | Prueba de regresión (sin conexión → reconexión) |
| Interfaz | `pages/**`, `shared/**` | Capturas en teléfono y tablet |
| Android | `android/`, permisos del manifiesto | Ejecución en emulador |

Criterios de revisión que se aplicaron a todo el código de la IA:

1. **Comprobar la API en el paquete instalado**, no en ejemplos de internet: `definitions.d.ts`, `README.md` y `web.js` de cada plugin. Así se detectaron E2 y E6 y se evitó usar `Camera.getPhoto` (obsoleto) y `requestPermissions` en web (no implementado).
2. **Separar la lógica en funciones puras** para poder probarla sin teléfono.
3. **Probar los caminos de error**, no solo el caso feliz: permiso rechazado, sin sensor, sin conexión, batería baja. E3 y E4 solo aparecieron así.
4. **Verificar los valores esperados de las pruebas con una fuente independiente** (E1).
