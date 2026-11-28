#!/usr/bin/env python3
"""Fetch a daf shiur transcript from alldaf.org for the gemara-map skill.

Why this exists: the map's authored layer (what each move is doing, how the
sugya divides, the takeaway, girsa corrections) is led by a rabbi's spoken
explanation of the daf, not by our own reading. This script fetches that
explanation. Default speaker: Rabbi Zecharia Resnik (Bavli "Quick Daf").

Usage:
    # by tractate + daf (Sefaria or All Daf spelling; Bavli only)
    python3 fetch_shiur.py --tractate Bekhorot --daf 42 --json -o shiur_42.json

    # another speaker, or a lesson URL
    python3 fetch_shiur.py --author "Rabbi Eli Stefansky" --tractate Erchin --daf 8
    python3 fetch_shiur.py https://alldaf.org/p/269183 -o transcript.txt

Output: plain paragraphs by default; with --json:
    {"post_id", "url", "title", "author", "n_words",
     "topics":     [{"start": <sec>, "title": "..."}],   # site's own outline
     "paragraphs": [{"start": <sec>, "text": "..."}]}
The Hebrew/Aramaic inside the transcript is machine-transcribed speech: use it
to understand the sugya, never as a source of gemara text.

Exit status: 0 ok; 3 = no Bavli shiur / no transcript for that daf (the skill
falls back to text-only mapping); 1 = any other failure.

How it works:
    All Daf is a Nuxt 3 app that server-renders each lesson page. The
    transcript (word-level segments with timestamps, produced by sofer.ai)
    is embedded in the initial HTML inside the `__NUXT_DATA__` script tag,
    under the dehydrated tRPC cache key `transcript-<post_id>`. Clicking the
    "transcript" button in the browser merely renders data the page already
    shipped, so a single plain GET of the page URL — the same request a
    normal visitor's browser makes — yields the full transcript. No API
    calls, no cookies, no JavaScript, no visible side effects.

    `__NUXT_DATA__` uses the "devalue" flat-array format: objects reference
    other array slots by integer index. We resolve that structure to find
    the transcript node ({topics, segments}) and its segments
    ({start, end, word, speaker}).

    Paragraphing replicates the site's own rendering rule exactly: the
    transcript component closes a paragraph after every 3rd word ending in
    sentence punctuation.

Lookup (URL resolution from human-searchable input):
    The site's own UI resolves content through two tRPC GET endpoints on
    alldaf.org/api/trpc (the same JSON endpoints the SPA calls while you
    browse):

        authors.fetchList({search: "<speaker>"})
            -> author id + name (exact-match filtered locally)
        posts.fetchList({authorId: <id>, search: "<tractate> <daf>"})
            -> lesson record -> https://alldaf.org/p/<id>

    Each lookup is one GET returning only what a search on the site would
    return. The search matches lesson *titles*, whose spelling varies per
    series ("Arachin 10" vs the picker's "Erchin"), and one speaker can have
    both a Bavli and a Yerushalmi series with identical titles ("Megillah 26"
    is Yerushalmi, "Megilah 26" is Bavli). So a record is accepted only on its
    metadata: `dafMasechta == "<site tractate> <daf>"` — a field Yerushalmi
    lessons do not carry (they have `yerushalmiDafMasechta`). Several title
    spellings are tried, then the daf number alone (paginated).
"""

import argparse
import gzip
import json
import re
import subprocess
import sys
import urllib.parse
import urllib.request
import zlib
from urllib.error import HTTPError, URLError

BASE = "https://alldaf.org"
TRPC = f"{BASE}/api/trpc"

