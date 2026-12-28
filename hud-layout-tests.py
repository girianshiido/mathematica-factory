"""Browser regression for the order card, including compact/expanded resize cycles.

Run after npm run build: python hud-layout-tests.py
Requires Playwright for Python and a Chromium executable (or bundled browser).
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import tempfile
from threading import Thread

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def run():
    with tempfile.TemporaryDirectory() as temp:
        site = Path(temp)
        for name in ('index.html', 'manifest.webmanifest', 'space.woff2', 'mono.woff2',
                     'icon.svg', 'icon-192.png', 'icon-512.png', 'app.js', 'ui.css', 'sw.js'):
            path = ROOT / name
            if not path.exists():
                path = ROOT / 'dist' / name
            shutil.copyfile(path, site / name)
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=site))
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                executable = os.environ.get('CHROMIUM') or shutil.which('chromium')
                browser = pw.chromium.launch(executable_path=executable, args=['--no-sandbox'])
                context = browser.new_context(viewport={'width': 375, 'height': 647},
                                              device_scale_factor=2, is_mobile=True, has_touch=True,
                                              service_workers='block')
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(f'http://127.0.0.1:{server.server_port}/')
                page.locator('[data-a="new"]').click()
                page.locator('#profileName').fill('HUD layout regression')
                page.get_by_role('button', name='Start campaign').click()
                page.locator('#menu').click()
                page.locator('[data-a="lab"]').click()
                page.locator('[data-a="labGroup1"]').click()
                rationals = page.locator('#labSection option').filter(has_text='Rationals')
                page.locator('#labSection').select_option(value=rationals.get_attribute('value'))
                page.locator('.lab-orders button').filter(has_text='Harmonic workshop').click()
                title = page.locator('#order .order-title')
                expect(title).to_contain_text('Harmonic workshop')
                page.evaluate('document.fonts.ready')
                # Capture real DOM nodes; a viewport change must not rebuild them.
                page.evaluate("""() => {
                  window.hudNodes = ['goal','counter','bar','extra','done'].map(id=>document.getElementById(id));
                }""")

                def verify(collapsed):
                    expect(title).to_have_attribute('aria-expanded', str(not collapsed).lower())
                    geometry = page.evaluate("""() => {
                      const card=document.querySelector('#order'),h1=card.querySelector('h1'),
                        name=h1.querySelector('span'),row=card.querySelector('.order-main>.row'),
                        metadata=card.querySelector('.sectiontop'),goal=document.querySelector('#goal'),
                        counter=document.querySelector('#counter'),caret=h1.querySelector('i'),
                        range=document.createRange(),rect=e=>e.getBoundingClientRect().toJSON();
                      range.selectNodeContents(name);
                      return {card:rect(card),title:rect(h1),name:rect(name),row:rect(row),
                        metadata:rect(metadata),goal:rect(goal),counter:rect(counter),caret:rect(caret),
                        lines:new Set([...range.getClientRects()].map(r=>Math.round(r.top))).size,
                        display:getComputedStyle(card).display,
                        titleDisplay:getComputedStyle(name.parentElement).display,
                        inner:card.clientWidth,scrollWidth:card.scrollWidth,
                        sameNodes:window.hudNodes.every((n,i)=>n===document.getElementById(['goal','counter','bar','extra','done'][i]))};
                    }""")
                    assert geometry['display'] == 'block', geometry
                    assert geometry['titleDisplay'] == 'flex', geometry
                    assert geometry['sameNodes'], 'HUD rebuilt live controls'
                    assert geometry['scrollWidth'] <= geometry['inner'] + 2, geometry
                    assert geometry['caret']['right'] <= geometry['card']['right'], geometry
                    if collapsed:
                        assert geometry['metadata']['width'] == 0 and geometry['goal']['width'] == 0, geometry
                        assert abs(geometry['title']['y'] - geometry['row']['y']) <= 16, geometry
                        assert geometry['lines'] <= 1, geometry
                    else:
                        assert geometry['title']['width'] >= geometry['inner'] - 35, geometry
                        assert geometry['name']['width'] >= 105, geometry
                        assert geometry['lines'] <= 3, geometry
                        assert geometry['metadata']['bottom'] <= geometry['title']['top'] + 1, geometry
                        assert geometry['title']['bottom'] <= geometry['row']['top'] + 1, geometry
                        assert geometry['goal']['width'] > 0, geometry
                        assert geometry['counter']['right'] <= geometry['card']['right'], geometry

                verify(False)
                # Repeated collapse/expand, including the iPhone SE screenshot dimensions.
                for width,height in [(320,548),(375,647),(390,760),(480,520)]:
                    page.set_viewport_size({'width':width,'height':height})
                    verify(False)
                    title.click()
                    verify(True)
                    title.click()
                    verify(False)
                # Auto collapse in short landscape; portrait preference remains independent.
                for width,height in [(667,375),(844,390),(1280,720),(375,647)]:
                    page.set_viewport_size({'width':width,'height':height})
                    verify(height <= 480)
                    if height <= 480:
                        title.click()
                        verify(False)
                        title.click()
                        verify(True)
                # Regression: daily paired orders put a long text note beside Calendar.
                # Pin the date to the exact reported challenge; do not rely on host date.
                daily_context = browser.new_context(viewport={'width': 320, 'height': 548},
                    device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block')
                daily_page = daily_context.new_page()
                daily_page.on('pageerror', lambda error: errors.append(str(error)))
                daily_page.clock.set_fixed_time(__import__('datetime').datetime(2026, 12, 29, 12, 0, tzinfo=__import__('datetime').timezone.utc))
                daily_page.goto(f'http://127.0.0.1:{server.server_port}/')
                daily_page.locator('[data-a="new"]').click()
                daily_page.locator('#profileName').fill('Calendar regression')
                daily_page.get_by_role('button', name='Start campaign').click()
                daily_page.locator('#menu').click()
                daily_page.locator('[data-a="calendar"]').first.click()
                daily_page.locator('[data-a="playDate"]').click()
                expect(daily_page.locator('#order .order-title')).to_contain_text('Oblique projection pair')
                for width,height in [(320,548),(375,647),(390,760),(1280,720)]:
                    daily_page.set_viewport_size({'width':width,'height':height})
                    button=daily_page.locator('#extra [data-a="calendar"]')
                    expect(button).to_be_visible()
                    sizes=button.evaluate('''b=>{const box=b.getBoundingClientRect(),card=b.closest('#order').getBoundingClientRect();return {width:box.width,right:box.right,edge:card.right,content:b.scrollWidth,client:b.clientWidth,hudScroll:b.closest('#order').scrollWidth,hudWidth:b.closest('#order').clientWidth}}''')
                    assert sizes['right'] <= sizes['edge'] and sizes['content']<=sizes['client']+1 and sizes['hudScroll']<=sizes['hudWidth']+2, sizes
                    button.click()
                    expect(daily_page.locator('dialog')).to_contain_text('Daily calendar')
                    daily_page.locator('[data-a="playDate"]').click()
                daily_context.close()
                print('Paired daily Calendar: visible, contained and interactive at 320–1280 px.')
                assert not errors, errors
                print('HUD regression: actual Harmonic workshop; compact/expanded, narrow screens, desktop, repeated orientation changes and live DOM preservation passed.')
                browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    run()
