// Fonctions communes aux écrans et aux actions.
const echapperHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const comptesGerantsConnexion = () =>
  (donneesRestaurant.gerants || [])
    .filter((manager) => manager.active)
    .map((manager) => ({
      e: manager.email,
      role: "g",
      id: manager.id,
      name: manager.name,
      t: manager.poste || "Gérant",
      d: manager.poste || "Compte gérant",
      managed: true,
      manager,
    }));

const comptesConnexion = () => [...COMPTES_DEMO, ...comptesGerantsConnexion()];

const encoderBase64 = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)));

const decoderBase64 = (value) =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

async function deriverEmpreinteMotDePasse(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  // PBKDF2 ralentit les essais de mots de passe; seul le résultat dérivé est conservé.
  const digest = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" },
    key,
    256,
  );

  return encoderBase64(digest);
}

async function creerIdentifiantsMotDePasse(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));

  return {
    salt: encoderBase64(salt),
    passwordHash: await deriverEmpreinteMotDePasse(password, salt),
  };
}

async function verifierMotDePasseGerant(password, manager) {
  const salt = decoderBase64(manager.salt);
  const actualHash = await deriverEmpreinteMotDePasse(password, salt);
  const expectedBytes = decoderBase64(manager.passwordHash);
  const actualBytes = decoderBase64(actualHash);

  return (
    expectedBytes.length === actualBytes.length &&
    expectedBytes.every((value, index) => value === actualBytes[index])
  );
}

function lireUtilisateurActif() {
  const rolePage = {
    "/client.html": "c",
    "/gerant.html": "g",
    "/direction.html": "d",
  }[window.location.pathname];
  const savedAccount = JSON.parse(
    sessionStorage.getItem("hib_session") || "null",
  );
  return savedAccount?.role === rolePage ? savedAccount : null;
}

function enregistrerSession(account) {
  const session = {
    role: account.role,
    id: account.id,
    name: account.name,
    t: account.t,
  };
  sessionStorage.setItem("hib_session", JSON.stringify(session));
  return session;
}

let utilisateurActif = lireUtilisateurActif(),
  pageActive = "",
  panier = {},
  modeDeService = "t",
  modeInscription = false,
  $ = (s) => document.querySelector(s);
const articleParCle = (k) =>
  (k[0] == "m"
    ? donneesRestaurant.menus
    : k[0] == "k"
      ? donneesRestaurant.packs
      : donneesRestaurant.plats
  ).find((x) => x.id == k.slice(1));
const platsInclusDansArticle = (k) =>
  k[0] == "m"
    ? articleParCle(k).plats
    : k[0] == "k"
      ? donneesRestaurant.inc
          .filter((i) => i[1] == +k.slice(1))
          .map((i) => i[0])
      : [+k.slice(1)];
const ingredientPerime = (ingredient) =>
  ingredient.per && ingredient.per < dateDuJour();
const joursAvantPeremption = (ingredient) => {
  if (!ingredient.per) return Infinity;
  const expiry = new Date(`${ingredient.per}T00:00:00Z`);
  const dateActuelle = new Date(`${dateDuJour()}T00:00:00Z`);
  return Math.ceil((expiry - dateActuelle) / 864e5);
};
const ingredientDisponible = (ingredient, quantity = 0) =>
  !ingredientPerime(ingredient) &&
  ingredient.stock >= quantity &&
  ingredient.stock > 0;
const ingredientsDuPlatDisponibles = (dish) =>
  (donneesRestaurant.rec[dish.id] || []).every(([ingredientId, quantity]) => {
    const ingredient = donneesRestaurant.ing.find(
      (item) => item.id === ingredientId,
    );
    return !ingredient || ingredientDisponible(ingredient, quantity);
  });
const platDisponible = (dish) =>
  dish.dispo && !dish.archive && ingredientsDuPlatDisponibles(dish);
const menuDisponible = (menu) =>
  menu.plats.every((dishId) => {
    const dish = donneesRestaurant.plats.find((item) => item.id === dishId);
    return dish && platDisponible(dish);
  });
const packDisponible = (pack) =>
  donneesRestaurant.inc
    .filter((item) => item[1] === pack.id)
    .every((item) => {
      const dish = donneesRestaurant.plats.find(
        (entry) => entry.id === item[0],
      );
      return dish && platDisponible(dish);
    });
const totalCommande = (c) =>
  c.l.reduce((s, [k, q]) => s + articleParCle(k).prix * q, 0);
const nomClient = (id) => {
  const c = donneesRestaurant.cli.find((x) => x.id == id);
  return c ? echapperHtml(c.prenom + " " + c.nom) : "—";
};
const factureAssociee = (c) => donneesRestaurant.fac.find((f) => f.cmd == c);
const lignesCommande = (c) =>
  c.l.map(([k, q]) => q + "× " + echapperHtml(articleParCle(k).nom)).join(", ");
const afficherNotification = (m) => {
  const t = $("#ts");
  t.textContent = m;
  t.classList.add("on");
  setTimeout(() => t.classList.remove("on"), 2200);
};
const afficherEtoiles = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const afficherBadge = (statut) =>
  `<span class="tg ${/^(payée|confirmée|Réglée|servie|Servie|livrée)/.test(statut) ? "ok" : /annul|impay/.test(statut) ? "ko" : "wa"}">${echapperHtml(statut)}</span>`;
