/* Thème appliqué avant le premier rendu (pas de flash). Externe pour rester compatible CSP. */
(() => {
  let pref = "system";
  try {
    pref = localStorage.getItem("hermy.theme") || "system";
  } catch {}
  if (!["system", "light", "dark"].includes(pref)) pref = "system";
  document.documentElement.dataset.theme = pref;
})();
