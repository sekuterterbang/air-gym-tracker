#!/usr/bin/env python3
"""Optional real-browser smoke test; requires Playwright and installed Chromium.
This is not the full manual device/acceptance suite. No personal data used.
"""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
evidence = root / 'qa/browser-evidence'
evidence.mkdir(parents=True, exist_ok=True)
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
errors, failed, responses, checks = [], [], [], []
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={'width':390,'height':844})
        page = context.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: failed.append({'url':r.url,'error':r.failure}))
        page.on('response', lambda r: responses.append({'url':r.url,'status':r.status}))
        response = page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='load')
        assert response and response.ok, 'App entry point did not load'
        page.wait_for_function('typeof state !== "undefined" && typeof EXERCISES !== "undefined"')
        assert page.evaluate('state.workouts.length') == 0
        assert page.evaluate('EXERCISES.length') == 1329
        checks.append('Fresh user / dataset initialized')
        page.screenshot(path=str(evidence / 'home.png'))
        page.locator('button[data-view="library"]').click()
        page.locator('#exerciseSearch').fill('dumbbell bench press')
        page.wait_for_function('document.querySelector("#exerciseList").innerText.toLowerCase().includes("bench press")')
        checks.append('Library navigation and search')
        page.screenshot(path=str(evidence / 'library.png'))
        assert not errors, errors
        assert not [r for r in responses if r['status'] >= 400], responses
        assert not failed, failed
        checks.append('No JS page errors, HTTP >=400 or failed requests during smoke flow')
        browser.close()
    status = 'PASS'
except Exception as exc:
    status = 'FAIL'
    errors.append(str(exc))
    raise
finally:
    server.shutdown()
    server.server_close()
    (evidence / 'smoke.json').write_text(json.dumps({'status':status,'checks':checks,'errors':errors,'failed_requests':failed,'responses':responses},indent=2))
