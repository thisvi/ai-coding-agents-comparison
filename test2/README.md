# test2 · OpenCode + qwen3.6:35b (local)

## Qué se probó

- **Herramienta:** OpenCode, desde la terminal (`opencode`).
- **Modelo:** `qwen3.6:35b` en Ollama, local.
- **Contexto de Ollama:** 32768 tokens.
- **Permisos:** OpenCode trabajó sin pedir confirmación.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **5:42** |
| `npm test` | ✅ Todos en verde |
| La API arranca | No comprobado |
| Calidad | **Junior** |

## Incidencias

- OpenCode mostraba "20.029 tokens, 8 % usado". Eso quiere decir que creía que el modelo tenía unos 250.000 tokens de contexto, tomando el dato de la ficha del modelo, cuando **Ollama solo usa 32.768**. En realidad estaba al ~60 %. Con ese desajuste, OpenCode no compacta a tiempo y Ollama recorta el principio de la conversación sin avisar.
- No se encontró ningún fichero de configuración de OpenCode (`~/.config` no existía). Se propuso crear `~/.config/opencode/opencode.json` con `limit.context: 32768` y `limit.output: 8192` para el modelo local.

## Revisión de los tests

Cubren todo lo pedido (los cinco endpoints, los 400 y los 404), pero con calidad de junior.

**Problemas:**

1. **Borran los datos reales.** `resetData()` sobrescribe `data/bookmarks.json`, el mismo fichero que usa la API. Si hubiera datos de verdad, se perderían al ejecutar los tests.
2. **Cada test depende de los anteriores.** El reseteo solo se hace una vez, en el primer test. Por ejemplo, el test de `GET /bookmarks/:id` da por hecho que el primer marcador se llama "Ejemplo" porque lo creó otro test. Ejecutados por separado o en otro orden, fallan. El comentario de la línea 45 dice "de forma independiente", y no lo es.
3. **Indicios de que el modelo adaptó los tests al código.** El test de 404 del GET acepta `error` (texto) **o** `errors` (lista), mientras que los demás exigen `errors`. Suele pasar cuando el agente ve un test fallar y relaja la comprobación en lugar de corregir el código. Muestra que la API responde con dos formatos de error distintos.

**Detalles menores:**

- Un bloque de "helpers" vacío, con solo comentarios.
- El test de PUT con datos inválidos solo comprueba el 400, sin mirar el cuerpo de la respuesta.

## Valoración

Como prueba de que funciona, aprueba. Como código para un proyecto real, necesitaría una revisión seria.
