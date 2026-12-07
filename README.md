# Zen Site Appearance Toggle

Some websites are easier to read in Dark, others in Light. Zen Site Appearance
Toggle adds a button that switches the website you are on between Light and
Dark, and remembers that choice for the website. The rest of the web keeps
following your normal setting.

![The same recipe website twice. Left: Light, and the button at the top of Zen's sidebar shows a sparkle. Right: Dark, and the button shows a moon.](images/light-and-dark.png)

*Version 1.3.7. A mod for [Zen Browser](https://zen-browser.app/), maintained by
YiftahCooper as a fork of
[Zen Site Appearance Toggle by ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).*

## How it works

Most websites have a light and a dark design, and show the one the browser asks
for. This button changes what Zen asks for, for one website only. It does not
paint a dark design onto a website that has none, and it does not change Zen's
own colours.

Your choice is saved. It still applies when you open the website again, in a new
tab or after restarting Zen. By default it is saved per workspace: the same
website can be Dark in one workspace and Light in another.

## Install

1. Install [Sine](https://github.com/CosmoCreeper/Sine), the mod manager for Zen.
2. This mod runs JavaScript, so in Sine turn on **Enable installing JS from unofficial
   sources**.
3. In Sine, install from this GitHub address:

   ```text
   https://github.com/YiftahCooper/Zen-Site-Appearance-Toggle
   ```

4. Restart Zen.

This fork replaces the original mod (it uses the same mod ID). Don't install both.

**Where the button is:** at the top of Zen's sidebar, next to the reload button.
If the sidebar is narrow, Zen moves it into the **»** menu there, where it is
called **Website Appearance**. To keep it in view, widen the sidebar, or
right-click the toolbar, choose **Customize Toolbar…** and drag the button where
you want it.

![A narrow sidebar: the » menu is open and lists Website Appearance and Reload.](images/overflow-menu.png)

**Where its settings are:** in Sine Mods, click the gear on the Zen Site
Appearance Toggle card. In Zen 1.25, Zen's new settings window has a **Mods**
button that opens an empty page (a known Sine issue); instead choose **More
settings**, then **Sine Mods** in the list on the left. You can also type
`about:preferences#sineMods` in the address bar.

## Using it

- **Click the button** to switch the current website between Light and Dark.
  The icon shows how the page looks now: a sparkle (or a sun, if you prefer)
  means Light, a moon means Dark. Point at the button to see what the next click
  will do.
- **Right-click the button** for all four choices:

  ![The right-click menu: Dark (selected), Light, System and Use browser default, each followed by "this website in this workspace".](images/right-click-menu.png)

  - **Light** or **Dark:** always use that for this website.
  - **System:** follow your computer's light or dark setting for this website.
  - **Use browser default:** forget this website's choice, so it follows the
    browser default again (see [Settings](#settings)).

A choice covers the whole website, not one page: every page of
`crumb-kitchen.example` shares it, with or without `www.`. Different services on
one domain, such as Gmail and Google Search, keep separate choices.

Choices made in a private window are forgotten when the window closes.

### Google and Gemini

Google Search and Gemini have their own theme setting, which overrides what the
browser asks for. The first time you use the button there, the mod tries to set
that website setting to follow the browser, so the button works. It remembers the
original setting, and **Undo website setup** in the settings (under
**Advanced**, **Website Setup**) puts it back.

The setup can't always finish: it doesn't run in private windows, and it stops
when it can't tell which signed-in Google account a page belongs to, or when the
website's settings page doesn't look as expected. If the button still changes
nothing there, set the website's own theme to **System** or **Device default** (on
Google: **Settings**, **Dark theme**) and the button works again. Checked in December 2026
on Google's home page, signed out; results pages and signed-in accounts were not
re-checked.

## Settings

All of these apply at once, without a restart.

![The mod's settings: Browser Default, Remember Website Choices, the saved appearance choices with a menu for each website, Toolbar Icons, and a closed Advanced section.](images/settings.png)

| Setting | Default | What it does |
| --- | --- | --- |
| Appearance Without a Saved Choice | System | What websites get when you haven't chosen for them: System (your computer's setting), Light or Dark. This is the same setting as Zen's **Settings → Appearance → Website appearance**; changing one changes the other. |
| Save Toolbar Choices | Within each workspace | **Within each workspace:** a choice applies in the workspace where you made it. **Share across workspaces:** one choice per website everywhere. Each mode keeps its own list, so switching back brings your earlier choices back. |
| Saved Appearance Choices | – | Every website you have chosen for. Change a choice here, or pick **Use browser default** to remove it. |
| Icon Set | Original | The mod's own icons, or Zen's. |
| Light Mode Icon | Sparkle | Sparkle or Sun for Light. |
| Advanced | – | Site grouping (make one exact host name share another site's choice, or keep it separate), a separate icon choice for each icon, and **Website Setup** with **Undo** for Google and Gemini. |

## Good to know

- **Some websites ignore it.** A website with its own theme switch, set to Light
  or Dark, can override the browser's request. Set that switch to "System" or
  "Device default" on the website. A website with only one design can't change.
  BBC is an example: in December 2026 bbc.com, BBC News, BBC Sport and BBC Weather had
  no dark design, and BBC Sport even tells the browser it is light only. (bbc.co.uk
  redirected to bbc.com from the test location, so the UK site wasn't checked.)
- **Privacy:** choices are saved in Zen's own settings on your computer. The mod
  never needs your browsing history or page titles. On Google and Gemini it changes
  only their theme setting, as described above. When that reloads a Google page
  where you had typed a search but not sent it, the mod keeps the typed words in
  memory for a moment and puts them back after the reload; they are never saved
  ([details](docs/DETAILS.md#google-and-gemini)).
- **Tested** on Zen 1.25.1b (December 2026) on Linux in a fresh profile, in light
  and dark Zen, with the sidebar on either side, compact mode, two workspaces, a
  restart, and together with the other mods from
  [Zen-Mods](https://github.com/YiftahCooper/Zen-Mods). Zen has no official mod
  interface, so a Zen update can break things; please report it.

## Troubleshooting

- **I can't find the button.** Look in the **»** menu at the top of the sidebar;
  see [Install](#install).
- **The settings page is empty in Zen 1.25.** Use **More settings → Sine Mods**;
  see [Install](#install).
- **The button changed, but the website didn't.** The website has its own theme
  setting, or only one design. See [Good to know](#good-to-know).
- **Updating from version 1.1.0 or 1.1.1:** restart Zen after the update.
- **The "Context-Fill in Website SVGs" checkbox is gone.** Version 1.3.7 removed it,
  because the mod's icons don't need it. Removing it doesn't change Firefox's
  `svg.context-properties.content.enabled` setting. Open `about:config` and search for
  that name: if it shows `true` and you want Firefox's default back, click its reset
  arrow.
- More cases, with what was found and what is still unsolved, are in
  [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md).

## More details

- [docs/DETAILS.md](docs/DETAILS.md): the exact rules for page detection,
  workspaces, website grouping, Google and Gemini, upgrading, using it without
  Sine (fx-autoconfig) and rolling back.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): building, tests and release checks,
  for developers.

## Credits and licence

Created by [ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).
This fork builds on the original's button, icons and Firefox support; its
changes are listed in [CHANGELOG.md](CHANGELOG.md). MIT licence, see
[LICENSE](LICENSE).
