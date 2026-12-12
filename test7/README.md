# test7 · OpenCode + NVIDIA Nemotron 3 Ultra (OpenRouter, gratis)

## Qué se probó

- **Herramienta:** OpenCode, desde la terminal.
- **Modelo:** `nvidia/nemotron-3-ultra-550b-a55b:free` a través de OpenRouter.
  - 550B parámetros en total, 55B activos por paso (MoE). Unas 15 veces más parámetros activos que qwen3.6:35b.
  - 1M de contexto.
  - Variante de razonamiento: **default** (el razonamiento viene activado de serie).
- **Conexión:** `opencode auth login` → OpenRouter → API key.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

### Por qué este modelo

De los modelos gratuitos de OpenRouter, la mayoría eran del mismo tamaño que el local (Flint, Gemma 4, Nemotron Lightning y Nano, LFM): solo se ganaría velocidad. Nemotron 3 Ultra era con diferencia el más grande y está pensado para agentes de programación y tareas largas.

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **2:09** |
| `npm test` | ✅ Todos en verde |
| La API arranca | ✅ `npm start` se queda escuchando y `curl http://localhost:3000/bookmarks` devuelve `[]` |
| Peticiones a OpenRouter | **16** |
| Tokens | ~160K |
| Calidad | **Casi senior** |

## Revisión de los tests

Muy cerca de test4. Los mejores fuera de Trae hasta ese momento.

- ✅ **Resetea antes de cada test** (`beforeEach`) y los tests son independientes.
- ✅ **Comprueba el mensaje exacto de cada error** (`'title is required'`, `'url must be a valid URL'`, `'tags must be an array of strings'`, `'Bookmark not found'`). Ningún modelo local lo hizo.
- ✅ **Casos extra que importan:** tags que no son un array, tags con un número dentro, tags vacíos por defecto, el PUT conserva `id` y `createdAt`, DELETE con 204 y comprobación posterior.
- ❌ **Usa los datos reales** (`data/bookmarks.json`) en lugar de un fichero temporal, y también los vacía al terminar (`after`). Es lo único que le separa de test4.
- Detalle menor: importa `mock` y no lo usa.

## Valoración

Calidad muy cercana a la del modelo de pago de Trae, gratis y en 2:09.
