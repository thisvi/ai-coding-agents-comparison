# test3 · Cline + qwen3.6:35b (local)

## Qué se probó

- **Herramienta:** Cline, extensión de VS Code.
- **Modelo:** `qwen3.6:35b` en Ollama, local.
- **Contexto de Ollama:** 32768 tokens.
- **Permisos:** todos los de auto-approve activados (leer, editar, ejecutar comandos), para comparar en igualdad de condiciones con OpenCode.
- **Configuración de VS Code:** `"diffEditor.renderSideBySide": false` (diff en el propio fichero) y `"diffEditor.hideUnchangedRegions.enabled": true`.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **25:16** |
| `npm test` | ❌ **3 de 13 fallan** (10 pasan) |
| La API arranca | ❌ Error `EADDRINUSE` en el puerto 3000 |
| Calidad | **Floja e incompleta** |

## Incidencias durante la ejecución

- **Dos timeouts**, reintentados a mano en el momento. Probable causa: Cline espera poco tiempo por petición a Ollama, y qwen3.6 razona antes de responder.
- **Compactó el contexto** al quedarse sin espacio. Las instrucciones de sistema de Cline son muy largas y llenan buena parte de los 32K.
- **Bucle al escribir los tests:** cuatro veces dijo que el fichero era demasiado largo para editarlo y que lo iba a partir, y en lugar de hacerlo volvía a empezar. Parecía una prueba fallida, pero al final terminó.

## Problemas detectados en una prueba previa (fichero de ejemplo)

- Pidió permiso para **crear** un fichero que ya existía y solo había que modificar (probablemente el modelo indicó mal la ruta).
- Añadió un `console.log` que nadie había pedido.
- **Revisión de cambios:** diff en una pestaña aparte, y solo se puede aceptar o rechazar el fichero entero. Trae permite aprobar trozo a trozo.

## Revisión de los tests

Es el peor de los resultados.

1. **No resetea los datos en ningún momento.** No hay `beforeEach` ni fichero temporal: escribe directamente en `data/bookmarks.json`. Varios tests esperan cantidades exactas ("lista vacía", "exactamente 2", "exactamente 1 con tag dev"). Al volver a ejecutarlos, el fichero ya tenía 8 marcadores y fallaron:
   - lista vacía → recibe 8
   - exactamente 2 → recibe 10
   - filtro por tag dev → recibe 2
2. **Falta parte de lo pedido.** No hay ningún test de `POST` con datos inválidos (ni title vacío ni URL incorrecta). El único 400 que se prueba es en el PUT. No comprueba el contenido de ningún mensaje de error.
3. **El servidor arranca al importarlo.** `src/index.js` hace `app.listen` nada más cargarse, así que los tests necesitan el puerto 3000 y fallan si está ocupado. Supertest no lo necesita.
4. **Logs de depuración olvidados.** Hay `console.log('[PUT DEBUG] ...')` que se quedaron en el código de la API.

**Lo positivo:** cada test crea sus propios datos y usa un helper (`makeValidBookmark`) con valores por defecto.

## Valoración

Con modelo local y 32K de contexto, Cline no aguanta tareas de este tamaño. Descartado frente a OpenCode y Claude Code.
