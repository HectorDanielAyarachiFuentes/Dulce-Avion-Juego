# Agent Guidelines — Dulce Avión 3D

Directrices de arquitectura y flujo de trabajo para **Dulce Avión 3D** (Three.js + ES6 Modules). Para el mapa completo de archivos y responsabilidades, consulta `AI_GUIDE.json` primero.

## Reglas de Desarrollo
1. **JSDoc en línea 1:** Todo `.js` nuevo o modificado debe iniciar en la línea 1 con un bloque JSDoc resumiendo su responsabilidad y exportaciones.
2. **Paleta y Color:** Usar colores desde `js/utils/colors.js` y mantener `THREE.LinearSRGBColorSpace` en `js/scene.js`.
3. **Estado Centralizado:** Usar `js/core/GameState.js` para todo estado global.
4. **Ahorro de Tokens:** Leer `AI_GUIDE.json` antes de explorar; no buscar ni leer dentro de `libs/`.

## GitNexus (Code Intelligence)
Índice: **Dulce-Avion-Juego**. Para cambios estructurales, refactors o lógica en `gameLoop`/managers:
- **Explorar:** `query({search_query: "..."})` o `context({name: "Simbolo"})` antes de leer archivos completos.
- **Impacto:** `impact({target: "Simbolo", direction: "upstream"})` antes de editar funciones/clases compartidas; revisar riesgo HIGH/CRITICAL o `UNKNOWN`.
- **Validar:** `detect_changes({scope: "all"})` antes de commitear y `node .gitnexus/run.cjs analyze --index-only` si se añaden/mueven archivos.
- *Excepción:* Cambios cosméticos o locales triviales (CSS, textos en `index.html`, valores en `colors.js`) no requieren análisis de impacto.
- Skills locales en `.agents/skills/gitnexus-*`.
