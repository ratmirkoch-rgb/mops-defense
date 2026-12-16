// The simulation keeps using the original numeric data. Only the view changes.
let language = "ru",
  book = B,
  quips = jokes;
function tr(key) {
  return language === "en" ? (english[key] ?? key) : key;
}
function translateTable(table) {
  if (language === "ru") return table;
  return JSON.parse(JSON.stringify(table), (_, value) =>
    typeof value === "string" ? tr(value) : value,
  );
}
function setLanguage(next, remember = false) {
  language = next === "en" ? "en" : "ru";
  book = translateTable(B);
  quips = translateTable(jokes);
  document.documentElement.lang = language;
  window.setGameLanguage?.(language);
  document.title = tr("Мопс на страже");
  cv.setAttribute?.(
    "aria-label",
    tr("Мопс на страже. Кампания из ста уровней"),
  );
  if (remember) {
    profile.language = language;
    if (!window.gamePortal && window.location?.search) {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("lang")) {
          url.searchParams.set("lang", language);
          window.history.replaceState(window.history.state, "", url);
        }
      } catch {}
    }
    ttl = 0;
    save();
  }
}
function selectLanguage(sdkLang) {
  const explicit =
    !window.gamePortal &&
    window.location?.search &&
    new URLSearchParams(window.location.search).get("lang");
  const detected = (sdkLang || navigator.language || "ru")
    .toLowerCase()
    .split("-")[0];
  const pref =
    explicit === "en" || explicit === "ru" ? explicit : profile.language;
  setLanguage(pref || (detected === "ru" ? "ru" : "en"));
}
function languageButtons(x, y, w, h, space = 4) {
  ["ru", "en"].forEach((lang, i) =>
    uiButton(
      x + i * (w + space),
      y,
      w,
      h,
      lang.toUpperCase(),
      () => setLanguage(lang, true),
      language === lang ? 5 : 0,
      h > 35 ? 14 : 11,
    ),
  );
}
