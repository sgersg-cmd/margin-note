import functools, http.server, os, socketserver, threading, sys
_LIB = "/workspace/.tmp/lx/root/usr/lib/x86_64-linux-gnu"
if os.path.isdir(_LIB):
    os.environ["LD_LIBRARY_PATH"] = _LIB + ":/workspace/.tmp/lx/root/lib/x86_64-linux-gnu"
from playwright.sync_api import sync_playwright
# usage: shot.py <base_url> <out_prefix> [extra_hash]
base = sys.argv[1]; out = sys.argv[2]; extra = sys.argv[3] if len(sys.argv) > 3 else ""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    c = b.new_context(viewport={"width":1280,"height":900}, device_scale_factor=1)
    pg = c.new_page(); pg.goto(base + extra, wait_until="load"); pg.wait_for_timeout(700)
    pg.screenshot(path=out+"-d.png"); pg.screenshot(path=out+"-d-full.png", full_page=True)
    m = b.new_context(viewport={"width":390,"height":844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    mp = m.new_page(); mp.goto(base + extra, wait_until="load"); mp.wait_for_timeout(700)
    mp.screenshot(path=out+"-m.png"); mp.screenshot(path=out+"-m-full.png", full_page=True)
    b.close()
