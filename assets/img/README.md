# Imágenes

| Archivo | Para qué | Tamaño recomendado |
|---|---|---|
| `perfil.jpg` | Foto de perfil del inicio (se muestra circular) | 800 × 800 px, JPG |
| `og.png` | Imagen al compartir el link en LinkedIn, WhatsApp, etc. (hoy es un placeholder) | 1200 × 630 px, PNG |
| `favicon.svg` | Ícono de la pestaña | SVG |

## Capturas de proyectos

Cada tarjeta de proyecto en `index.html` tiene un comentario `<!-- REEMPLAZAR CON CAPTURA REAL: ... -->` con el nombre de archivo sugerido:

- `proyecto-blotta.jpg`
- `proyecto-esme.jpg`
- `proyecto-batteryhub.jpg`
- `proyecto-diseno.jpg`
- `proyecto-soporte.jpg`

Usá proporción 16:10 (por ejemplo 1280 × 800 px) y guardalas en esta carpeta. Después, en `index.html`, reemplazá el `<svg>...</svg>` de esa tarjeta por:

```html
<img src="assets/img/proyecto-esme.jpg" alt="Captura de Esme en el escritorio de Windows" width="1280" height="800" loading="lazy">
```

Escribí un `alt` que describa lo que se ve en la captura.
