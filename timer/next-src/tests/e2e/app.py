"""Uses the built app like a person would, and checks what happens.

usage: python tests/e2e/app.py http://localhost:4173/ [part ...] [--world=hoard] [--sizes=phone-up,laptop]     parts: hall formats flow fast resume offline touch sound fallback worlds
"""
import io
import json
import sys
from collections.abc import Callable, Iterator
from contextlib import contextmanager

from browser import FORMATS, browser
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import Browser, BrowserContext, Page, Route

LOADED = 'body:not([data-loading])'        # a selector: the security rules of the app forbid waiting for a script
SETTLED = 'body:not([data-veiled])'        # the curtain is open again
SIZES = {**FORMATS, 'small-phone': (320, 568), 'small-phone-side': (568, 320), 'laptop': (1440, 900)}
PHASE = 'document.body.dataset.phase'
CLOCK = "document.getElementById('time').textContent"
WHERE = 'document.body.dataset.hall'       # door, film, hall, entering; nothing once somebody is in a world
FILM_MS = 13_500
WORLD_IDS = ('castle', 'hoard', 'dive', 'larder', 'magpie', 'star', 'duel', 'angel', 'rider')
SAME = 12                                  # pictures of one world differ by less than this, of two worlds by more
failures: list[str] = []
world = 'castle'                           # the one that is tested, from the command line
sizes = list(SIZES)                        # for the part `formats`; two halves can run at the same time


def check(what: str, ok: bool, more: object = '') -> None:
    print(f"{'ok  ' if ok else 'FAIL'} {what}{f' ({more})' if more != '' and not ok else ''}")
    if not ok:
        failures.append(what)


def seconds(text: str) -> int:
    minutes, rest = text.split(':')
    return int(minutes) * 60 + int(rest)


@contextmanager
def opened(b: Browser, url: str, size: tuple[int, int] = FORMATS['phone-up'], fake_clock: bool = True, noisy: bool = False, go_in: bool = True, **more: object) -> Iterator[tuple[Page, list[str]]]:
    """The app in a fresh browser profile. Any error the page reports fails the check; `noisy` pages may complain in the console, but not break. Without `go_in` one stands before the doors."""
    context = b.new_context(viewport={'width': size[0], 'height': size[1]}, **more)
    remember_world(context)
    page = context.new_page(); errors, broken = listen(page)
    if fake_clock:
        page.clock.install()
    page.goto(url); page.wait_for_selector(LOADED, timeout=30_000)
    if go_in:
        through_the_hall(page)
    yield page, errors
    if broken or errors and not noisy:
        check('the page reports no errors', False, broken + errors)
    context.close()


def through_the_hall(page: Page, window: int | None = None) -> None:
    """From wherever a visit is, through a window (counted from 1, else the one in front) to the start screen. A running timer has no visit."""
    if page.evaluate(WHERE) is None:
        return
    if page.evaluate(WHERE) in ('door', 'film'):
        page.click('#skip')
    page.wait_for_selector("body[data-hall='hall']")
    if window:
        page.click(f'#row button:nth-child({window})')
    page.click('#glass'); page.wait_for_selector('body:not([data-hall])', timeout=20_000); page.wait_for_selector(SETTLED, timeout=30_000)


def reopened(page: Page, timeout: int = 30_000) -> None:
    """The page was loaded again: waits until it is there and goes to the start screen, or stays with the running timer."""
    page.reload(); page.wait_for_selector(LOADED, timeout=timeout); through_the_hall(page)


def listen(page: Page) -> tuple[list[str], list[str]]:
    """Two lists that fill up: what the page writes to the console as an error, and what breaks in it."""
    errors: list[str] = []; broken: list[str] = []
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: broken.append(str(e)))
    return errors, broken


def remember_world(context: BrowserContext) -> None:
    """As if this world had been chosen on an earlier visit."""
    context.add_init_script("try { if (!localStorage.getItem('pt.next.settings')) localStorage.setItem('pt.next.settings', JSON.stringify({ minutes: 5, muted: false, world: '%s' })); } catch {}" % world)


def pass_time(page: Page, ms: int) -> None:
    page.clock.fast_forward(max(0, ms - 400)); page.clock.run_for(400)


BOXES = """() => [...document.querySelectorAll('button, #time, #chapter, #lamps, #plate, #knock span')].filter(e => getComputedStyle(e).visibility !== 'hidden' && e.offsetParent !== null || e.closest('#controls') && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden')
  .filter(e => e.id !== 'knock' && e.id !== 'glass').map(e => { const r = e.getBoundingClientRect(); return { id: e.id || e.textContent || e.getAttribute('aria-label'), slim: e.parentElement.id === 'row', button: e.tagName === 'BUTTON', under: e.tagName === 'BUTTON' && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('button') !== e, x: r.x, y: r.y, w: r.width, h: r.height }; }).filter(r => r.w > 0)"""


