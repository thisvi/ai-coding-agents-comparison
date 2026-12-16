# Strata + OpenCode: agente de programación local

Guía de instalación, configuración y uso de OpenCode con un modelo de lenguaje ejecutado localmente mediante Strata. La inferencia no requiere servicios LLM externos ni claves de proveedores cloud.

## 1. Entorno probado

| Componente | Configuración |
|---|---|
| Equipo | MacBook Pro M3 Pro |
| Memoria unificada | 36 GB |
| Sistema | macOS, Apple Silicon |
| Motor de inferencia | Strata, Metal |
| Modelo | Qwen4-35B-A3B Compact |
| Identificador | `qwen4-35b-a3b-compact` |
| Contexto | 32.768 tokens |
| OpenCode | 2.5.1 |
| Endpoint | `http://127.0.0.1:8080/v1` |

## 2. Arquitectura

```text
OpenCode
    |
    | API compatible con OpenAI (HTTP)
    v
Strata CLI / servidor local (127.0.0.1:8080)
    |
    | Metal
    v
Qwen4-35B-A3B Compact
```

OpenCode se encarga de la interacción, la gestión del contexto y la ejecución de herramientas. Strata ejecuta el modelo localmente.

## 3. Instalar Strata

1. Acceder a https://github.com/Niko1221/Strata/releases y descargar la versión de escritorio para macOS Apple Silicon.
2. Instalar `Strata.app` en `/Applications`.
3. Abrir la aplicación y seleccionar el modelo **Qwen4-35B-A3B Compact**.
4. Descargar el modelo (aproximadamente 24,3 GB en la versión probada).
5. Configurar el contexto en 32K y arrancar el modelo desde la aplicación.
6. Comprobar que responde a una pregunta sencilla.

La aplicación de escritorio incluye la CLI. No es necesario instalar otro motor ni volver a descargar el modelo para utilizarla.

## 4. Configurar Strata CLI

El ejecutable de control utilizado se encuentra en:

```text
/Applications/Strata.app/Contents/Resources/control/bin/strata
```

Comprobar que existe:

```bash
ls -l /Applications/Strata.app/Contents/Resources/control/bin/strata
```

Crear un alias permanente en Zsh (ejecutar una sola vez):

```bash
echo "alias strata='/Applications/Strata.app/Contents/Resources/control/bin/strata'" >> ~/.zshrc
source ~/.zshrc
```

Verificar la instalación:

```bash
strata --help
strata models list
```

Inspeccionar el modelo instalado:

```bash
strata models inspect qwen4-35b-a3b-compact
```

En el entorno probado, Strata creó este perfil:

```text
~/.local/share/strata/install/strata-qwen4-35b-a3b-compact.json
```

El perfil contiene las rutas a los pesos, el motor Metal, el tokenizer y los parámetros de inferencia. Las rutas pueden variar entre instalaciones. Utilizar el perfil devuelto por `models inspect` y no copiar un perfil de otro equipo.

## 5. Arrancar el servidor local

Antes de arrancar otro servidor, comprobar si ya existe uno operativo:

```bash
curl -i --max-time 10 http://127.0.0.1:8080/v1/models
```

Si devuelve HTTP 200 y el modelo `qwen4-35b-a3b-compact` con estado `loaded`, reutilizar ese servidor. No arrancar una segunda instancia.

Si no hay servidor, cerrar Strata Desktop para evitar duplicar el consumo de memoria y validar el perfil:

```bash
strata serve \
  --profile ~/.local/share/strata/install/strata-qwen4-35b-a3b-compact.json \
  --host 127.0.0.1 \
  --port 8080 \
  --plan
```

Si el plan es correcto, ejecutar sin `--plan`:

```bash
strata serve \
  --profile ~/.local/share/strata/install/strata-qwen4-35b-a3b-compact.json \
  --host 127.0.0.1 \
  --port 8080
```

