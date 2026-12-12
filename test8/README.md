# test8 · OpenCode + Meta Muse Ember 1.1 (OpenRouter, gratis)

## Qué se probó

- **Herramienta:** OpenCode, desde la terminal.
- **Modelo:** `meta/muse-ember-1.1:free` a través de OpenRouter.
  - Según su ficha: modelo de ejecución "ligero" de Meta, pensado para agentes de programación; 1,05M de contexto; tamaño no publicado.
  - Era el más usado de los gratuitos (8,77 billones de tokens) y estaba en el puesto 18 de programación en el ranking de OpenRouter. Ese ranking mide cuánto se usa un modelo, no lo bueno que es.
  - Variante de razonamiento: **default**.
- **Prompt:** el común de la comparativa (ver [README general](../README.md)).

## Resultados

| Métrica | Resultado |
|---|---|
| Tiempo total | **0:53** (el código estaba escrito a los ~40 s) |
| `npm test` | ✅ Todos en verde |
| La API arranca | ✅ Se queda escuchando |
| Peticiones a OpenRouter | **11** |
| Calidad | **Senior, el mejor** |

## Revisión de los tests

Los mejores de todas las pruebas, incluida la de Trae de pago.

- ✅ **Diseño de nivel senior:** la app se crea con `createApp({ filePath })`, que recibe el fichero de datos como parámetro (**inyección de dependencias**). Los tests le pasan un fichero temporal y la API real usa el suyo, sin variables de entorno ni trucos. Test4 lo resolvió con una variable de entorno, que funciona pero es menos limpio.
- ✅ **Aislamiento total:** cada test crea su propia carpeta temporal (`mkdtemp`) y la borra al terminar (`t.after`). Los datos reales nunca se tocan, y los tests se podrían ejecutar en paralelo.
- ✅ **Comprueba la persistencia de verdad:** después del POST lee el fichero JSON para ver que el marcador se ha guardado.
- ✅ **Casos extra:** title con solo espacios, tags inválidos, el PUT conserva `id` y `createdAt`, DELETE con 204 y comprobación posterior en GET y en la lista.
- ➖ En los errores comprueba que haya un mensaje (string no vacío), pero no qué dice. En eso test7 fue más preciso.

## Experiencia de revisión

OpenCode enseña los cambios en la terminal, no en el editor. Para revisarlos en el editor hay que usar git (panel de Source Control).

## Valoración

Iguala o supera al modelo de pago de Trae y es el más rápido de todos, gratis.
