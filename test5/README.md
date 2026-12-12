# test5 · Claude Code (terminal) + qwen3.6:35b (local)

## Qué se probó

- **Herramienta:** Claude Code 2.1.341, desde la terminal.
- **Arranque:** `ollama launch claude --model qwen3.6:35b`. Hace lo mismo que lanzar `claude` con `ANTHROPIC_BASE_URL=http://localhost:11434` y una clave de relleno.
- **Modelo:** `qwen3.6:35b` en Ollama, local.
- **Contexto de Ollama:** 32768 tokens (se mantuvo así para comparar en igualdad de condiciones).
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Primer mensaje ("hola") | 47 segundos |
| Tiempo total de la tarea | **8:21** |
| `npm test` (dos veces seguidas) | ✅ Todo en verde |
| La API arranca | No comprobado |
| Calidad | **Junior-medio** |

El "hola" tarda tanto porque el modelo tiene que procesar las instrucciones de sistema de Claude Code, que son muy largas.

## Revisión de los tests

Algo mejor que test2 (OpenCode local) y lejos de test4 (Trae).

**Lo bueno:**

- Más casos de validación que los otros locales: URL ausente, title y URL ausentes a la vez (comprueba que devuelve 2 errores), y marcador sin tags.
- La mayoría de los tests crean sus propios datos.
- Importa `app` sin arrancar el servidor, así que no tiene el problema del puerto 3000.

**Lo malo:**

- **Usa los datos reales** (`./data/bookmarks.json`) y los borra al empezar.
- **Solo resetea una vez, no antes de cada test.** El comentario dice "Reset data file before each test", pero el código usa `before`, no `beforeEach`. Es el tipo de error en el que el comentario dice una cosa y el código hace otra.
- **Dos formatos de error en la API:** los 404 devuelven `error` y los 400 devuelven `errors`.
- Variable `createdId` que no se usa.
- La ruta relativa `./data/...` depende de desde qué carpeta se lancen los tests.
- El DELETE devuelve 200 con mensaje (aceptable; el prompt no lo especificaba).

Como resetea al principio, aguanta dos ejecuciones seguidas.

## Valoración

Aguanta la tarea con modelo local y su código es algo más completo que el de OpenCode, pero tarda más.
