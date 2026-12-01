import os, shutil
OUT = "_site"
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(".", OUT, ignore=shutil.ignore_patterns(".*", OUT))
with open(".github/preview-guard.js", encoding="utf-8") as f:
    guard = "<script>\n" + f.read() + "</script>\n"
meta = '<meta name="robots" content="noindex, nofollow">'
for d, _, files in os.walk(OUT):
    for name in files:
        if not name.lower().endswith((".html", ".htm")):
            continue
        p = os.path.join(d, name)
        with open(p, encoding="utf-8") as f:
            t = f.read()
        i = t.lower().find("<meta charset")
        j = t.find(">", i) + 1 if i >= 0 else 0
        t = t[:j] + meta + t[j:] if j else meta + t
        if 'http-equiv="refresh"' not in t:
            k = t.lower().rfind("</body>")
            t = t[:k] + guard + t[k:] if k >= 0 else t + guard
        with open(p, "w", encoding="utf-8", newline="") as f:
            f.write(t)
print("built")
