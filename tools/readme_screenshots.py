"""Capture the pictures used in README.md.

Runs a disposable Zen with only this mod on a private, invisible Xvfb screen, using
zenshot.py and zenprobe.py from the Zen-Mods repository (development/tools/).
A local test server plays two fictional websites (crumb-kitchen.example and
field-notes.example) that follow the browser's Light/Dark request, so no real
browsing appears in the pictures. Writes the pictures to images/. Never touches
any other Zen profile.

Needs Python with numpy. Run (WSL):

    ZENSHOT_TOOLS=<Zen-Mods>/development/tools \
        python3 tools/readme_screenshots.py [shot ...] [--full]

With no shot names it captures all of them. --full also saves each uncropped
screen to .backup-scratch/shots/. ZENSHOT_DISPLAY picks the private screen
(default 127.0.0.1:95).
"""
import http.server, os, socketserver, struct, sys, threading, time, urllib.parse, zlib
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
TOOLS = Path(os.environ.get('ZENSHOT_TOOLS', REPO.parent / 'Zen-Mods' / 'development' / 'tools'))
sys.path.insert(0, str(TOOLS))
from zenshot import Screen, _png  # noqa: E402

OUT = REPO / 'images'
SCRATCH = REPO / '.backup-scratch' / 'shots'