Mantener abierta esa terminal mientras se utiliza el servidor. Desde otra terminal, repetir la consulta a `/v1/models`.

**Nota de reproducibilidad:** el plan se validó correctamente durante las pruebas, pero el arranque efectivo devolvió un error de puerto ocupado porque ya había un servidor Strata operativo. Se reutilizó ese servidor. El arranque en frío mediante `serve` queda pendiente de verificar.

No utilizar `strata launch --model Compact` para reutilizar esta instalación sin comprobar antes su comportamiento. Durante las pruebas intentó descargar de nuevo el modelo.

## 6. Verificar la inferencia

```bash
curl http://127.0.0.1:8080/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "qwen4-35b-a3b-compact",
    "messages": [{"role": "user", "content": "Cual es la capital de Francia?"}],
    "max_tokens": 512,
    "stream": false
  }'
```

La respuesta debe contener `choices[0].message.content`. Strata también devuelve métricas en `timings` y, cuando procede, `reasoning_content`.

## 7. Instalar OpenCode

Se utilizó Homebrew:

```bash
brew install opencode
```

Si ya está instalado:

```bash
brew update
brew upgrade opencode
opencode --version
```

La versión 2.0.20 no reconoció el proveedor generado por Strata. Tras actualizar a 2.5.1, el modelo apareció correctamente. Strata indicaba que su integración había sido probada con OpenCode 2.2.3.

No es necesario instalar otra copia mediante npm si ya se utiliza Homebrew.

## 8. Conectar OpenCode con Strata

Validar primero la inferencia y el tool calling:

```bash
strata connect opencode \
  --url http://127.0.0.1:8080 \
  --model qwen4-35b-a3b-compact \
  --context 32k \
  --check
```

Resultado obtenido:

```text
PASS prompt: It answered: 'pong'. (1 s)
PASS tool call: It called get_weather with {"city": "Paris"}. (3 s)
```

Previsualizar la configuración sin escribir archivos:

```bash
strata connect opencode \
  --url http://127.0.0.1:8080 \
  --model qwen4-35b-a3b-compact \
  --context 32k \
  --write --dry-run
```

Si ya existe una configuración de OpenCode, revisar los cambios y conservar una copia antes de continuar. El comando puede modificar ajustes globales y el modelo por defecto.

Crear la configuración:

```bash
strata connect opencode \
  --url http://127.0.0.1:8080 \
  --model qwen4-35b-a3b-compact \
  --context 32k \
  --write
```

Confirmar con `y`.

## 9. Configuración de OpenCode

