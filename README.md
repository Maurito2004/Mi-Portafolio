# Portafolio · Mauro Matias Mamani

Sitio personal estático (HTML, CSS y JavaScript sin frameworks), listo para GitHub Pages.

## Estructura

```
index.html          Página principal
404.html            Página de error (GitHub Pages la usa sola)
css/styles.css      Estilos, variables de color y modo claro/oscuro
js/main.js          Tema, menú móvil, filtros, modales, copiar email y formulario
assets/img/         Foto de perfil, favicon, imagen para compartir y capturas (ver su README)
assets/cv/          CV en PDF (ver su README)
```

Todas las rutas son relativas, así que funciona tanto en `https://maurito2004.github.io/` como en un subdirectorio (`https://maurito2004.github.io/portafolio/`).

## Verlo en tu compu

Abrí una terminal en esta carpeta y corré:

```powershell
python -m http.server 8080
```

Después entrá a <http://localhost:8080>. (Abriendo `index.html` con doble clic también se ve, pero el botón del CV queda deshabilitado porque el navegador no puede verificar si el PDF existe.)

## Publicar en GitHub Pages

1. Creá un repositorio en GitHub.
   - Para que quede en `https://maurito2004.github.io/`, el repo tiene que llamarse exactamente `Maurito2004.github.io`.
   - Con cualquier otro nombre (por ejemplo `portafolio`), queda en `https://maurito2004.github.io/portafolio/`.
2. Subí todos los archivos de esta carpeta a la rama `main`:
   ```powershell
   git init
   git add .
   git commit -m "Primera versión del portafolio"
   git branch -M main
   git remote add origin https://github.com/Maurito2004/Maurito2004.github.io.git
   git push -u origin main
   ```
3. En GitHub, entrá al repo → **Settings** → **Pages**.
4. En **Build and deployment** → **Source**, elegí **Deploy from a branch**.
5. En **Branch**, elegí `main` y la carpeta `/ (root)`. Tocá **Save**.
6. Esperá uno o dos minutos y recargá la página de Settings → Pages: arriba aparece el link publicado.

Cada vez que hagas `git push` a `main`, el sitio se actualiza solo.

## Pendientes antes de difundirlo

- Subir el CV a `assets/cv/CV_Mauro_Mamani.pdf` (sin DNI ni fecha de nacimiento).
- Reemplazar las ilustraciones provisorias de los proyectos por capturas reales (buscá `REEMPLAZAR CON CAPTURA REAL` en `index.html`).
- Reemplazar `assets/img/og.png` por una imagen final para compartir.
- Buscar `PENDIENTE` en `index.html` para ver lo que falta completar.

Las imágenes de Open Graph usan ruta relativa para que funcione en cualquier carpeta. Si querés que LinkedIn la tome siempre bien, cuando tengas la URL final cambiá `assets/img/og.png` por la URL completa (por ejemplo `https://maurito2004.github.io/assets/img/og.png`) en las etiquetas `og:image` y `twitter:image`.
