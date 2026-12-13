// Picture choices in Sine's settings. Keep the existing icon preferences so
// upgrading preserves both the selected set and any individual overrides.
(() => {
  window.__satIconSettings?.stop();

  const prefix = "mod.zensiteappearancetoggle.";
  const selector = '[mod-id="zen-site-appearance-toggle"] .sineItemPreferenceDialogContent';
  const zenIcons = { sparkle: "sparkles", sun: "face-sun", moon: "moon-stars" };
  const read = key => Services.prefs.getIntPref(prefix + key, 0);
  const write = (key, value) => Services.prefs.setIntPref(prefix + key, value);
  const html = tag => document.createElementNS("http://www.w3.org/1999/xhtml", tag);
  let panel;

  function refresh() {
    if (!panel?.isConnected) return;
    const light = read("lighticon") === 1 ? "sun" : "sparkle";
    for (const input of panel.querySelectorAll("input")) {
      const [name, set] = input.value.split(":");
      const override = read("override." + name);
      const zen = override === 2 || (override !== 1 && read("iconset") === 1);
      input.checked = (name === light || name === "moon") && zen === (set === "zen");
    }
  }

  function addGroup(kind, title, names) {
    const group = html("fieldset");
    const legend = html("legend");
    legend.textContent = title;
    group.append(legend);
    for (const set of ["original", "zen"]) {
      for (const name of names) {
        const choice = html("label");
        const input = html("input");
        input.type = "radio";
        input.name = "sat-icon-" + kind;
        input.value = name + ":" + set;
        input.addEventListener("change", () => {
          if (kind === "light") write("lighticon", name === "sun" ? 1 : 0);
          write("override." + name, set === "zen" ? 2 : 1);
        });
        const img = html("img");
        img.alt = "";
        img.src = set === "zen"
          ? "chrome://browser/skin/zen-icons/" + zenIcons[name] + ".svg"
          : "chrome://sine/content/zen-site-appearance-toggle/sine/JS/icons/" + name + ".svg";
        const title = name[0].toUpperCase() + name.slice(1);
        choice.append(input, img, (set === "zen" ? "Zen " : "") + title);
        group.append(choice);
      }
    }
    panel.append(group);
  }

  function mount() {
    if (panel?.isConnected) return;
    const host = document.querySelector(selector);
    if (!host) return;
    panel = html("section");
    panel.id = "sat-toolbar-icons";
    addGroup("light", "Light mode icon", ["sparkle", "sun"]);
    addGroup("dark", "Dark mode icon", ["moon"]);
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
