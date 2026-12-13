// Picture choices in Sine's settings. Keep the existing icon preferences so
// upgrading preserves both the selected set and any individual overrides.
(() => {
  window.__satIconSettings?.stop();

  const prefix = "mod.zensiteappearancetoggle.";
  const selector = '[mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent';
  const zenIcons = { sparkle: "sparkles", sun: "face-sun" };
  const read = key => Services.prefs.getIntPref(prefix + key, 0);
  const html = tag => document.createElementNS("http://www.w3.org/1999/xhtml", tag);
  let panel;

  // Match the toolbar's saved style for each icon without changing it.
  function iconURL(name) {
    const override = read("override." + name);
    const zen = override === 2 || (override !== 1 && read("iconset") === 1);
    return zen
      ? "chrome://browser/skin/zen-icons/" + zenIcons[name] + ".svg"
      : "chrome://sine/content/zen-site-appearance-toggle/sine/JS/icons/" + name + ".svg";
  }

  function refresh() {
    if (!panel?.isConnected) return;
    const light = read("lighticon") === 1 ? "sun" : "sparkle";
    for (const button of panel.querySelectorAll("button")) {
      const selected = button.value === light;
      button.setAttribute("aria-checked", String(selected));
      button.tabIndex = selected ? 0 : -1;
      const icon = button.firstElementChild;
      const url = iconURL(button.value);
      if (icon.src !== url) icon.src = url;
    }
  }

  function mount() {
    if (panel?.isConnected) return;
    const host = document.querySelector(selector);
    if (!host) return;
    panel = html("section");
    panel.id = "sat-toolbar-icons";
    const heading = html("div");
    heading.id = "sat-light-heading";
    heading.textContent = "Light Mode Icon";
    const group = html("div");
    group.setAttribute("role", "radiogroup");
    group.setAttribute("aria-labelledby", heading.id);
    for (const name of ["sparkle", "sun"]) {
      const button = html("button");
      button.type = "button";
      button.value = name;
      button.title = name === "sun" ? "Sun" : "Sparkle";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-label", button.title);
      const icon = html("img");
      icon.alt = "";
      button.append(icon);
      button.addEventListener("click", () => {
        Services.prefs.setIntPref(prefix + "lighticon", name === "sun" ? 1 : 0);
      });
      button.addEventListener("keydown", event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        const other = button.nextElementSibling || button.previousElementSibling;
        other.focus();
        other.click();
      });
      group.append(button);
    }
    const hint = html("div");
    hint.textContent = "Dark pages use the moon.";
    panel.append(heading, group, hint);
    host.prepend(panel);
    refresh();
  }

  // Sine can build or replace its settings after this script has loaded.
  function onOpen(event) {
    if (event.newState === "open" && event.target.matches(".sineItemPreferenceDialog")) mount();
  }

  function stop() {
    if (window.__satIconSettings?.stop !== stop) return;
    document.removeEventListener("beforetoggle", onOpen, true);
    Services.prefs.removeObserver(prefix, refresh);
    window.removeEventListener("unload", stop);
    panel?.remove();
    delete window.__satIconSettings;
  }

  window.__satIconSettings = { stop };
  Services.prefs.addObserver(prefix, refresh);
  document.addEventListener("beforetoggle", onOpen, true);
  window.addEventListener("unload", stop, { once: true });
  window.addUnloadListener?.(stop);
  mount();
})();
