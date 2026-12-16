# Comparativa de agentes de programación: local vs. internet

## Qué estamos haciendo

Buscar una alternativa **gratuita** a Trae con suscripción de pago (30 $/mes) que mantenga la misma experiencia de trabajo:

- **Modo agente**: el asistente crea y modifica ficheros, ejecuta comandos y corrige sus propios errores.
- **Revisión de cambios en el editor**: ver cada cambio sobre el propio fichero (líneas nuevas en verde, eliminadas en rojo) y aprobarlo o rechazarlo antes de aplicarlo.

Para decidir, se ha ejecutado **la misma tarea** con distintas combinaciones de herramienta (editor o agente) y modelo (local o de internet), midiendo tiempo, resultado y calidad del código.

## Equipo y entorno

- **Máquina:** MacBook Pro M3 Pro, 36 GB de RAM.
- **Modelos locales con Ollama** (servicio de Homebrew), contexto de **32768 tokens**:
  - `qwen3-coder:30b`: descartado en pruebas previas (más lento y hacía cambios no pedidos).
  - `qwen3.6:35b`: el modelo de referencia en local (test2, test3, test5, test6).
  - `nemotron-3-nano:30b` (test10).
- **Modelos locales con Strata** (motor de inferencia alternativo a Ollama):
  - **Qwen4-35B-A3B** con tres niveles de razonamiento (test11, test11b, test11c).
  - Instalación y configuración con OpenCode: ver la [guía de Strata + OpenCode](docs/strata-opencode.md).
- **Modelos de internet:** modelo de pago de Trae y modelos gratuitos de **OpenRouter** (`:free`).

## La tarea (prompt idéntico en todas las pruebas)

```
Crea una API REST en Node.js con Express para gestionar marcadores (bookmarks).

Requisitos:
- Cada marcador tiene: id, url, title, tags (array de strings), createdAt.
- Endpoints:
  - GET /bookmarks (lista todos; admite ?tag=xxx para filtrar por etiqueta)
  - GET /bookmarks/:id
  - POST /bookmarks
  - PUT /bookmarks/:id
  - DELETE /bookmarks/:id
- Validación: url debe ser una URL válida y title obligatorio. Si falla, responde 400 con un mensaje de error.
- Si un id no existe, responde 404.
- Persistencia en un fichero data/bookmarks.json (sin base de datos).
- Estructura en capas: rutas, servicio y repositorio en ficheros separados dentro de src/.
- Tests con el test runner nativo de Node (node:test) y supertest, cubriendo todos los endpoints y los errores 400 y 404.
- Script "npm test" en package.json.

Cuando termines, ejecuta npm test y corrige lo que falle hasta que todos los tests pasen.
```

## Cómo se ha evaluado

1. **Tiempo total** hasta que el agente da la tarea por terminada.
2. **Tests:** ejecutar `npm test` a mano (dos veces seguidas en varias pruebas, para detectar tests que dependen de datos que se quedan de ejecuciones anteriores).
3. **La API arranca:** `npm start` y `curl http://localhost:3000/bookmarks` (comprobación añadida a partir de test6).
4. **Calidad de los tests:** aislamiento de datos, independencia entre tests, coherencia de los errores, casos cubiertos y cambios no pedidos.
5. **Experiencia de revisión** de cambios en el editor.

## Resultados

La comparativa empezó con [test1](test1/README.md), una exploración informal de extensiones de VS Code (Roo Code, Kilo Code, Cline y Continue) con modelo local que no dio resultados útiles. A partir de ahí se ordenó la prueba con un prompt común y criterios de evaluación.

| Prueba | Herramienta | Modelo | Tiempo | Tests | API arranca | Calidad |
|---|---|---|---|---|---|---|
| [test1](test1/README.md) | Roo Code, Kilo Code, Cline, Continue | Local | — | — | — | Sin resultados útiles |
| [test2](test2/README.md) | OpenCode (terminal) | qwen3.6:35b (local) | 5:42 | ✅ | No comprobado | Junior |
| [test3](test3/README.md) | Cline (VS Code) | qwen3.6:35b (local) | 25:16 | ❌ 3 de 13 fallan | ❌ Puerto ocupado | Floja |
| [test4](test4/README.md) | Trae | Modelo de pago de Trae (internet) | 1:32 | ✅ | ✅ | Senior |
| [test5](test5/README.md) | Claude Code (terminal) | qwen3.6:35b (local) | 8:21 | ✅ | ✅ | Junior-medio |
| [test6](test6/README.md) | Claude Code (VS Code) | qwen3.6:35b (local) | 2:47 | ✅ | ❌ No existía arranque | Medio |
| [test7](test7/README.md) | OpenCode (terminal) | Nemotron 3 Ultra (OpenRouter, gratis) | 2:09 | ✅ | ✅ | Casi senior |
| [test8](test8/README.md) | OpenCode (terminal) | Muse Ember 1.1 (OpenRouter, gratis) | 0:53 | ✅ | ✅ | Senior |
| [test9](test9/README.md) | Trae | Muse Ember 1.1 (OpenRouter, gratis) | 0:46 | ✅ | ✅ | Senior |
| [test10](test10/README.md) | OpenCode (terminal) | nemotron-3-nano:30b (local) | 5:43 | ✅ | ❌ No existía arranque (corregido en 1:42 tras pedirlo) | Floja |
| [test11](test11/README.md) | OpenCode (terminal) | Qwen4-35B-A3B (Strata, local), razonamiento high | 22:00 | ✅ | ✅ | Casi senior |
| [test11b-strata-low](test11b-strata-low/README.md) | OpenCode (terminal) | Qwen4-35B-A3B (Strata, local), razonamiento low | 15:24 | ✅ | Parcial: escucha, sin `npm start` | Media |
| [test11c-strata-budget](test11c-strata-budget/README.md) | OpenCode (terminal) | Qwen4-35B-A3B (Strata, local), razonamiento budget | 35:46 | ✅ | ✅ | Casi senior; único local con datos aislados |