def layout(page: Page, name: str, size: tuple[int, int], least: int = 4) -> None:
    """The small windows in the hall are slim but tall, and whoever misses them can swipe."""
    boxes = page.evaluate(BOXES)
    outside = [b['id'] for b in boxes if b['x'] < 0 or b['y'] < 0 or b['x'] + b['w'] > size[0] + 1 or b['y'] + b['h'] > size[1] + 1]
    small = [(b['id'], round(b['w']), round(b['h'])) for b in boxes if b['button'] and (b['w'] < 35.5 or b['h'] < 70 if b['slim'] else min(b['w'], b['h']) < 43.5)]
    over = [(a['id'], b['id']) for i, a in enumerate(boxes) for b in boxes[i + 1:]
            if a['x'] < b['x'] + b['w'] - 1 and b['x'] < a['x'] + a['w'] - 1 and a['y'] < b['y'] + b['h'] - 1 and b['y'] < a['y'] + a['h'] - 1]
    check(f'{name}: {len(boxes)} things, all on the screen', not outside and len(boxes) >= least, outside)
    check(f'{name}: buttons are big enough for fingers', not small, small)
    check(f'{name}: nothing overlaps', not over, over)
    under = [b['id'] for b in boxes if b['under']]
    check(f'{name}: nothing lies over a button', not under, under)


def formats(b: Browser, url: str) -> None:
    for name in sizes:
        size = SIZES[name]
        with opened(b, url, size, go_in=False) as (page, errors):
            page.clock.run_for(1_500); layout(page, f'{name} doors', size, 3)
            page.click('#skip'); page.click('#row button:nth-child(5)'); page.clock.run_for(1_500); page.wait_for_timeout(300); layout(page, f'{name} hall', size, 10)       # the longest name
            page.click('#row button:nth-child(%d)' % (WORLD_IDS.index(world) + 1)); through_the_hall(page)
            page.clock.run_for(700); page.wait_for_timeout(400); layout(page, f'{name} choosing', size)
            page.click('#picks button:nth-child(6)'); page.click('#start'); page.clock.run_for(700); page.wait_for_timeout(700)
            check(f'{name}: an hour is written 60:00', page.evaluate(CLOCK) in ('60:00', '59:59'), page.evaluate(CLOCK))
            layout(page, f'{name} running', size, 6); beside_home(page, name)
            for _ in range(3):
                page.click('#fast')
            page.clock.run_for(100); layout(page, f'{name} ten times as fast', size, 6)
            pass_time(page, 3_603_000); page.wait_for_timeout(700); layout(page, f'{name} finale', size)
            check(f'{name}: no errors', not errors, errors)
    with opened(b, url) as (page, _):
        page.click('#start'); page.set_viewport_size({'width': 844, 'height': 390}); page.clock.run_for(500)
        shape = page.evaluate("(c => [c.width / c.height, innerWidth / innerHeight])(document.getElementById('stage'))")
        check('turning the phone turns the picture', abs(shape[0] - shape[1]) < .02, shape)


