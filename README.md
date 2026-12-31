# Ming Tech Books

The English-language ebook catalog for Ming Tech. This is a static website made with plain HTML, CSS, and JavaScript. GitHub Pages can serve these files directly without a build step.

## Preview locally

Run from this directory:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000/. The custom 404 page uses the planned GitHub Pages subpath, `/ming-tech-books/`.

## Import or update a book

The importer requires Python 3.9 or later and Pillow (`python3 -m pip install Pillow`).

```bash
python3 scripts/add_book.py /workspace/ebook-01
```

The ebook folder should contain:

- `listing.md`: title, subtitle, description, price, and any available store links.
- `chapters/*.md`, or a combined `manuscript.md`.
- `covers/`: the front cover, preferably `covers/cover.png`, `.jpg`, or `.webp`.
- `images/`: illustrations. Markdown image alt text is reused on the website.

The first import replaces the marked placeholder for book 1 and creates a page at `books/<slug>/`. Run the same command again to update that book. Import another folder to add another book. Existing purchase links are preserved unless new links are supplied. Cover and sample images are optimized and copied into `assets/books/<slug>/`.

Supported listing formats include Markdown headings, bold labels, two-column tables, and simple front matter:

```markdown
**Title:** Book title
**Subtitle:** Book subtitle
**Price:** $7.99

## Description
Describe the book here.

## What you'll learn
- First learning point
- Second learning point

## Gumroad
https://your-store.gumroad.com/l/your-book
```

Table of contents, learning points, and a free excerpt are taken from the manuscript when the listing does not provide them.

Options:

```bash
# Preview extracted data without writing files
python3 scripts/add_book.py /workspace/ebook-01 --dry-run

# Supply purchase links or override the price, slug, or cover
python3 scripts/add_book.py /workspace/ebook-01 --gumroad "https://..." --payhip "https://..." --books2read "https://..." --google-play "https://..." --price 7.99

# Refresh the static HTML after editing js/books.js manually
python3 scripts/add_book.py --render
```

Use `--allow-draft` only to import an unfinished ebook. Use `--new` to force a separate entry.

## Book data

`js/books.js` is the single data file for the catalog. Keep its contents between the `BOOK DATA` markers as valid JSON.

Each book has these purchase fields:

- `buy.gumroad`
- `buy.payhip`
- `buy.books2read` — Draft2Digital Books2Read universal link
- `buy.googlePlay`

Leave unavailable URLs as empty strings. Those buttons are hidden automatically. Editing this file updates the visible pages in the browser immediately. Run `python3 scripts/add_book.py --render` before publishing manual edits so the stored HTML, social metadata, structured data, sitemap, and detail-page files also match.

## Publish later

Publish the contents of this directory to `add03141-spec/ming-tech-books` and enable GitHub Pages for the root of the chosen branch. The intended address is https://add03141-spec.github.io/ming-tech-books/. Keep the `.nojekyll` file.

Before publishing, replace or remove placeholder content. Placeholder book pages are excluded from the sitemap and marked `noindex`.

GitHub honors `robots.txt` only at the root of a host. The included file still identifies the sitemap for this project site.

## Brand and fonts

Colors, logo, Fraunces, and Inter follow the existing Ming Tech storefronts. Literata is used for longer reading text. Fonts are self-hosted; their SIL Open Font License files are in `assets/fonts/`.
