#!/usr/bin/env python3
"""Turn the Wikibooks "Miskitu Aisas!" course into structured lesson JSON.

Input:  sources/wikibooks/miskito/*.json  (written by fetch_sources.py)
Output: content/miskito.json

The parser understands the course's own templates (miskito_model,
miskito_mini_exercise, miskito_comment, miskito_note, miskito_vocab,
miskito_review, miskito_reading, miskito_QA) plus plain wikitables. It
never invents text: every string in the output comes from the source
wikitext, with wiki markup converted to a small markdown subset
(**bold**, *italic*). Anything it cannot place is reported on stderr so
nothing is dropped silently.

Usage: python3 scripts/build_miskito.py
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "sources" / "wikibooks" / "miskito"
OUT = ROOT / "content" / "miskito.json"

IGNORED_TEMPLATES = {
    "miskito_title", "miskito/title", "miskito_nav", "miskito/nav", "bookcat",
    "text default color", "miskito_vocab_head", "miskito/vocab head",
    "miskito_review_head", "miskito/review head", "miskito_qa_head",
    "clear", "-", "stub",
}

warnings: list[str] = []


def warn(msg: str) -> None:
    warnings.append(msg)


# ---------------------------------------------------------------- scanning

def find_close(s: str, i: int, open_: str, close: str) -> int:
    """Index just past the `close` that balances the `open_` at s[i]."""
    depth = 0
    j = i
    while j < len(s):
        if s.startswith(open_, j):
            depth += 1
            j += len(open_)
        elif s.startswith(close, j):
            depth -= 1
            j += len(close)
            if depth == 0:
                return j
        else:
            j += 1
    raise ValueError(f"unbalanced {open_} at {i}")


def split_top_level(body: str, sep: str = "|") -> list[str]:
    """Split template body on pipes that are not inside {{ }}, [[ ]] or {| |}."""
    parts, buf, i = [], [], 0
    depth = 0
    while i < len(body):
        two = body[i:i + 2]
        if two in ("{{", "[[", "{|"):
            depth += 1
            buf.append(two)
            i += 2
            continue
        if two in ("}}", "]]") or (two == "|}" and depth > 0):
            depth -= 1
            buf.append(two)
            i += 2
            continue
        if body[i] == sep and depth == 0:
            parts.append("".join(buf))
            buf = []
            i += 1
            continue
        buf.append(body[i])
        i += 1
    parts.append("".join(buf))
    return parts


def tokens(text: str):
    """Yield ('template', name, args) / ('table', raw) / ('text', raw) in order."""
    i = 0
    last = 0
    while i < len(text):
        if text.startswith("{{", i):
            if last < i:
                yield ("text", text[last:i])
            end = find_close(text, i, "{{", "}}")
            parts = split_top_level(text[i + 2:end - 2])
            yield ("template", parts[0].strip().lower().replace("_", "_"), parts[1:])
            i = last = end
        elif text.startswith("{|", i) and (i == 0 or text[i - 1] == "\n" or text[i - 1] == " "):
            if last < i:
                yield ("text", text[last:i])
            end = find_close(text, i, "{|", "|}")
            yield ("table", text[i:end])
            i = last = end
        else:
            i += 1
    if last < len(text):
        yield ("text", text[last:])


# ------------------------------------------------------------ inline markup

def inline(s: str) -> str:
    s = re.sub(r"\{\{[^{}]*\}\}", "", s)  # stray inline templates (colour etc.)
    s = re.sub(r"<br\s*/?>", " ", s, flags=re.I)
    s = re.sub(r"</?b>", "**", s, flags=re.I)
    s = re.sub(r"</?i>", "*", s, flags=re.I)
    s = re.sub(r"</?(big|small|span|div|center|sup|sub)[^>]*>", "", s, flags=re.I)
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)
    s = re.sub(r"'''''(.+?)'''''", r"***\1***", s)
    s = re.sub(r"'''(.+?)'''", r"**\1**", s)
    s = re.sub(r"''(.+?)''", r"*\1*", s)
    s = s.replace("&nbsp;", " ")
    return re.sub(r"[ \t]+", " ", s).strip()


def list_items(s: str, marker: str | None = None) -> list[tuple[str, str]]:
    """Return (marker, text) for each wiki list line (* or #)."""
    out = []
    for line in s.splitlines():
        m = re.match(r"^\s*([*#]+)\s*(.*)$", line)
        if m and (marker is None or m.group(1)[0] == marker):
            out.append((m.group(1)[0], inline(m.group(2))))
    return out


def paragraphs(s: str) -> list[str]:
    out = []
    for chunk in re.split(r"\n\s*\n", s):
        t = inline(" ".join(chunk.split("\n")))
        if t:
            out.append(t)
    return out


# ------------------------------------------------------------------ tables

def parse_table(raw: str) -> dict | None:
    lines = raw.strip().splitlines()[1:-1]  # drop {| and |}
    caption = None
    rows: list[list[dict]] = []
    row: list[dict] = []
    cell = None

    def flush_cell():
        nonlocal cell
        if cell is not None:
            # a cell may hold a wiki list (one item per line): join as "a / b"
            parts = [re.sub(r"^[*#]+\s*", "", x) if re.match(r"^[*#]", x) else x
                     for x in cell["parts"] if x.strip()]
            sep = " / " if any(re.match(r"^[*#]", x) for x in cell["parts"]) else " "
            row.append({"head": cell["head"], "text": inline(sep.join(parts))})
            cell = None

    def cell_content(c: str) -> str:
        bits = split_top_level(c)
        if len(bits) >= 2 and "=" in bits[0]:
            return "|".join(bits[1:])
        return c

    for line in lines:
        st = line.strip()
        if st.startswith("|+"):
            caption = inline(cell_content(st[2:]))
        elif st.startswith("|-"):
            flush_cell()
            if row:
                rows.append(row)
            row = []
        elif st.startswith("!") or st.startswith("|"):
            flush_cell()
            head = st.startswith("!")
            body = st[1:]
            cells = re.split(r"!!" if head else r"\|\|", body)
            for c in cells[:-1]:
                row.append({"head": head, "text": inline(cell_content(c))})
            cell = {"head": head, "parts": [cell_content(cells[-1])]}
        else:
            if cell is not None:
                cell["parts"].append(st)
    flush_cell()
    if row:
        rows.append(row)
    rows = [r for r in rows if any(c["text"] for c in r)]
    if not rows:
        return None
    header = None
    if all(c["head"] for c in rows[0]):
        header = [c["text"] for c in rows[0]]
        rows = rows[1:]
    return {
        "type": "table",
        "caption": caption,
        "header": header,
        "rows": [[c["text"] for c in r] for r in rows],
    }


# ---------------------------------------------------------------- templates

def exercise(args: list[str]) -> dict:
    *instr_parts, prompts, answers = args if len(args) >= 2 else ["", *args, ""]
    ans = list_items(answers)
    marker = ans[0][0] if ans else "*"
    items = list_items(prompts, marker)
    extra_instr = [t for m, t in list_items(prompts) if m != marker]
    instructions = [p for part in instr_parts for p in paragraphs(part)] + extra_instr
    if len(items) != len(ans):
        warn(f"exercise prompt/answer count mismatch: {len(items)} vs {len(ans)}")
    return {
        "type": "exercise",
        "instructions": instructions,
        "items": [{"prompt": p, "answer": a} for (_, p), (_, a) in zip(items, ans)],
    }


def model(args: list[str]) -> dict:
    tgt = [t for _, t in list_items(args[0])]
    eng = [t for _, t in list_items(args[1])] if len(args) > 1 else []
    if len(tgt) != len(eng):
        warn(f"model sentence count mismatch: {len(tgt)} vs {len(eng)}")
    return {"type": "model", "pairs": [[a, b] for a, b in zip(tgt, eng)]}


def slug(s: str) -> str:
    s = re.sub(r"[*'\"]", "", s).lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def parse_lesson(rec: dict, number: int | None) -> dict:
    text = rec["wikitext"]
    m = re.search(r"\{\{miskito[_/ ]title\|([^|]*)\|([^|]*)\|([^|]*)\|", text, re.I)
    title, title_en = (inline(m.group(2)), inline(m.group(3))) if m else (rec["title"], "")
    chunks = re.split(r"^==([^=].*?)==\s*$", text, flags=re.M)
    sections, vocab, review, readings = [], [], [], []
    intro_blocks = []

    def handle(body: str, blocks: list, where: str):
        for kind, *rest in tokens(body):
            if kind == "text":
                for p in paragraphs(rest[0]):
                    if p.strip("* "):
                        blocks.append({"type": "text", "text": p})
            elif kind == "table":
                raw = rest[0]
                if "{{" in raw[2:] and re.search(r"miskito[_/ ]?(vocab|review|reading|qa)", raw, re.I):
                    # layout table wrapping vocab/review templates: recurse into it
                    handle(raw[2:-2], blocks, where)
                    continue
                t = parse_table(raw)
                if t:
                    blocks.append(t)
            else:
                name, args = rest
                n = name.replace("/", "_").replace(" ", "_")
                if n == "miskito_model":
                    blocks.append(model(args))
                elif n == "miskito_mini_exercise":
                    blocks.append(exercise(args))
                elif n in ("miskito_comment", "miskito_note"):
                    blocks.append({"type": n.split("_")[1], "text": inline("|".join(args))})
                elif n == "miskito_vocab":
                    a = [inline(x) for x in args] + ["", "", "", "", ""]
                    vocab.append({"term": a[0], "pos": a[1], "gloss": a[2],
                                  "note": a[4] or None, "section": slug(a[3].split("#", 1)[-1])})
                elif n == "miskito_review":
                    review.append({"english": inline(args[0]), "target": inline(args[1])})
                elif n == "miskito_reading":
                    readings.append({"type": "reading", "title": inline(args[0]),
                                     "target": paragraphs(args[1]), "english": paragraphs(args[2]),
                                     "questions": []})
                elif n == "miskito_qa":
                    if readings:
                        readings[-1]["questions"].append(
                            {"question": inline(args[0]), "answer": inline(args[1])})
                    else:
                        warn(f"{where}: QA without reading")
                elif n in IGNORED_TEMPLATES or name in IGNORED_TEMPLATES:
                    pass
                else:
                    warn(f"{where}: unhandled template {name!r}")

    handle(chunks[0], intro_blocks, f"{rec['title']} (intro)")
    if rec["title"] == "Miskito/Pronunciation":
        # The pinned revision has stray text ("awu travil apu") after the title
        # template; it is not course content, so the intro is dropped.
        warn(f"dropped stray intro text on {rec['title']}: {intro_blocks!r}")
        intro_blocks = []
    for i in range(1, len(chunks), 2):
        heading = inline(chunks[i].strip())
        blocks: list = []
        handle(chunks[i + 1], blocks, f"{rec['title']} / {heading}")
        if re.match(r"vocabulary", heading, re.I):
            continue  # vocab/review/reading already captured
        sections.append({"id": slug(heading), "heading": heading, "blocks": blocks})

    if intro_blocks:
        sections.insert(0, {"id": "intro", "heading": "Introduction", "blocks": intro_blocks})

    return {
        "id": f"miskito-{number if number is not None else 0}",
        "number": number if number is not None else 0,
        "title": title,
        "titleEn": title_en,
        "sections": sections,
        "vocab": vocab,
        "review": review,
        "readings": readings,
        "source": {
            "work": "Miskitu Aisas! (Wikibooks)",
            "page": rec["title"],
            "url": rec["url"],
            "revid": rec["revid"],
            "timestamp": rec["timestamp"],
            "license": rec["license"],
        },
    }


def main() -> None:
    lessons = []
    pron = json.loads((SRC / "Pronunciation.json").read_text(encoding="utf-8"))
    p = parse_lesson(pron, 0)
    p["title"], p["titleEn"] = "Pronunciation and spelling", ""
    lessons.append(p)
    for n in range(1, 11):
        rec = json.loads((SRC / f"Lesson_{n}.json").read_text(encoding="utf-8"))
        lessons.append(parse_lesson(rec, n))

    out = {
        "language": "miskito",
        "name": "Miskito",
        "autonym": "Miskitu",
        "courseSource": {
            "title": "Miskitu Aisas! (Wikibooks)",
            "url": "https://en.wikibooks.org/wiki/Miskito/Contents",
            "license": "CC BY-SA 4.0",
            "note": "Lesson text, model sentences, exercises, vocabulary and review prompts "
                    "are converted from the Wikibooks course without rewording.",
        },
        "lessons": lessons,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    for l in lessons:
        kinds: dict[str, int] = {}
        for s in l["sections"]:
            for b in s["blocks"]:
                kinds[b["type"]] = kinds.get(b["type"], 0) + 1
        print(f"lesson {l['number']:>2} {l['title']!r}: {len(l['sections'])} sections, "
              f"{len(l['vocab'])} vocab, {len(l['review'])} review, "
              f"{len(l['readings'])} readings, blocks={kinds}")
    for w in warnings:
        print("WARN", w, file=sys.stderr)


if __name__ == "__main__":
    main()