# The tractate list and daf counts below are the site's own picker data
# (constant `O` and `E` in the app bundle), so spellings match exactly what
# the site expects. Daf Yomi editions start at daf 2, hence pages 2..count+1.
TRACTATE_NAMES = [
    "Berachos", "Shabbos", "Eruvin", "Pesachim", "Shekalim", "Yoma", "Succah",
    "Beitzah", "Rosh Hashanah", "Taanis", "Megilah", "Moed Katan", "Chagiga",
    "Yevamos", "Kesuvos", "Nedarim", "Nazir", "Sotah", "Gitin", "Kidushin",
    "Bava Kama", "Bava Metzia", "Bava Basra", "Sanhedrin", "Makos", "Shevuos",
    "Avodah Zarah", "Horayos", "Zevachim", "Menachos", "Chulin", "Bechoros",
    "Erchin", "Temurah", "Kerisus", "Meilah", "Nidah",
]
TRACTATE_DAF_COUNTS = [
    63, 156, 104, 120, 21, 87, 55, 39, 34, 30, 31, 28, 26, 121, 111, 90, 65,
    48, 89, 81, 118, 118, 175, 112, 23, 48, 75, 13, 119, 109, 141, 60, 33, 33,
    27, 36, 72,
]

DEFAULT_AUTHOR = "Rabbi Zecharia Resnik"

# Sefaria book name -> the site's picker name (same order as TRACTATE_NAMES),
# so the tractate can be passed exactly as fetch_sugya.py / Sefaria spells it.
SEFARIA_NAMES = [
    "Berakhot", "Shabbat", "Eruvin", "Pesachim", "Shekalim", "Yoma", "Sukkah",
    "Beitzah", "Rosh Hashanah", "Taanit", "Megillah", "Moed Katan", "Chagigah",
    "Yevamot", "Ketubot", "Nedarim", "Nazir", "Sotah", "Gittin", "Kiddushin",
    "Bava Kamma", "Bava Metzia", "Bava Batra", "Sanhedrin", "Makkot",
    "Shevuot", "Avodah Zarah", "Horayot", "Zevachim", "Menachot", "Chullin",
    "Bekhorot", "Arakhin", "Temurah", "Keritot", "Meilah", "Niddah",
]
# Extra title spellings seen on the site for a picker name.
TITLE_ALIASES = {"Erchin": ["Arachin"]}


class NoShiur(ValueError):
    """No Bavli shiur, or no transcript, for the requested daf."""


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def site_tractate(name: str) -> str:
    """Map a Sefaria / All Daf / loosely spelled tractate to the site's name."""
    n = _norm(name)
    for site, sefaria in zip(TRACTATE_NAMES, SEFARIA_NAMES):
        if n in (_norm(site), _norm(sefaria)) or \
                n in [_norm(a) for a in TITLE_ALIASES.get(site, [])]:
            return site
    skel = _skeleton(name)
    hits = [site for site, sefaria in zip(TRACTATE_NAMES, SEFARIA_NAMES)
            if skel in (_skeleton(site), _skeleton(sefaria))]
    if len(hits) == 1:
        return hits[0]
    raise ValueError(f"unknown tractate {name!r} — use --list-tractates "
                     f"to see the valid names")


# Header profiles replicate Chrome (macOS, current stable) as observed on
# alldaf.org: a top-level navigation for the page itself, and a same-origin
# XHR for the tRPC lookup calls. Header order matches Chrome's wire order.
CHROME_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"
)
SEC_CH_UA = '"Chromium";v="158", "Not.A/Brand";v="24", "Google Chrome";v="158"'

NAV_HEADERS = [
    ("sec-ch-ua", SEC_CH_UA),
    ("sec-ch-ua-mobile", "?0"),
    ("sec-ch-ua-platform", '"macOS"'),
    ("upgrade-insecure-requests", "1"),
    ("user-agent", CHROME_UA),
    ("accept",
     "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,"
     "image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7"),
    ("sec-fetch-site", "none"),
    ("sec-fetch-mode", "navigate"),
    ("sec-fetch-user", "?1"),
    ("sec-fetch-dest", "document"),
    ("accept-encoding", "gzip, deflate"),
    ("accept-language", "en-US,en;q=0.9"),
]


