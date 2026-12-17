// Suivi du service, de la caisse et des stocks.
Object.assign(actions, {
  avancerCommandeCuisine(d) {
    const c = donneesRestaurant.cmd.find((x) => x.id == d.c),
      n = ETAPES_COMMANDE[ETAPES_COMMANDE.indexOf(c.st) + 1];
    if (c.st == "attente") {
      const need = [];
      c.l.forEach(([k, q]) =>
        platsInclusDansArticle(k).forEach((id) =>
          (donneesRestaurant.rec[id] || []).forEach(([i, u]) =>
            need.push([i, u * q]),
          ),
        ),
      );
      const bad = need.find(
        ([i, u]) => donneesRestaurant.ing.find((x) => x.id == i).stock < u,
      );
      if (bad)
        return afficherNotification(
          "Stock insuffisant : " +
            donneesRestaurant.ing.find((x) => x.id == bad[0]).nom,
        );
      // Le stock est débité une seule fois, au démarrage réel de la préparation.
      need.forEach(
        ([i, u]) => (donneesRestaurant.ing.find((x) => x.id == i).stock -= u),
      );
    }
    c.st = n;
    sauvegarderDonnees();
    afficherApplication();
  },
  creerFactureCommande(d) {
    const c = donneesRestaurant.cmd.find((x) => x.id == d.c),
      ht = totalCommande(c);
    donneesRestaurant.fac.push({
      id: donneesRestaurant.nid.f++,
      cmd: c.id,
      date: dateDuJour(),
      ht,
      ttc: ht * 1.1,
      mode: "",
      st: "impayée",
      emp: utilisateurActif.id,
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Facture créée");
  },
  encaisserFacture(d) {
    const f = donneesRestaurant.fac.find((x) => x.id == d.f);
    f.st = "payée";
    f.emp = utilisateurActif.id;
    f.mode = lireValeurChamp("m" + f.id);
    donneesRestaurant.cmd.find((c) => c.id == f.cmd).st = "payee";
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Paiement encaissé");
  },
  modifierStatutReservation(d) {
    donneesRestaurant.res.find((r) => r.id == d.r).st = d.s;
    sauvegarderDonnees();
    afficherApplication();
  },
  demanderReapprovisionnement(d) {
    const ingredient = donneesRestaurant.ing.find(
      (item) => item.id === Number(d.i),
    );
    if (!ingredient) return afficherNotification("Ingrédient introuvable.");
    const existing = donneesRestaurant.stockRequests.find(
      (request) =>
        request.ingredientId === ingredient.id &&
        request.status === "en attente",
    );
    if (existing)
      return afficherNotification("Une demande est déjà en attente.");

    donneesRestaurant.stockRequests.push({
      id: donneesRestaurant.nid.sr++,
      ingredientId: ingredient.id,
      quantity: Math.max(ingredient.seuil * 2 - ingredient.stock, 1),
      date: dateDuJour(),
      status: "en attente",
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Demande d’approvisionnement envoyée au gérant");
  },
  creerCommandeFournisseur() {
    const supplier = donneesRestaurant.four.find(
      (item) => item.id === Number(lireValeurChamp("fo")),
    );
    const ingredientId = Number(lireValeurChamp("fi"));
    const quantity = Number(lireValeurChamp("fq"));
    const price = Number(lireValeurChamp("fp"));
    if (!supplier) return afficherNotification("Choisissez un fournisseur.");
    if (!supplier.ingredients?.includes(ingredientId))
      return afficherNotification(
        "Cette matière n’est pas fournie par le fournisseur choisi.",
      );
    if (!Number.isFinite(quantity) || quantity <= 0)
      return afficherNotification("Indiquez une quantité valide.");
    if (!Number.isFinite(price) || price <= 0)
      return afficherNotification("Indiquez un prix unitaire valide.");

    donneesRestaurant.appro.push({
      id: donneesRestaurant.nid.ap++,
      f: supplier.id,
      date: dateDuJour(),
      dl: "",
      st: "commandée",
      l: [[ingredientId, quantity, price]],
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Commande envoyée au fournisseur");
  },
  receptionnerLivraison(d) {
    const a = donneesRestaurant.appro.find((x) => x.id == d.i);
    if (!a || a.st === "livrée")
      return afficherNotification("Cette commande a déjà été réceptionnée.");
    a.st = "livrée";
    a.dl = dateDuJour();
    a.l.forEach(([i, q]) => {
      const ingredient = donneesRestaurant.ing.find((item) => item.id === i);
      if (!ingredient) return;
      ingredient.stock = ingredientPerime(ingredient)
        ? q
        : ingredient.stock + q;
      ingredient.per = dateDuJour(10);
      ingredient.restockedAt = dateDuJour();
      const request = donneesRestaurant.stockRequests.find(
        (item) => item.ingredientId === i && item.status === "en attente",
      );
      if (request) {
        request.receivedQuantity = (request.receivedQuantity || 0) + q;
        if (request.receivedQuantity >= request.quantity)
          request.status = "confirmée";
      }
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Livraison réceptionnée, stock mis à jour");
  },
  basculerDisponibilitePlat(d) {
    const p = donneesRestaurant.plats.find((x) => x.id == d.p);
    p.dispo = !p.dispo;
    sauvegarderDonnees();
    afficherApplication();
  },
});
