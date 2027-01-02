"""Start-up time and time per picture, also with a processor slowed down to that of a modest phone.

usage: python tests/e2e/speed.py http://localhost:4173/ [format ...] [--world=hoard]
The graphics chip cannot be slowed down here: only a real phone can prove that part (open the app with ?facts).
"""
import json
import sys

from browser import FORMATS, browser
from playwright.sync_api import Browser, CDPSession, Page

SLOWER = (1, 4)
FILM_MS = 13_300
WORLD_IDS = ('castle', 'hoard', 'dive', 'larder', 'magpie', 'star', 'duel', 'angel', 'rider')
WATCH = """ms => new Promise(done => {
  const times = []; let last = performance.now(), end = last + ms;
  requestAnimationFrame(function look(now) { times.push(now - last); last = now; now < end ? requestAnimationFrame(look) : done(times.slice(2)); });
})"""


def measure(tool: CDPSession, page: Page, what: str, ms: int) -> str:
    before = {m['name']: m['value'] for m in tool.send('Performance.getMetrics')['metrics']}
    times = sorted(page.evaluate(WATCH, ms))
    after = {m['name']: m['value'] for m in tool.send('Performance.getMetrics')['metrics']}
    busy = (after['TaskDuration'] - before['TaskDuration']) * 1000 / len(times)
    return (f'  {what:9} middle {times[len(times) // 2]:.1f} ms, slowest 1% {times[int(len(times) * .99)]:.1f} ms, longest {times[-1]:.0f} ms, '
            f'work per picture {busy:.1f} ms, memory {after["JSHeapUsedSize"] / 1e6:.0f} MB')


def visit(b: Browser, address: str, chosen: str, name: str, slower: int) -> None:
    w, h = FORMATS[name]
    page = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2).new_page()
    page.add_init_script(f"localStorage.setItem('pt.next.settings', {chosen})")
    tool = page.context.new_cdp_session(page); tool.send('Emulation.setCPUThrottlingRate', {'rate': slower}); tool.send('Performance.enable')
    page.goto(address); page.wait_for_selector('body:not([data-loading])', timeout=60_000)
    print(f'{name}, processor {slower}x slower: the doors stand there after {page.evaluate("performance.now()") / 1000:.1f} s')
    page.click('#knock'); print(measure(tool, page, 'opening', FILM_MS))
    page.wait_for_selector("body[data-hall='hall']"); page.click('#row button:nth-child(4)'); page.click('#row button:nth-child(1)')
    print(measure(tool, page, 'hall', 3_000))
    page.click(f'#row button:nth-child({WORLD_IDS.index(address_world()) + 1})'); page.wait_for_timeout(1_200)
    began = page.evaluate('performance.now()'); page.click('#glass'); page.wait_for_selector('body:not([data-hall])'); page.wait_for_selector('body:not([data-veiled])', timeout=60_000)
    print(f'  the world stands there {(page.evaluate("performance.now()") - began) / 1000:.1f} s after the touch')
    page.click('#picks button:nth-child(1)'); page.click('#start'); page.wait_for_timeout(1_500)
    print(measure(tool, page, 'timer', 4_000), flush=True)
    page.context.close()


def address_world() -> str:
    return next((a.split('=')[1] for a in sys.argv if a.startswith('--world=')), 'castle')


def main() -> None:
    chosen = json.dumps(json.dumps({'minutes': 5, 'muted': False, 'world': address_world()}))
    names = [a for a in sys.argv[2:] if not a.startswith('--')] or ['phone-up', 'tablet-side']
    with browser() as b:
        for name in names:
            for slower in SLOWER:
                visit(b, sys.argv[1], chosen, name, slower)


if __name__ == '__main__':
    main()
