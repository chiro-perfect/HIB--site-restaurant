// Commandes, réservations et interactions des comptes.
Object.assign(actions, {
  ajouterArticle(d) {
    if (d.k.startsWith("p")) {
      const dish = donneesRestaurant.plats.find(
        (item) => item.id === Number(d.k.slice(1)),
      );
      if (!dish || !platDisponible(dish))
        return afficherNotification("Ce plat n’est plus disponible.");
    }
    if (d.k.startsWith("m")) {
      const menu = donneesRestaurant.menus.find(
        (item) => item.id === Number(d.k.slice(1)),
      );
      if (!menu || !menuDisponible(menu))
        return afficherNotification("Ce menu n’est plus disponible.");
    }
    if (d.k.startsWith("k")) {
      const pack = donneesRestaurant.packs.find(
        (item) => item.id === Number(d.k.slice(1)),
      );
      if (!pack || !packDisponible(pack))
        return afficherNotification("Ce pack n’est plus disponible.");
    }
    panier[d.k] = (panier[d.k] || 0) + 1;
    afficherNotification(articleParCle(d.k).nom + " ajouté");
    afficherApplication();
  },
  retirerArticle(d) {
    if (--panier[d.k] <= 0) delete panier[d.k];
    afficherApplication();
  },
  changerModeService() {
    modeDeService = lireValeurChamp("md");
    afficherApplication();
  },
  envoyerCommande() {
    const ck = Object.keys(panier);
    if (modeDeService == "l" && !lireValeurChamp("ad").trim())
      return afficherNotification("Indiquez une adresse de livraison.");
    const c = {
      id: donneesRestaurant.nid.c++,
      cli: utilisateurActif.id,
      srv: 2,
      date: dateDuJour(),
      st: "attente",
      l: ck.map((k) => [k, panier[k]]),
    };
    if (modeDeService == "t") c.tab = +lireValeurChamp("tb");
    else {
      c.adr = lireValeurChamp("ad");
      donneesRestaurant.liv.push({
        id: donneesRestaurant.nid.l++,
        adr: c.adr,
        cmd: c.id,
      });
    }
    donneesRestaurant.cmd.push(c);
    panier = {};
    sauvegarderDonnees();
    pageActive = "cmd";
    afficherApplication();
    afficherNotification("Commande envoyée en cuisine");
  },
  reserverTable() {
    const n = Number(nombreConvives),
      d = dateReservation,
      h = heureReservation,
      t = donneesRestaurant.tables.find(
        (table) => table.id === tableReservationSelectionnee,
      );
    if (
      !d ||
      d < dateDuJour() ||
      !HEURES_RESERVATION.includes(h) ||
      n < 1 ||
      n > 8
    )
      return afficherNotification(
        "Vérifiez la date, l’heure et le nombre de convives.",
      );
    if (!t || t.cap < n)
      return afficherNotification(
        "Choisissez une table libre adaptée au nombre de convives.",
      );
    if (
      donneesRestaurant.res.some(
        (reservation) =>
          reservation.date === d &&
          reservation.h === h &&
          reservation.tab === t.id &&
          reservation.st !== "annulée",
      )
    ) {
      tableReservationSelectionnee = null;
      afficherApplication();
      return afficherNotification(
        "Cette table vient d’être réservée. Choisissez-en une autre.",
      );
    }
    donneesRestaurant.res.push({
      id: donneesRestaurant.nid.r++,
      cli: utilisateurActif.id,
      tab: t.id,
      date: d,
      h,
      n,
      st: "en attente",
    });
    tableReservationSelectionnee = null;
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Demande envoyée · table " + t.num);
  },
  modifierDateReservation(d, e) {
    dateReservation = e.value;
    tableReservationSelectionnee = null;
    afficherApplication();
  },
  modifierHeureReservation(d, e) {
    heureReservation = e.value;
    tableReservationSelectionnee = null;
    afficherApplication();
  },
  modifierNombreConvives(d, e) {
    const guests = Number(e.value);
    if (!Number.isInteger(guests) || guests < 1 || guests > 8) {
      nombreConvives = 1;
      afficherNotification(
        "Le nombre de convives doit être compris entre 1 et 8.",
      );
    } else {
      nombreConvives = guests;
    }
    tableReservationSelectionnee = null;
    afficherApplication();
  },
  selectionnerTableReservation(d) {
    tableReservationSelectionnee = Number(d.id);
    afficherApplication();
  },
  modifierDateReservationsGerant(d, e) {
    dateReservationsGerant = e.value || dateDuJour();
    afficherApplication();
  },
  modifierDateDirection(d, e) {
    dateDirection = e.value || dateDuJour();
    afficherApplication();
  },
  modifierDateCommandesDirection(d, e) {
    dateCommandesSelectionnee = e.value || dateDuJour();
    moisCalendrierCommandes = dateCommandesSelectionnee.slice(0, 7);
    dateHistoriqueCommandes = dateCommandesSelectionnee;
    afficherApplication();
  },
  selectionnerJourCalendrier(d) {
    dateCommandesSelectionnee = d.date;
    moisCalendrierCommandes = d.date.slice(0, 7);
    dateHistoriqueCommandes = d.date;
    afficherApplication();
  },
  changerMoisCalendrierCommandes(d) {
    const [year, month] = moisCalendrierCommandes.split("-").map(Number);
    const nextMonth = new Date(Date.UTC(year, month - 1 + Number(d.step), 1));
    moisCalendrierCommandes = `${nextMonth.getUTCFullYear()}-${String(
      nextMonth.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    afficherApplication();
  },
  afficherToutesCommandesDirection() {
    dateHistoriqueCommandes = null;
    afficherApplication();
  },
  afficherDetailsDirection(d) {
    detailDirection = d.kind;
    afficherApplication();
  },
  fermerDetailsDirection() {
    detailDirection = null;
    afficherApplication();
  },
  afficherChiffreAffaires() {
    detailChiffreAffairesOuvert = true;
    afficherApplication();
  },
  fermerChiffreAffaires() {
    detailChiffreAffairesOuvert = false;
    afficherApplication();
  },
  filtrerMatieresFournisseur(d, e) {
    fournisseurActif = Number(e.value);
    afficherApplication();
  },
  reglerFactureClient(d) {
    const f = donneesRestaurant.fac.find((x) => x.id == d.f);
    f.st = "payée";
    f.mode = "Carte bancaire";
    donneesRestaurant.cmd.find((c) => c.id == f.cmd).st = "payee";
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Paiement accepté, merci !");
  },
  avis() {
    if (!lireValeurChamp("ac"))
      return afficherNotification("Passez une commande pour laisser un avis.");
    if (!lireValeurChamp("at").trim())
      return afficherNotification("Écrivez un commentaire.");
    donneesRestaurant.avis.push({
      id: donneesRestaurant.nid.a++,
      cli: utilisateurActif.id,
      cmd: +lireValeurChamp("ac"),
      note: +lireValeurChamp("an"),
      txt: lireValeurChamp("at"),
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Avis publié");
  },
});
