// Paramètres, données initiales et sauvegarde du restaurant.
const CLE_ETAT = "hib_v2",
  dateDuJour = (decalage = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + decalage);
    return d.toISOString().slice(0, 10);
  };
const formaterMontant = (n) =>
  n.toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " MAD";
const LIBELLES_STATUTS = {
    attente: "En attente",
    prep: "En préparation",
    prete: "Prête",
    servie: "Servie",
    payee: "Réglée",
  },
  ETAPES_COMMANDE = ["attente", "prep", "prete", "servie", "payee"],
  HEURES_RESERVATION = Array.from(
    { length: 11 },
    (_, i) => String(i + 12).padStart(2, "0") + ":00",
  ),
  MOT_DE_PASSE_DEMO = "1234";
// Données de secours utilisées uniquement lors de la toute première initialisation.
function creerDonneesInitiales() {
  const platsInitiaux = [
    [1, "Velouté de homard", "Bisque onctueuse, crème d’aneth", 95, 1],
    [2, "Foie gras mi-cuit", "Chutney de figues, brioche toastée", 120, 1],
    [3, "Carpaccio de Saint-Jacques", "Agrumes, huile de noisette", 110, 1],
    [4, "Filet de bœuf Rossini", "Jus truffé, pommes fondantes", 260, 2],
    [5, "Turbot rôti", "Beurre blanc, légumes de saison", 230, 2],
    [
      6,
      "Tajine d’agneau aux pruneaux",
      "Amandes grillées, miel de montagne",
      190,
      2,
    ],
    [7, "Risotto aux cèpes", "Parmesan affiné 24 mois", 150, 2],
    [8, "Soufflé au Grand Marnier", "Crème anglaise vanillée", 85, 3],
    [9, "Sphère chocolat grand cru", "Cœur coulant, éclats de noisette", 90, 3],
    [10, "Thé à la menthe royal", "Service traditionnel", 35, 4],
    [11, "Champagne, la coupe", "Grande réserve de la maison", 140, 4],
    [12, "Eau minérale 75 cl", "Plate ou pétillante", 40, 4],
  ].map(([id, nom, desc, prix, cat]) => ({
    id,
    nom,
    desc,
    prix,
    cat,
    dispo: true,
  }));
  const ingredientsInitiaux = [
    [1, "Homard", "kg", 12, 5, 9],
    [2, "Foie gras", "kg", 4, 2, 20],
    [3, "Bœuf (filet)", "kg", 15, 6, 6],
    [4, "Turbot", "kg", 9, 4, 2],
    [5, "Agneau", "kg", 14, 6, 5],
    [6, "Cèpes", "kg", 3, 2, 3],
    [7, "Chocolat grand cru", "kg", 6, 2, 90],
    [8, "Champagne", "btl", 24, 10, 365],
  ].map(([id, nom, unite, stock, seuil, p]) => ({
    id,
    nom,
    unite,
    stock,
    seuil,
    per: dateDuJour(p),
  }));
  const donneesRestaurant = {
    plats: platsInitiaux,
    cats: [
      [1, "Entrées"],
      [2, "Plats"],
      [3, "Desserts"],
      [4, "Boissons"],
    ],
    menus: [
      {
        id: 1,
        nom: "Menu Dégustation",
        desc: "Saint-Jacques, turbot rôti, sphère chocolat",
        prix: 520,
        plats: [3, 5, 9],
        d1: dateDuJour(-30),
        d2: dateDuJour(90),
      },
      {
        id: 2,
        nom: "Menu Affaires",
        desc: "Velouté, risotto aux cèpes, soufflé",
        prix: 320,
        plats: [1, 7, 8],
        d1: dateDuJour(-30),
        d2: dateDuJour(90),
      },
    ],
    rec: {
      1: [[1, 0.3]],
      2: [[2, 0.15]],
      4: [
        [3, 0.25],
        [2, 0.05],
      ],
      5: [[4, 0.3]],
      6: [[5, 0.3]],
      7: [[6, 0.1]],
      9: [[7, 0.1]],
      11: [[8, 0.1]],
    },
    ing: ingredientsInitiaux,
    tables: [
      [1, 2, "Salle"],
      [2, 2, "Salle"],
      [3, 4, "Salle"],
      [4, 4, "Terrasse"],
      [5, 4, "Terrasse"],
      [6, 6, "Salle"],
      [7, 6, "Salon privé"],
      [8, 8, "Salon privé"],
    ].map(([id, cap, zone]) => ({ id, num: id, cap, zone })),
    cli: [
      { id: 1, nom: "Demo", prenom: "Client 01" },
      { id: 2, nom: "Demo", prenom: "Client 02" },
      { id: 3, nom: "Demo", prenom: "Client 03" },
    ],
    emp: [
      { id: 1, nom: "Demo", prenom: "Employe 01", poste: "Gérant", sal: 18000 },
      { id: 2, nom: "Demo", prenom: "Employe 02", poste: "Serveur", sal: 6500 },
      {
        id: 3,
        nom: "Demo",
        prenom: "Employe 03",
        poste: "Cuisinier",
        sal: 11000,
      },
      {
        id: 4,
        nom: "Demo",
        prenom: "Employe 04",
        poste: "Caissier",
        sal: 6000,
      },
      {
        id: 5,
        nom: "Demo",
        prenom: "Employe 05",
        poste: "Directeur",
        sal: 30000,
      },
    ],
    four: [
      { id: 1, nom: "Océan Frais Casablanca", ingredients: [1, 4] },
      { id: 2, nom: "Ferme des Atlas", ingredients: [2, 3, 5, 6] },
      { id: 3, nom: "Maison Cacao & Cie", ingredients: [7] },
    ],
    appro: [
      {
        id: 1,
        f: 2,
        date: dateDuJour(-3),
        dl: dateDuJour(-1),
        st: "livrée",
        l: [[3, 10, 180]],
      },
      {
        id: 2,
        f: 1,
        date: dateDuJour(),
        dl: "",
        st: "commandée",
        l: [[4, 6, 210]],
      },
    ],
    packs: [
      { id: 1, nom: "Pack Découverte (2 pers.)", prix: 420 },
      { id: 2, nom: "Pack Prestige (4 pers.)", prix: 980 },
    ],
    inc: [
      [3, 1, 1],
      [5, 1, 2],
      [9, 1, 2],
      [2, 2, 2],
      [4, 2, 2],
      [9, 2, 4],
    ],
    liv: [],
    stockRequests: [],
    res: [
      {
        id: 1,
        cli: 2,
        tab: 3,
        date: dateDuJour(),
        h: "20:00",
        n: 4,
        st: "confirmée",
      },
      {
        id: 2,
        cli: 3,
        tab: 1,
        date: dateDuJour(),
        h: "21:00",
        n: 2,
        st: "en attente",
      },
    ],
    avis: [
      {
        id: 1,
        cli: 2,
        note: 5,
        txt: "Un turbot d’exception et un service impeccable.",
      },
      { id: 3, cli: 3, note: 4, txt: "Soufflé divin, attente un peu longue." },
    ],
    cmd: [],
    fac: [],
    gerants: [],
    nid: { c: 1, f: 1, r: 3, a: 4, p: 13, e: 6, ap: 3, l: 1, g: 1, sr: 1 },
  };
  const identifiantsPlats = platsInitiaux.map((p) => p.id);
  for (let i = 0; i < 10; i++) {
    const l = [
        ["p" + identifiantsPlats[(i * 3) % 12], 1 + (i % 2)],
        ["p" + identifiantsPlats[(i * 5 + 4) % 12], 1],
        ["p" + identifiantsPlats[(i * 7 + 1) % 12], 2],
      ],
      c = {
        id: donneesRestaurant.nid.c++,
        tab: 1 + (i % 8),
        cli: 1 + (i % 3),
        srv: 2,
        date: dateDuJour(-(i % 7)),
        st: "payee",
        l,
      };
    donneesRestaurant.cmd.push(c);
    const ht = l.reduce(
      (s, [k, q]) => s + platsInitiaux.find((p) => "p" + p.id == k).prix * q,
      0,
    );
    donneesRestaurant.fac.push({
      id: donneesRestaurant.nid.f++,
      cmd: c.id,
      date: c.date,
      ht,
      ttc: ht * 1.1,
      mode: i % 2 ? "Carte bancaire" : "Espèces",
      st: "payée",
    });
  }
  return donneesRestaurant;
}
let donneesRestaurant = null;
let fileAttenteSauvegarde = Promise.resolve();
let dateReservation = dateDuJour(),
  heureReservation = "19:00",
  nombreConvives = 2,
  tableReservationSelectionnee = null,
  fournisseurActif = null,
  dateReservationsGerant = dateDuJour(),
  dateDirection = dateDuJour(),
  dateCommandesSelectionnee = dateDuJour(),
  moisCalendrierCommandes = dateDuJour().slice(0, 7),
  dateHistoriqueCommandes = null,
  detailDirection = null,
  detailChiffreAffairesOuvert = false;

