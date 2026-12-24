#!/usr/bin/env python3
"""فحص ما قبل النشر — بيشتغل على النسخة المرشّحة قبل أي deploy.

لكل صفحة × مقاس: الصفحة بتفتح (200) · فيها محتوى ظاهر · صفر سحب أفقي ·
صفر أخطاء كونسول · صفر مورد فاشل/٤xx (ما عدا /api/* لأن الدوال مش بتشتغل في السيرفر المحلي).

الاستخدام:
  python3 .github/scripts/preflight.py --base http://127.0.0.1:8080 [--pages /,/pro] [--widths 360,390,1366]
"""
import argparse, json, sys
from playwright.sync_api import sync_playwright

PAGES = ["/", "/pro", "/puzzles", "/vip", "/vip-lab"]
WIDTHS = [360, 390, 1366]
UA_MOBILE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"


def run_case(b, base, path, w, shots=None):
    ctx = b.new_context(viewport={"width": w, "height": 900},
                        is_mobile=w < 700, has_touch=w < 700,
                        user_agent=UA_MOBILE if w < 700 else None)
    pg = ctx.new_page()
    cons, perr, freqs, bad = [], [], [], []
    pg.on("console", lambda m: cons.append(m.text[:200]) if m.type == "error" else None)
    pg.on("pageerror", lambda e: perr.append(str(e)[:200]))
    pg.on("requestfailed", lambda r: freqs.append(r.url[:140]) if "/api/" not in r.url else None)
    pg.on("response", lambda r: bad.append([r.status, r.url[:140]]) if r.status >= 400 and "/api/" not in r.url else None)
    status, ovf, txtlen = 0, 0, 0
    try:
        resp = pg.goto(base + path, wait_until="load", timeout=45000)
        status = resp.status if resp else 0
        pg.wait_for_timeout(2000)
        for _ in range(10):
            pg.mouse.wheel(0, 1200); pg.wait_for_timeout(200)
        pg.wait_for_timeout(800)
        ovf = pg.evaluate("document.documentElement.scrollWidth - innerWidth")
        txtlen = pg.evaluate("document.body.innerText.trim().length")
    except Exception as e:
        status = status or 0
        perr.append(f"open: {str(e)[:120]}")
    if shots:
        try:
            pg.screenshot(path=f"{shots}/preflight-{w}{path.replace('/', '_') or '_root'}.png")
        except Exception:
            pass
    ctx.close()
    row = {"w": w, "path": path, "status": status, "ovf": ovf, "text": txtlen,
           "console": len(cons), "pageerror": len(perr), "reqfail": len(freqs), "http4xx": len(bad)}
    f = []
    if status != 200: f.append(f"{path} @{w}: HTTP {status}")
    if txtlen < 300: f.append(f"{path} @{w}: صفحة شبه فاضية ({txtlen} حرف)")
    if ovf > 0: f.append(f"{path} @{w}: سحب أفقي {ovf}px")
    if cons: f.append(f"{path} @{w}: {len(cons)} خطأ كونسول — {cons[:2]}")
    if perr: f.append(f"{path} @{w}: {len(perr)} خطأ JS — {perr[:2]}")
    if freqs: f.append(f"{path} @{w}: {len(freqs)} طلب فاشل — {freqs[:2]}")
    if bad: f.append(f"{path} @{w}: {len(bad)} رد ٤xx — {bad[:3]}")
    return row, f


def run(base, pages, widths, shots=None):
    rows, fails = [], []
    with sync_playwright() as p:
        try:
            b = p.chromium.launch()
        except Exception:
            b = p.chromium.launch(channel="chrome")
        for w in widths:
            for path in pages:
                row, f = run_case(b, base, path, w, shots)
                if f:  # إعادة محاولة واحدة: الخطأ العابر ما يوقفش النشر
                    row, f = run_case(b, base, path, w, shots)
                rows.append(row)
                fails.extend(f)
        b.close()
    print(f"{'مقاس':>6} {'صفحة':<10} {'HTTP':>5} {'سحب':>4} {'حروف':>6} {'كونسول':>6} {'JS':>3} {'فشل':>4} {'٤xx':>4}")
    for r in rows:
        print(f"{r['w']:>6} {r['path']:<10} {r['status']:>5} {r['ovf']:>4} {r['text']:>6} {r['console']:>6} {r['pageerror']:>3} {r['reqfail']:>4} {r['http4xx']:>4}")
    print(json.dumps({"rows": rows, "fails": fails}, ensure_ascii=False))
    if fails:
        print("\n❌ الفحص فشل — مفيش نشر:")
        for f in fails: print("  -", f)
        return 1
    print(f"\n✅ الفحص نجح: {len(rows)} حالة (صفر سحب · صفر أخطاء · صفر ٤xx)")
    return 0


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8080")
    ap.add_argument("--pages", default=",".join(PAGES))
    ap.add_argument("--widths", default=",".join(map(str, WIDTHS)))
    ap.add_argument("--shots", default=None)
    a = ap.parse_args()
    sys.exit(run(a.base.rstrip("/"), [x for x in a.pages.split(",") if x],
                 [int(x) for x in a.widths.split(",") if x], a.shots))
