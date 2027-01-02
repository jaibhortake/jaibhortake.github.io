# jaibhortake.github.io

My portfolio website: https://jaibhortake.github.io

Plain HTML, CSS and JavaScript with no build step. Each page is its own folder, such as `projects/index.html`. The home page is `index.html`.

- `style.css` holds the looks. Colours for light and dark mode are at the top.
- `script.js` runs the drawings, light and dark mode, the menu and the scroll animation.
- `home.js` draws the particles on the home page. The words are in `index.html`.
- `lab.js` runs the three Live lab tools on the home page.
- `terminal.js` runs the Find window. It reads all pages, so new text is found by itself.

The header and footer are repeated in every page, so change them in all six files. Push to `main` to update the site.

After changing `style.css` or a `.js` file, change its `?v=` value in the pages that load it. Browsers then fetch the new file at once.