function sauvegarderDonnees() {
  const state = JSON.stringify(donneesRestaurant);

  // Les écritures partagent une file pour que deux actions rapides ne s'écrasent pas.
  fileAttenteSauvegarde = fileAttenteSauvegarde
    .then(async () => {
      const response = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: state,
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }

      return true;
    })
    .catch((error) => {
      console.error(
        "Impossible de sauvegarder les données dans SQLite :",
        error,
      );
      afficherNotification(
        "Erreur de sauvegarde : vérifiez la connexion à la base.",
      );
      return false;
    });

  return fileAttenteSauvegarde;
}

function lireAncienEtat() {
  try {
    const savedState = localStorage.getItem(CLE_ETAT);
    return savedState ? JSON.parse(savedState) : null;
  } catch (error) {
    console.warn(
      "Les anciennes données locales ne peuvent pas être lues :",
      error,
    );
    return null;
  }
}
const COMPTES_DEMO = [
  {
    e: "client@hib.ma",
    role: "c",
    id: 1,
    name: "Client Demo",
    t: "Client",
    d: "Réserver, commander, régler",
  },
  {
    e: "gerant@hib.ma",
    role: "g",
    id: 1,
    name: "Gerant Demo",
    t: "Gérant",
    d: "Salle, cuisine, stock, caisse",
  },
  {
    e: "directeur@hib.ma",
    role: "d",
    id: 5,
    name: "Direction Demo",
    t: "Directeur",
    d: "Équipe, carte, statistiques",
  },
];
