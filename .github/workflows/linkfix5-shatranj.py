#!/usr/bin/env python3
"""Shatranj: the hreflang alternates still point at a directory URL with no
trailing slash. Source form uses the old domain, the build swaps the domain."""
import glob, os, collections

stats = collections.Counter()
OLD = "https://mawso3at-alshatranj.pages.dev"
NEW = "https://samisaleh875-ai.github.io/shatranj"

RULES = []
for base in (OLD, NEW):
    for path in ("/encyclopedia", "/en/encyclopedia", "/champions", "/openings",
                 "/rules", "/history", "/coach", "/search"):
        for q in ('"', "'"):
            RULES.append((base + path + q, base + path + "/" + q))

changed = []
for f in sorted(glob.glob("**/*.html", recursive=True)):
    try:
        s = open(f, encoding="utf-8").read()
    except Exception:
        continue
    o = s
    for old, new in RULES:
        n = s.count(old)
        if n:
            stats[old.split("dev")[-1] if "dev" in old else old.split("/shatranj")[-1]] += n
            s = s.replace(old, new)
    if s != o:
        changed.append(f)
        open(f, "w", encoding="utf-8").write(s)

print("files changed:", len(changed))
for k, v in sorted(stats.items()):
    print("  ", k, v)
