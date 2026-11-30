#!/usr/bin/env python3
"""Download the public-domain plates used as imagery, with their credits.

Pacific (Nawat): stone sculptures from Zapatera and Ometepe islands in Lake
Nicaragua, drawn for Carl Bovallius, *Nicaraguan Antiquities* (1886).
Caribbean (Miskito): historical charts of the Mosquito Shore.

All files come from Wikimedia Commons and are checked to be public domain
before download. Images go to public/plates/, credits to content/plates.json.

Usage: python3 scripts/fetch_plates.py [--refresh]
"""
import json
import pathlib
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "plates"
CREDITS = ROOT / "content" / "plates.json"
UA = "nicalangs-study/0.1 (personal language-study site)"

# id, Commons file title, coast, kind, caption, width to fetch
PLATES = [
    # Pacific: Bovallius, Nicaraguan Antiquities (1886)
    ("zapatera-pl3", "Book Nicaraguan Antiquities scan page 65 B Pl 3.jpg", "pacific", "engraving-color",
     "Stone statue, Zapatera Island, Lake Nicaragua", 1400),
    ("zapatera-pl1", "Book Nicaraguan Antiquities scan page 61 A Pl 1.jpg", "pacific", "engraving-color",
     "Stone statue, Zapatera Island, Lake Nicaragua", 1400),
    ("zapatera-pl2", "Book Nicaraguan Antiquities scan page 63 B Pl 2.jpg", "pacific", "engraving-color",
     "Stone statue, Zapatera Island, Lake Nicaragua", 1400),
    ("bovallius-pl15", "Book Nicaraguan Antiquities scan page 89 M Pl 15.png", "pacific", "engraving",
     "Seated stone figure, Lake Nicaragua", 1200),
    ("bovallius-pl16", "Book Nicaraguan Antiquities scan page 91 N Pl 16.png", "pacific", "engraving",
     "Stone figure, Lake Nicaragua", 1200),
    ("bovallius-pl18", "Book Nicaraguan Antiquities scan page 95 P Pl 18.png", "pacific", "engraving",
     "Seated figure on a carved pedestal, Lake Nicaragua", 1200),
    ("bovallius-pl12", "Book Nicaraguan Antiquities scan page 83 I Pl 12.png", "pacific", "engraving",
     "Figure with a bird headdress, Lake Nicaragua", 1200),
    ("bovallius-pl11", "Book Nicaraguan Antiquities scan page 81 H Pl 11.png", "pacific", "engraving",
     "Figure with an animal headdress, Lake Nicaragua", 1200),
    ("bovallius-pl13", "Book Nicaraguan Antiquities scan page 85 K Pl 13.png", "pacific", "engraving",
     "Seated figure with an animal headdress, Lake Nicaragua", 1200),
    ("bovallius-pl23", "Book Nicaraguan Antiquities scan page 105 β Pl 23.png", "pacific", "engraving",
     "Crouching stone figure, Lake Nicaragua", 1200),
    ("bovallius-pl17", "Book Nicaraguan Antiquities scan page 93 O Pl 17.png", "pacific", "engraving",
     "Stone figure with a broad headdress, Lake Nicaragua", 1200),
    ("bovallius-pl31", "Book Nicaraguan Antiquities scan page 121 ι Pl 31.png", "pacific", "engraving",
     "Carved stone column, Lake Nicaragua", 1200),
    ("zapatera-map", "Book Nicaraguan Antiquities scan page 147.png", "pacific", "engraving",
     "Sketch map of Zapatera Island", 1600),
    # Caribbean: Mosquito Shore charts
    ("mosquito-shore-loc", "Map of the Mosquito Shore, Nicaragua, Central America LOC 2004629024.jpg", "caribbean", "map",
     "Map of the Mosquito Shore, Nicaragua", 1800),
    ("mosquito-windward", "A draught of the windward coast of the Mosquito shore - btv1b59708025.jpg", "caribbean", "map",
     "The windward coast of the Mosquito Shore", 1800),
    ("mosquito-chart", "A map or chart of the Mosquito Shore - with the islands, keys, rocks and shoals, adjacent to (or between) it and Iamaica LOC 2004627358.jpg", "caribbean", "map",
     "The Mosquito Shore, with the islands, keys and shoals off it", 1800),
    ("blewfields-harbour", "A plan of Blewfields Harbour on the Mosquito Shore.jpg", "caribbean", "map",
     "Plan of Bluefields harbour", 1800),
    ("mosquitia", "Mosquitia or the Mosquito Shore with the Eastern Part of Yucatan.jpg", "caribbean", "map",
     "Mosquitia, or the Mosquito Shore", 1800),
    ("mosquito-observation", "Map of the Mosquito Shore from real observation and remarks.png", "caribbean", "map",
     "The Mosquito Shore, from real observation and remarks", 1800),
]


