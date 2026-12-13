# Zen Site Appearance Toggle

Some websites are easier to read in Dark, others in Light. This mod adds a button
that switches the website you are on between Light and Dark and remembers that
choice for the website. The rest of the web keeps following your normal setting.

![The same recipe website twice. Left: Light, and the button at the top of Zen's sidebar shows a sparkle. Right: Dark, and the button shows a moon.](images/light-and-dark.png)

*Version 1.3.11. A mod for [Zen Browser](https://zen-browser.app/), maintained by
YiftahCooper as a fork of
[Zen Site Appearance Toggle by ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).*

## Features

### Switch a website between Light and Dark

Click the button to switch the current website. The icon shows how the page looks
now: a sparkle (or a sun) means Light, a moon means Dark. Point at the button to see
what the next click will do.

Most websites have a light and a dark design and show the one the browser asks for.
The button changes what Zen asks for, for this website only. It does not paint a dark
design onto a website that has none, and it does not change Zen's own colours.

The button sits at the top of Zen's sidebar, next to the reload button. When the
sidebar is narrow, Zen moves it into the **»** menu there, where it is called
**Website Appearance**. To keep it in view, widen the sidebar, or right-click the
toolbar, choose **Customize Toolbar…** and drag the button where you want it.

![A narrow sidebar: the » menu is open and lists Website Appearance and Reload.](images/overflow-menu.png)

### More choices on right-click

![The right-click menu: Dark (selected), Light, System and Use browser default, each followed by "this website in this workspace".](images/right-click-menu.png)

- **Light** or **Dark:** always use that for this website.
- **System:** follow your computer's light or dark setting for this website.
- **Use browser default:** forget this website's choice, so it follows
  **Appearance Without a Saved Choice** again (see [Settings](#settings)).

The menu closes if you switch tabs, change workspaces or go to another page.
Right-click again to choose for the page you are now on.

### Choices are remembered

A choice still applies when you open the website again, in a new tab or after
restarting Zen. It covers the whole website, not one page: every page of
`crumb-kitchen.example` shares it, with or without `www.`. Different services on one
domain, such as Gmail and Google Search, keep separate choices.

By default a choice belongs to the workspace (Zen's separate sets of tabs) where you
made it, so a website can be Dark in one workspace and Light in another. The
**Remember Choices** setting changes this. Choices made in a private window are
forgotten when the window closes.

### Google and Gemini

Google Search and Gemini have their own theme setting, which overrides what the
browser asks for. The first time you use the button there, the mod sets that website
setting to follow the browser, so the button works. It remembers the original
setting; **Undo** in the settings (under **Advanced**, **Website Setup**) puts it
back.

The setup can't always finish: it doesn't run in private windows, and it stops when
it can't tell which signed-in Google account a page belongs to, or when the website's
settings page doesn't look as expected. Then set the website's own theme to
**System** or **Device default** (on Google: **Settings**, **Dark theme**). Checked in
December 2026 on Google's home page, signed out; results pages and signed-in accounts
were not re-checked.

## Settings

All settings apply at once, without a restart.

![The mod's settings: Browser Default, Remember Website Choices, the saved appearance choices with a menu for each website, the Toolbar Icons pictures, and a closed Advanced section.](images/settings.png)

| Setting | Default | What it does |
| --- | --- | --- |
| Appearance Without a Saved Choice | System | What websites get until you choose for them: **System** (your computer's light or dark setting), **Light** or **Dark**. It is the same setting as **Website appearance** in Zen's own settings; changing one changes the other. |
| Remember Choices | Within Each Workspace | **Within Each Workspace:** a choice applies in the workspace where you made it. **Across All Workspaces:** one choice per website everywhere. Each way keeps its own list, so switching back brings your earlier choices back. |
| Saved Appearance Choices | – | Every website you have chosen for, with a menu to change it. **Use Browser Default** removes the choice. |
| Light Icon | Sparkle | Pick the icon for Light by clicking its picture: **Sparkle**, **Sun**, **Zen Sparkles** or **Zen Sun**. Each picture is the toolbar's own icon at the toolbar's size, in your current Zen colours. |
| Dark Icon | Moon | **Moon** or **Zen Moon**, picked the same way. |
| Advanced: Site Grouping and Website Setup | Closed | **Site Grouping:** type a **Host Name** (the part of a web address before the first `/`, such as `shop.example.com`) and choose **Share Choice With**: **Automatic** (the normal rule) or **Nobody (Keep It Separate)**, which gives that host its own choice. **Website Setup:** what the mod changed on Google and Gemini, each with **Undo**. |

![The Toolbar Icons pictures in dark Zen: Sparkle and Moon are selected.](images/settings-icons-dark.png)

To change the settings, open them from a normal (not private) Zen window.

## Privacy

Choices are saved in Zen's own settings on your computer. The mod never needs your
browsing history or page titles. On Google and Gemini it changes only their theme
setting, as described above. If Google reloads during a theme change, the mod
tries to put back any search you were still typing. If it can't, right-click
the button in that tab and choose **Copy unsent Google search** before you
close the tab. The mod keeps that text in memory and only copies it when you
ask. [How this works](docs/DETAILS.md#google-and-gemini).

## Limits and problems

- The button is unavailable on pages such as Zen's own settings. If a Google
  search still needs to be recovered in that tab, you can still right-click to copy it.
- **Some websites ignore it.** A website with its own theme switch, set to Light or
  Dark, overrides the browser. Set that switch to "System" or "Device default". A
  website with only one design can't change: in December 2026 bbc.com, BBC News, BBC
  Sport and BBC Weather had no dark design.
- **Zen 1.25's settings window shows an empty Mods page** (a known Sine issue). Use
  **More settings → Sine Mods**, or type `about:preferences#sineMods` in the address
  bar.
- **Updating from 1.1.0 or 1.1.1:** restart Zen once after the update.
- **The "Context-Fill in Website SVGs" checkbox is gone** (since 1.3.7). It never
  changed Firefox's `svg.context-properties.content.enabled` back. If `about:config`
  shows it as `true` and you want Firefox's default, click its reset arrow.
- On Zen 1.26b for Linux, we checked the button and menu across tabs, pages,
  workspaces and a restart, with other mods enabled.
- Tested on Zen 1.25.1b (December 2026) on Linux in a fresh profile, in light and dark
  Zen, with the sidebar on either side, compact mode, two workspaces, a restart, and
  next to the other mods from [Zen-Mods](https://github.com/YiftahCooper/Zen-Mods).
  Zen has no official mod interface, so a Zen update can break things; please report
  it.
- More cases are in [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md). The exact
  rules (page detection, workspaces, grouping, upgrading, use without Sine) are in
  [docs/DETAILS.md](docs/DETAILS.md); changes per version in
  [CHANGELOG.md](CHANGELOG.md); building and tests in
  [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Credits and licence

Created by [ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).
This fork builds on the original's button, icons and Firefox support; its changes are
listed in [CHANGELOG.md](CHANGELOG.md). MIT licence, see [LICENSE](LICENSE).

## Install

In [Sine](https://github.com/CosmoCreeper/Sine), turn on **Enable installing JS from
unofficial sources** and install from `https://github.com/YiftahCooper/Zen-Site-Appearance-Toggle`.
It replaces the original mod (same mod ID), so don't install both. The settings are
behind the gear on the mod's card in **More settings → Sine Mods**. Updating from 1.1.0
or 1.1.1 needs one restart. More in
[Zen-Mods: Installation](https://github.com/YiftahCooper/Zen-Mods#installation).