def flow(b: Browser, url: str) -> None:
    with opened(b, url) as (page, _):
        check('starts by choosing', page.evaluate(PHASE) == 'ready')
        page.click('#more'); page.click('#more'); page.click('#less')
        check('plus and minus change the minutes', page.text_content('#minutes') == '6', page.text_content('#minutes'))
        page.click('#start'); page.clock.run_for(3_100)
        check('Start starts', page.evaluate(PHASE) == 'working' and 355 <= seconds(page.evaluate(CLOCK)) <= 357, page.evaluate(CLOCK))
        page.click('#main'); page.clock.run_for(100); held = page.evaluate(CLOCK); page.clock.run_for(5_000)
        check('pause holds the clock', page.evaluate(PHASE) == 'paused' and page.evaluate(CLOCK) == held)
        reopened(page); page.clock.run_for(300)
        check('a paused timer survives closing', page.evaluate(PHASE) == 'paused' and page.evaluate(CLOCK) == held, page.evaluate(CLOCK))
        page.click('#main'); pass_time(page, 60_000)
        check('continue goes on', page.evaluate(PHASE) == 'working' and abs(seconds(held) - 60 - seconds(page.evaluate(CLOCK))) <= 2, page.evaluate(CLOCK))
        page.click('#home'); page.clock.run_for(600)
        check('a tap on home does not lose the timer', page.evaluate(PHASE) == 'working' and 'shown' in (page.get_attribute('#hint', 'class') or ''))
        page.hover('#home'); page.mouse.down(); page.clock.run_for(1_500); page.mouse.up(); page.clock.run_for(600)
        check('holding home leaves', page.evaluate(PHASE) == 'ready')
        check('and the Start button has the focus', page.evaluate('document.activeElement.id') == 'start', page.evaluate('document.activeElement.id'))
        check('the last choice is remembered', page.text_content('#minutes') == '6')
        reopened(page); page.clock.run_for(100)
        check('a timer that was left does not come back', page.evaluate(PHASE) == 'ready' and page.text_content('#minutes') == '6')
        page.click('#picks button:nth-child(1)'); page.click('#start'); pass_time(page, 52_000)
        check('the last ten seconds are marked', page.evaluate("document.body.hasAttribute('data-soon')"))
        pass_time(page, 9_500)
        check("zero says Time's up!", page.evaluate(PHASE) == 'finale' and page.evaluate(CLOCK) == "Time's up!", page.evaluate(CLOCK))
        check('screen readers hear it', "Time's up" in (page.text_content('#news') or ''))
        page.click('#main'); page.clock.run_for(1_000)
        check('again starts the same length', page.evaluate(PHASE) == 'working' and seconds(page.evaluate(CLOCK)) >= 58, page.evaluate(CLOCK))
        pass_time(page, 62_000); page.click('#home'); page.clock.run_for(800)
        check('after the finale one tap on home is enough', page.evaluate(PHASE) == 'ready')
        page.focus('#start'); page.keyboard.press('Enter'); page.clock.run_for(300)
        check('the keyboard can start', page.evaluate(PHASE) == 'working' and page.evaluate('document.activeElement.id') == 'main', page.evaluate('document.activeElement.id'))
        page.keyboard.press('Space'); page.clock.run_for(300)
        check('and pause', page.evaluate(PHASE) == 'paused')


def beside_home(page: Page, name: str) -> None:
    """The hint belongs to the first button: above it upright, to its left sideways."""
    home, hint = (page.locator(f'#{i}').bounding_box() for i in ('home', 'hint'))
    upright = page.evaluate('innerHeight > innerWidth')
    fine = hint['y'] + hint['height'] <= home['y'] if upright else hint['x'] + hint['width'] <= home['x'] and abs(hint['y'] + hint['height'] / 2 - home['y'] - home['height'] / 2) < 4
    check(f'{name}: the hint stands beside the home button', fine, (home, hint))


def fast(b: Browser, url: str) -> None:
    label, left = "document.getElementById('rate').textContent", lambda: seconds(page.evaluate(CLOCK))
    with opened(b, url) as (page, _):
        check('no fast forward before the start', not page.is_visible('#fast'))
        page.click('#start'); page.clock.run_for(200); shown = [page.evaluate(label)]
        for _ in range(4):
            page.click('#fast'); page.clock.run_for(50); shown.append(page.evaluate(label))
        check('the button goes through 2, 5 and 10 times and back', shown == ['', '×2', '×5', '×10', ''], shown)
        page.click('#fast'); page.clock.run_for(100); before = left(); page.clock.run_for(5_000)
        check('twice as fast: five seconds take ten off', 9 <= before - left() <= 11, (before, left()))
        check('screen readers hear it', page.text_content('#news') == '2 times as fast' and 'now 2 times' in (page.get_attribute('#fast', 'aria-label') or ''), page.text_content('#news'))
        page.click('#main'); page.clock.run_for(100); held = left(); page.clock.run_for(3_000)
        check('a pause holds the clock and keeps the speed', left() == held and page.evaluate(label) == '×2')
        page.click('#main'); page.click('#fast'); page.click('#fast'); page.clock.run_for(100); before = left(); page.clock.run_for(3_000)
        check('ten times as fast', 28 <= before - left() <= 32, (before, left()))
        page.evaluate(HIDE, True); page.clock.run_for(100); before = left(); page.clock.fast_forward(20_000); page.evaluate(HIDE, False); page.clock.run_for(100)
        check('a page that is put away goes on at normal speed', 19 <= before - left() <= 21 and page.evaluate(label) == '', (before, left()))
        for _ in range(3):
            page.click('#fast')
        page.focus('#fast'); pass_time(page, (left() - 10) * 100 + 500); at = left()
        check('the last ten seconds run at normal speed', 8 <= at <= 10 and page.evaluate(label) == '' and page.is_disabled('#fast'), (at, page.evaluate(label)))
        check('and the pause button gets the focus', page.evaluate('document.activeElement.id') == 'main', page.evaluate('document.activeElement.id'))
        page.clock.run_for(3_000); check('one second at a time', at - left() == 3, (at, left()))
        pass_time(page, 8_000); check('in the finale there is nothing to hurry', page.evaluate(PHASE) == 'finale' and not page.is_visible('#fast'))
        page.click('#main'); page.clock.run_for(1_000); before = left(); page.clock.run_for(3_000)
        check('the next timer has the normal speed', before - left() == 3 and page.is_enabled('#fast') and page.evaluate(label) == '', (before, left()))
    context = b.new_context(viewport={'width': 390, 'height': 844}); context.add_init_script(SPY); remember_world(context); page = context.new_page(); _, broken = listen(page)
    page.goto(url); page.wait_for_selector(LOADED, timeout=30_000); through_the_hall(page); page.click('#start'); page.wait_for_timeout(2_000)
    for _ in range(3):
        page.click('#fast')
    page.wait_for_timeout(600); first = page.evaluate('notes'); page.wait_for_timeout(4_000); more = page.evaluate('notes') - first
    check('the music goes on, and does not become a mush', 5 < more < 400 and not broken, (more, broken))
    context.close()


