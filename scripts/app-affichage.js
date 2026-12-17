// Affichage commun et registre partagé des actions.
/* ---------- AFFICHAGE ---------- */
function afficherApplication() {
  if (!utilisateurActif) return afficherConnexion();
  document.body.className = `r-${utilisateurActif.role} app-${{ c: "client", g: "manager", d: "director" }[utilisateurActif.role]}`;
  $("#app").innerHTML =
    utilisateurActif.role == "c"
      ? afficherEspaceClient()
      : utilisateurActif.role == "g"
        ? afficherEspaceGerant()
        : afficherEspaceDirection();
  $("#app").className = window.SW ? "sw" : "";
  window.SW = 0;
  document.querySelectorAll("[data-n]").forEach((e) => {
    const n = +e.dataset.n;
    const formaterValeur = (value) =>
      e.dataset.m
        ? formaterMontant(value)
        : e.dataset.p
          ? Math.round(value) + " %"
          : Math.round(value);
    if (document.documentElement.dataset.motion === "off") {
      e.textContent = formaterValeur(n);
      return;
    }

    const t0 = performance.now();
    (function s(t) {
      const k = Math.min(1, (t - t0) / 900);
      e.textContent = formaterValeur(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(s);
    })(t0);
  });
}
const lireValeurChamp = (id) => $("#" + id).value;

const actions = {};
