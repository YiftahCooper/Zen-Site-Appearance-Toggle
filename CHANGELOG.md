# Changelog

## 1.3.13 (13 December 2026)

- Pick Sparkle or Sun for light pages. The selected button turns blue.
  Dark pages keep the moon. Your previous icon styles still apply.

## 1.3.12 (13 December 2026)

- Site Grouping and Website Setup for Google and Gemini now open separately.
  You can reach Undo without first opening the grouping rules. The settings
  have shorter explanations and fit narrow windows.

## 1.3.11 (13 December 2026)

- English help text in settings now keeps punctuation at the end of the
  sentence in right-to-left windows.
- The Site Grouping preview now separates saved workspace choices from
  the next sentence.

## 1.3.10 (13 December 2026)

- The button now closes the overflow panel after a click. An error from
  one page no longer follows you to the next page.
- Changing pages closes the menu even after you leave a custom submenu.
- On a page without an appearance choice, the button is disabled unless
  you can still copy an unsent Google search in that tab.
- In settings, editing a group clears old errors, and keyboard focus stays
  in the saved list after a change. The left and right arrow keys now follow
  the order of the icons in right-to-left layouts.

## 1.3.9 (12 December 2026)

- Changing tabs, pages or workspaces closes the right-click menu. An old menu
  could previously save a choice for the wrong website or copy another tab's
  unsent Google search.
- If you change where choices apply while a site is still loading its settings,
  the mod asks you to choose again. This keeps a choice for one workspace
  from affecting every workspace.

## 1.3.8 (8 December 2026)

- The settings show the toolbar icons as pictures. Click a picture to choose the
  icon for Light (Sparkle, Sun, Zen Sparkles, Zen Sun) and for Dark (Moon, Zen Moon).
  Each picture is the toolbar's own icon at the toolbar's size, painted in the
  toolbar's own icon colour (copied from the browser window, light or dark). This replaces three settings for the same thing: **Icon Set**, **Light
  Mode Icon** and the per-icon choices under **Advanced**. Your current icons stay
  as they are; nothing needs to be set again.
- Plainer setting names: **Remember Choices** (**Within Each Workspace** or **Across
  All Workspaces**), **Use Browser Default**, **Host Name**, and **Share Choice With**
  (**Automatic** or **Nobody (Keep It Separate)**). The Advanced section is now called
  **Advanced: Site Grouping and Website Setup**.
- The README is reorganised: features first, then settings, and Install at the end.
  Install no longer asks for a restart (only an update from 1.1.0 or 1.1.1 needs one)
  and links the collection's installation steps.

## 1.3.7 (7 December 2026)

- The "Legacy: Allow Context-Fill in Website SVGs" checkbox is removed from the
  settings. Since 1.3.4 the toolbar icons don't need it, and ticking it only switched
  on a Firefox feature for every website. Removing the checkbox doesn't change that
  Firefox setting: if `svg.context-properties.content.enabled` shows `true` in
  `about:config` and you want Firefox's default back, click its reset arrow.

## 1.3.6 (7 December 2026)

- Setting names and section headings in the settings are in Title Case. Nothing else
  changes; your saved choices and settings stay as they are.
- The SVG context-fill checkbox no longer says it is required. Since 1.3.4 the toolbar
  icons keep the toolbar colour with it on or off; it now reads "Legacy: Allow
  Context-Fill in Website SVGs (Not Needed for the Toolbar Icons)".
- The README says what was and wasn't checked on BBC and Google, and what to do when
  Google or Gemini setup can't finish.

## 1.3.5 (7 December 2026)

- The right-click menu marks only the current choice. Before, all four entries
  showed as selected, because Zen, like Firefox, treats any `checked` attribute as checked,
  even `checked="false"`.
- In the **»** overflow menu (where Zen moves the button when the sidebar is too
  narrow, or where you can put it in Customize Toolbar) the button now shows its name, **Website Appearance**, next to the icon. Before, it was an
  unlabelled icon there. On the toolbar it still shows only the icon.
- New README for first-time users, with new pictures made in a disposable test
  profile. The old preview images are removed. The detailed rules moved to
  [docs/DETAILS.md](docs/DETAILS.md).
- Checked on Zen 1.25.1b.

## 1.3.4 (9 November 2026)

The Original moon, sparkle and sun icons follow the toolbar's icon colour again.
On Zen 1.24 (Gecko 159) they had turned black on every theme, because the
browser no longer passes the toolbar colour to icons embedded in the script.
They now ship as files in `icons/` next to each script. The Zen icon set,
overrides and settings are unchanged.

## 1.3.3 (7 November 2026)

Less background work with many open tabs. A tab's title, icon, progress or
sound changes no longer make the mod re-check every tab; only the tab whose
website, workspace or loaded state changed is updated, and saved choices are
read once per change. The selected page is no longer sampled every 750 ms: it
is checked when it is selected, loads or navigates, when the requested
appearance changes, when its window returns, and when the website changes its
`<html>` or `<body>` attributes or its colour-scheme media query. A slow
10-second check remains for an active, visible window. The GitHub favicon
contrast fix re-checks only the tab whose icon, address or tab structure
changed. Behaviour and saved settings are unchanged.

## 1.3.2 (12 October 2026)

The toolbar icon and the next click follow the selected page's detected
appearance, including changes made with the website's own theme controls. See
[the verification notes](verification/page-appearance-1.3.2.md).

## 1.3.1 (7 October 2026)

"Within each workspace" became the default in Zen; explicitly chosen modes are
kept. See the [follow-up verification](verification/default-scope-1.3.1.md).

## 1.3.0 (4 October 2026)

Toolbar choices stay with the current website, the settings dialog is more
compact, and stock GitHub favicons keep their contrast. Added reversible
Google and Gemini website setup with verified repainting and recovery of unsent
search text. See the [verification summary](verification/release-1.3.0.md).

## 1.2.0 (1 October 2026)

Choices are remembered per website, per workspace, or per website within each
workspace, with site grouping and the browser-default control in the settings.
Fixed the Light/Dark toggle and the System setting. The mod unloads cleanly in
Sine. See [verification/README.md](verification/README.md).

## 1.1.1 (1 October 2026)

Selecting an Essential tab no longer resets a workspace's appearance. See
[verification/essentials-1.1.1.md](verification/essentials-1.1.1.md).

## 1.1.0 and earlier

The original mod by [ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle):
a toolbar button that switches website appearance, the Original and Zen icon
sets, and Firefox support.
