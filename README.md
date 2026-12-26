# marctalaban.github.io

Portfolio personal. Estático, sin build, sin dependencias.

```
index.html     ← estructura y textos en inglés (se lee aunque no haya JavaScript)
styles.css     ← colores en :root y html[data-theme="dark"], maquetación, animaciones
i18n.js        ← los textos, EN y ES con las mismas claves (menos el detalle de los proyectos)
app.js         ← idioma, tema, menú del móvil, ventanas de detalle y tazas
img/cafe/      ← las tazas; las que van sobre el color de página tienen versión -oscuro
img/           ← capturas de SingularityDB
og-image.png   ← imagen al compartir el enlace
robots.txt, sitemap.xml ← SEO
```

## Antes de publicar

1. **Números.** El 33 % y los 3 países están redactados como cifras del cliente, no como mérito propio directo. Revísalo si prefieres otra formulación.
2. **Modo por defecto.** Claro. Se guarda la preferencia del visitante en `localStorage`.
3. **Enlace en un idioma concreto.** Añade `?lang=es` o `?lang=en`.

## Contacto

El formulario no envía nada por su cuenta: prepara el correo y lo abre en el programa
de correo del visitante. El stack está en `index.html`, en `#stack`; en azul (`<strong>`), lo que
mejor se domina. El botón del pie imprime en la consola el texto `egg.ticket` de `i18n.js`.

## Deploy — GitHub Pages

```bash
git init
git add index.html README.md
git commit -m "portfolio"
git branch -M main
git remote add origin git@github.com:<usuario>/<usuario>.github.io.git
git push -u origin main
```

Settings → Pages → branch `main`, carpeta `/ (root)`. En ~1 min está en
`https://<usuario>.github.io`. Cada push republica.

Dominio propio: Settings → Pages → Custom domain + `CNAME` en tu DNS.

## Deploy — Netlify (alternativa)

`app.netlify.com/drop`, arrastras la carpeta, URL al instante. Sin repo detrás.

## Personalización

Todo el color sale de las variables en `:root` y `html[data-theme="dark"]`.
Ojo con `--page` y `--hero`: las sombras de las fotos llevan mezclado ese color,
así que si los cambias hay que volver a generar las tazas de `img/cafe/`.

Para cambiar un texto, edítalo en `i18n.js` en los dos idiomas y, si es el inglés,
también en `index.html`.

El detalle de cada proyecto y herramienta es un `<dialog class="sheet">` al final de
su sección, con el texto en los dos idiomas: un `<div lang="en">` y un `<div lang="es">`.
Para añadir uno, duplica el `<dialog>` con un `id` nuevo (y sus títulos, `id-t` e `id-te`)
y pon ese `id` en el `data-open` del botón que lo abre.