def _xhr_headers(referer: str):
    return [
        ("sec-ch-ua", SEC_CH_UA),
        ("sec-ch-ua-mobile", "?0"),
        ("sec-ch-ua-platform", '"macOS"'),
        ("user-agent", CHROME_UA),
        ("accept", "*/*"),
        ("sec-fetch-site", "same-origin"),
        ("sec-fetch-mode", "cors"),
        ("sec-fetch-dest", "empty"),
        ("referer", referer),
        ("accept-encoding", "gzip, deflate"),
        ("accept-language", "en-US,en;q=0.9"),
    ]


# ---------------------------------------------------------------- HTTP

def _decompress(body: bytes, encoding: str) -> bytes:
    if encoding == "gzip":
        return gzip.decompress(body)
    if encoding == "deflate":
        try:
            return zlib.decompress(body)
        except zlib.error:
            return zlib.decompress(body, -zlib.MAX_WBITS)
    return body


def _get(url: str, headers: list) -> str:
    """GET a URL. Prefers curl (HTTP/2 + faithful wire order); falls back
    to urllib (HTTP/1.1) if curl is unavailable."""
    try:
        cmd = ["curl", "-sS", "--fail", "--http2", "--compressed", "-m", "30"]
        for name, value in headers:
            cmd += ["-H", f"{name}: {value}"]
        cmd.append(url)
        proc = subprocess.run(cmd, capture_output=True)
        if proc.returncode != 0:
            raise ValueError(
                f"curl failed for {url}: {proc.stderr.decode(errors='replace').strip()}")
        return proc.stdout.decode("utf-8")
    except FileNotFoundError:
        pass  # curl not installed — fall through to urllib

    req = urllib.request.Request(url)
    for name, value in headers:
        req.add_header(name, value)
    with urllib.request.urlopen(req, timeout=30) as resp:
        body = resp.read()
        return _decompress(body, resp.headers.get("Content-Encoding", "")).decode("utf-8")


def _trpc(procedure: str, input_obj) -> dict:
    """Call a tRPC GET procedure in batch mode, returning result 0.

    Sent as a same-origin XHR, exactly as the site's own SPA issues it."""
    quoted = urllib.parse.quote(json.dumps({"0": input_obj}, separators=(",", ":")), safe="")
    url = f"{TRPC}/{procedure}?batch=1&input={quoted}"
    envelope = json.loads(_get(url, _xhr_headers(f"{BASE}/")))
    result = envelope[0].get("result")
    if result is None:
        raise ValueError(f"{procedure} returned an error: {envelope[0]}")
    return result["data"]


# ------------------------------------------------------------- lookup

def find_author(author_name: str) -> dict:
    """Resolve a speaker name to {id, name} via authors.fetchList."""
    data = _trpc("authors.fetchList", {
        "sort": [{"field": "postsCount", "direction": "desc"}],
        "platform": "AllDaf",
        "take": 50,
        "skip": 0,
        "search": author_name,
    })
    records = data.get("records", [])
    needle = author_name.strip().lower()
    matches = [r for r in records if needle in r["name"].lower()]
    if len(matches) > 1:
        names = ", ".join(f"{m['name']} (id {m['id']})" for m in matches)
        raise ValueError(f"multiple authors match {author_name!r}: {names}")
    if not matches:
        raise ValueError(
            f"no author found matching {author_name!r} — run with "
            f"--list-authors {author_name!r} to see available speakers")
    return {"id": matches[0]["id"], "name": matches[0]["name"]}


def _skeleton(s: str) -> str:
    """Consonant skeleton for fuzzy transliteration matching.

    'Arachin' and 'Erchin' both reduce to 'rchn', so vowel-spelling
    differences between series don't break the lookup."""
    return re.sub(r"[^bcdfghjklmnpqrstvwxyz]", "", s.lower())


def _meta(record: dict) -> dict:
    return {m.get("name"): (m.get("value") or "").strip()
            for m in (record.get("metadata") or [])}