### Peticiones consumidas en OpenRouter

| Prueba | Modelo | Peticiones | Tokens |
|---|---|---|---|
| test7 | Nemotron 3 Ultra | 16 | ~160K |
| test8 | Muse Ember 1.1 | 11 | — |

Total del día tras test9: 37 peticiones.

## Lo aprendido

### Modelos locales (MoE de 30–35B en 36 GB)

- **Funcionan, pero con calidad de junior en general.** Casi todos usaron los datos reales (`data/bookmarks.json`) en los tests en lugar de un fichero temporal, y la mayoría dejó tests que dependen unos de otros o formatos de error incoherentes. La excepción fue Qwen4-35B-A3B en test11c, el único local que aisló los datos con inyección de dependencias.
- **El contexto de 32K es el cuello de botella.** Cline, con unas instrucciones de sistema muy largas, tuvo que compactar el contexto, perdió el hilo y entró en bucle.
- **Son lentos con agentes de instrucciones largas.** En Claude Code, un simple "hola" tardaba entre 47 segundos y 2 minutos, porque el modelo tiene que procesar todas las instrucciones del agente.
- **Tests en verde no significa que funcione.** En test6 y test10 todos los tests pasaban, pero la API no podía arrancar: nadie escribió el `app.listen`. Supertest arranca la app por su cuenta, así que los tests no lo detectan.
- **Hay que pedirles explícitamente que verifiquen su trabajo.** Con el fallo señalado y los pasos de comprobación indicados ("arranca con npm start, comprueba con curl, para el servidor"), lo corrigen en menos de dos minutos. Un modelo grande lo hace sin que se lo pidan; con uno pequeño, la revisión recae sobre quien lo usa.
- **Entre agentes locales:** OpenCode y Claude Code aguantan la tarea; Cline no. Entre OpenCode y Claude Code no hay un ganador claro (una sola prueba por combinación). Para modelos locales se prefiere OpenCode: está pensado para cualquier modelo, sus instrucciones de sistema son más ligeras y no depende de la capa de compatibilidad con la API de Anthropic.
- **Mejor modelo local en calidad: Qwen4-35B-A3B; mejor en equilibrio calidad/tiempo: qwen3.6:35b.** Qwen4 dio los mejores tests de un modelo local (test11 y test11c), pero con Strata tardó entre 15 y 36 minutos, frente a los ~5–6 minutos de qwen3.6 en Ollama. `qwen3-coder:30b` fue más lento y hacía cambios no pedidos; `nemotron-3-nano:30b` (test10) tardó lo mismo que qwen3.6 con peores resultados.
- **Con Strata no se puede separar motor y modelo.** En test11 cambiaron a la vez el motor (Strata) y el modelo (Qwen4), y no hay forma de ejecutar Qwen4 con otro motor en este equipo:
  - Las versiones de Qwen4-35B-A3B en la biblioteca de Ollama ocupan **36–37 GB** (q4_K_M, nvfp4) o 114 GB (bf16). No caben en un Mac de 36 GB.
  - La versión "Compact" de Strata (24,3 GB) cabe porque Strata trocea el modelo a su manera: un GGUF de 11 GB, otro de 3,3 GB y el resto en un formato propio (`pack/`).
  - Al importar en Ollama el GGUF de 11 GB, falla con `unknown model architecture: 'strata-ple'`: es una **arquitectura propia** que solo entiende el motor de Strata.
  - Conclusión: **en un Mac de 36 GB, Qwen4-35B-A3B solo se puede ejecutar con Strata.** Ver los detalles en la [guía de Strata + OpenCode](docs/strata-opencode.md#14-compatibilidad-con-ollama).
- **Razonar menos no siempre ahorra tiempo.** Con Qwen4 en Strata, bajar de high a low ahorró solo un 30 % del tiempo y empeoró bastante la calidad: el modelo se equivocaba más y cada error suponía otra vuelta de editar, ejecutar y corregir. El nivel intermedio (budget) fue el más lento de los tres porque no sabía cuándo parar.
- **Los modelos locales pueden no saber cuándo parar.** En test11c, con los tests ya en verde, el agente seguía revisando y reescribiendo en bucle. Hubo que esperar o pararlo a mano.
- **Lanzar el agente siempre dentro de la carpeta de la tarea.** En un intento de test11c se lanzó en la raíz del repositorio: el agente se puso a leer todas las pruebas anteriores para copiar su estilo y a los 40 minutos seguía sin terminar.

### Por qué un modelo de internet es mejor

- **Tamaño:** el modelo local tiene 35B parámetros, cuantizados a ~4 bits para caber en el Mac. Los de internet tienen de cientos de miles de millones a billones de parámetros (Nemotron 3 Ultra: 550B).
- **Criterio:** el modelo pequeño hace lo que se le pide de forma literal; el grande anticipa (aislar los tests, inyectar dependencias, comprobar la persistencia en disco).
- **Contexto:** 32K en local frente a 256K–1M en internet.
- **Velocidad:** los servidores procesan y generan mucho más rápido.
- **Entrenamiento como agente:** los modelos grandes están entrenados a fondo para usar herramientas.

**Lo que gana el local:** gratis, sin límites, sin conexión y el código no sale de la máquina.

### Modelos gratuitos de OpenRouter

- **Muse Ember 1.1** dio los mejores tests de todas las pruebas (inyección de dependencias con `createApp`, fichero temporal por test, comprobación de la persistencia en disco) y fue el más rápido.
- **Límites de la cuota gratuita** (según lo que se conocía; comprobar en openrouter.ai porque cambian): ~20 peticiones por minuto; ~50 al día sin créditos y ~1.000 al día tras comprar 10 $ de créditos una vez. Los créditos no se gastan al usar modelos gratuitos.
- **Disponibilidad no garantizada:** en test9 apareció un error 429 ("Provider returned error") con solo 37 peticiones en el día. Se debe al límite por minuto o a la saturación del proveedor. Se soluciona esperando y reintentando.
- **Privacidad:** el código sale de la máquina, y muchos proveedores gratuitos guardan las peticiones o las usan para entrenar. No usar con código de la empresa sin consultarlo.

### Experiencia de revisión de cambios

- **Trae:** cambios sobre el propio fichero, en verde y rojo, aprobables trozo a trozo. Es la mejor experiencia, y depende de la interfaz de Trae, no del modelo.
- **Cline:** diff en una pestaña aparte; solo se puede aceptar o rechazar el fichero entero.
- **Claude Code (VS Code):** cambios en una pantalla aparte, y se detiene a pedir aprobación en cada acción. Es una experiencia peor.
- **OpenCode:** los cambios se ven en la terminal; para revisarlos en el editor hay que usar git.

## Conclusión

**Elegido: Trae + Muse Ember 1.1 (gratis) a través de OpenRouter.**

Da la misma experiencia que Trae de pago (revisión de cambios en el propio fichero), con una calidad igual o mejor y en menos tiempo (46 segundos frente a 1:32), sin pagar 30 $ al mes.

| | Gratis | Privado | Calidad |
|---|---|---|---|
| Modelo local | ✅ | ✅ | Junior |
| Modelo gratuito de internet | ✅ | ❌ | Senior |
| Modelo de pago | ❌ | Según contrato | Senior |

Prioridad decidida: **calidad** por encima de privacidad.

**Alternativas:**
- **OpenCode + Muse Ember:** misma calidad, pero los cambios se revisan en la terminal o con git.
- **OpenCode + qwen3.6 local (Ollama):** para tareas pequeñas o código que no deba salir de la máquina. Qwen4-35B-A3B da más calidad, pero en este equipo solo funciona con Strata y es demasiado lento para el día a día.

## Pendiente

- [ ] Comprobar que el **plan gratuito de Trae** permite usar modelos custom antes de cancelar la suscripción.
- [ ] Valorar comprar **10 $ de créditos** en OpenRouter (pago único) para subir el límite diario a ~1.000 peticiones.
- [ ] Ajustar la configuración de OpenCode con el contexto real de Ollama (32768) para los modelos locales (`~/.config/opencode/opencode.json`).
- [x] ~~Probar Qwen4-35B-A3B en Ollama~~: no es posible en este equipo. Las versiones de Ollama no caben en 36 GB y la de Strata usa una arquitectura propia (`strata-ple`) que Ollama no reconoce.
- [ ] Probar otros modelos locales MoE de 30–40B (por ejemplo Flint 1.1, Gemma 4 26B A4B o Nemotron 3.5 Lightning), si están disponibles en Ollama.
