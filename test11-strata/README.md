# test11 · OpenCode + Qwen4-35B-A3B en Strata (local, razonamiento high)

## Qué se probó

- **Herramienta:** OpenCode, desde la terminal.
- **Motor de inferencia:** **Strata**, en local, en lugar de Ollama. Instalación y configuración en la [guía de Strata + OpenCode](../docs/strata-opencode.md).
- **Modelo:** **Qwen4-35B-A3B**: MoE de 35B en total y unos 3B activos por paso.
- **Configuración del modelo:** al máximo de razonamiento:

```
"effort": "high",
"thinking": "on",
"ui_thinking_written": "on"
```

- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

> Respecto a [test2](../test2/README.md) cambian **dos cosas a la vez**: el motor (Strata en lugar de Ollama) y el modelo (Qwen4 en lugar de qwen3.6). Con esta prueba sola no se puede saber cuál de los dos explica las diferencias.

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **22:00** |
| `npm test` | ✅ Todos en verde |
| La API arranca | ✅ Hay `app.listen` en el servidor |
| Calidad | **Casi senior**: los mejores tests de un modelo local hasta ese momento |

## Revisión de los tests

Al nivel de Nemotron 3 Ultra en [test7](../test7/README.md).

- ✅ **Resetea antes de cada test** (`beforeEach` en cada bloque) y los tests son independientes.
- ✅ **Comprueba el contenido de los mensajes de error** (`/no existe/`, `/URL válida/`, `/título es obligatorio/`). Ningún modelo local anterior lo hacía.
- ✅ **Comprueba la persistencia en disco:** lee `data/bookmarks.json` después del POST y del DELETE.
- ✅ **Comportamientos finos:** el PUT conserva `createdAt`, y si no se envían tags **conserva los anteriores**. Es una decisión de diseño que nadie pidió, razonable y además probada.
- ✅ El DELETE comprueba que el marcador desaparece tanto de la lista como del fichero.
- ❌ **Usa los datos reales** (`data/bookmarks.json`) en lugar de un fichero temporal.
- ➖ No prueba el title con solo espacios ni los tags inválidos.

## Valoración

Calidad muy buena para un modelo local, pero 22 minutos es inasumible en el día a día. Buena parte del tiempo se explica probablemente por el razonamiento al máximo, que se aplica en **cada paso** del agente. Ver la comparación con otros niveles en [test11b-strata-low](../test11b-strata-low/README.md) y [test11c-strata-budget](../test11c-strata-budget/README.md).
