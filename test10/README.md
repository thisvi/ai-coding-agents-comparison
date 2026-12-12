# test10 · OpenCode + nemotron-3-nano:30b (local)

## Qué se probó

Buscar un modelo local mejor que `qwen3.6:35b`, manteniendo todo lo demás igual que en [test2](../test2/README.md).

- **Herramienta:** OpenCode, desde la terminal. Se eligió frente a Claude Code para modelos locales porque está pensado para cualquier modelo, sus instrucciones de sistema son más ligeras (importante con 32K de contexto) y no depende de una capa de compatibilidad con la API de Anthropic.
- **Modelo:** `nemotron-3-nano:30b` en Ollama, local. Es un MoE de 30B en total y unos 3B activos por paso, de la misma familia que el Nemotron 3 Ultra de [test7](../test7/README.md), pero en tamaño pequeño. Razona antes de responder.
- **Contexto de Ollama:** 32768 tokens.
- **Precarga:** `ollama run nemotron-3-nano:30b "hola"` antes de lanzar la tarea.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **5:43** (estuvo más de 1:30 razonando antes de escribir el primer fichero) |
| `npm test` | ✅ Todos en verde |
| La API arranca | ❌ **No: no hay ningún `app.listen`** |
| Calidad | **Floja** |

## Revisión de los tests

Peores que los de qwen3.6:35b en [test2](../test2/README.md).

1. **`createdId` no está declarada.** Se crea como variable global por accidente. Funciona solo porque el fichero usa `require` (CommonJS sin modo estricto); con `import` o `'use strict'`, los tests fallarían.
2. **Todo depende del primer test.** Si el POST falla, casi todos los demás fallan en cascada, y el error no ayuda a ver la causa.
3. **Un test que puede pasar sin comprobar nada.** El del filtro por tag mete sus comprobaciones dentro de `if (createdId)`; si no hay id, pasa en verde vacío.
4. **Falta el PUT correcto.** Solo se prueban sus errores (400 y 404). Que un marcador se actualice de verdad no se comprueba nunca, aunque el prompt pedía cubrir todos los endpoints.
5. **Usa los datos reales** (`data/bookmarks.json`) y los resetea una sola vez, al cargar el fichero.
6. El DELETE no comprueba que el marcador haya desaparecido.

## Corrección del arranque

Prompt usado:

```
npm start no arranca ningún servidor porque no hay ningún app.listen en el proyecto.

Corrígelo así:
- Crea src/server.js que importe la app de src/app.js y la ponga a escuchar en process.env.PORT o en el puerto 3000.
- Cambia el script "start" de package.json para que ejecute src/server.js.
- No modifiques src/app.js: debe seguir exportando la app sin arrancarla, para que los tests funcionen.

Cuando termines:
1. Arranca la aplicación con npm start en segundo plano.
2. Comprueba con curl http://localhost:3000/bookmarks que responde.
3. Para el servidor.
4. Ejecuta npm test y confirma que todos los tests siguen pasando.
```

- Tiempo: **1:42**. Muy parecido a la corrección de [test6](../test6/README.md) (1:45).
- Lo arregló correctamente, **pero solo porque se le explicó el fallo y cómo comprobarlo**.

## Valoración

Mismo tiempo que qwen3.6:35b y peor resultado. **qwen3.6:35b sigue siendo el mejor modelo local** de los probados.

Lección: con modelos locales pequeños hay que pedir **explícitamente** que verifiquen su trabajo (arrancar la aplicación, comprobar que responde). Un modelo grande lo hace sin que se lo pidan; uno pequeño se conforma con los tests en verde, y la revisión recae sobre quien lo usa.