KEY = 'pt.next.session'


def resume(b: Browser, url: str) -> None:
    """Closes the app, turns the stored moment back, and opens it again."""
    with opened(b, url, fake_clock=False) as (page, _):
        page.click('#start'); page.wait_for_timeout(1_200); page.evaluate("dispatchEvent(new Event('pagehide'))")
        stored = page.evaluate('key => JSON.parse(localStorage.getItem(key))', KEY)
    for away, phase, low, high in ((90, 'working', 205, 209), (400, 'finale', 0, 0), (4_500, 'ready', 0, 0)):
        context = b.new_context(viewport={'width': 390, 'height': 844}); remember_world(context); page = context.new_page(); errors, broken = listen(page)
        page.add_init_script(f"if (!sessionStorage.done) {{ sessionStorage.done = 1; const v = {json.dumps(stored)}; v.savedAt = Date.now() - {away * 1000}; localStorage.setItem('{KEY}', JSON.stringify(v)); }}")
        page.goto(url); page.wait_for_selector(LOADED, timeout=30_000); page.wait_for_timeout(300)
        now, text = page.evaluate(PHASE), page.evaluate(CLOCK)
        check(f'opened again after {away} seconds: {phase}', now == phase and (phase != 'working' or low <= seconds(text) <= high) and not errors and not broken, (now, text, errors, broken))
        context.close()


def offline(b: Browser, url: str) -> None:
    with opened(b, url, fake_clock=False) as (page, _):
        page.evaluate('new Promise(done => { const look = () => navigator.serviceWorker.controller ? done() : setTimeout(look, 50); look(); })')
        page.context.set_offline(True); reopened(page, 15_000)
        check('opens without a network, with the world and its letters', page.is_hidden('#trouble') and page.evaluate("document.body.dataset.world") == world and page.evaluate("document.fonts.check(getComputedStyle(document.body).font)"))
        other = WORLD_IDS.index(world) % len(WORLD_IDS) + 2 if world != WORLD_IDS[-1] else 1
        page.click('#windows'); page.wait_for_selector("body[data-hall='hall']", timeout=15_000); through_the_hall(page, other)
        check('the other world opens without a network too', page.is_hidden('#trouble') and page.evaluate('document.body.dataset.world') != world)
        page.click('#start'); page.wait_for_timeout(1_300)
        check('and counts down', page.evaluate(CLOCK) in ('4:59', '4:58'), page.evaluate(CLOCK))
        page.context.set_offline(False); page.evaluate("caches.keys().then(names => Promise.all(names.map(name => caches.delete(name))))")
        reopened(page, 15_000); page.wait_for_timeout(1_500)
        page.context.set_offline(True); reopened(page, 15_000)
        check('stores itself again after something else on the site emptied the cache', page.is_hidden('#trouble'))


SPY = """const start = OscillatorNode.prototype.start; window.notes = 0; window.gains = [];
OscillatorNode.prototype.start = function (...a) { window.notes++; return start.apply(this, a); };
const Real = window.AudioContext; window.AudioContext = class extends Real { constructor(...a) { super(...a); window.audio = this; } };"""


