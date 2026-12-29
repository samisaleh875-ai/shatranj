#!/usr/bin/env python3
"""Shatranj: breadcrumb links to /encyclopedia#vol-N lose the trailing slash."""
import glob, collections

stats = collections.Counter()
changed = []
for f in sorted(glob.glob("**/*.html", recursive=True)):
    try:
        s = open(f, encoding="utf-8").read()
    except Exception:
        continue
    o = s
    for q in ('"', "'"):
        for base in ("/encyclopedia", "/en/encyclopedia"):
            old = q + base + "#"
            new = q + base + "/#"
            n = s.count(old)
            if n:
                stats[base + "#"] += n
                s = s.replace(old, new)
    if s != o:
        changed.append(f)
        open(f, "w", encoding="utf-8").write(s)
print("files changed:", len(changed))
for k, v in stats.items():
    print("  ", k, v)
