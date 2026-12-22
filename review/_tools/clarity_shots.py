"""마진노트 초보자 가독성 문구 점검 — 라이브 검수 스크린샷·오류 수집.

usage: python3 review/_tools/clarity_shots.py https://sgersg-cmd.github.io/margin-note review/clarity-2026-12-22
"""
import hashlib
import json
import os
import pathlib
import sys
import urllib.request

_LIB = "/workspace/.tmp/lx/root/usr/lib/x86_64-linux-gnu"
if os.path.isdir(_LIB):
    os.environ["LD_LIBRARY_PATH"] = _LIB + ":/workspace/.tmp/lx/root/lib/x86_64-linux-gnu"

from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
out = pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
ROOT = pathlib.Path(__file__).resolve().parent.parent.parent

console_errors, page_errors, failed_requests, statuses = [], [], [], {}

PATHS = ["/", "/about.html", "/privacy.html", "/contact.html", "/guides/index.html",
         "/guides/delivery-settlement-2026.html", "/guides/delivery-vat-margin-trap-2026.html",
         "/guides/food-cost-ratio-2026.html", "/guides/opening-discount-2026.html",
         "/guides/store-bep-2026.html", "/guides/vat-card-set-aside-2026.html",
         "/guides/weekly-holiday-pay-2026.html", "/sitemap.xml", "/robots.txt",
         "/favicon.svg", "/assets/css/style.css", "/assets/js/app.js", "/assets/og-image.png"]

for p in PATHS:
    try:
        req = urllib.request.Request(base + p, headers={"Cache-Control": "no-cache"})
        with urllib.request.urlopen(req, timeout=30) as r:
            statuses[p] = r.status
    except Exception as e:
        statuses[p] = f"ERR {e}"

def sha(b):
    return hashlib.sha256(b).hexdigest()[:12]

