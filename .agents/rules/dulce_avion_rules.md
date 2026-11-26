# Reglas del Proyecto Dulce Avión 3D

- **JSDoc Inicial**: Todo archivo JS en `js/` debe iniciar en la línea 1 con un bloque JSDoc resumiendo su función y exportaciones.
- **Paleta y Estado**: Usar `js/utils/colors.js` para colores/materiales y `js/core/GameState.js` para estado global.
- **Rendimiento Three.js**: Evitar instanciar `Geometry` o `Material` dentro de `update()` o `gameLoop`.
- **Token Economy**: Consultar `AI_GUIDE.json` o GitNexus (`context`/`query`) antes de leer archivos grandes; no leer ni buscar dentro de `libs/`.
- **Documentación Viva**: Actualizar `AI_GUIDE.json` si cambia la responsabilidad de un módulo.
