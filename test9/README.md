# test9 · Trae + Meta Muse Ember 1.1 (OpenRouter, gratis)

## Qué se probó

La combinación candidata final: la interfaz de revisión de Trae con el mejor modelo gratuito de test8.

- **Herramienta:** Trae, con un modelo custom.
- **Modelo:** `meta/muse-ember-1.1:free` a través de OpenRouter.
- **Configuración del modelo custom en Trae:**
  - Formato: **OpenAI Chat Completions**
  - URL base: `https://openrouter.ai/api/v1`
  - Model ID: `meta/muse-ember-1.1:free`
  - API key: la de OpenRouter
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Código escrito | ~28 s |
| Tiempo total | **0:46** |
| `npm test` | ✅ Todos en verde |
| La API arranca | No comprobado |
| Calidad | **Senior** |
| Experiencia de revisión | ✅ **Exactamente la misma que con Trae de pago** |

## Incidencia: error 429

Al pasar a los tests apareció `Provider returned error (HTTP Status: 429)`.

- No era el límite diario: en el día se llevaban **37 peticiones**, por debajo de ~50.
- Causas posibles: el límite por minuto (~20; Trae lanza muchas peticiones seguidas) o la saturación del proveedor del modelo gratuito ("Provider returned error" apunta a esto).
- Solución: esperar uno o dos minutos y reintentar.
- Conclusión: con los modelos gratuitos **no hay garantía de disponibilidad**.

## Revisión de los tests

Nivel senior, incluso un poco mejor que test8 en un detalle.

- ✅ **Mismo diseño limpio:** `createApp(filePath)` con un fichero temporal por test (`beforeEach` crea la carpeta temporal y `afterEach` la borra).
- ✅ **Mejora sobre test8:** un helper `seed()` escribe los datos directamente en el fichero. Así los tests de GET, PUT y DELETE **no dependen de que el POST funcione**. Si el POST se rompe, solo fallan sus propios tests, y el fallo es más fácil de localizar.
- ✅ Comprueba en disco que el POST y el DELETE persisten de verdad.
- ✅ El filtro por tag se prueba con marcadores que tienen varios tags.
- ✅ Casos extra: cuerpo vacío, tags que no son array, tags con números, title con solo espacios, el PUT conserva `id` y `createdAt`.
- ➖ Comprueba que haya mensaje de error, pero no qué dice.

## Valoración

**Es la combinación elegida.** Misma experiencia que Trae de pago, calidad igual o mejor, el doble de rápido y sin pagar.

## Pendiente

- [ ] Comprobar que el **plan gratuito de Trae** permite modelos custom antes de cancelar la suscripción.
- [ ] Comprobar `npm start` en este proyecto.