def api(params: dict) -> dict:
    params = {**params, "format": "json", "formatversion": "2"}
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(get(url))


def get(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(6):
        try:
            return urllib.request.urlopen(req, timeout=60)
        except urllib.error.HTTPError as e:
            if attempt == 5 or e.code not in (429, 500, 502, 503, 504):
                raise
            time.sleep(int(e.headers.get("Retry-After") or 8 * (attempt + 1)))


# Commons metadata is free text; these are the cleaned-up credits.
ARTIST_FIX = {
    "mosquito-windward": "Stephen J. Field",
    "mosquito-shore-loc": "H. G. Higley and Sam D. Spellman",
    "mosquito-chart": "David Lambi",
    "mosquito-observation": "David Lamb and John Christopher",
    "blewfields-harbour": "Joseph Smith Speer",
}
DATE_FIX = {"mosquito-windward": "18th century", **{p[0]: "1886" for p in PLATES if p[1].startswith("Book Nicaraguan")}}


def strip_html(s: str) -> str:
    import html
    import re
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or ""))).strip()


def read_width(path: pathlib.Path) -> int:
    """Pixel width of a PNG or JPEG, read from its header."""
    import struct
    data = path.read_bytes()
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">I", data[16:20])[0]
    i = 2
    while i < len(data):
        marker, size = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
        if marker in (0xC0, 0xC1, 0xC2):
            return struct.unpack(">H", data[i + 7:i + 9])[0]
        i += 2 + size
    return 0


def to_webp(path: pathlib.Path, max_width: int = 1400) -> pathlib.Path:
    """Shrink to WebP when cwebp is available; keep the original otherwise."""
    import shutil
    import subprocess
    if path.suffix == ".webp" or not shutil.which("cwebp"):
        return path
    out = path.with_suffix(".webp")
    args = ["cwebp", "-quiet", "-q", "74", str(path), "-o", str(out)]
    if read_width(path) > max_width:  # never upscale
        args[4:4] = ["-resize", str(max_width), "0"]
    subprocess.run(args, check=True)
    path.unlink()
    return out


def main() -> None:
    refresh = "--refresh" in sys.argv
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    old = {p["id"]: p for p in json.loads(CREDITS.read_text())} if CREDITS.exists() else {}
    credits = []
    for pid, title, coast, kind, caption, width in PLATES:
        if pid in old and (ROOT / "public" / old[pid]["src"]).exists() and not refresh:
            credits.append({**old[pid], "caption": caption, "coast": coast, "kind": kind})
            continue
        d = api({"action": "query", "prop": "imageinfo", "titles": f"File:{title}",
                 "iiprop": "url|size|extmetadata", "iiurlwidth": width})
        page = d["query"]["pages"][0]
        if "imageinfo" not in page:
            sys.exit(f"missing on Commons: {title}")
        ii = page["imageinfo"][0]
        md = ii["extmetadata"]
        lic = md.get("LicenseShortName", {}).get("value", "")
        if "public domain" not in lic.lower() and "no restrictions" not in lic.lower() and lic.upper() not in ("PD", "CC0"):
            sys.exit(f"not public domain ({lic}): {title}")
        thumb = ii["thumburl"]
        ext = pathlib.Path(urllib.parse.urlparse(thumb).path).suffix.lower() or ".jpg"
        dest = OUT_DIR / f"{pid}{ext}"
        dest.write_bytes(get(thumb).read())
        dest = to_webp(dest)
        credits.append({
            "id": pid,
            "src": f"plates/{dest.name}",
            "width": min(ii["thumbwidth"], 1400),
            "height": round(ii["thumbheight"] * min(ii["thumbwidth"], 1400) / ii["thumbwidth"]),
            "coast": coast,
            "kind": kind,
            "caption": caption,
            "artist": ARTIST_FIX.get(pid) or strip_html(md.get("Artist", {}).get("value")),
            "date": DATE_FIX.get(pid) or strip_html(md.get("DateTimeOriginal", {}).get("value")),
            "license": lic,
            "commons": ii["descriptionurl"],
        })
        print(f"{pid}: {ii['thumbwidth']}x{ii['thumbheight']} {lic}")
        time.sleep(1.5)
    CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
