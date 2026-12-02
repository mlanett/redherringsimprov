# The Red Herrings

Website for the Red Herrings, the San Francisco improv troupe behind *A Stab in the Dark*, a fully improvised murder mystery.

Served with GitHub Pages at https://redherringsimprov.com.

## Updating the site

It's plain HTML, with no build step. Edit a file on GitHub and the site updates within a minute or two.

- **Show dates:** in `index.html` and `shows/index.html`, each show is an `<article class="ticket" data-date="YYYY-MM-DD">`. Copy one to add a date. Past dates hide themselves, and the "Next show" line on the home page follows the list.
- **Photos:** add web-sized JPEGs (about 1400px wide) to `assets/img/`, then copy a `<figure>` in the "From the scene" strip.
- **Styles:** colors and fonts are the tokens at the top of `assets/style.css`.
- **Domain:** `CNAME` holds `redherringsimprov.com`.
