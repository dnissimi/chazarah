#!/usr/bin/env python3
"""Check that every sugya in a per-daf map file belongs on that daf.

The partition rule (SKILL.md, "Multi-daf ranges"): a sugya lives in the file of
the daf on which it BEGINS. The partition is planned from the fetched sugyot
before anyone reads the shiur; when the author then splits one fetched sugya
into several, the later pieces can begin on the NEXT daf and must move to that
daf's file. This script catches the ones that were left behind.

Usage:
    check_partition.py sugya_<book>_<daf>.html [more files ...]

For each file it reads the `gemara-map:location` meta and each
`<section class="sugya">` heading ref, and reports:
  - a sugya that begins on a later daf than the file's (belongs in that file);
  - a sugya other than the first that begins on an earlier daf;
  - `gemara-map:sugya-count` or the overview's click targets disagreeing with
    the sections actually present.
A file's FIRST sugya may begin earlier (a sugya that started before the first
requested daf folds into the first file).

Exit status: 0 clean, 1 problems found, 2 a file could not be parsed.
"""
import re
import sys

SECTION = re.compile(r'<section class="sugya" id="(sugya-\d+)">(.*?)</section>', re.S)
HEAD_REF = re.compile(r'<h2\b.*?<span class="ref">([^<]*)</span>', re.S)
START = re.compile(r'(\d+)[ab]:\d+')


def meta(html, name):
    m = re.search(r'<meta name="gemara-map:%s" content="([^"]*)"' % re.escape(name), html)
    return m.group(1) if m else None


def check(path):
    """Return (problems, fatal) for one file."""
    with open(path, encoding='utf-8') as fh:
        html = fh.read()
    loc = meta(html, 'location')
    if loc is None or not loc.isdigit():
        return ['no numeric gemara-map:location meta'], True
    daf = int(loc)
    body = html[html.find('<body'):]
    sections = SECTION.findall(body)
    if not sections:
        return ['no <section class="sugya"> found'], True

    problems = []
    for i, (sid, inner) in enumerate(sections):
        h = HEAD_REF.search(inner)
        ref = h.group(1).strip() if h else ''
        s = START.search(ref)
        if not s:
            problems.append('%s: no parsable ref in its heading' % sid)
            continue
        start = int(s.group(1))
        if start > daf:
            problems.append('%s (%s) begins on daf %d - move it to the daf %d file'
                            % (sid, ref, start, start))
        elif start < daf and i > 0:
            problems.append('%s (%s) begins on daf %d but is not the first sugya of daf %d'
                            % (sid, ref, start, daf))

    ids = [sid for sid, _ in sections]
    if ids != ['sugya-%d' % (i + 1) for i in range(len(ids))]:
        problems.append('sugya ids are not sugya-1..%d in order: %s' % (len(ids), ', '.join(ids)))
    count = meta(html, 'sugya-count')
    if count is not None and count != str(len(sections)):
        problems.append('gemara-map:sugya-count is %s but the file has %d sugyot' % (count, len(sections)))

    ov = re.search(r'<section class="overview".*?</section>', body, re.S)
    if ov:
        for src in re.findall(r'<script type="text/plain" class="(src-\w+)">(.*?)</script>', ov.group(0), re.S):
            targets = re.findall(r'click \w+ "#(sugya-\d+)"', src[1])
            if targets != ids:
                problems.append('overview %s links to %s, sections are %s'
                                % (src[0], ', '.join(targets) or 'nothing', ', '.join(ids)))
    elif len(sections) > 1:
        problems.append('%d sugyot but no overview section' % len(sections))
    return problems, False


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    status = 0
    for path in argv[1:]:
        try:
            problems, fatal = check(path)
        except (IOError, OSError) as exc:
            problems, fatal = [str(exc)], True
        if problems:
            status = max(status, 2 if fatal else 1)
            for p in problems:
                print('%s: %s' % (path, p))
        else:
            print('%s: ok' % path)
    return status


if __name__ == '__main__':
    sys.exit(main(sys.argv))
