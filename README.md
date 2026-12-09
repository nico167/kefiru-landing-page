# KÉFIRÚ Landing Page

Landing page estática para KÉFIRÚ. La versión 2 presenta el logo oficial, fotos y video del prototipo, un carrusel accesible y contenido revisado en lenguaje claro.

Todos los recursos se enlazan mediante rutas relativas dentro de `assets/img/`; no se requieren rutas propias de una computadora.

## Desarrollo local

- Abrir `index.html` directamente en el navegador.
- O ejecutar `npm install` y `npm run dev`.
- Ejecutar `npm test` para las pruebas de escritorio, móvil y vista de impresión.
- Ejecutar `npm run export:pdf` y `npm run export:zip` para crear los archivos de entrega.

El proyecto es estático y no necesita backend ni base de datos. El repositorio remoto se aloja en GitHub; evita incluir información privada en contenido público.

## GitHub Pages

El flujo `.github/workflows/pages.yml` ejecuta las pruebas de Playwright y despliega los archivos estáticos al hacer push a `main`. También se puede iniciar manualmente desde la pestaña **Actions** de GitHub.
