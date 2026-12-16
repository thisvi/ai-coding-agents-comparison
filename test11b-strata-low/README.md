# test11b-strata-low · OpenCode + Qwen4-35B-A3B en Strata (local, razonamiento low)

## Qué se probó

La misma configuración que [test11](../test11/README.md) (OpenCode, Strata, Qwen4-35B-A3B), **cambiando solo el nivel de razonamiento** para medir cuánto tiempo y cuánta calidad dependen de él. Instalación y variantes disponibles en la [guía de Strata + OpenCode](../docs/strata-opencode.md).

- **Variante:** `low`, con el razonamiento limitado a **2.048 tokens por paso**:

```json
{
  "id": "low",
  "settings": { "reasoningEffort": "low" },
  "body": { "reasoning_budget_tokens": 2048 }
}
```

- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **15:24** |
| `npm test` | ✅ Todos en verde |
| La API arranca | Parcial: no hay script `npm start` (el prompt no lo pedía), pero `src/index.js` escucha en el puerto 3000 |
| Calidad | **Media** |

## Incidencias durante la ejecución

- **`npm test` se quedó colgado** unos 3 minutos. El propio modelo lo diagnosticó bien: los tests importaban el fichero que hace `app.listen(3000)`, el servidor quedaba abierto y `node --test` nunca terminaba. Lo resolvió separando la app del arranque.
- Al reestructurar apareció un `ENOENT` (no encontraba `data/bookmarks.json`), y lo corrigió en las siguientes vueltas.
- Se quedó atascado un rato con detalles menores. Con menos razonamiento, el modelo se equivoca más y cada error supone otra vuelta de editar, ejecutar, leer el error y corregir.

## Revisión de los tests

Bastante por debajo de test11.

- ✅ Resetea antes de cada test, los tests son independientes y hay un test de persistencia que lee el fichero.
- ❌ **Borra los datos reales:** el reseteo hace `unlinkSync` sobre `data/bookmarks.json`, es decir, elimina el fichero en cada test.
- ❌ **No comprueba el contenido de los mensajes de error**, solo que exista `error`.
- ❌ **Faltan casos:** no hay test de "listar todos", no comprueba que el PUT conserve `createdAt` y no prueba tags inválidos.
- ➖ Código descuidado: imports mezclados en mitad del fichero, y una variable `repo` que se crea y no se usa (con su import solo para eso).

## Valoración

Reducir el razonamiento ahorró solo un **30 % del tiempo** (15:24 frente a 22:00) y costó bastante calidad: **el ahorro se fue en ensayo y error**. Con este modelo compensa razonar más.
