# bellavista.social

Red social del barrio de Bellavista (Sevilla).

```bash
npm install
npm run dev
npm test
npm run build
```

## Estructura

```
src/
  App.jsx           esqueleto de la página
  routes.js         tabla de pantallas
  api/              acceso a datos (por ahora localStorage)
  data/             contenido fijo: lugares, historia, fiestas, tipos
  pages/            una carpeta por pantalla (inicio/Inicio.jsx + su CSS)
  components/
    layout/         barra superior, navegación y columnas laterales
    posts/          tarjeta, lista, comentarios y formulario de publicar
    ui/             piezas genéricas: Icon, Avatar, EmptyState, Toast…
  lib/              fechas, texto, rutas, avisos, preferencias, useData
  styles/global.css variables de color y clases comunes
tests/              node --test
```

Las pantallas leen con `useData()` y escriben con las funciones de `src/api/index.js`. Todos los imports entre archivos usan `@/` como raíz de `src/`; solo el CSS de cada componente se importa con `./`. En las pruebas el alias lo resuelve `tests/alias.js`.
