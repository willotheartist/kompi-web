# Customer pages

`/customers` and `/customers/{creators,small-business,brands,agencies,communities,events}` are static pages in the cinematic style. The routes are rewrites in `next.config.ts`.

- `pages.py` holds each page's content: headline, sample Cards and their pop-ups, the "three ways in" story, report numbers and FAQs.
- `build.py` fills the template and writes `public/customers-site/<slug>.html`.
- `_header.html` and `_footer.html` are the shared navigation and footer.

To change a page, edit `pages.py`, then run this from the repository root and commit the regenerated HTML.

```sh
python3 scripts/customer-pages/build.py
```

Shared files in `public/customers-site/`:

- `kompi.css`, `navigation.js`: branding, menus and footer (from the Creators design)
- `customers.css`, `customers.js`: page layout, the film-to-Card transition, pop-ups and reports
- `film.js`, `lettering.js`: video playback, scrolling and the inflatable words (Card., bio., click?, Sell, page., links.)
- `assets/`, `motion/`: photos, 3D loops, fonts and lettering sheets
- `film/<slug>/`: each page's opening film (`wide` and `tall`, MP4 plus a poster frame). The hub reuses `/cinematic/film`.

Names, prices, dates and numbers on the sample Cards and reports are illustrative. Only mention features that Kompi has.
