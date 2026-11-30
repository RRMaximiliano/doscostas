#!/usr/bin/env python3
"""Fetch the source wikitext this site is built from, pinned to a revision.

Each page is saved as JSON with its title, revision id, timestamp, URL and
wikitext, so the content build is reproducible and every lesson can cite
the exact revision it came from.

Usage: python3 scripts/fetch_sources.py [--refresh]

Pages already on disk are skipped unless --refresh is given.
"""
import json
import sys
import pathlib
import time
import urllib.parse
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
UA = "nicalangs-study/0.1 (personal language-study site)"

SOURCES = [
    # (api host, page title, output path)
    *[
        ("en.wikibooks.org", f"Miskito/{p}", f"sources/wikibooks/miskito/{p.replace(' ', '_')}.json")
        for p in ["Introduction", "Pronunciation"] + [f"Lesson {i}" for i in range(1, 11)]
    ],
    ("en.wikipedia.org", "Nawat grammar", "sources/wikipedia/Nawat_grammar.json"),
    ("en.wikipedia.org", "Nawat language", "sources/wikipedia/Nawat_language.json"),
]


def fetch(host: str, title: str) -> dict:
    params = {
        "action": "query",
        "prop": "revisions",
        "titles": title,
        "rvprop": "ids|timestamp|content",
        "rvslots": "main",
        "format": "json",
        "formatversion": "2",
    }
    url = f"https://{host}/w/api.php?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = json.load(r)
            break
        except urllib.error.HTTPError as e:  # rate limits / transient errors
            if attempt == 4:
                raise
            wait = int(e.headers.get("Retry-After") or 10 * (attempt + 1))
            time.sleep(min(wait, 60))
    page = data["query"]["pages"][0]
    rev = page["revisions"][0]
    return {
        "host": host,
        "title": page["title"],
        "revid": rev["revid"],
        "timestamp": rev["timestamp"],
        "url": f"https://{host}/w/index.php?title={urllib.parse.quote(page['title'].replace(' ', '_'))}&oldid={rev['revid']}",
        "license": "CC BY-SA 4.0",
        "wikitext": rev["slots"]["main"]["content"],
    }


def main() -> None:
    refresh = "--refresh" in sys.argv
    for host, title, out in SOURCES:
        if (ROOT / out).exists() and not refresh:
            continue
        rec = fetch(host, title)
        path = ROOT / out
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(rec, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"{title}: rev {rec['revid']} ({len(rec['wikitext'])} chars)")
        time.sleep(2)


if __name__ == "__main__":
    main()