hashes = {}
for p, local in (("/index.html", ROOT / "index.html"), ("/assets/js/app.js", ROOT / "assets/js/app.js"),
                 ("/assets/css/style.css", ROOT / "assets/css/style.css")):
    with urllib.request.urlopen(urllib.request.Request(base + p, headers={"Cache-Control": "no-cache"}), timeout=30) as r:
        live_b = r.read()
    hashes[p] = {"live": sha(live_b), "local": sha(local.read_bytes()), "match": sha(live_b) == sha(local.read_bytes())}

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])

    ctx = b.new_context(viewport={"width": 1280, "height": 900}, device_scale_factor=1)
    pg = ctx.new_page()
    pg.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: page_errors.append(str(e)))
    pg.on("requestfailed", lambda r: failed_requests.append(f"{r.url} :: {r.failure}"))

    pg.goto(base + "/", wait_until="load"); pg.wait_for_timeout(600)
    pg.screenshot(path=str(out / "after-live-d.png"))
    pg.screenshot(path=str(out / "after-live-d-full.png"), full_page=True)

    pg.locator('.tab[data-tab="delivery"]').click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "after-live-d-delivery.png"))
    pg.locator("#panel-delivery .subbox > summary").click(); pg.wait_for_timeout(250)
    pg.locator("#panel-delivery .subbox").scroll_into_view_if_needed(); pg.wait_for_timeout(150)
    pg.screenshot(path=str(out / "after-live-d-delivery-reverse.png"))

    pg.locator('.tab[data-tab="bep"]').click(); pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "after-live-d-bep.png"))

    pg.locator('.tab[data-tab="margin"]').click(); pg.wait_for_timeout(200)
    pg.locator(".basis-details > summary").click(); pg.wait_for_timeout(400)
    pg.locator(".basis-details").scroll_into_view_if_needed(); pg.wait_for_timeout(200)
    pg.screenshot(path=str(out / "after-live-d-basis-open.png"))
    pg.evaluate("document.getElementById('guide-delivery').scrollIntoView()"); pg.wait_for_timeout(200)
    pg.screenshot(path=str(out / "after-live-d-guide-delivery.png"))

    live_text = pg.content()
    must_have = ["판매가 (부가세 포함)", "메뉴 판매가 (부가세 포함)", "남는 비율", "배달앱 수수료율",
                 "수수료·배달비 뗀 비율", "직접 입력", "배달 메뉴 가격은 얼마?", "매장과 같은 수익이 남는 가격",
                 "본전이 되는 월 매출", "변동비 빼고 남는 비율", "건당 남는 돈", "평균 주문 금액",
                 "매달 나가는 돈 합계 (고정비)", "부가세·수수료 합계"]
    missing_copy = [s for s in must_have if s not in live_text]

    overflows = {}
    for tab in ("margin", "delivery", "bep"):
        pg.locator(f'.tab[data-tab="{tab}"]').click(); pg.wait_for_timeout(200)
        overflows["d-" + tab] = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")

    resp = pg.goto(base + "/guides/index.html", wait_until="load"); pg.wait_for_timeout(400)
    statuses["/guides/index.html"] = resp.status if resp else statuses.get("/guides/index.html")
    pg.screenshot(path=str(out / "after-live-d-guides.png"))
    pg.goto(base + "/guides/delivery-vat-margin-trap-2026.html", wait_until="load"); pg.wait_for_timeout(400)
    pg.screenshot(path=str(out / "after-live-d-article.png"))
    pg.goto(base + "/about.html", wait_until="load"); pg.wait_for_timeout(400)
    pg.screenshot(path=str(out / "after-live-d-about.png"))
    ctx.close()

    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page()
    mp.on("console", lambda x: console_errors.append("m: " + x.text) if x.type == "error" else None)
    mp.on("pageerror", lambda e: page_errors.append("m: " + str(e)))
    mp.on("requestfailed", lambda r: failed_requests.append(f"m: {r.url} :: {r.failure}"))

    mp.goto(base + "/", wait_until="load"); mp.wait_for_timeout(600)
    mp.screenshot(path=str(out / "after-live-m.png"))
    mp.screenshot(path=str(out / "after-live-m-full.png"), full_page=True)
    mp.locator("#panel-margin .res").scroll_into_view_if_needed(); mp.wait_for_timeout(200)
    mp.screenshot(path=str(out / "after-live-m-margin-result.png"))

    for tab in ("delivery", "bep"):
        mp.locator(f'.tab[data-tab="{tab}"]').click(); mp.evaluate("window.scrollTo(0,0)"); mp.wait_for_timeout(300)
        mp.screenshot(path=str(out / f"after-live-m-{tab}.png"))
        mp.locator(f"#panel-{tab} .res").scroll_into_view_if_needed(); mp.wait_for_timeout(200)
        mp.screenshot(path=str(out / f"after-live-m-{tab}-result.png"))

    mp.locator('.tab[data-tab="delivery"]').click(); mp.wait_for_timeout(200)
    mp.locator("#panel-delivery .subbox > summary").scroll_into_view_if_needed(); mp.wait_for_timeout(150)
    mp.locator("#panel-delivery .subbox > summary").click(); mp.wait_for_timeout(250)
    mp.locator("#panel-delivery .subbox").scroll_into_view_if_needed(); mp.wait_for_timeout(150)
    mp.screenshot(path=str(out / "after-live-m-delivery-reverse.png"))

    for tab in ("margin", "delivery", "bep"):
        mp.locator(f'.tab[data-tab="{tab}"]').click(); mp.wait_for_timeout(150)
        overflows["m-" + tab] = mp.evaluate("document.documentElement.scrollWidth - window.innerWidth")
    mp.locator('.tab[data-tab="margin"]').click(); mp.evaluate("window.scrollTo(0,0)"); mp.wait_for_timeout(150)
    mp.locator(".basis-details > summary").scroll_into_view_if_needed(); mp.wait_for_timeout(150)
    mp.locator(".basis-details > summary").click(); mp.wait_for_timeout(400)
    mp.locator(".basis-details").scroll_into_view_if_needed(); mp.wait_for_timeout(200)
    mp.screenshot(path=str(out / "after-live-m-basis-open.png"))
    m.close()
    b.close()

summary = {
    "base": base,
    "checked_at": __import__("datetime").datetime.now().astimezone().isoformat(timespec="seconds"),
    "statuses": statuses,
    "all_200": all(v == 200 for v in statuses.values()),
    "hashes": hashes,
    "missing_copy": missing_copy,
    "overflows": overflows,
    "console_errors": console_errors,
    "page_errors": page_errors,
    "failed_requests": failed_requests,
}
(out / "check.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(summary, ensure_ascii=False, indent=2))
