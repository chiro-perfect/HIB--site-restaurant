// Chargement, mise à niveau et affichage des données enregistrées.
async function demarrerApplication() {
  if (!utilisateurActif && !["/", "/index.html"].includes(location.pathname)) {
    location.replace("/");
    return;
  }

  try {
    const response = await fetch("/api/state");

    if (!response.ok) {
      throw new Error(`Erreur HTTP ${response.status}`);
    }

    donneesRestaurant = await response.json();

    if (!donneesRestaurant) {
      donneesRestaurant = lireAncienEtat() || creerDonneesInitiales();
      if (!(await sauvegarderDonnees())) {
        throw new Error(
          "Les données initiales n’ont pas pu être enregistrées.",
        );
      }
    }

    let needsMigration = false;
    if (!Array.isArray(donneesRestaurant.gerants)) {
      donneesRestaurant.gerants = [];
      needsMigration = true;
    }
    if (!Array.isArray(donneesRestaurant.stockRequests)) {
      donneesRestaurant.stockRequests = [];
      needsMigration = true;
    }
    const nextStockRequestId = donneesRestaurant.stockRequests.reduce(
      (nextId, request) => Math.max(nextId, request.id + 1),
      1,
    );
    if (
      !Number.isInteger(donneesRestaurant.nid.sr) ||
      donneesRestaurant.nid.sr < nextStockRequestId
    ) {
      donneesRestaurant.nid.sr = nextStockRequestId;
      needsMigration = true;
    }
    donneesRestaurant.ing.forEach((ingredient) => {
      if (
        ingredientPerime(ingredient) &&
        !donneesRestaurant.stockRequests.some(
          (request) =>
            request.ingredientId === ingredient.id &&
            request.status === "en attente",
        )
      ) {
        donneesRestaurant.stockRequests.push({
          id: donneesRestaurant.nid.sr++,
          ingredientId: ingredient.id,
          quantity: Math.max(ingredient.seuil * 2, 1),
          receivedQuantity: 0,
          date: dateDuJour(),
          status: "en attente",
        });
        needsMigration = true;
      }
    });

    const defaultSupplierMaterials = {
      1: [1, 4],
      2: [2, 3, 5, 6],
      3: [7],
    };
    donneesRestaurant.four.forEach((supplier) => {
      if (!Array.isArray(supplier.ingredients)) {
        supplier.ingredients = defaultSupplierMaterials[supplier.id] || [];
        needsMigration = true;
      }
    });
    if (
      !donneesRestaurant.four.some(
        (supplier) => supplier.id === fournisseurActif,
      )
    ) {
      fournisseurActif = donneesRestaurant.four[0]?.id ?? null;
    }

    const nextManagerId = donneesRestaurant.gerants.reduce(
      (nextId, manager) => Math.max(nextId, manager.id + 1),
      1,
    );
    if (
      !Number.isInteger(donneesRestaurant.nid.g) ||
      donneesRestaurant.nid.g < nextManagerId
    ) {
      donneesRestaurant.nid.g = nextManagerId;
      needsMigration = true;
    }

    if (needsMigration && !(await sauvegarderDonnees())) {
      throw new Error(
        "La mise à jour des comptes n’a pas pu être sauvegardée.",
      );
    }

    afficherApplication();
  } catch (error) {
    console.error("Impossible de charger les données SQLite :", error);
    $("#app").textContent =
      "Impossible de charger les données. Vérifiez le fichier de base locale.";
  }
}

demarrerApplication();