def touch(b: Browser, url: str) -> None:
    """As on a phone: sound is only allowed once a finger has lifted."""
    strict = b.browser_type.launch(channel='chromium', args=['--autoplay-policy=document-user-activation-required', '--use-angle=d3d11', '--enable-gpu'])
    context = strict.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); context.add_init_script(SPY); remember_world(context)
    page = context.new_page(); page.goto(url); page.wait_for_selector(LOADED, timeout=30_000)
    page.tap('#knock'); page.wait_for_timeout(1_500)
    check('one tap on the doors is enough for sound', page.evaluate('audio.state') == 'running' and page.evaluate('notes') > 5, page.evaluate('[audio.state, notes]'))
    page.tap('#skip'); page.wait_for_timeout(300); page.tap('#glass'); page.wait_for_selector('body:not([data-hall])'); page.wait_for_selector(SETTLED)
    check('a tap on the window goes in', page.evaluate('document.body.dataset.world') == world and page.is_visible('#start'))
    ended = "sessionStorage.done || (sessionStorage.done = 1, localStorage.setItem('%s', JSON.stringify({ version: 1, worldId: '%s', durationMs: 60000, remainingMs: 1000, paused: false, savedAt: Date.now() - 60000 })))" % (KEY, world)
    page = context.new_page(); page.add_init_script(ended); page.goto(url); page.wait_for_selector(LOADED, timeout=30_000); page.wait_for_timeout(7_500)
    page.touchscreen.tap(195, 420); page.wait_for_timeout(2_500); first = page.evaluate('window.notes')
    check('opened after zero: the first touch lets the alarm sound', page.evaluate(PHASE) == 'finale' and first > 5, first)
    page.touchscreen.tap(195, 420); page.wait_for_timeout(600); second = page.evaluate('notes'); page.wait_for_timeout(2_500)
    check('and the next one stops it', page.evaluate('notes') == second, (second, page.evaluate('notes')))
    strict.close()


HIDE = "isHidden => { Object.defineProperty(document, 'hidden', { get: () => isHidden, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"


def sound(b: Browser, url: str) -> None:
    context = b.new_context(viewport={'width': 390, 'height': 844}); context.add_init_script(SPY); remember_world(context)
    page = context.new_page(); page.goto(url); page.wait_for_selector(LOADED, timeout=30_000)
    page.wait_for_timeout(500); check('no sound before the first touch', page.evaluate('window.audio === undefined'))
    page.click('#skip'); page.wait_for_timeout(2_000)
    check('the hall has music', page.evaluate('audio.state') == 'running' and page.evaluate('notes') > 10, page.evaluate('notes'))
    page.evaluate(HIDE, True); page.wait_for_timeout(1_200); away = page.evaluate('notes'); page.wait_for_timeout(1_500)
    check('in a hidden tab the hall is silent', page.evaluate('notes') == away, (away, page.evaluate('notes')))
    page.evaluate(HIDE, False); page.wait_for_timeout(1_500); check('and plays again when somebody comes back', page.evaluate('notes') > away)
    page.click('#sound'); check('the sound button works in the hall', '"muted":true' in page.evaluate("localStorage.getItem('pt.next.settings')") and page.evaluate(WHERE) == 'hall'); page.click('#sound')
    through_the_hall(page); page.wait_for_timeout(700); before = page.evaluate('notes'); page.wait_for_timeout(1_000)
    check('it stays in the hall', page.evaluate('notes') == before, (before, page.evaluate('notes')))
    page.click('#start'); page.wait_for_timeout(2_500); playing = page.evaluate('notes') - before
    check('music plays while the timer runs', playing > 5, playing)
    page.click('#main'); page.wait_for_timeout(500); quiet = page.evaluate('notes'); page.wait_for_timeout(1_200)
    check('and stops in a pause', page.evaluate('notes') == quiet)
    page.click('#main'); page.wait_for_timeout(1_500)
    check('and goes on after it', page.evaluate('notes') > quiet + 5)
    page.click('#sound')
    check('the sound button remembers', '"muted":true' in page.evaluate("localStorage.getItem('pt.next.settings')"))
    check('and says what it does', page.get_attribute('#sound', 'aria-label') == 'Turn the sound on')
    context.close()


