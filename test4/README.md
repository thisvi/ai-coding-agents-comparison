# test4 · Trae + modelo de pago de internet

## Qué se probó

- **Herramienta:** Trae.
- **Modelo:** el modelo de internet incluido en la suscripción de pago de Trae (30 $/mes). Es la referencia de lo que se quiere igualar.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).
- Se lanzó en paralelo con test3. Al funcionar en servidores externos, no compite por la memoria ni la GPU de Ollama.

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **1:32** |
| `npm test` | ✅ Todos en verde |
| La API arranca | No comprobado (los tests importan `src/app.js`, separado del arranque) |
| Calidad | **Senior** |

## Revisión de los tests

La diferencia con los modelos locales es enorme, y no solo de tiempo.

- ✅ **Datos aislados:** crea una carpeta temporal (`mkdtemp`) y la indica con la variable de entorno `BOOKMARKS_DATA_FILE`. Los datos reales no se tocan nunca.
- ✅ **Tests independientes:** `beforeEach` vacía los datos antes de cada test, y cada test crea lo que necesita con el helper `createBookmark`. Se pueden ejecutar sueltos o en cualquier orden.
- ✅ **Errores coherentes:** todos usan el mismo formato (`error`), y los tests comprueban que el mensaje menciona el campo correcto (`/title/`, `/url/`, `/tags/`, `/not found/`).
- ✅ **Casos que nadie pidió pero que importan:**
  - title con solo espacios
  - tags que no son strings
  - el PUT conserva `id` y `createdAt`
  - el id tiene formato UUID
  - un marcador borrado devuelve 404 después
  - la persistencia se comprueba leyendo de nuevo
- ✅ Limpieza al terminar (`after` borra la carpeta temporal).

## Experiencia de revisión

Es la de siempre en Trae: cambios sobre el propio fichero, en verde y rojo, aprobables trozo a trozo.

## Valoración

Código que se podría dejar tal cual en un proyecto real. Es la referencia de calidad de la comparativa.
