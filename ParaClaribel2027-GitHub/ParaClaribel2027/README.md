# Para Claribel · Feliz Año Nuevo 2027 (De Israel)

Página web interactiva de **Año Nuevo 2027** preparada para subir directamente a **GitHub Pages**.

## Estructura

```text
ParaClaribel2027/
├── .nojekyll                              # Permite servir todos los archivos en GitHub Pages
├── index.html                             # Página principal
├── css/style.css                          # Diseño responsive, Polaroids y estilo de la carta
├── js/
│   ├── config.js                          # Textos, frases, fotos y carta (fácil de editar)
│   ├── audio.js                           # Reproductor MP3 + melodía ambiental automática
│   └── app.js                             # Galaxia 3D, agujero negro, Polaroids y fuegos
├── assets/
│   ├── foto1.jpg ... foto5.jpg            # Tus 5 fotos (foto2 ya enderezada y sin bordes)
│   ├── perfil-israel.jpg                  # Foto de perfil de Israel
│   └── LEEME_MUSICA.txt                   # Instrucciones para agregar musica.mp3
└── ParaClaribel2027-unsoloarchivo.html    # Versión todo-en-uno para abrir con doble clic o enviar por WhatsApp
```

## Cómo subirlo a GitHub Pages (paso a paso)

1. Descomprime `ParaClaribel2027-GitHub.zip`.
2. Entra a [github.com](https://github.com) y crea un **repositorio nuevo público** (por ejemplo: `para-clari-2027`).
3. En el repositorio, haz clic en **uploading an existing file** (o **Add file → Upload files**).
4. Arrastra **todo el contenido** que está dentro de la carpeta `ParaClaribel2027/` (no la carpeta vacía padre, sino `index.html`, `.nojekyll`, `css/`, `js/`, `assets/`, `README.md`) y pulsa **Commit changes**.
5. Ve a **Settings → Pages**.
6. En **Source**, elige **Deploy from a branch**, selecciona la rama **`main`** y carpeta **`/ (root)`**, luego haz clic en **Save**.
7. Espera ~1–2 minutos y abre el enlace que aparece arriba:
   `https://TU-USUARIO.github.io/para-clari-2027/`

## Controles de la página

- **Inicio:** Reloj 11:59 p. m. + botón **TE DESEO LO MEJOR · PULSA AQUÍ**.
- **Arrastrar:** Gira la galaxia 3D.
- **Rueda / pellizco:** Acerca o aleja la vista.
- **Tocar una foto Polaroid:** Abre el recuerdo en grande con su frase (y flechas `← / →`).
- **Botón inferior "Pulsa para leer la carta"** (o el sobre dorado flotante): Abre la carta completa de Israel para Claribel.
- **Estrella dorada (★):** Activa o pausa la música.
- **Mini botones (`▣`, `♥`, `✧`, `↺`):** Galería de fotos, figura central, fuegos artificiales y centrar cámara.

## Música opcional

Para que suene una canción propia en GitHub Pages, coloca el archivo MP3 dentro de `assets/` con el nombre **`musica.mp3`**. Si no lo agregas, sonará una melodía suave de piano automáticamente.