def find_post(author_id: int, tractate: str, daf: int) -> dict:
    """Resolve (author, tractate, daf) to a Bavli lesson record."""
    site = site_tractate(tractate)
    want = _norm(f"{site} {daf}")

    def search(term, skip=0, take=20):
        return _trpc("posts.fetchList", {
            "take": take, "skip": skip, "platform": "AllDaf",
            "search": term, "authorId": author_id, "sort": [],
        }).get("records", [])

    def bavli_match(r) -> bool:
        md = _meta(r)
        if any((k or "").startswith("yerushalmi") for k in md):
            return False
        if "dafMasechta" in md:
            return _norm(md["dafMasechta"]) == want
        # No metadata at all: fall back to the title.
        m = re.match(r"\s*(.+?)\s+(\d+)\s*$", r.get("title") or "")
        return bool(m) and int(m.group(2)) == daf and \
            _skeleton(m.group(1)) == _skeleton(site)

    def dedupe(records):
        return list({r["id"]: r for r in records}.values())

    spellings = [site] + TITLE_ALIASES.get(site, [])
    sefaria = SEFARIA_NAMES[TRACTATE_NAMES.index(site)]
    for extra in (sefaria, tractate.strip()):
        if _norm(extra) not in [_norm(x) for x in spellings]:
            spellings.append(extra)

    candidates = []
    for name in spellings:
        candidates = dedupe(r for r in search(f"{name} {daf}") if bavli_match(r))
        if candidates:
            break
    if not candidates:
        # Title spelled some other way: search the daf number alone.
        for skip in range(0, 300, 50):
            page = search(str(daf), skip=skip, take=50)
            candidates = dedupe(r for r in page if bavli_match(r))
            if candidates or len(page) < 50:
                break

    if not candidates:
        raise NoShiur(
            f"no Bavli lesson found for {site} {daf} by author id {author_id}")
    if len(candidates) == 1:
        return candidates[0]
    titles = ", ".join(f"{r['title'].strip()} (id {r['id']})" for r in candidates)
    raise ValueError(f"multiple lessons match: {titles}")


def resolve_url(author_name: str, tractate: str, daf: int) -> dict:
    author = find_author(author_name)
    post = find_post(author["id"], tractate, daf)
    print(f"resolved: {author['name']} — {post['title'].strip()} -> {BASE}/p/{post['id']}",
          file=sys.stderr)
    return {"url": f"{BASE}/p/{post['id']}", "title": post["title"].strip(),
            "author": author["name"]}


# ------------------------------------------------------------- listing

def list_tractates():
    print(f"{'tractate':<20} daf pages")
    for name, count in zip(TRACTATE_NAMES, TRACTATE_DAF_COUNTS):
        print(f"{name:<20} 2-{count + 1}")


def list_daf(tractate: str):
    name = site_tractate(tractate)
    count = TRACTATE_DAF_COUNTS[TRACTATE_NAMES.index(name)]
    print(f"{name}: daf 2-{count + 1}")


def list_authors(query: str = ""):
    """Page through authors.fetchList, optionally filtered by a search term."""
    take = 50
    skip = 0
    printed = 0
    while True:
        data = _trpc("authors.fetchList", {
            "sort": [{"field": "postsCount", "direction": "desc"}],
            "platform": "AllDaf", "take": take, "skip": skip,
            "search": query or "",
        })
        records = data.get("records", [])
        if not records:
            break
        for r in records:
            posts = r.get("postCount") or r.get("postsCount")
            count = f"  ({posts} shiurim)" if posts else ""
            print(f"{r['id']:<8} {r['name']}{count}")
            printed += 1
        if len(records) < take:
            break
        skip += take
    if not printed:
        print(f"no authors match {query!r}" if query else "no authors found")


# ---------------------------------------------------------- transcript

def fetch_html(url: str) -> str:
    return _get(url, NAV_HEADERS)


def extract_nuxt_data(html: str):
    m = re.search(
        r'<script[^>]*id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S
    )
    if not m:
        raise ValueError("no __NUXT_DATA__ script tag found — is this an All Daf lesson page?")
    return json.loads(m.group(1))


