"""마진노트 원래 디자인 복원+구조 유지 검수용 스크린샷·오류 수집.

usage: python3 review/_tools/restore_shots.py <base_url> <out_dir>
"""
import json
import os
import pathlib
import sys

_LIB = "/workspace/.tmp/lx/root/usr/lib/x86_64-linux-gnu"
if os.path.isdir(_LIB):
    os.environ["LD_LIBRARY_PATH"] = _LIB + ":/workspace/.tmp/lx/root/lib/x86_64-linux-gnu"

from playwright.sync_api import sync_playwright

base = sys.argv[1].rstrip("/")
out = pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

console_errors, page_errors, failed_requests, statuses = [], [], [], {}

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])

    ctx = b.new_context(viewport={"width": 1280, "height": 900}, device_scale_factor=1)
    pg = ctx.new_page()
    pg.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: page_errors.append(str(e)))
    pg.on("requestfailed", lambda r: failed_requests.append(f"{r.url} :: {r.failure}"))

    r = pg.goto(base + "/", wait_until="load")
    statuses["/"] = r.status if r else None
    pg.wait_for_timeout(600)
    pg.screenshot(path=str(out / "after-d.png"))
    pg.screenshot(path=str(out / "after-d-full.png"), full_page=True)

    # 배달앱 정산 탭
    pg.locator('.tab[data-tab="delivery"]').click()
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "after-d-delivery.png"))
    # 배달 메뉴 역산 펼침
    pg.locator("#panel-delivery .subbox > summary").click()
    pg.wait_for_timeout(250)
    pg.screenshot(path=str(out / "after-d-delivery-reverse.png"))

    # 손익분기 탭
    pg.locator('.tab[data-tab="bep"]').click()
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "after-d-bep.png"))

    # 마진 탭 → 계산 기준 펼침
    pg.locator('.tab[data-tab="margin"]').click()
    pg.wait_for_timeout(200)
    pg.locator(".basis-details > summary").click()
    pg.wait_for_timeout(400)
    pg.locator(".basis-details").scroll_into_view_if_needed()
    pg.wait_for_timeout(250)
    pg.screenshot(path=str(out / "after-d-basis-open.png"))
    pg.evaluate("document.getElementById('guide-delivery').scrollIntoView()")
    pg.wait_for_timeout(250)
    pg.screenshot(path=str(out / "after-d-guide-delivery.png"))

    # 서브페이지
    for path, name in (("/guides/index.html", "guides"), ("/guides/food-cost-ratio-2026.html", "article"),
                       ("/about.html", "about")):
        resp = pg.goto(base + path, wait_until="load")
        statuses[path] = resp.status if resp else None
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(out / f"after-d-{name}.png"))
    ctx.close()

    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1,
                      is_mobile=True, has_touch=True)
    mp = m.new_page()
    mp.on("console", lambda x: console_errors.append("m: " + x.text) if x.type == "error" else None)
    mp.on("pageerror", lambda e: page_errors.append("m: " + str(e)))
    mp.on("requestfailed", lambda r: failed_requests.append(f"m: {r.url} :: {r.failure}"))

    r = mp.goto(base + "/", wait_until="load")
    mp.wait_for_timeout(600)
    mp.screenshot(path=str(out / "after-m.png"))
    mp.screenshot(path=str(out / "after-m-full.png"), full_page=True)

    for tab, name in (("delivery", "delivery"), ("bep", "bep")):
        mp.locator(f'.tab[data-tab="{tab}"]').click()
        mp.evaluate("window.scrollTo(0,0)")
        mp.wait_for_timeout(300)
        mp.screenshot(path=str(out / f"after-m-{name}.png"))

    mp.locator('.tab[data-tab="margin"]').click()
    mp.evaluate("window.scrollTo(0,0)")
    mp.wait_for_timeout(200)
    mp.locator(".basis-details > summary").scroll_into_view_if_needed()
    mp.wait_for_timeout(150)
    mp.locator(".basis-details > summary").click()
    mp.wait_for_timeout(400)
    mp.locator(".basis-details").scroll_into_view_if_needed()
    mp.wait_for_timeout(200)
    mp.screenshot(path=str(out / "after-m-basis-open.png"))
    m.close()
    b.close()

summary = {
    "base": base,
    "statuses": statuses,
    "console_errors": console_errors,
    "page_errors": page_errors,
    "failed_requests": failed_requests,
}
(out / "check.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(summary, ensure_ascii=False, indent=2))
