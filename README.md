# Landing de Nori

La página de [lab.lorspi.com/nori](https://lab.lorspi.com/nori/). Vive en la rama `landing`, separada del código de la app (que está en `main`), y GitHub Pages la sirve tal cual: HTML, CSS y JavaScript, sin compilar nada. Comparte estructura y diseño con la [landing de Kora](https://github.com/lorspi/Kora/tree/landing).

## Qué hay aquí

| Ruta | Qué es |
| --- | --- |
| `index.html` | Los textos y las secciones |
| `estilo.css` | El diseño. Los colores de la marca son las variables del principio |
| `demo.js` | La ventana animada: qué pantallas muestra cada característica, el encuadre, el puntero y las leyendas |
| `demo/` | Las pantallas (`.webp`), los pasos con movimiento (`.mp4`) y dónde está cada botón en ellas (`marcas.js`) |
| `letra/`, `img/` | La tipografía Sen (licencia OFL) y las imágenes |
| `.herramientas/` | Los programas que generan las pantallas y los proyectos de muestra. No se publican |

GitHub Pages no publica las carpetas que empiezan por punto. Por eso **no hay que añadir un archivo `.nojekyll`**. Aun así, el repositorio es público y cualquiera puede verlas en GitHub.

## Verla en local

`node .herramientas/servir.mjs` y abre [localhost:5211/nori/](http://localhost:5211/nori/).

## Publicarla

En GitHub: **Settings → Pages → Deploy from a branch → `landing` / (root)**.

## Cambios habituales

- **Añadir una característica:** un `<li data-escena="…">` en `index.html` y su escena en `demo.js`. Al principio de `demo.js` se explica cada campo.
- **Renovar las pantallas:** sigue los pasos del principio de `.herramientas/pantallas.mjs`. Puedes repetir solo una escena.
- **Añadir la primera guía en video:** comprímela a `video/`, junto a su `.vtt` y su portada, y pon esto al principio de la sección `novedades` de `index.html`. El estilo ya está en `estilo.css`:

  ```html
  <h2>Guías en video</h2>
  <div class="videos">
    <figure>
      <video controls preload="none" playsinline width="1280" height="720" poster="video/guia.webp" aria-label="Guía: …">
        <source src="video/guia.mp4" type="video/mp4">
        <track kind="captions" srclang="es" label="Español" src="video/guia.vtt">
      </video>
      <figcaption><h3>Título</h3><p>De qué trata. 1 min 30 s.</p></figcaption>
    </figure>
  </div>
  ```

  `ffmpeg -i guia.mp4 -vf scale=1280:-2 -c:v libx264 -crf 27 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart video/guia.mp4`