def fallback(b: Browser, url: str) -> None:
    with opened(b, url, reduced_motion='reduce') as (page, _):
        page.click('#start'); pass_time(page, 100_000); page.click('#main'); page.clock.run_for(1_500); page.wait_for_timeout(300)
        first = page.locator('#stage').screenshot(); page.clock.run_for(3_000)
        check('reduced motion: a pause is a still picture', page.locator('#stage').screenshot() == first)
        # and because it is still, every part that does not come back shows
        before = picture(page)
        page.evaluate("window.lost = document.getElementById('stage').getContext('webgl2').getExtension('WEBGL_lose_context'); lost.loseContext()")
        page.clock.run_for(300); page.wait_for_timeout(300); gone = difference(before, picture(page))
        page.evaluate('lost.restoreContext()'); page.wait_for_timeout(600); page.clock.run_for(600); page.wait_for_timeout(300)
        back = difference(before, picture(page))
        check('the picture comes back after the graphics were lost', gone > 20 and back < 0.5, (gone, back))
    with opened(b, url, fake_clock=False) as (page, _):
        blocked = page.context.new_page(); wrong: list[str] = []; blocked.on('pageerror', lambda e: wrong.append(str(e)))
        blocked.add_init_script("Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } })")
        blocked.goto(url); blocked.wait_for_selector(LOADED, timeout=30_000); through_the_hall(blocked); blocked.click('#start'); blocked.wait_for_timeout(1_300)
        check('works with site data blocked', blocked.evaluate(CLOCK) in ('4:59', '4:58') and not wrong, (blocked.evaluate(CLOCK), wrong))
    plain = b.browser_type.launch(channel='chromium', args=['--disable-3d-apis'])
    context = plain.new_context(viewport={'width': 390, 'height': 844}); remember_world(context); page = context.new_page()
    page.goto(url); page.wait_for_selector(LOADED, timeout=15_000); page.wait_for_selector('#row', timeout=5_000)     # one picture later
    check('without 3D graphics the hall is a plain menu, and says why', page.is_visible('#trouble') and page.evaluate(WHERE) == 'hall' and page.is_visible('#row'))
    through_the_hall(page)
    check('the timer says so too', page.is_visible('#trouble'))
    page.click('#start'); page.wait_for_timeout(1_300)
    check('and still counts', page.evaluate(CLOCK) in ('4:59', '4:58'), page.evaluate(CLOCK))
    plain.close()


def worlds(b: Browser, url: str) -> None:
    name, shown = "document.getElementById('world').textContent", 'document.body.dataset.world'
    here = WORLD_IDS.index(world) + 1; there = here % len(WORLD_IDS) + 1
    with opened(b, url) as (page, _):
        page.clock.run_for(800); page.wait_for_timeout(300); first, before = page.evaluate(name), picture(page)
        to_window(page, there); page.clock.run_for(800); page.wait_for_timeout(500); second = page.evaluate(name)
        check('another window opens another world', first != second and difference(before, picture(page)) > 20, (first, second))
        check('the title and the colour of the browser follow', page.title().startswith(second), page.title())
        now = page.evaluate(shown); reopened(page); page.clock.run_for(100)
        check('the world is remembered', page.evaluate(shown) == now and page.evaluate(name) == second)
        page.click('#start'); page.clock.run_for(2_500)
        check('a running timer hides the choice', not page.is_visible('#windows') and page.evaluate(PHASE) == 'working')
        other = 'hoard' if now == 'castle' else 'castle'                    # the settings say one world, the running timer the other
        page.evaluate("id => { localStorage.setItem('pt.next.settings', JSON.stringify({ minutes: 5, muted: false, world: id })); dispatchEvent(new Event('pagehide')); }", other)
        reopened(page); page.clock.run_for(300)
        check('a running timer comes back at once, in its own world', page.evaluate(shown) == now and page.evaluate(PHASE) == 'working', page.evaluate(shown))
    with opened(b, url, fake_clock=False) as (page, _):
        around = []                                                         # all worlds, one after the other
        for window in range(1, len(WORLD_IDS) + 1):
            to_window(page, window); page.wait_for_timeout(700); around.append((page.evaluate(name), picture(page)))
        check('every window has its own world', [n for n, _ in around] == NAMES and page.evaluate(shown) == WORLD_IDS[-1], [n for n, _ in around])
        alike = [(a[0], c[0]) for i, a in enumerate(around) for c in around[i + 1:] if difference(a[1], c[1]) <= SAME]
        check('every world has a picture of its own', not alike, alike)
    with opened(b, url, fake_clock=False, noisy=True, service_workers='block') as (page, _):          # the browser itself reports the missing file
        page.click('#windows'); page.wait_for_selector("body[data-hall='hall']"); page.wait_for_selector(SETTLED, timeout=20_000)
        page.route('**/*.glb', lambda route: route.abort())
        through_the_hall(page, there)
        check('the hall is gone', page.is_hidden('#stage'))
        check('a world that does not load says so', page.is_visible('#trouble') and second in (page.text_content('#trouble') or ''), page.text_content('#trouble'))
        page.click('#start'); page.wait_for_timeout(1_300)
        check('the timer works without its picture', page.evaluate(CLOCK) in ('4:59', '4:58'), page.evaluate(CLOCK))
        page.hover('#home'); page.mouse.down(); page.wait_for_timeout(1_100); page.mouse.up(); page.wait_for_selector(SETTLED, timeout=20_000)
        page.click('#windows'); page.wait_for_selector("body[data-hall='hall']"); page.wait_for_selector(SETTLED, timeout=20_000)
        check('without its file the hall is a plain menu, and says why', page.is_visible('#row') and 'the hall' in (page.text_content('#trouble') or ''), page.text_content('#trouble'))
        page.unroute('**/*.glb'); through_the_hall(page)
        check('chosen once more, the world loads and the message goes away', page.is_hidden('#trouble') and page.is_visible('#stage') and page.evaluate(name) == second)