SITES = {
    'crumb-kitchen.example': ('''<!doctype html><meta charset=utf-8><title>Crumb Kitchen · Weeknight lentil soup</title>
<link rel="icon" href="/icon.svg"><style>
:root{color-scheme:light dark;--bg:#fbf7f1;--fg:#2b2622;--muted:#6f655c;--card:#fff;--line:#eadfd2;--accent:#c4572c}
@media (prefers-color-scheme: dark){:root{--bg:#1c1a19;--fg:#efe7de;--muted:#b3a89c;--card:#262321;--line:#3a3532;--accent:#f08a5d}}
body{margin:0;font:17px/1.6 Georgia,"DejaVu Serif",serif;background:var(--bg);color:var(--fg)}
header{display:flex;justify-content:space-between;align-items:center;padding:18px 48px;border-bottom:1px solid var(--line);font-family:"Segoe UI",system-ui,sans-serif}
.logo{font-weight:700;font-size:21px;color:var(--accent)} nav{display:flex;gap:22px;font-size:15px;color:var(--muted)}
main{max-width:720px;margin:0 auto;padding:36px 32px} h1{font-size:40px;line-height:1.15;margin:8px 0 10px}
.meta{font:14px "Segoe UI",system-ui,sans-serif;color:var(--muted)}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 24px;margin:26px 0}
.card h2{font:600 15px "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--accent);margin:0 0 8px}
ul{margin:0;padding-left:20px}</style>
<header><span class=logo>Crumb Kitchen</span><nav><span>Recipes</span><span>Seasonal</span><span>About</span></nav></header>
<main><div class=meta>SOUPS · 35 MINUTES · SERVES 4</div><h1>Weeknight lentil soup</h1>
<p>Red lentils cook down in twenty minutes into something that tastes like it simmered all afternoon.
Start with onion and carrot, add the spices early, and finish with lemon.</p>
<div class=card><h2>You will need</h2><ul><li>1 cup red lentils, rinsed</li><li>1 onion and 2 carrots, chopped</li>
<li>1 teaspoon cumin, a pinch of chilli</li><li>1 litre vegetable stock, half a lemon</li></ul></div></main>''',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#c4572c"/><circle cx="8" cy="8" r="3.5" fill="#fbf7f1"/></svg>'),
    'field-notes.example': ('''<!doctype html><meta charset=utf-8><title>Field Notes · Birds of the winter garden</title>
<link rel="icon" href="/icon.svg"><style>
:root{color-scheme:light dark;--bg:#f4f7f5;--fg:#1d2621;--muted:#5d6b63;--line:#d9e2dc;--accent:#2f7d57}
@media (prefers-color-scheme: dark){:root{--bg:#141a17;--fg:#e3ebe6;--muted:#9fb0a6;--line:#2b3530;--accent:#6fcf9b}}
body{margin:0;font:16px/1.6 "Segoe UI",system-ui,sans-serif;background:var(--bg);color:var(--fg)}
header{padding:20px 48px;border-bottom:1px solid var(--line);font-weight:700;font-size:20px;color:var(--accent)}
main{max-width:700px;margin:0 auto;padding:34px 32px} h1{font-size:34px;margin:0 0 6px} .meta{color:var(--muted);font-size:14px}</style>
<header>Field Notes</header><main><h1>Birds of the winter garden</h1><div class=meta>Notes · December</div>
<p>Robins hold their territory all winter and sing in the dark.</p></main>''',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="4" fill="#2f7d57"/><path d="M4 11c2-5 6-6 8-6-1 3-3 6-8 6z" fill="#f4f7f5"/></svg>'),
}
CRUMB, FIELD = 'http://crumb-kitchen.example/', 'http://field-notes.example/'


class Handler(http.server.BaseHTTPRequestHandler):
    """Answers as a plain HTTP proxy, so Zen shows the fictional host names."""
    def log_message(self, *a):
        pass

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        site = SITES.get(u.hostname or '')
        if not site:
            self.send_response(404)
            self.end_headers()
            return
        page, icon = site
        body, ctype = (icon, 'image/svg+xml') if u.path == '/icon.svg' else (page, 'text/html; charset=utf-8')
        self.send_response(200)
        self.send_header('Content-Type', ctype)
        self.end_headers()
        self.wfile.write(body.encode())


PREFS = {
    'ui.systemUsesDarkTheme': 0, 'sine.is-cosine': False, 'browser.chrome.toolbar_tips': False,
    'browser.tabs.warnOnClose': False, 'network.proxy.type': 1, 'network.proxy.http': '127.0.0.1',
    'network.proxy.no_proxies_on': '', 'network.proxy.share_proxy_settings': False,
    'dom.security.https_first': False, 'dom.security.https_first_schemeless': False,
}

WRAP = ('const args = arguments; return (async (arguments) => {'
        'const sleep = ms => new Promise(r => setTimeout(r, ms));'
        'const until = async (f, ms = 10000) => { const end = Date.now() + ms; while (Date.now() < end) { const v = await f(); if (v) return v; await sleep(100); } return false; };'
        'const SP = Services.scriptSecurityManager.getSystemPrincipal();'
        'const B = () => document.getElementById("zen-colorscheme-toggle");'
        'const rect = el => { const r = el.getBoundingClientRect(); return {x: r.left, y: r.top, w: r.width, h: r.height}; };'
        'const open = async url => { let t = gBrowser.tabs.find(x => x.linkedBrowser?.currentURI?.spec === url);'
        '  if (!t) { t = gBrowser.addTab(url, {triggeringPrincipal: SP}); } gBrowser.selectedTab = t;'
        '  await until(() => !t.hasAttribute("busy") && t.linkedBrowser.currentURI.spec === url); await sleep(800); return t; };'
        'const sidebar = async w => { const t = document.getElementById("navigator-toolbox"); t.style.width = w ? w + "px" : "";'
        '  window.dispatchEvent(new Event("resize")); await sleep(900); };'
        '%s })(args);')

SETUP = r'''
  document.querySelectorAll('zen-sidebar-notification').forEach(n => n.remove());
  const robot = document.getElementById('remote-control-box'); if (robot) robot.style.display = 'none';
  const t = await open(arguments[0]);
  for (const other of [...gBrowser.tabs]) if (other !== t) gBrowser.removeTab(other);
  await open(arguments[1]); await open(arguments[0]);
  await sidebar(270);
  return [B()?.parentNode?.id, gBrowser.tabs.map(x => x.label)];
'''

ZEN = []


def pointer(*steps):
    ZEN[0].m.command('Marionette:SetContext', {'value': 'chrome'})
    ZEN[0].m.command('WebDriver:PerformActions', {'actions': [
        {'type': 'pointer', 'id': 'mouse', 'parameters': {'pointerType': 'mouse'}, 'actions': list(steps)}]})


def move(x, y):
    return {'type': 'pointerMove', 'x': int(x), 'y': int(y), 'duration': 0}


def click(x, y, button=0):
    pointer(move(x, y), {'type': 'pointerDown', 'button': button}, {'type': 'pointerUp', 'button': button})


def escape():
    ZEN[0].m.command('WebDriver:PerformActions', {'actions': [
        {'type': 'key', 'id': 'kbd', 'actions': [{'type': 'keyDown', 'value': ''}, {'type': 'keyUp', 'value': ''}]}]})


def grab(s, name, crop, full=False):
    if full:
        s.grab(SCRATCH / f'{Path(name).stem}-full.png')
    w, h = s.grab(OUT / name, crop=crop)
    print(f'{name} {w}x{h}', flush=True)


def choose(js, value):
    js('await window.__zenSiteAppearanceToggle.choose(arguments[0]); await sleep(1200); return 1;', value)


def button_centre(js):
    r = js('return rect(B());')
    return r['x'] + r['w'] / 2, r['y'] + r['h'] / 2


def hero(s, js, full):
    """The same website in Light and in Dark, with the button showing which."""
    js('await open(arguments[0]); await sidebar(270); return 1;', CRUMB)
    pointer(move(900, 700))
    paths = []
    for value in ['light', 'dark']:
        choose(js, value)
        p = SCRATCH / f'hero-{value}.png'
        s.grab(p, crop=(0, 0, 620, 330))
        if full:
            s.grab(SCRATCH / f'hero-{value}-full.png')
        paths.append(p)
    side_by_side(paths, OUT / 'light-and-dark.png')


def menu(s, js, full):
    """The right-click menu, with Dark chosen for this website."""
    js('await open(arguments[0]); await sidebar(270); return 1;', CRUMB)
    choose(js, 'dark')
    x, y = button_centre(js)
    click(x, y, 2)
    js('await until(() => document.getElementById("sat-appearance-menu")?.state === "open"); await sleep(500); return 1;')
    m = js('return rect(document.getElementById("sat-appearance-menu"));')
    grab(s, 'right-click-menu.png', (0, 0, m['x'] + m['w'] + 14, m['y'] + m['h'] + 14), full)
    escape()


def overflow(s, js, full):
    """A narrow sidebar: Zen moves the button into the » menu."""
    js('await open(arguments[0]); await sidebar(160); await until(() => B()?.getAttribute("overflowedItem") === "true"); return 1;', CRUMB)
    c = js('return rect(document.getElementById("nav-bar-overflow-button"));')
    click(c['x'] + c['w'] / 2, c['y'] + c['h'] / 2)
    js('await until(() => document.getElementById("widget-overflow")?.state === "open"); await sleep(600); return 1;')
    p = js('return rect(document.getElementById("widget-overflow-mainView"));')
    grab(s, 'overflow-menu.png', (0, 0, p['x'] + p['w'] + 14, p['y'] + p['h'] + 14), full)
    escape()
    js('await sidebar(270); return 1;')


OPEN_SETTINGS = r'''
  const tab = gBrowser.addTab('about:preferences#sineMods', {triggeringPrincipal: SP});
  gBrowser.selectedTab = tab;
  const doc = () => tab.linkedBrowser.contentDocument;
  await until(() => doc()?.querySelector('.sineItem .sineItemConfigureButton'), 15000); await sleep(1000);
  doc().defaultView.gotoPref('paneSineMods'); await sleep(1500);
  const item = [...doc().querySelectorAll('.sineItem')].find(i => i.textContent.includes('Zen Site Appearance Toggle'));
  item.querySelector('.sineItemConfigureButton').click(); await sleep(2000);
  const d = item.querySelector('dialog'), cw = doc().defaultView;
  d.scrollTop = 0; await sleep(300);
  const box = d.getBoundingClientRect();
  window.__satShotTab = tab;
  return {x: cw.mozInnerScreenX - window.mozInnerScreenX + box.left, y: cw.mozInnerScreenY - window.mozInnerScreenY + box.top,
          w: box.width, h: box.height};
'''


def settings(s, js, full):
    """The mod's settings with two saved website choices."""
    js('await open(arguments[0]); return 1;', FIELD)
    choose(js, 'light')
    js('await open(arguments[0]); return 1;', CRUMB)
    choose(js, 'dark')
    r = js(OPEN_SETTINGS)
    grab(s, 'settings.png', (r['x'] + 4, r['y'] + 4, r['w'] - 8, r['h'] - 8), full)
    js('gBrowser.removeTab(window.__satShotTab); await sleep(500); return 1;')


ICON_CHECK = r'''
  // Match both pictures to the toolbar, with default icons and legacy overrides.
  const prefsTab = window.__satShotTab, pdoc = prefsTab.linkedBrowser.contentDocument;
  const tile = v => pdoc.querySelector(`[data-sat-icon="${v}"]`);
  const field = gBrowser.tabs.find(t => t.linkedBrowser?.currentURI?.spec === arguments[0]);
  const crumb = gBrowser.tabs.find(t => t.linkedBrowser?.currentURI?.spec === arguments[1]);
  const icon = () => B().querySelector('.toolbarbutton-icon');
  const out = [];
  const prefix = 'mod.zensiteappearancetoggle.';
  const prefs = Services.prefs;
  const files = () => icon().getAttribute('src').replace(/\?v=.*$/, '');
  const keys = ['iconset', 'override.sun', 'override.moon'];
  for (const legacy of [false, true]) {
    if (legacy) for (const key of keys) prefs.setIntPref(prefix + key, 1);
    gBrowser.selectedTab = crumb; await sleep(700);
    const moon = files();
    for (const t of pdoc.querySelectorAll('.sat-icon-choice')) {
      gBrowser.selectedTab = prefsTab; await sleep(200); t.click(); await sleep(300);
      const want = t.querySelector('img').getAttribute('src'), size = rect(t.querySelector('img'));
      const checked = t.getAttribute('aria-checked');
      gBrowser.selectedTab = field; await sleep(700);
      const cs = getComputedStyle(icon()), b = rect(icon());
      const real = {w: b.w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h: b.h - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)};
      const got = files();
      gBrowser.selectedTab = crumb; await sleep(700);
      out.push({legacy, value: t.dataset.satIcon, checked, same: got === want, moonUnchanged: files() === moon,
        stylesUnchanged: keys.every(key => prefs.getIntPref(prefix + key, 0) === Number(legacy)),
        want, got, tile: [size.w, size.h], toolbar: [real.w, real.h]});
    }
  }
  for (const key of keys) prefs.clearUserPref(prefix + key);
  gBrowser.selectedTab = prefsTab; await sleep(200);
  tile('sparkle').click(); await sleep(300);
  const cw = pdoc.defaultView;
  const sec = pdoc.getElementById('sat-toolbar-icons'); sec.scrollIntoView(); await sleep(300); const r = sec.getBoundingClientRect();
  return {out, crop: {x: cw.mozInnerScreenX - window.mozInnerScreenX + r.left - 8, y: cw.mozInnerScreenY - window.mozInnerScreenY + r.top - 8, w: r.width + 16, h: r.height + 8}};
'''


# The active icon is white on blue. Its neighbour uses the toolbar colour.
ICON_COLOURS = r'''
  const pdoc = window.__satShotTab.linkedBrowser.contentDocument, pw = pdoc.defaultView;
  gBrowser.selectedTab = window.__satShotTab; await sleep(500);
  const real = getComputedStyle(B().querySelector('.toolbarbutton-icon'));
  return [...pdoc.querySelectorAll('.sat-icon-choice')].map(button => {
    const img = pw.getComputedStyle(button.querySelector('img'));
    const active = button.getAttribute('aria-checked') === 'true';
    const bg = pw.getComputedStyle(button).backgroundColor;
    const ok = active ? bg === 'rgb(0, 102, 212)' && img.fill === 'rgb(255, 255, 255)' && img.fillOpacity === '1'
                      : img.fill === real.fill && img.fillOpacity === real.fillOpacity;
    return {name: button.dataset.satIcon, active, bg, fill: img.fill, opacity: img.fillOpacity, ok};
  });
'''


def colours(js, theme):
    tiles = js(ICON_COLOURS)
    print(theme, tiles, flush=True)
    assert len(tiles) == 2 and sum(t['active'] for t in tiles) == 1 and all(t['ok'] for t in tiles)


def icons(s, js, full):
    """Verify both pictures and capture the light and dark picker."""
    js('await open(arguments[0]); return 1;', FIELD)
    choose(js, 'light')
    js('await open(arguments[0]); return 1;', CRUMB)
    choose(js, 'dark')
    r = js(OPEN_SETTINGS)
    res = js(ICON_CHECK, FIELD, CRUMB)
    assert len(res['out']) == 4
    for row in res['out']:
        ok = row['same'] and row['checked'] == 'true' and row['tile'] == row['toolbar']
        assert ok and row['stylesUnchanged'] and row['moonUnchanged'], row
        print('PASS', row, flush=True)
    c = res['crop']
    colours(js, 'light')
    s.grab(SCRATCH / 'icons-light.png', crop=(c['x'], c['y'], c['w'], c['h']))
    js("Services.prefs.setIntPref('ui.systemUsesDarkTheme', 1); await sleep(1500); return 1;")
    colours(js, 'dark')
    s.grab(SCRATCH / 'icons-dark.png', crop=(c['x'], c['y'], c['w'], c['h']))
    s.grab(OUT / 'settings-icons-dark.png', crop=(c['x'], c['y'], c['w'], c['h']))
    js("Services.prefs.setIntPref('ui.systemUsesDarkTheme', 0); await sleep(1000); gBrowser.removeTab(window.__satShotTab); await sleep(500); return 1;")
    print('icons-light.png, icons-dark.png in', SCRATCH, '; settings-icons-dark.png in', OUT, flush=True)


def load_png(path):
    import numpy as np
    data = Path(path).read_bytes()
    w, h = struct.unpack('>II', data[16:24])
    pos, idat = 8, b''
    while pos < len(data):
        n, tag = struct.unpack('>I4s', data[pos:pos + 8])
        if tag == b'IDAT':
            idat += data[pos + 8:pos + 8 + n]
        pos += 12 + n
    return np.frombuffer(zlib.decompress(idat), 'u1').reshape(h, 1 + w * 3)[:, 1:].reshape(h, w, 3)


def side_by_side(paths, out, gap=24):
    import numpy as np
    imgs = [load_png(p) for p in paths]
    h = max(i.shape[0] for i in imgs)
    canvas = np.empty((h, sum(i.shape[1] for i in imgs) + gap * (len(imgs) - 1), 3), 'u1')
    canvas[:] = np.array([236, 236, 238], 'u1')
    x = 0
    for i in imgs:
        canvas[:i.shape[0], x:x + i.shape[1]] = i
        x += i.shape[1] + gap
    _png(out, canvas.shape[1], h, canvas.tobytes())
    print(f'{out.name} {canvas.shape[1]}x{h}', flush=True)


SHOTS = {'hero': hero, 'menu': menu, 'overflow': overflow, 'settings': settings, 'icons': icons}


def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    full = '--full' in sys.argv
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    OUT.mkdir(exist_ok=True)
    SCRATCH.mkdir(parents=True, exist_ok=True)
    display = os.environ.get('ZENSHOT_DISPLAY', '127.0.0.1:95')
    prefs = dict(PREFS, **{'network.proxy.http_port': srv.server_address[1]})
    # Give both setup controls room below the two saved choices.
    height = 960 if 'settings' in names or 'icons' in names or not names else 800
    with Screen(size=(1280, height), scale=2, display=display) as s, s.zen('sat-shots', mods=[REPO], prefs=prefs) as z:
        z.ready()
        ZEN.append(z)
        s.fit(z)
        time.sleep(2)
        js = lambda body, *a: z.m.chrome(WRAP % body, *a)
        print(js(SETUP, CRUMB, FIELD), flush=True)
        for name in names or list(SHOTS):
            SHOTS[name](s, js, full)
    srv.shutdown()


if __name__ == '__main__':
    main()
