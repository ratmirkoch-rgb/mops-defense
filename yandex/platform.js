// Only bundled for the hosted edition. Keep the Web/Windows edition independent.
const portal = (() => {
  let sdk,
    ready = false,
    playing = false,
    held = false,
    blurred = false;
  const blocked = () => !ready || held || blurred || document.hidden;
  function sync() {
    const active = !blocked() && scene === "battle" && !mode;
    if (playing === active) return;
    playing = active;
    const api = sdk?.features.GameplayAPI;
    if (active) api?.start();
    else api?.stop();
  }
  function focusChanged() {
    if (blocked()) {
      clearTouches();
      keys.clear();
      ac?.suspend().catch(() => {});
    } else {
      last = performance.now();
      if (sound) ac?.resume().catch(() => {});
    }
    sync();
  }
  async function boot() {
    window.addEventListener("blur", () => {
      blurred = true;
      focusChanged();
    });
    window.addEventListener("focus", () => {
      blurred = false;
      focusChanged();
    });
    document.addEventListener("visibilitychange", focusChanged);
    document.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("selectstart", (e) => e.preventDefault());
    try {
      if (window.YaGames) {
        sdk = await YaGames.init();
        selectLanguage(sdk.environment.i18n.lang);
        sdk.on("game_api_pause", () => {
          held = true;
          focusChanged();
        });
        sdk.on("game_api_resume", () => {
          held = false;
          focusChanged();
        });
      }
    } catch (error) {
      console.warn("Яндекс Игры недоступны, автономный режим", error);
    }
    await document.fonts.load("16px Russo").catch(() => {});
    resized();
    render();
    ready = true;
    sdk?.features.LoadingAPI?.ready();
    sync();
  }
  return { boot, blocked, sync };
})();
window.gamePortal = portal;