def to_window(page: Page, window: int) -> None:
    """From the start screen back to the hall and through a window."""
    page.click('#windows'); page.wait_for_selector("body[data-hall='hall']"); page.wait_for_selector(SETTLED, timeout=20_000)
    through_the_hall(page, window)


FRONT = "document.getElementById('window-name').textContent"
NAMES = ['The Castle', 'The Hoard', 'The Dive', 'The Larder', 'The Magpie Bridge', 'The Star Keeper', 'The Rift Warden', 'The Angel Mech', 'The Hour Rider']


def hall(b: Browser, url: str) -> None:
    first = WORLD_IDS.index(world); ahead = lambda by: NAMES[(first + by) % len(NAMES)]
    with opened(b, url, go_in=False) as (page, _):
        page.clock.run_for(800)
        check('the visit begins before the doors', page.evaluate(WHERE) == 'door' and page.is_visible('#knock') and not page.is_visible('#start') and page.title() == 'Pixel Timer', page.evaluate(WHERE))
        page.clock.run_for(20_000); check('the doors wait for a touch', page.evaluate(WHERE) == 'door')
        page.mouse.click(120, 300); page.clock.run_for(FILM_MS - 1_500)
        check('a touch anywhere opens them', page.evaluate(WHERE) == 'film' and page.is_visible('#skip'))
        check('Skip has the focus meanwhile', page.evaluate('document.activeElement.id') == 'skip', page.evaluate('document.activeElement.id'))
        page.clock.run_for(2_000)
        check('the film ends in front of the last chosen window', page.evaluate(WHERE) == 'hall' and page.evaluate(FRONT) == ahead(0), page.evaluate(FRONT))
        check('and the window has the focus', page.evaluate('document.activeElement.id') == 'glass')
        page.keyboard.press('ArrowRight'); page.keyboard.press('ArrowRight'); page.keyboard.press('ArrowLeft'); page.clock.run_for(900)
        check('arrow keys turn the hall', page.evaluate(FRONT) == ahead(1), page.evaluate(FRONT))
        check('screen readers hear the window', ahead(1) in (page.text_content('#news') or ''))
        check('the small window is marked', page.evaluate("[...document.querySelectorAll('#row button')].findIndex(b => b.getAttribute('aria-current'))") == (first + 1) % len(NAMES))
        page.mouse.click(12, 400); page.mouse.click(12, 400); page.clock.run_for(900)
        check('a tap at the side turns too, also past the first window', page.evaluate(FRONT) == ahead(-1), page.evaluate(FRONT))
        page.keyboard.press('Enter'); page.clock.run_for(3_000); page.wait_for_selector(SETTLED, timeout=20_000)
        check('Enter goes in', page.evaluate(WHERE) is None and page.evaluate('document.body.dataset.world') == WORLD_IDS[(first - 1) % len(NAMES)])
        check('and the Start button has the focus', page.evaluate('document.activeElement.id') == 'start', page.evaluate('document.activeElement.id'))
        page.click('#windows'); page.clock.run_for(700); page.wait_for_selector("body[data-hall='hall']")
        check('the way back has no film', page.evaluate(FRONT) == ahead(-1), page.evaluate(FRONT))
        through_the_hall(page); page.clock.run_for(700); page.click('#windows'); page.clock.run_for(80); page.click('#start'); page.clock.run_for(1_500)
        check('a timer started on the way back to the hall stays in sight', page.evaluate(WHERE) is None and page.evaluate(PHASE) == 'working' and page.is_visible('#main'), page.evaluate(WHERE))
    with opened(b, url, go_in=False, fake_clock=False) as (page, _):
        page.keyboard.press('Escape'); page.wait_for_timeout(500); check('Escape skips the film', page.evaluate(WHERE) == 'hall')
        before = picture(page); drag(page, 330, 190, 12); page.wait_for_timeout(1_300)
        check('a finger pulls the next window in front', page.evaluate(FRONT) == ahead(1) and page.evaluate(WHERE) == 'hall' and difference(before, picture(page)) > 4, (page.evaluate(FRONT), page.evaluate(WHERE)))
        drag(page, 130, 210, 2); page.wait_for_timeout(1_300)
        check('a quick flick is enough', page.evaluate(FRONT) == ahead(0), page.evaluate(FRONT))
        drag(page, 300, 260, 30); page.wait_for_timeout(1_300)
        check('a small pull falls back', page.evaluate(FRONT) == ahead(0) and page.evaluate(WHERE) == 'hall', page.evaluate(FRONT))
    hall_without_film(b, url)


