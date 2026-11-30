# Dos Costas

Live site: <https://rrmaximiliano.github.io/doscostas/>

A study site for two Indigenous languages of Nicaragua:

- **Miskito** (Miskitu), the living language of the Caribbean coast.
- **Nawat** (Náhuat, Pipil), the language of the Nicarao on the Pacific
  side. It died out in Nicaragua in the late 1800s; the lessons follow
  Salvadoran Nawat, its closest living form.

Each lesson has model sentences with tap-a-word glosses, exercises with
hidden answers, a vocabulary list and "say it" prompts. Any lesson can be
added to a spaced-repetition review deck, which is saved in the browser.

## Rule: no invented language data

Every sentence in Miskito or Nawat comes from an openly licensed source,
pinned to a page revision:

| Language | Source | How it is used |
|---|---|---|
| Miskito | [Miskitu Aisas!](https://en.wikibooks.org/wiki/Miskito/Contents) (Wikibooks) | Pronunciation and lessons 1–10 converted by `scripts/build_miskito.py`. Text is not reworded. |
| Nawat | [Nawat grammar](https://en.wikipedia.org/wiki/Nawat_grammar) (Wikipedia) | Lessons 0–7 arranged in `scripts/build_nawat.py`. The build fails if any Nawat example, its translation, or a vocabulary headword is not found word for word in the source. |

Word glosses on tap come only from each course's own vocabulary lists.

## Images

Each lesson has a public-domain plate from Wikimedia Commons: stone
sculptures from Zapatera and Ometepe drawn for Carl Bovallius's *Nicaraguan
Antiquities* (1886) for Nawat, and 18th- and 19th-century charts of the
Mosquito Shore for Miskito. `scripts/fetch_plates.py` downloads them,
refuses anything not marked public domain, converts them to WebP and writes
credits to `content/plates.json`. The About page lists every credit.

## Design

`DESIGN.md` documents the colour tokens, type and rules. In short: Geist
for the interface, Newsreader for anything in Miskito or Nawat, plates on a
light mount, no decorative chrome.

## Run it

```sh
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # type-check and build to dist/
```

Pushing to `main` deploys the site to GitHub Pages through
`.github/workflows/pages.yml`.

## Rebuild the content

```sh
python3 scripts/fetch_sources.py            # download sources (skips files already present)
python3 scripts/fetch_sources.py --refresh  # re-download newest revisions
python3 scripts/fetch_plates.py             # download plates (needs cwebp for WebP)
pnpm content                                # regenerate content/*.json
```

`sources/` holds the exact wikitext and revision IDs the lessons were built
from, so the build is reproducible offline. Review `git diff content/` after
a refresh: an upstream edit can change lesson text.

The pinned Wikibooks revision of *Miskito/Pronunciation* contains stray text
("awu travil apu") after the title. The parser drops it and says so on
stderr.

## Layout

```
scripts/   fetch_sources.py, fetch_plates.py, build_miskito.py, build_nawat.py
sources/   pinned wikitext snapshots (CC BY-SA 4.0)
content/   generated lesson JSON (CC BY-SA 4.0) and plate credits
public/    plates (public domain)
src/       React + TypeScript site (Vite)
```

## Next steps

- Audio: link or embed recordings from the Pipil Living Dictionary
  (livingdictionaries.app/pipil) and the AILLA Miskitu collection, where
  their licenses allow.
- More Nawat: the grammar article has material for further lessons
  (directional prefix, verb sequences, word formation).
- A Nicarao heritage unit: Nicaraguan place names and Nawat words from
  *El Güegüense*, once a sourced word list exists.
- Export the review deck to Anki.

## License

Code: MIT ([LICENSE](LICENSE)). Lesson content: CC BY-SA 4.0
([CONTENT-LICENSE.md](CONTENT-LICENSE.md)).