def resolve_ref(data, value):
    """Resolve a devalue integer reference to its array slot."""
    return data[value] if isinstance(value, int) else value


def find_transcript_node(data, post_id: str):
    """Find the dehydrated cache node whose key is `transcript-<post_id>`.

    The tRPC cache is a dict at data[2]["data"]... but rather than hardcode
    the layout, scan every object in the flat array for a matching key.
    """
    suffix = f"transcript-{post_id}"
    for el in data:
        if isinstance(el, dict) and suffix in el:
            node = resolve_ref(data, el[suffix])
            if isinstance(node, dict) and "segments" in node:
                return node
    return None


def segments_to_paragraphs(data, segments):
    """Join word segments into paragraphs exactly as the site renders them,
    keeping each paragraph's start time (seconds into the shiur).

    The site's transcript component (EGXm-DPZ.js) accumulates words and
    closes a paragraph after every 3rd word ending in `.`, `!` or `?`:
        (r.word || ``).match(/[.!?]$/) && n++, (n >= 3 || i === last) && push(...)
    """
    sentences_per_paragraph = 3
    paragraphs = []
    current = []
    start = None
    sentence_count = 0
    for seg in segments:
        word = resolve_ref(data, seg["word"]) or ""
        if not current:
            start = resolve_ref(data, seg.get("start"))
        current.append(word)
        if re.search(r"[.!?]$", word):
            sentence_count += 1
            if sentence_count >= sentences_per_paragraph:
                paragraphs.append({"start": start, "text": " ".join(current)})
                current = []
                sentence_count = 0
    if current:
        paragraphs.append({"start": start, "text": " ".join(current)})
    return paragraphs


def extract_topics(data, node):
    """The site's own outline of the shiur: [{start, title}] in order."""
    topics = []
    for t in resolve_ref(data, node.get("topics")) or []:
        t = resolve_ref(data, t)
        if not isinstance(t, dict):
            continue
        title = resolve_ref(data, t.get("title"))
        start = resolve_ref(data, t.get("start_time_sec"))
        if title:
            topics.append({"start": start, "title": title})
    return topics


def scrape(url: str) -> dict:
    m = re.search(r"/p/(\d+)", url)
    if not m:
        raise ValueError(f"could not parse a post id from {url!r} (expected .../p/<digits>)")
    post_id = m.group(1)

    html = fetch_html(url)
    data = extract_nuxt_data(html)
    node = find_transcript_node(data, post_id)
    if node is None:
        raise NoShiur(f"no transcript found for post {post_id} (this shiur may not have one)")

    segments = [resolve_ref(data, s) for s in resolve_ref(data, node["segments"])]
    paragraphs = segments_to_paragraphs(data, segments)
    return {
        "post_id": post_id,
        "url": url,
        "n_words": len(segments),
        "topics": extract_topics(data, node),
        "paragraphs": paragraphs,
        "text": "\n\n".join(p["text"] for p in paragraphs),
    }


# ---------------------------------------------------------------- main

