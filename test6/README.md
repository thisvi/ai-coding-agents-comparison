# test6 · Claude Code (extensión de VS Code) + qwen3.6:35b (local)

## Qué se probó

- **Herramienta:** extensión oficial de Claude Code para VS Code (publicada por Anthropic).
- **Modelo:** `qwen3.6:35b` en Ollama, local.
- **Contexto de Ollama:** 32768 tokens.
- **Configuración** en `~/.claude/settings.json` (afecta también a `claude` en la terminal):

```json
{
  "theme": "auto",
  "model": "qwen3.6:35b",
  "env": {
    "ANTHROPIC_BASE_URL": "http://localhost:11434",
    "ANTHROPIC_AUTH_TOKEN": "ollama",
    "ANTHROPIC_API_KEY": "",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "qwen3.6:35b"
  }
}
```

Para volver a usar los modelos de Anthropic, basta con quitar `model` y el bloque `env`.

- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Aviso del modo automático

Al empezar, Claude Code mostró un aviso: el **modo automático** usa un clasificador que decide qué acciones son seguras. Con peticiones a `localhost:11434`, ese clasificador lo ejecuta el propio Ollama (gratis), pero a partir del **16 de febrero de 2027** el modo automático dejará de funcionar con modelos que no sean de Anthropic. Para medir el tiempo se usó un modo sin confirmaciones.

## Resultados

| Métrica | Resultado |
|---|---|
| Primer mensaje | ~2 minutos (modelo descargado de memoria + instrucciones de sistema) |
| Segundo mensaje | ~1 minuto ("thought for 1s": el tiempo de razonar no incluye el de procesar las instrucciones) |
| Código escrito | 1:47 |
| Tiempo total de la tarea | **2:47** |
| `npm test` | ✅ Todo en verde |
| La API arranca | ❌ **No: nadie escribió el arranque del servidor** |
| Calidad | **Media** |

## El fallo: tests en verde, pero la API no arranca

- `npm start` ejecutaba `node src/app.js`, que solo crea y exporta la app. No había ningún `app.listen` en todo el proyecto (`grep -rn "listen" src/` no devolvía nada).
- **Por qué pasaban los tests:** supertest no usa el servidor del proyecto. Con `request(app)` arranca la app en un puerto libre aleatorio, hace la petición y la cierra.
- **El fallo de fondo:** el agente nunca comprobó que la aplicación arrancara. Se dio por satisfecho con los tests en verde.
- Además añadió un health check (`GET /`) que no estaba en el prompt. Es inofensivo, pero es un cambio no pedido.

### Corrección (en modo "Ask before edits")

Prompt: *"npm run start no arranca el servidor porque no hay ningún app.listen. Corrígelo sin cambiar app.js, que debe seguir exportando la app para los tests."*

- Tiempo: **1:45**.
- Creó `server.js` en la raíz del proyecto, que importa la app y escucha en `process.env.PORT || 3000`.
- Cambió `"start": "node src/app.js"` por `"start": "node server.js"`.
- No tocó `app.js`. La corrección es correcta y mínima. Lo único discutible es que `server.js` debería estar en `src/`.
- Hace bastantes cosas antes de ponerse a pensar: procesar las instrucciones y explorar ficheros, y con un modelo local cada paso cuesta segundos.

## Experiencia de revisión

**Mala.** Mostraba los cambios en una pantalla aparte y se detenía a pedir aprobación en cada acción. No es una limitación del modelo local, sino de la herramienta y del modo de permisos. La revisión trozo a trozo sobre el propio fichero es una ventaja de Trae.

## Revisión de los tests

Los mejores de los modelos locales.

- ✅ **Resetea antes de cada test** (`beforeEach`), no solo al principio como en test5.
- ✅ Tests independientes: cada uno crea sus propios datos.
- ✅ Formato de error coherente: siempre `error`.
- ✅ Usa un UUID con formato válido (`00000000-0000-0000-0000-000000000000`) para los casos de "no existe", en lugar de un texto cualquiera.
- ❌ Sigue escribiendo en los **datos reales** (`data/bookmarks.json`), con ruta relativa.
- ❌ Comprobaciones de error superficiales: mira que exista `error`, pero no qué dice.

## Valoración

Mucho más rápido que test5 (2:47 frente a 8:21) con el mismo modelo. Probablemente porque, sin confirmaciones ni clasificador, el modelo no atiende peticiones de más. Pero la rapidez salió cara: entregó una API que no arrancaba.
