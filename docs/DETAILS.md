# How Site Appearance Toggle works, in detail

The [README](../README.md) covers everyday use. This page keeps the exact rules
for people who want them: how the button reads a page, how choices are stored
and shared, how websites are grouped, what happens on Google and Gemini, and how
to install without Sine or roll back. Limits found while testing are in
[TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## What the button shows

The mod samples the visible surfaces of the selected, loaded web page. The icon
follows the detected Light/Dark appearance even when it differs from the browser
request or a saved choice. Changes made with a website's own theme controls are
noticed when the site updates its `<html>` or `<body>` attributes or its
colour-scheme media query, and otherwise within about 10 seconds while the
window is active and visible. A toolbar click also reads the current page before
choosing the opposite appearance. Detection never saves a choice or changes the
website's own setting.

Mixed colours, image backgrounds and other complex surfaces can make detection
uncertain. The icon then falls back to the requested appearance and the tooltip
says that the page theme was not detected. If a website stays Light despite a
Dark request, the icon keeps describing the visible page and the tooltip
explains the difference. Only the selected page is sampled; hidden windows and
unloaded tabs are skipped.

The toolbar changes the current website's choice. It never changes the
browser-wide default or applies a choice to unrelated websites.

## Browser default and remembering mode

**Browser default** in the settings controls the same System/Light/Dark setting
as Zen's **Settings → Appearance → Website appearance**. Changing either control
updates the other. Opening the settings does not change it.

| Save toolbar choices | Example |
| --- | --- |
| Share across workspaces | A news site gets Dark wherever you open it. |
| Within each workspace (Zen's initial choice) | The same news site is Light in Work and Dark in Personal. |

An ordinary tab uses the workspace it belongs to. Shared Essentials use the
active workspace of their window. Background tabs keep their own appearance
instead of changing whenever you select an unrelated tab.

Each mode keeps its own saved choices. Switching modes does not erase them or
blend them together. A missing choice uses the browser default. An explicitly
selected mode is preserved across updates. Firefox uses "Share across
workspaces" because it has no Zen workspaces. An old "Per workspace" setting
also means "Within each workspace". Old workspace-wide records stay visible as
inactive legacy entries and are not applied to unrelated websites.

Choices made in a private window are temporary and do not write to the normal
saved settings. The mod does not change website-owned theme settings there: a
supported website must already use System/Device default. Change saved
settings from a normal window.

## How websites are recognised

Changing a path, search query or fragment does not create another choice.
Normal HTTP/HTTPS addresses and a site's bare and `www` forms share a group.
Recognition uses the browser's public-suffix service, so independent hosted
sites such as `alice.github.io` and `bob.github.io` stay separate.

A small set of service rules separates independent services on shared domains.
Google Search and Images share a group; Gemini, Gmail and Drive are separate.
External websites opened from image results keep their own groups. Non-default
ports stay separate.

Grouping does not learn from toolbar clicks. **Apply grouping** (under
**Site Grouping**) changes which saved choice an
exact hostname uses; it does not apply a colour or save a new choice. Enter a
hostname to:

- restore automatic recognition;
- keep the hostname separate;
- join a group that already has a saved choice or grouping rule.

The preview shows the destination's choice for the selected remembering mode;
with "Within each workspace" it lists the saved choices by workspace. Grouping
rules apply across workspaces, but appearance choices still follow the selected
mode. Conflicting old choices are kept, so restoring the old grouping makes them
available again. The resolver never needs browsing history, page titles, search
terms or favicons.

## Google and Gemini

Gemini's own explicit Light/Dark setting can override the browser request. On
the first deliberate toolbar choice, the mod reads that setting, records its
original value, selects Gemini **System**, verifies the change, then applies the
website's choice. Gemini System follows the appearance request delivered to that
tab; the right-click **System** choice specifically follows the operating
system.

Google Search similarly has its own **Dark theme** preference. The mod reads it
through a temporary background Search settings page in the same container,
records the original mode and selects **Device default**. The temporary page is
closed afterwards.

Google can keep its previous server-rendered colours after the browser request
changes. The mod then navigates the selected Google page using its current
address and Google's colour-scheme parameter, preserving the loaded search
query, Images mode, filters, account selector and fragment. If the colours are
stale, it waits for Google's own colour-preference report before at most one
more reload, then verifies the result. If that fails, the saved choice remains
and the toolbar reports the failure. These steps passed native checks of the
Google homepage, Search and Images in disposable Zen 1.23b profiles, signed out;
signed-in account routing has not been verified.

Changing System, the browser default, or the relevant workspace's choice can
repaint a selected Google tab that the mod used before. Background, unloaded and
unrelated tabs are not reloaded automatically.

Before such a navigation the mod keeps unsent Search text, its cursor/selection
and scroll position in memory, and restores them if you have not typed again.
If that fails, the text stays available under **Copy unsent Google search** in
the button's right-click menu. Only choosing that command writes to the
clipboard; no draft is saved to preferences, files or the setup journal.

**Undo website setup** (under Website Setup for Google and Gemini) restores the original
website-owned theme preference after an independent check. It leaves saved
toolbar choices alone. If the website's theme was changed outside the mod, Undo
reports the conflict and keeps it. Disabling the mod alone does not undo
website-owned settings; use Undo first when rolling back.

## Icons and placement

Choose Sparkle or Sun for light pages. Dark pages use the moon. Saved icon
sets and individual styles from older versions still apply to each picture.
The toolbar button keeps the same ID across
versions, so its place is kept, and it can be moved with **Customize Toolbar**.
The toolbar shows only its icon; in Zen's » overflow menu it also shows its name,
"Website Appearance".

For GitHub's exact stock black and white icons, the mod adjusts the displayed
glyph to the sidebar's actual colour scheme. It leaves custom and unknown icons
alone and does not rewrite favicon data, cached icons, pinned-tab reset data or
unloaded tab state.

## Upgrading

Keep the same mod ID; existing `mod.zensiteappearancetoggle.*` preferences and
toolbar placement are kept. **Restart after upgrading from 1.1.0 or 1.1.1:**
those versions do not remove their old listeners, so replacing files during the
same session is not a clean upgrade. Version 1.2.0 and later support Sine's
unload and re-enable.

No browser default is reset on startup. Existing website and grouping records
are kept. Old workspace-wide values keep their original format as inactive
legacy entries. Old temporary session-only overrides were never saved and do
not become saved records.

## Without Sine (fx-autoconfig)

For an existing [fx-autoconfig](https://github.com/MrOtherGuy/fx-autoconfig)
installation, choose one generated script:

- [Sparkle](../chrome/JS/moon-sparkle/zen-colorscheme-toggle-sparkle.uc.js)
- [Sun](../chrome/JS/moon-sun/zen-colorscheme-toggle-sun.uc.js)

Copy the chosen script **and its adjacent `appearance-site-child.mjs` and
`icons/` folder** into the same loader folder (without `icons/`, the button
falls back to embedded icons, which draw black on Gecko 159), and keep the
[button CSS](../chrome/userChrome.css). Keep the helper's plain `.mjs` filename:
fx-autoconfig imports `.sys.mjs` files automatically as background modules. The
full settings editor needs Sine. The standalone scripts read the same
preferences and provide the same toolbar menu; they have not been accepted
natively on fx-autoconfig or Firefox. Do not run two of them together.

## Rolling back

Before going back to an older version, use **Undo website setup** for any
website-owned theme changes you want restored, then disable the mod, install the
older version and restart. Keep the existing preferences and toolbar placement.
Website, grouping and setup records can stay in the profile for a later return.
If you deliberately changed the browser default while trying the mod, set it
back yourself.

Disabling the mod releases its tab overrides and favicon adjustments and keeps
your chosen browser default. It cancels pending website actions and does not
delete saved choices. Google may need a reload to show the default afterwards.
Installing an update does not require clearing saved preferences or recreating
the toolbar button.