def main():
    parser = argparse.ArgumentParser(
        prog="fetch_shiur.py",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        description=(
            "Scrape the transcript of a single alldaf.org shiur.\n"
            "\n"
            "Two mutually exclusive ways to specify the shiur:\n"
            "  1. a lesson URL, or\n"
            "  2. --tractate + --daf (Bavli; --author defaults to\n"
            f"     {DEFAULT_AUTHOR}); the URL is resolved automatically.\n"
            "The transcript is printed to stdout as plain UTF-8 text with\n"
            "paragraphs separated by blank lines (or as JSON with --json:\n"
            "topics + timestamped paragraphs), or written to a file with\n"
            "-o/--output. On failure it exits non-zero with a single\n"
            "'error: ...' line on stderr; status 3 means there is no Bavli\n"
            "shiur or no transcript for that daf."
        ),
        epilog=(
            "examples:\n"
            "  # by URL\n"
            "  %(prog)s https://alldaf.org/p/269183\n"
            "  %(prog)s https://alldaf.org/p/269183 -o transcript.txt\n"
            "\n"
            "  # by tractate + daf (default speaker)\n"
            "  %(prog)s --tractate Bekhorot --daf 42 --json -o shiur_42.json\n"
            "  %(prog)s --tractate Arakhin --daf 10\n"
            "\n"
            "  # another speaker\n"
            "  %(prog)s --author \"Rabbi Eli Stefansky\" --tractate Erchin --daf 8 -o d8.txt\n"
            "\n"
            "  # discover what to ask for\n"
            "  %(prog)s --list-tractates\n"
            "  %(prog)s --list-daf Erchin\n"
            "  %(prog)s --list-authors\n"
            '  %(prog)s --list-authors Resnik\n'
            "\n"
            "notes:\n"
            "  * --author matches as a substring, so \"Zecharia Resnik\" works too.\n"
            "  * Tractate spelling is flexible: Sefaria names (Bekhorot, Arakhin)\n"
            "    and the site's own (Bechoros, Erchin) both work.\n"
            "  * Only Bavli lessons are matched; a speaker's Yerushalmi series\n"
            "    is never returned.\n"
            "  * If several lessons or speakers match, all candidates are listed\n"
            "    in the error so you can retry with a more specific name.\n"
            "  * When unsure what to pass, run the --list-* commands first.\n"
        ),
    )
    parser.add_argument(
        "url", nargs="?", metavar="URL",
        help="lesson URL, e.g. https://alldaf.org/p/269183")
    parser.add_argument(
        "--author", metavar="NAME", default=DEFAULT_AUTHOR,
        help=f'speaker name to look up (default: "{DEFAULT_AUTHOR}")')
    parser.add_argument(
        "--tractate", metavar="TRACTATE",
        help='tractate (messechet) name, e.g. "Bekhorot" or "Bechoros"')
    parser.add_argument(
        "--daf", type=int, metavar="N",
        help="daf page number, e.g. 10")
    parser.add_argument(
        "-o", "--out", "--output", dest="output", metavar="FILE",
        help="write the transcript to FILE (default: stdout)")
    parser.add_argument(
        "--json", action="store_true",
        help="emit JSON (metadata, topics, timestamped paragraphs) instead of text")
    parser.add_argument(
        "--list-tractates", action="store_true",
        help="list all tractates with their valid daf ranges, then exit")
    parser.add_argument(
        "--list-daf", metavar="TRACTATE",
        help="list the valid daf pages for a tractate, then exit")
    parser.add_argument(
        "--list-authors", nargs="?", const="", metavar="QUERY",
        help="list speakers (optionally filtered by QUERY), then exit")
    args = parser.parse_args()

    try:
        if args.list_tractates:
            list_tractates()
            return
        if args.list_daf:
            list_daf(args.list_daf)
            return
        if args.list_authors is not None:
            list_authors(args.list_authors)
            return
        info = {}
        if args.url:
            url = args.url
        elif args.tractate and args.daf:
            info = resolve_url(args.author, args.tractate, args.daf)
            url = info["url"]
        else:
            parser.error("provide a URL, or --tractate and --daf")

        result = scrape(url)
    except NoShiur as e:
        print(f"error: {e}", file=sys.stderr)
        sys.exit(3)
    except (ValueError, HTTPError, URLError) as e:
        sys.exit(f"error: {e}")

    if args.json:
        doc = {"post_id": result["post_id"], "url": result["url"],
               "title": info.get("title"), "author": info.get("author"),
               "n_words": result["n_words"], "topics": result["topics"],
               "paragraphs": result["paragraphs"]}
        payload = json.dumps(doc, ensure_ascii=False, indent=2)
    else:
        payload = result["text"]

    if args.output:
        with open(args.output, "w", encoding="utf-8") as f:
            f.write(payload + "\n")
        print(f"wrote {result['n_words']} words to {args.output}", file=sys.stderr)
    else:
        print(payload)


if __name__ == "__main__":
    main()
