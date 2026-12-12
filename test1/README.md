# test1 · Exploración inicial con extensiones de VS Code

## Qué se probó

Fue el punto de partida de toda la comparativa: la idea era sustituir Trae de pago por **una extensión de VS Code con un modelo local**.

Se probaron estas extensiones:

- **Roo Code**
- **Kilo Code**
- **Cline**
- **Continue**

## Resultados

No se sacó nada útil. Ninguna de las extensiones dio una experiencia aprovechable con el modelo local en esta primera exploración, y no se llegó a medir tiempos ni calidad de forma sistemática.

Sobre Continue, además, se vio que tenía una valoración muy baja en el marketplace de VS Code y llevaba más de seis meses sin actualizarse.

## Qué salió de aquí

El fracaso de esta prueba llevó a plantear la comparativa de forma más ordenada:

- un **prompt común** para todas las pruebas (ver [README general](../README.md)),
- medir **tiempo, tests, arranque de la API y calidad del código**,
- probar también **agentes de terminal** (OpenCode, Claude Code) y **modelos de internet**.

Cline se volvió a probar de forma controlada en [test3](../test3/README.md).
