# test11c-strata-budget · OpenCode + Qwen4-35B-A3B en Strata (local, razonamiento budget)

## Qué se probó

La misma configuración que [test11](../test11/README.md) y [test11b-strata-low](../test11b-strata-low/README.md), con el nivel de razonamiento **intermedio** (ver la [guía de Strata + OpenCode](../docs/strata-opencode.md)):

- **Variante:** `budget`, con el razonamiento limitado a **4.096 tokens por paso**:

```json
{
  "id": "budget",
  "body": { "reasoning_budget_tokens": 4096 }
}
```

- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Primer intento fallido: lanzado en la carpeta equivocada

En el primer intento, OpenCode se lanzó por error en la **raíz del repositorio**, donde están todas las pruebas. El agente se puso a leer cada carpeta para copiar el estilo de programación, desarrolló todo y volvió a compararlo con las pruebas anteriores. A los **más de 40 minutos** seguía sin terminar y se paró a mano.

Lección: lanzar siempre el agente **dentro de la carpeta de la tarea**. Un agente explora todo lo que encuentra en su directorio de trabajo, y además puede modificar ficheros que no tocan (comprobarlo con `git status`).

## Resultados (segundo intento, en una carpeta limpia)

| Métrica | Resultado |
|---|---|
| Tiempo total | **35:46** |
| `npm test` | ✅ 16 de 16 en verde |
| La API arranca | ✅ Hay `app.listen` y script `npm start` |
| Calidad | **Casi senior**: el único modelo local que aísla los datos de los tests |

## Incidencia: no sabía cuándo parar

El agente repetía una y otra vez el mismo ciclo: escribía objetivo, requisitos y decisiones, lo aplicaba, lo revisaba y volvía a empezar. Con los tests ya en verde ("Tests still pass — 16/16, 0 failures"), seguía revisando la estructura del proyecto. Es otra forma de quedarse atascado: no rompe nada, pero no termina.

## Revisión de los tests

- ✅ **Datos aislados con inyección de dependencias:** la app se crea con `createApp(repository)` y recibe un repositorio que apunta a un fichero de prueba (`test/fixtures/bookmarks.json`). Los datos reales no se tocan. Es la misma idea que usó Muse Ember en [test8](../test8/README.md) y [test9](../test9/README.md), y **ningún otro modelo local lo había conseguido**.
- ✅ **Datos de partida fijos:** antes de cada test carga dos marcadores con ids conocidos (`seed-1`, `seed-2`) y al terminar borra el fichero. Así los tests de GET, PUT y DELETE no dependen del POST.
- ✅ **Comprueba el contenido de los errores** (`'no encontrado'`, `'URL'`, `'title'`) y la persistencia a través del repositorio.
- ✅ Caso extra útil: `title: null`.
- ❌ **Se reinventa las aserciones:** en lugar de usar `node:assert`, escribe sus propias funciones (`assertStatus`, `assertArray`...) que, al fallar, no dicen qué valor recibieron.
- ❌ **Restos raros:** un comentario con caracteres chinos (`Repositorio指向 el fichero`; `指向` significa "apunta a") y otro que dice "para cada test" cuando la app se crea una sola vez.
- ➖ No comprueba que el PUT conserve `createdAt` ni prueba tags inválidos.

## Valoración

Buena calidad, pero el nivel intermedio fue **el más lento de los tres** por quedarse dando vueltas. Con Strata, los tiempos de Qwen4-35B-A3B son inasumibles e impredecibles:

| Variante | Razonamiento | Tiempo | Calidad |
|---|---|---|---|
| [test11](../test11/README.md) | high | 22:00 | Casi senior |
| [test11b-strata-low](../test11b-strata-low/README.md) | low (2.048) | 15:24 | Media |
| test11c-strata-budget | budget (4.096) | 35:46 | Casi senior, con datos aislados |

Se intentó probar **Qwen4-35B-A3B en Ollama** para saber si la lentitud era de Strata o del modelo, pero no es posible en este equipo: las versiones de Ollama no caben en 36 GB, y la de Strata usa una arquitectura propia (`strata-ple`) que Ollama no reconoce. Detalles en la [guía de Strata + OpenCode](../docs/strata-opencode.md#14-compatibilidad-con-ollama).