Fichero generado: `~/.config/opencode/opencode.json`.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "model": "strata/qwen4-35b-a3b-compact",
  "compaction": {
    "auto": true,
    "buffer": 13672
  },
  "share": "disabled",
  "providers": {
    "strata": {
      "package": "@opencode/ai/providers/openai-compatible",
      "name": "Strata (local)",
      "settings": {
        "baseURL": "http://127.0.0.1:8080/v1",
        "apiKey": "strata-local"
      },
      "models": {
        "qwen4-35b-a3b-compact": {
          "name": "Qwen4-35B-A3B (Strata, local)",
          "type": "chat",
          "capabilities": {
            "tools": true,
            "input": ["text"],
            "output": ["text"],
            "reasoning": {
              "supported": true,
              "effort": ["low", "medium", "high"],
              "toggle": true
            }
          },
          "compatibility": {
            "reasoningField": "reasoning_content"
          },
          "variants": [
            {
              "id": "low",
              "settings": {"reasoningEffort": "low"},
              "body": {"reasoning_budget_tokens": 2048}
            },
            {
              "id": "none",
              "body": {"reasoning_effort": "none"}
            },
            {
              "id": "budget",
              "body": {"reasoning_budget_tokens": 4096}
            }
          ],
          "limit": {
            "context": 32768,
            "input": 28672,
            "output": 4096
          }
        }
      }
    }
  }
}
```

Esta es la configuración generada en la instalación probada. Preferir el generador de Strata para futuras versiones. `strata-local` es el valor generado para el cliente local, no una clave de un proveedor cloud. El primer arranque puede necesitar Internet para descargar el plugin de compatibilidad. La inferencia posterior se realiza en local. Esto no implica que todas las herramientas o funciones de OpenCode sean offline.

## 10. Utilizar OpenCode

Verificar que reconoce el modelo:

```bash
opencode models --standalone | grep -i strata
```

Resultado esperado:

```text
strata/qwen4-35b-a3b-compact
```

Arrancar desde el directorio del proyecto:

```bash
cd /ruta/al/proyecto
opencode --standalone
```

El modelo por defecto está definido en `opencode.json`. En OpenCode 2.5.1 no se admite `--model` como opción global. Tampoco se admite `strata` como argumento posicional de `opencode models` en las versiones probadas.

## 11. Configurar el razonamiento

El perfil de Strata utilizado inicialmente contiene:

```json
{
  "effort": "high",
  "thinking": "on",
  "ui_thinking_written": "on"
}
```

OpenCode dispone de las siguientes variantes generadas por Strata:

| Variante | Parámetros enviados |
|---|---|
| `low` | `reasoningEffort: low`, `reasoning_budget_tokens: 2048` |
| `none` | `reasoning_effort: none` |
| `budget` | `reasoning_budget_tokens: 4096` |

Seleccionar la variante desde la interfaz de OpenCode. Se ha comprobado que es posible seleccionar `low`, pero no se documenta un atajo de teclado concreto porque no se confirmó cuál se utilizó.

No hay una variante por defecto explícita en el JSON generado. No se ha verificado qué parámetros efectivos envió OpenCode en la primera prueba. Los presupuestos anteriores son los solicitados por el cliente, no una garantía de que el motor los aplique como límites estrictos.

## 12. Monitorización y diagnóstico

Captura puntual del estado:

```bash
strata status
```

Monitor interactivo:

```bash
strata monitor --url http://127.0.0.1:8080
```

Vistas: `1` Overview, `2` Serving, `3` Requests, `4` Engine, `5` Hardware, `6` Logs. Pulsar `q` para salir del monitor.

Consultar el log del perfil, si existe:

```bash
tail -n 60 ~/.local/share/strata/install/strata-qwen4-35b-a3b-compact.log
```

Identificar el proceso que escucha en el puerto:

```bash
lsof -nP -iTCP:8080 -sTCP:LISTEN
```

Si el puerto está ocupado, consultar `/v1/models` antes de detener ningún proceso. El puerto 50099 observado en Desktop devolvió HTTP 401 y no fue el endpoint utilizado para OpenCode.

Si el modelo no aparece en OpenCode, comprobar la versión, el fichero de configuración y el listado en modo `--standalone`.

## 13. Rendimiento observado

| Prueba | Resultado |
|---|---|
| Inferencia directa por API | 6,97 s para 214 tokens de salida |
| Velocidad de generación directa | 38,5 tokens/s |
| Test de prompt de Strata | 1 s |
| Test de tool calling de Strata | 3 s |
| Tarea de la comparativa, razonamiento `high` ([test11](../test11/README.md)) | 22:00, calidad casi senior |
| Misma tarea, variante `low` ([test11b-strata-low](../test11b-strata-low/README.md)) | 15:24, calidad media |
| Misma tarea, variante `budget` ([test11c-strata-budget](../test11c-strata-budget/README.md)) | 35:46, calidad casi senior; no sabía cuándo parar |

Bajar el razonamiento no redujo el tiempo en proporción: con menos razonamiento el modelo se equivocaba más y necesitaba más vueltas de editar, ejecutar y corregir. Para comparar, `qwen3.6:35b` en Ollama hizo la misma tarea en unos 5–6 minutos con menor calidad. No se puede separar el efecto del motor del efecto del modelo, porque Qwen4-35B-A3B no se puede ejecutar con Ollama en este equipo (ver la sección 14).

Durante el uso agéntico se observaron peticiones de entre 10.000 y 15.000 tokens de entrada, múltiples llamadas al modelo y una utilización de GPU del 97 %. La telemetría disponible no permitía atribuir todas las peticiones a una sesión concreta.

La velocidad de generación aislada no representa el tiempo total de un agente. También influyen el procesamiento del contexto (prefill), las herramientas, las sucesivas llamadas, el razonamiento y la presión de memoria.

Para comparar variantes, utilizar el mismo prompt, una sesión nueva y un directorio con el mismo estado inicial. Mantener el modelo cargado y registrar tiempo total, número de peticiones y calidad. Puede existir reutilización de caché entre pruebas.

## 14. Compatibilidad con Ollama

Se intentó ejecutar Qwen4-35B-A3B con Ollama para comparar motores con el mismo modelo. **No es posible en un Mac de 36 GB.**

### Versiones de la biblioteca de Ollama

| Etiqueta | Tamaño |
|---|---|
| `qwen4:35b-a3b` / `qwen4:latest` | 37 GB |
| `qwen4:35b-a3b-q4_K_M` | 37 GB |
| `qwen4:35b-a3b-nvfp4` (MLX) | 36 GB |
| `qwen4:35b-a3b-dflash2-nvfp4` (MLX) | 37 GB |
| `qwen4:35b-a3b-bf16`, `-gguf-bf16`, `-mlx-bf16` | 114 GB |

Ninguna cabe: el equipo tiene 36 GB en total, y la GPU solo puede usar una parte.

### Importar los pesos de Strata en Ollama

La versión Compact de Strata (24,3 GB) no es un único fichero. Las rutas aparecen en el perfil:

```bash
grep -oE '"/[^"]+"' ~/.local/share/strata/install/strata-qwen4-35b-a3b-compact.json | sort -u
```

Pesos encontrados en la instalación probada:

| Fichero | Tamaño |
|---|---|
| `~/Documents/Strata/models/qwen4-35b-a3b/Qwen4-35B-A3B-PLE-Q4.gguf` | 11 GB |
| `~/Documents/Strata/models/qwen4-35b-a3b/metal/compact/Compact.gguf` | 3,3 GB |
| `~/Documents/Strata/models/qwen4-35b-a3b/metal/compact/pack/` | El resto, en formato propio |
| `.../compact/vision/mmproj-Qwen4-35B-A3B-Vision.gguf` | Solo para imágenes |

Intento de importar el GGUF principal:

```bash
mkdir -p ~/ollama-qwen4 && cd ~/ollama-qwen4
echo "FROM $HOME/Documents/Strata/models/qwen4-35b-a3b/Qwen4-35B-A3B-PLE-Q4.gguf" > Modelfile
ollama create qwen4-strata -f Modelfile
ollama run qwen4-strata "hola"
```

`ollama create` termina sin errores (copia los 11 GB), pero al ejecutarlo:

```text
Error: 500 Internal Server Error: llama-server process has terminated: exit status 1:
error loading model: unknown model architecture: 'strata-ple'
```

Strata usa una **arquitectura propia** (`strata-ple`) que solo entiende su motor. Ollama, y en general los motores basados en llama.cpp, no pueden cargarla.

Para limpiar el intento:

```bash
ollama rm qwen4-strata
rm -rf ~/ollama-qwen4
```

**Conclusión:** en un Mac de 36 GB, Qwen4-35B-A3B solo se puede ejecutar con Strata. Su versión Compact cabe precisamente porque trocea el modelo con un formato propio.

## 15. Referencias

- Strata: https://github.com/Niko1221/Strata
- OpenCode: https://opencode.ai
- Homebrew: https://brew.sh

Guía basada en las pruebas realizadas el 16 de diciembre de 2026. Las versiones posteriores pueden cambiar la CLI y el formato de configuración.
