# Zen Site Appearance Toggle

Click the sparkle in [Zen Browser](https://zen-browser.app/) to read a website
in dark mode. Click the moon to switch back to light. Zen remembers your choice
for that website, even after you close the tab or restart the browser.

![The same recipe page in Light with a sparkle on the toolbar, and in Dark with a moon.](images/light-and-dark.png)

*Version 1.3.12. YiftahCooper's fork of
[ravenothere's Zen Site Appearance Toggle](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).*

## Find the button

Look beside Reload at the top of Zen's sidebar. In a narrow sidebar, open
**»** and choose **Website Appearance**. To keep it in sight, widen the sidebar
or right-click the toolbar, choose **Customize Toolbar…** and drag the button
where you want it.

![Website Appearance in the » menu beside the address bar.](images/overflow-menu.png)

The icon shows how the page looks now. Point at it to see what a click will do.
If the page has a mix of light and dark backgrounds, Zen may be unable to tell.
Then the icon shows the appearance the mod asked for and the tooltip explains why.

The button asks the website to use its own light or dark design. Zen's menus
and sidebar keep their colours. If nothing changes, look for a theme switch
on the site and set it to **System** or **Device default**. A site with just
one design can't switch. The button is also unavailable on Zen's settings page.

## Follow your computer or forget a choice

Right-click the button to see the saved choice for the current site.

![Dark is selected for this website in this workspace. The other choices are Light, System and Use browser default.](images/right-click-menu.png)

- **Dark** and **Light** keep the website in that mode.
- **System** follows your computer, even if you've set Zen to ask for something else.
- **Use browser default** removes the choice. The site follows Zen's usual setting again.

For example, if Zen asks for Light but your computer switches to Dark at sunset,
choose **System** to let just this site switch at sunset. The menu closes when
you change pages, tabs or workspaces (separate sets of tabs in Zen). Right-click
again to choose for the new page.

## Decide where a choice applies

By default you can keep a site Light in your Work workspace and Dark in Personal.
Shared Essentials (favourite tabs available in several workspaces) use the
workspace you're looking at.

Open the [mod's settings](#install) from a regular window. Changes take effect
right away. If you change **Remember Choices** while a site is still loading
its settings, the mod may ask you to choose again.

![Settings showing the browser default, workspace options and a list of saved sites with a menu beside each.](images/settings.png)

- **Appearance Without a Saved Choice** starts with Zen's **Website appearance**
  setting, normally **System**. Change it here or in Zen to **Light**, **Dark**
  or **System**. Both controls change the same setting for every site without
  a saved choice.
- **Remember Choices** starts at **Within Each Workspace**. Pick **Across All
  Workspaces** for one choice per site everywhere. Each option has its own list.
  Switching back restores your earlier choices.
- **Saved Appearance Choices** starts empty. Use the menu beside a site to change
  its choice or select **Use Browser Default** to remove it. Entries marked
  inactive belong to a different way of remembering choices.

### Group related sites or keep them separate

One choice usually covers a whole website, including pages with and without
`www.`. Some services have their own rules. Google Search and Google Images
share a choice, while Gmail and Gemini each have their own.

To give a shop a different look from the rest of a website, open
**Site Grouping** in the mod's settings.

1. Enter just the **Host Name** (for example, `shop.example.com`).
2. Set **Share Choice With** to **Nobody (Keep It Separate)**, or pick an
   existing group to use its choice. **Automatic** restores the default grouping.
3. Check the preview and click **Apply grouping**. Then use the toolbar button
   on the shop to choose Light or Dark.

The grouping rule applies in every workspace. It keeps earlier choices in case
you switch back.

## Choose your toolbar icons

Under **Toolbar Icons**, click a picture or use the arrow keys. **Light Icon**
starts at **Sparkle**. You can also pick **Sun**, **Zen Sparkles** or **Zen Sun**.
**Dark Icon** starts at **Moon**, with **Zen Moon** as the other option.

![The toolbar icons in a dark Zen window, with Sparkle and Moon selected.](images/settings-icons-dark.png)

The mod also adjusts GitHub's standard black or white tab icon to keep it
visible against the sidebar. It leaves custom icons alone.

## Google Search and Gemini

These sites can override Zen with their own theme. The first time you choose
an appearance there, the mod saves the site's previous setting and tries to
switch Google to **Device default** or Gemini to **System**. Google may briefly
open a settings tab in the background.

**To put the site's old theme back**, open **Website Setup for Google
and Gemini** and choose **Undo website setup** before disabling the mod. Disabling alone leaves
the site's setting in place. Undo keeps your saved toolbar choices.

If the mod can't tell which account you're using or can't find the site's
setting, set the theme yourself on the site. On Google, look under **Settings →
Dark theme**. In a private window, automatic setup stays off and any toolbar
choices disappear when you close that window.

Google may reload when you switch themes. If a search you were still typing
disappears, right-click the button in that tab and choose **Copy unsent Google
search** before closing it. The mod tries to restore the text first. It holds
the draft in memory and copies it only when you ask.

## Privacy and compatibility

Saved choices stay in Zen's settings on your computer. Site grouping doesn't
need browsing history or page titles. [More about storage and site settings](docs/DETAILS.md).

Tested with Sine in fresh Linux profiles on Zen 1.26b, including changing tabs,
pages and workspaces, restarting Zen and running alongside other mods.
The December 2026 Google check covered the signed-out home page. It didn't
cover results pages or signed-in accounts.

If you used the old **Context-Fill in Website SVGs** option, removing that
option left its Firefox setting alone. To restore Firefox's default, open
`about:config` and use the reset arrow beside
`svg.context-properties.content.enabled` if it's set to `true`.

See [Troubleshooting](docs/TROUBLESHOOTING.md), [version history](CHANGELOG.md)
and [development notes](docs/DEVELOPMENT.md).

## Credits and licence

Created by [ravenothere](https://github.com/ravenothere/Zen-Site-Appearance-Toggle).
This fork builds on the original button, icons and Firefox support.
[MIT licence](LICENSE).

## Install

Use the [Zen Mods installation guide](https://github.com/YiftahCooper/Zen-Mods#installation)
with **Enable installing JS from unofficial sources** turned on in Sine.

```text
https://github.com/YiftahCooper/Zen-Site-Appearance-Toggle
```

This fork replaces the original. Both use the same mod ID, so install only one.
Restart Zen once if you're updating from 1.1.0 or 1.1.1.
For settings, open **Settings → More settings → Sine Mods** and click the
gear on the mod's card.
