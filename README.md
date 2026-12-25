# Charker & Co. Automotive Detailing

A static site (plain HTML, CSS and JS, no build step) hosted on GitHub Pages.

- `index.html`: the page
- `css/style.css`: styles and brand colours (Midnight Navy #111820, Satin Champagne #BCA78A, Soft Pearl #E9E5DF)
- `js/intro.js`: the buffer intro. It plays once per browser session; add `?intro` to the URL to replay it
- `js/config.js`: **phone, email and service area. Fill these in.** The quote form emails requests to `email`
- `js/main.js`: menu, scroll reveals, quote form
- `img/`: web-ready logo, monogram and icons made from `assets/`

Preview locally with `python -m http.server`, then open http://localhost:8000.