def hall_without_film(b: Browser, url: str) -> None:
    """Reduced motion, a hall that does not load, and one that never arrives."""
    first = WORLD_IDS.index(world); ahead = lambda by: NAMES[(first + by) % len(NAMES)]
    with opened(b, url, go_in=False, reduced_motion='reduce') as (page, _):
        check('reduced motion: no film', page.evaluate(WHERE) == 'hall')
        page.clock.run_for(800); page.wait_for_timeout(300); still = page.locator('#stage').screenshot(); page.clock.run_for(3_000)
        check('and the hall stands still', page.locator('#stage').screenshot() == still)
        page.keyboard.press('ArrowRight'); page.clock.run_for(60); page.wait_for_timeout(200); at_once = picture(page); page.clock.run_for(1_500)
        check('the next window is there at once', difference(at_once, picture(page)) < 0.5 and page.evaluate(FRONT) == ahead(1))
    with opened(b, url, go_in=False, fake_clock=False, noisy=True, service_workers='block') as (page, _):
        page.route('**/hall-glass.webp', lambda route: route.abort()); page.reload(); page.wait_for_selector(LOADED, timeout=30_000)
        check('a hall that does not load is a plain menu', page.evaluate(WHERE) == 'hall' and page.is_visible('#trouble') and page.is_visible('#row'))
        through_the_hall(page, first % len(NAMES) + 2 if first < len(NAMES) - 1 else 1)
        check('and its windows still lead into the worlds', page.is_hidden('#trouble') and page.is_visible('#start') and page.evaluate('document.body.dataset.world') == WORLD_IDS[(first + 1) % len(NAMES)])

    with opened(b, url, go_in=False, fake_clock=False, noisy=True, service_workers='block') as (page, _):
        held: list[Route] = []
        page.route('**/hall.glb', lambda route: held.append(route)); page.reload(); page.wait_for_timeout(1_500)      # a file that never arrives
        check('nobody has to wait for the hall', page.evaluate("'loading' in document.body.dataset") and page.is_visible('#skip'))
        page.click('#skip'); page.click('#glass'); page.wait_for_selector('body:not([data-hall])', timeout=20_000); page.wait_for_selector(SETTLED, timeout=20_000)
        page.click('#start'); page.wait_for_timeout(1_300)
        check('the timer runs meanwhile', page.evaluate(CLOCK) in ('4:59', '4:58') and page.is_visible('#stage'), page.evaluate(CLOCK))
        for route in held:
            route.abort()


def drag(page: Page, start: int, end: int, steps: int) -> None:
    """A finger from one place to another, a new place every 16 milliseconds."""
    page.mouse.move(start, 400); page.mouse.down()
    for k in range(1, steps + 1):
        page.mouse.move(start + (end - start) * k / steps, 400); page.wait_for_timeout(16)
    page.mouse.up()


def picture(page: Page) -> Image.Image:
    return Image.open(io.BytesIO(page.screenshot())).convert('RGB').resize((98, 211))


def difference(a: Image.Image, b: Image.Image) -> float:
    """Average change per point, 0 to 255."""
    return round(sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3, 2)


PARTS: dict[str, Callable[[Browser, str], None]] = {'hall': hall, 'formats': formats, 'flow': flow, 'fast': fast, 'resume': resume, 'offline': offline, 'touch': touch, 'sound': sound, 'fallback': fallback, 'worlds': worlds}


def main() -> int:
    global world, sizes
    options = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    url, *parts = [a for a in sys.argv[1:] if not a.startswith('--')]
    parts, world, sizes = parts or list(PARTS), options.get('world', world), options['sizes'].split(',') if 'sizes' in options else sizes
    if unknown := [p for p in parts if p not in PARTS]:
        sys.exit(f'unknown part {unknown}, there are: {" ".join(PARTS)}')
    with browser() as b:
        with opened(b, url, go_in=False) as (page, _):
            if (shown := page.evaluate('document.body.dataset.world')) != world:
                sys.exit(f'there is no world "{world}", the app shows "{shown}"')
        for part in parts:
            print(f'-- {part}'); PARTS[part](b, url)
    print(f'{len(failures)} failed')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
