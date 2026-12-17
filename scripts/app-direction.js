// Écrans de pilotage et de gestion de la direction.
/* ---------- ESPACE DIRECTION ---------- */
function afficherComptesGerants() {
  const accounts = donneesRestaurant.gerants || [];
  const eligibleManagers = donneesRestaurant.emp.filter(
    (employee) =>
      employee.archived !== true &&
      employee.poste.toLocaleLowerCase().includes("gérant") &&
      !accounts.some((account) => account.employeeId === employee.id),
  );

  return `<div class="g g2">
    <section class="pn">
      <h3>Créer un compte gérant</h3>
      <label for="gm-employee">Gérant concerné</label>
      <select id="gm-employee" ${eligibleManagers.length ? "required" : "disabled"}><option value="">Sélectionner un gérant</option>${eligibleManagers.map((employee) => `<option value="${employee.id}">${echapperHtml(`${employee.prenom} ${employee.nom}`)} · ${echapperHtml(employee.poste)}</option>`).join("")}</select>
      ${eligibleManagers.length ? '<small class="mu">Sélectionnez un membre de l’équipe avec le poste « Gérant ».</small>' : '<p class="mu">Ajoutez d’abord un membre de l’équipe au poste « Gérant » ou réactivez un compte existant.</p>'}
      <label for="gm-email">Adresse e-mail</label>
      <input id="gm-email" type="email" maxlength="150" autocomplete="email">
      <label for="gm-password">Mot de passe initial</label>
      <input id="gm-password" type="password" minlength="8" autocomplete="new-password">
      <small class="mu">8 caractères minimum. Le mot de passe est enregistré sous forme de hash.</small>
      <button class="f" data-a="creerCompteGerant" style="display:block;margin-top:1rem" ${eligibleManagers.length ? "" : "disabled"}>Créer le compte</button>
    </section>
    <section class="pn">
      <h3>Comptes gérants (${accounts.length})</h3>
      ${
        accounts.length
          ? `<table>
            <thead><tr><th>Gérant</th><th>Fonction</th><th>E-mail</th><th>Créé le</th><th>État</th><th>Actions</th></tr></thead>
            <tbody>${accounts
              .map(
                (manager) => `<tr>
                  <td>${echapperHtml(manager.name)}</td>
                  <td>${echapperHtml(manager.poste || "Gérant")}</td>
                  <td>${echapperHtml(manager.email)}</td>
                  <td>${manager.createdAt || "—"}</td>
                  <td>${manager.active ? "Actif" : "Désactivé"}</td>
                  <td><div class="row"><button data-a="basculerCompteGerant" data-id="${manager.id}">${manager.active ? "Désactiver" : "Réactiver"}</button><button class="danger" data-a="supprimerCompteGerant" data-id="${manager.id}">Supprimer</button></div></td>
                </tr>`,
              )
              .join("")}</tbody>
          </table>`
          : '<p class="mu" style="margin-top:.7rem">Aucun compte gérant ajouté.</p>'
      }
    </section>
  </div>`;
}

function afficherTableauBordDirection() {
  const days = [...Array(7)].map((_, i) => dateDuJour(i - 6));
  const paidInvoices = donneesRestaurant.fac.filter(
    (invoice) => invoice.st === "payée",
  );
  const revenueByDay = days.map((date) =>
    paidInvoices
      .filter((invoice) => invoice.date === date)
      .reduce((sum, invoice) => sum + invoice.ttc, 0),
  );
  const orders = donneesRestaurant.cmd
    .filter((order) => order.date === dateDirection)
    .sort((a, b) => a.id - b.id);
  const reservations = donneesRestaurant.res
    .filter((reservation) => reservation.date === dateDirection)
    .sort((a, b) => a.h.localeCompare(b.h));
  const revenue = paidInvoices
    .filter((invoice) => invoice.date === dateDirection)
    .reduce((sum, invoice) => sum + invoice.ttc, 0);
  const averageRating =
    donneesRestaurant.avis.reduce((sum, review) => sum + review.note, 0) /
    (donneesRestaurant.avis.length || 1);
  const detailTitle = {
    orders: `Commandes du ${dateDirection}`,
    reservations: `Réservations du ${dateDirection}`,
    reviews: "Avis clients",
  }[detailDirection];
  const detailContent =
    detailDirection === "orders"
      ? orders.length
        ? `<div class="table-scroll"><table><thead><tr><th>Commande</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead><tbody>${orders.map((order) => `<tr><td>#${order.id}</td><td>${nomClient(order.cli)}</td><td>${lignesCommande(order)}</td><td>${formaterMontant(totalCommande(order))}</td><td>${afficherBadge(LIBELLES_STATUTS[order.st] || order.st)}</td></tr>`).join("")}</tbody></table></div>`
        : '<p class="mu empty-state">Aucune commande pour cette journée.</p>'
      : detailDirection === "reservations"
        ? reservations.length
          ? `<div class="table-scroll"><table><thead><tr><th>Heure</th><th>Client</th><th>Table</th><th>Convives</th><th>Statut</th></tr></thead><tbody>${reservations.map((reservation) => `<tr><td>${reservation.h}</td><td>${nomClient(reservation.cli)}</td><td>${reservation.tab}</td><td>${reservation.n}</td><td>${afficherBadge(reservation.st)}</td></tr>`).join("")}</tbody></table></div>`
          : '<p class="mu empty-state">Aucune réservation pour cette journée.</p>'
        : detailDirection === "reviews"
          ? donneesRestaurant.avis.length
            ? `<div class="review-list">${donneesRestaurant.avis
                .slice()
                .reverse()
                .map(
                  (review) =>
                    `<article class="director-review"><div><span class="ac">${afficherEtoiles(review.note)}</span><small class="mu">${nomClient(review.cli)}${review.cmd ? ` · commande #${review.cmd}` : ""}</small><p>${echapperHtml(review.txt)}</p></div><button class="danger" data-a="supprimerAvis" data-id="${review.id}">Supprimer</button></article>`,
                )
                .join("")}</div>`
            : '<p class="mu empty-state">Aucun avis publié.</p>'
          : "";

  return `${detailDirection ? `<div class="modal-backdrop" role="presentation"><section class="revenue-dialog pn director-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="director-detail-title"><button class="dialog-close" data-a="fermerDetailsDirection" aria-label="Fermer">×</button><small class="eyebrow">DÉTAIL DU PILOTAGE</small><h2 id="director-detail-title">${detailTitle}</h2>${detailContent}</section></div>` : ""}<section class="director-heading"><div><span class="eyebrow">HIB · ANALYSE DE SERVICE</span><h2>Pilotage quotidien</h2><p class="mu">Activité, réservations et expérience client.</p></div><div><label for="director-date">Journée observée</label><input id="director-date" type="date" value="${dateDirection}" data-a="modifierDateDirection"></div></section>
<div class="g g4 director-metrics"><article class="pn director-metric"><small class="mu">Chiffre d’affaires</small><strong>${formaterMontant(revenue)}</strong><small class="mu">${dateDirection}</small></article><button class="pn director-metric" data-a="afficherDetailsDirection" data-kind="orders" aria-label="Voir les détails des commandes"><small class="mu">Commandes du jour</small><strong>${orders.length}</strong><small class="mu">Cliquer pour voir le détail</small></button><button class="pn director-metric" data-a="afficherDetailsDirection" data-kind="reservations" aria-label="Voir les détails des réservations"><small class="mu">Réservations</small><strong>${reservations.filter((item) => item.st !== "annulée").length}</strong><small class="mu">Cliquer pour voir le détail</small></button><button class="pn director-metric" data-a="afficherDetailsDirection" data-kind="reviews" aria-label="Voir et gérer les avis"><small class="mu">Note moyenne</small><strong>${averageRating.toFixed(1)}<small>/5</small></strong><small class="mu">${donneesRestaurant.avis.length} avis · voir et gérer</small></button></div>
<section class="pn director-revenue-panel"><div class="row sp"><h3>Chiffre d’affaires · 7 jours</h3><small class="mu">TTC</small></div>${creerGraphiqueLigne(
    revenueByDay,
    days.map((date) => date.slice(5)),
  )}</section>
`;
}

function afficherGestionFournisseurs() {
  const suppliers = donneesRestaurant.four || [];

  return `<div class="director-heading"><div><span class="eyebrow">ACHATS & APPROVISIONNEMENT</span><h2>Fournisseurs</h2><p class="mu">Associez chaque fournisseur aux matières qu’il peut livrer.</p></div><span class="tg">${suppliers.length} fournisseur${suppliers.length > 1 ? "s" : ""}</span></div><div class="g g2 supplier-layout"><section class="pn"><h3>Ajouter un fournisseur</h3><label for="supplier-name">Nom de l’entreprise</label><input id="supplier-name" maxlength="120" autocomplete="organization"><label for="supplier-email">E-mail</label><input id="supplier-email" type="email" maxlength="150" autocomplete="email"><label for="supplier-phone">Téléphone</label><input id="supplier-phone" type="tel" maxlength="30"><label for="supplier-materials">Matières fournies</label><select id="supplier-materials" multiple size="${Math.min(donneesRestaurant.ing.length, 6)}">${donneesRestaurant.ing.map((ingredient) => `<option value="${ingredient.id}">${echapperHtml(ingredient.nom)} · ${echapperHtml(ingredient.unite)}</option>`).join("")}</select><small class="mu">Maintenez Ctrl (ou ⌘) pour sélectionner plusieurs matières.</small><button class="f" data-a="ajouterFournisseur" style="display:block;margin-top:1rem">Enregistrer le fournisseur</button><div style="border-top:1px solid var(--ln);margin-top:1.2rem;padding-top:1rem"><h3>Ajouter un ingrédient</h3><label for="new-ingredient-name">Nom</label><input id="new-ingredient-name" maxlength="100"><label for="new-ingredient-unit">Unité</label><input id="new-ingredient-unit" maxlength="20" placeholder="kg, L, pièce…"><label for="new-ingredient-stock">Stock actuel</label><input id="new-ingredient-stock" type="number" min="0" step="0.01" value="0"><label for="new-ingredient-threshold">Seuil minimum</label><input id="new-ingredient-threshold" type="number" min="0.01" step="0.01" value="1"><label for="new-ingredient-expiry">Date de péremption</label><input id="new-ingredient-expiry" type="date" min="${dateDuJour()}" value="${dateDuJour(10)}"><label for="new-ingredient-supplier">Fournisseur (facultatif)</label><select id="new-ingredient-supplier"><option value="">Aucun fournisseur</option>${suppliers.map((supplier) => `<option value="${supplier.id}">${echapperHtml(supplier.nom)}</option>`).join("")}</select><button class="f" data-a="ajouterIngredient" style="display:block;margin-top:1rem">Ajouter l’ingrédient</button></div></section><section class="supplier-cards">${
    suppliers.length
      ? suppliers
          .map(
            (supplier) =>
              `<article class="pn supplier-card"><div class="row sp"><h3>${echapperHtml(supplier.nom)}</h3><span class="tg">${supplier.ingredients?.length || 0} matières</span></div><p class="mu">${echapperHtml(supplier.email || "E-mail non renseigné")} · ${echapperHtml(supplier.telephone || "Téléphone non renseigné")}</p><div class="supplier-tags">${
                (supplier.ingredients || [])
                  .map((id) =>
                    donneesRestaurant.ing.find(
                      (ingredient) => ingredient.id === id,
                    ),
                  )
                  .filter(Boolean)
                  .map(
                    (ingredient) =>
                      `<span class="tg">${echapperHtml(ingredient.nom)}</span>`,
                  )
                  .join("") ||
                '<small class="mu">Aucune matière associée</small>'
              }</div><button class="danger supplier-delete" data-a="supprimerFournisseur" data-id="${supplier.id}">Supprimer le fournisseur</button></article>`,
          )
          .join("")
      : '<p class="mu empty-state">Aucun fournisseur enregistré.</p>'
  }</section></div>`;
}

function afficherGestionPersonnel() {
  const activeEmployees = donneesRestaurant.emp.filter(
    (employee) => employee.archived !== true,
  );

  return `<section class="director-heading"><div><span class="eyebrow">ÉQUIPE & ORGANISATION</span><h2>Personnel</h2><p class="mu">Modifiez les informations de l’équipe ou désactivez un profil.</p></div><strong class="staff-payroll">Masse salariale active · ${formaterMontant(activeEmployees.reduce((sum, employee) => sum + employee.sal, 0))}</strong></section><div class="g g2"><section class="pn table-scroll"><h3>Équipe (${activeEmployees.length} actifs)</h3><table><thead><tr><th>Prénom</th><th>Nom</th><th>Poste</th><th>Salaire</th><th>État</th><th>Action</th></tr></thead><tbody>${donneesRestaurant.emp
    .map((employee) => {
      const disabled = employee.archived === true ? "disabled" : "";
      return `<tr class="${disabled ? "archived-row" : ""}"><td><input aria-label="Prénom de ${echapperHtml(employee.prenom)}" value="${echapperHtml(employee.prenom)}" maxlength="100" data-a="modifierChampEmploye" data-id="${employee.id}" data-field="prenom" ${disabled}></td><td><input aria-label="Nom de ${echapperHtml(employee.nom)}" value="${echapperHtml(employee.nom)}" maxlength="100" data-a="modifierChampEmploye" data-id="${employee.id}" data-field="nom" ${disabled}></td><td><select aria-label="Poste de ${echapperHtml(employee.prenom)}" data-a="modifierChampEmploye" data-id="${employee.id}" data-field="poste" ${disabled}>${[
        "Serveur",
        "Cuisinier",
        "Caissier",
        "Gérant",
        "Directeur",
        employee.poste,
      ]
        .filter((poste, index, list) => list.indexOf(poste) === index)
        .map(
          (poste) =>
            `<option ${poste === employee.poste ? "selected" : ""}>${echapperHtml(poste)}</option>`,
        )
        .join(
          "",
        )}</select></td><td><input aria-label="Salaire de ${echapperHtml(employee.prenom)}" type="number" min="0" value="${employee.sal}" data-a="modifierChampEmploye" data-id="${employee.id}" data-field="sal" ${disabled}></td><td>${employee.archived ? "Désactivé" : "Actif"}</td><td><button class="${employee.archived ? "" : "danger"}" data-a="${employee.archived ? "reactiverEmploye" : "desactiverEmploye"}" data-id="${employee.id}">${employee.archived ? "Réactiver" : "Supprimer"}</button></td></tr>`;
    })
    .join(
      "",
    )}</tbody></table></section><section class="pn"><h3>Ajouter un membre</h3><label for="ep">Prénom</label><input id="ep" maxlength="100"><label for="en">Nom</label><input id="en" maxlength="100"><label for="eo">Poste</label><select id="eo"><option>Serveur</option><option>Cuisinier</option><option>Caissier</option><option>Gérant</option></select><label for="es">Salaire mensuel (MAD)</label><input id="es" type="number" min="0" value="6000"><button class="f" data-a="ajouterEmploye" style="margin-top:1rem">Ajouter à l’équipe</button></section></div>`;
}

function afficherCommandesDirection() {
  const month = dateDuJour().slice(0, 7);
  const monthOrders = donneesRestaurant.cmd.filter((order) =>
    String(order.date).startsWith(month),
  );
  const paidInvoices = donneesRestaurant.fac.filter(
    (invoice) => invoice.st === "payée",
  );
  const monthRevenue = paidInvoices
    .filter((invoice) => String(invoice.date).startsWith(month))
    .reduce((sum, invoice) => sum + invoice.ttc, 0);
  const totalRevenue = paidInvoices.reduce(
    (sum, invoice) => sum + invoice.ttc,
    0,
  );
  const dayOrders = donneesRestaurant.cmd
    .filter(
      (order) => String(order.date).slice(0, 10) === dateCommandesSelectionnee,
    )
    .sort((a, b) => a.id - b.id);
  const statuses = ["attente", "prep", "prete", "servie", "payee"];
  const historyOrders = donneesRestaurant.cmd
    .filter(
      (order) =>
        !dateHistoriqueCommandes ||
        String(order.date).slice(0, 10) === dateHistoriqueCommandes,
    )
    .sort((a, b) =>
      `${b.date}-${String(b.id).padStart(8, "0")}`.localeCompare(
        `${a.date}-${String(a.id).padStart(8, "0")}`,
      ),
    );
  const [year, monthNumber] = moisCalendrierCommandes.split("-").map(Number);
  const firstDayOffset =
    (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const ordersByDate = new Map();
  for (const order of donneesRestaurant.cmd) {
    const date = String(order.date).slice(0, 10);
    ordersByDate.set(date, (ordersByDate.get(date) || 0) + 1);
  }
  const monthTitle = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
  const formattedMonth =
    monthTitle.charAt(0).toLocaleUpperCase("fr-FR") + monthTitle.slice(1);
  const formaterDateAffichage = (date) =>
    new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  const calendarDays = [
    ...Array.from(
      { length: firstDayOffset },
      () => '<span aria-hidden="true"></span>',
    ),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const date = `${moisCalendrierCommandes}-${String(day).padStart(2, "0")}`;
      const count = ordersByDate.get(date) || 0;
      const classes = [
        "director-calendar-day",
        count ? "has-orders" : "",
        date === dateCommandesSelectionnee ? "selected" : "",
        date === dateDuJour() ? "is-today" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<button type="button" class="${classes}" data-a="selectionnerJourCalendrier" data-date="${date}" aria-pressed="${date === dateCommandesSelectionnee}" aria-label="${formaterDateAffichage(date)} · ${count} commande${count === 1 ? "" : "s"}">${day}${count ? '<i aria-hidden="true"></i>' : ""}</button>`;
    }),
  ].join("");

  const creerCarteCommande = (order) =>
    `<article class="director-order-card"><div class="row sp"><div><small class="eyebrow">COMMANDE #${order.id}</small><h4>${nomClient(order.cli)}</h4></div>${afficherBadge(LIBELLES_STATUTS[order.st] || order.st)}</div><p class="director-order-location">${order.adr ? "Livraison" : `Table ${echapperHtml(order.tab ?? "—")}`}</p><p class="director-order-items">${lignesCommande(order)}</p><div class="row sp director-order-total"><span>Total</span><strong>${formaterMontant(totalCommande(order))}</strong></div></article>`;

  return `<section class="director-heading"><div><span class="eyebrow">SUIVI DES COMMANDES</span><h2>Commandes</h2><p class="mu">Vue d’ensemble, activité du jour et historique.</p></div></section><div class="g g4 director-metrics director-orders-metrics"><article class="pn director-metric"><small class="mu">Commandes totales</small><strong>${donneesRestaurant.cmd.length}</strong><small class="mu">Depuis le début</small></article><article class="pn director-metric"><small class="mu">Commandes ce mois</small><strong>${monthOrders.length}</strong><small class="mu">Mois en cours</small></article><article class="pn director-metric"><small class="mu">Chiffre d’affaires du mois</small><strong>${formaterMontant(monthRevenue)}</strong><small class="mu">Factures payées · TTC</small></article><article class="pn director-metric"><small class="mu">Chiffre d’affaires total</small><strong>${formaterMontant(totalRevenue)}</strong><small class="mu">Factures payées · TTC</small></article></div><section class="pn director-day-orders"><div class="row sp director-day-heading"><div><span class="eyebrow">SERVICE</span><h3>Commandes du ${formaterDateAffichage(dateCommandesSelectionnee)}</h3><p class="mu">${dayOrders.length} commande${dayOrders.length === 1 ? "" : "s"} · ${formaterMontant(dayOrders.reduce((sum, order) => sum + totalCommande(order), 0))}</p></div><div><label for="director-orders-date">Choisir une journée</label><input id="director-orders-date" type="date" value="${dateCommandesSelectionnee}" data-a="modifierDateCommandesDirection"></div></div><div class="status-summary">${statuses.map((status) => `<span>${LIBELLES_STATUTS[status]} <b>${dayOrders.filter((order) => order.st === status).length}</b></span>`).join("")}</div>${dayOrders.length ? `<div class="director-order-cards">${dayOrders.map(creerCarteCommande).join("")}</div>` : '<p class="mu empty-state">Aucune commande pour cette journée.</p>'}</section><div class="director-orders-layout"><aside class="pn director-orders-calendar"><div class="row sp director-calendar-heading"><button type="button" data-a="changerMoisCalendrierCommandes" data-step="-1" aria-label="Mois précédent">‹</button><h3>${formattedMonth}</h3><button type="button" data-a="changerMoisCalendrierCommandes" data-step="1" aria-label="Mois suivant">›</button></div><div class="director-calendar-weekdays">${["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((day) => `<span>${day}</span>`).join("")}</div><div class="director-calendar-days">${calendarDays}</div><p class="director-calendar-legend"><i></i>Jour avec commande</p></aside><section class="pn director-order-history"><div class="row sp director-history-heading"><div><span class="eyebrow">ARCHIVES</span><h3>${dateHistoriqueCommandes ? `Commandes du ${formaterDateAffichage(dateHistoriqueCommandes)}` : "Toutes les commandes"}</h3><p class="mu">${historyOrders.length} commande${historyOrders.length === 1 ? "" : "s"}</p></div>${dateHistoriqueCommandes ? '<button type="button" data-a="afficherToutesCommandesDirection">Tout afficher</button>' : ""}</div>${historyOrders.length ? `<div class="table-scroll"><table><thead><tr><th>Date</th><th>N°</th><th>Client</th><th>Service</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead><tbody>${historyOrders.map((order) => `<tr><td>${String(order.date).slice(0, 10)}</td><td>#${order.id}</td><td>${nomClient(order.cli)}</td><td>${order.adr ? "Livraison" : `Table ${echapperHtml(order.tab ?? "—")}`}</td><td>${lignesCommande(order)}</td><td>${formaterMontant(totalCommande(order))}</td><td>${afficherBadge(LIBELLES_STATUTS[order.st] || order.st)}</td></tr>`).join("")}</tbody></table></div>` : '<p class="mu empty-state">Aucune commande pour cette sélection.</p>'}</section></div>`;
}

function afficherReservationsDirection() {
  const reservations = donneesRestaurant.res
    .filter((reservation) => reservation.date === dateDirection)
    .sort((a, b) => a.h.localeCompare(b.h));

  return `<section class="director-heading"><div><span class="eyebrow">PLANIFICATION DU SERVICE</span><h2>Réservations du jour</h2><p class="mu">Demandes de réservation et occupation des tables.</p></div><div><label for="director-reservations-date">Journée observée</label><input id="director-reservations-date" type="date" value="${dateDirection}" data-a="modifierDateDirection"></div></section><section class="pn table-scroll"><table><thead><tr><th>Heure</th><th>Client</th><th>Table</th><th>Convives</th><th>Statut</th></tr></thead><tbody>${reservations.map((reservation) => `<tr><td>${reservation.h}</td><td>${nomClient(reservation.cli)}</td><td>${reservation.tab}</td><td>${reservation.n}</td><td>${afficherBadge(reservation.st)}</td></tr>`).join("")}</tbody></table>${reservations.length ? "" : '<p class="mu empty-state">Aucune réservation pour cette journée.</p>'}</section>`;
}

function afficherAvisDirection() {
  const reviews = donneesRestaurant.avis.slice().reverse();

  return `<section class="director-heading"><div><span class="eyebrow">EXPÉRIENCE CLIENT</span><h2>Avis clients</h2><p class="mu">Consultez et modérez les retours des clients.</p></div><span class="tg">${reviews.length} avis</span></section><section class="pn review-list">${reviews.length ? reviews.map((review) => `<article class="director-review"><div><span class="ac">${afficherEtoiles(review.note)}</span><small class="mu">${nomClient(review.cli)}${review.cmd ? ` · commande #${review.cmd}` : ""}</small><p>${echapperHtml(review.txt)}</p></div><button class="danger" data-a="supprimerAvis" data-id="${review.id}">Supprimer l’avis</button></article>`).join("") : '<p class="mu empty-state">Aucun avis publié.</p>'}</section>`;
}

function afficherGestionCarte() {
  return `<section class="director-heading"><div><span class="eyebrow">CARTE & MENUS</span><h2>Gestion de la carte</h2><p class="mu">Modifiez un plat ou retirez-le de la carte client.</p></div><span class="tg">${donneesRestaurant.plats.filter((dish) => !dish.archive).length} plats actifs</span></section><section class="pn table-scroll"><table class="dish-editor"><thead><tr><th>Plat</th><th>Catégorie</th><th>Prix (MAD)</th><th>État</th><th>Action</th></tr></thead><tbody>${donneesRestaurant.plats.map((dish) => `<tr class="${dish.archive ? "archived-row" : ""}"><td><input aria-label="Nom du plat ${dish.id}" value="${echapperHtml(dish.nom)}" maxlength="120" data-a="modifierChampPlat" data-id="${dish.id}" data-field="nom"><input aria-label="Description du plat ${dish.id}" value="${echapperHtml(dish.desc)}" maxlength="250" data-a="modifierChampPlat" data-id="${dish.id}" data-field="desc"></td><td><select aria-label="Catégorie du plat ${dish.id}" data-a="modifierChampPlat" data-id="${dish.id}" data-field="cat">${donneesRestaurant.cats.map(([id, name]) => `<option value="${id}" ${id === dish.cat ? "selected" : ""}>${echapperHtml(name)}</option>`).join("")}</select></td><td><input aria-label="Prix du plat ${dish.id}" type="number" min="0.01" step="0.01" value="${dish.prix}" data-a="modifierChampPlat" data-id="${dish.id}" data-field="prix"></td><td>${dish.archive ? '<span class="tg ko">Retiré</span>' : dish.dispo ? '<span class="tg ok">Disponible</span>' : '<span class="tg wa">Indisponible</span>'}</td><td><button class="${dish.archive ? "" : "danger"}" data-a="${dish.archive ? "restaurerPlat" : "retirerPlat"}" data-id="${dish.id}">${dish.archive ? "Réintégrer" : "Retirer"}</button></td></tr>`).join("")}</tbody></table></section><section class="pn menu-prices"><h3>Prix des menus</h3><table><tbody>${donneesRestaurant.menus.map((menu) => `<tr><td>${echapperHtml(menu.nom)}</td><td><input aria-label="Prix du menu ${echapperHtml(menu.nom)}" type="number" min="0.01" step="0.01" value="${menu.prix}" data-a="modifierPrixMenu" data-p="${menu.id}"></td></tr>`).join("")}</tbody></table></section><section class="pn new-dish-form"><h3>Ajouter un plat</h3><div class="new-dish-fields"><div><label for="pn">Nom</label><input id="pn" maxlength="120"></div><div><label for="pd">Description</label><input id="pd" maxlength="250"></div><div><label for="pc">Catégorie</label><select id="pc">${donneesRestaurant.cats.map(([id, name]) => `<option value="${id}">${echapperHtml(name)}</option>`).join("")}</select></div><div><label for="pp">Prix (MAD)</label><input id="pp" type="number" min="0.01" step="0.01" value="100"></div></div><button class="f" data-a="ajouterPlat" style="margin-top:1rem">Ajouter à la carte</button></section>`;
}

function afficherEspaceDirection() {
  const nav = [
    ["pil", "Pilotage"],
    ["commandes", "Commandes"],
    ["reservations", "Réservations"],
    ["avis", "Avis clients"],
    ["per", "Personnel"],
    ["carte", "Carte et menus"],
    ["fournisseurs", "Fournisseurs"],
    ["comptes", "Comptes gérants"],
  ];
  let m = "";
  if (pageActive == "pil") m = afficherTableauBordDirection();
  if (pageActive == "commandes") m = afficherCommandesDirection();
  if (pageActive == "reservations") m = afficherReservationsDirection();
  if (pageActive == "avis") m = afficherAvisDirection();
  if (pageActive == "per") m = afficherGestionPersonnel();
  if (pageActive == "carte") m = afficherGestionCarte();
  if (pageActive == "comptes") m = afficherComptesGerants();
  if (pageActive == "fournisseurs") m = afficherGestionFournisseurs();
  return `<header class="hd-d"><h2 class="brand-lockup"><img class="brand-logo" src="hib-logo.svg" alt="Logo HIB"><span>HIB · Direction</span></h2><nav class="row">${nav.map(([k, l]) => `<button class="${pageActive == k ? "f" : ""}" data-a="naviguer" data-v="${k}">${l}</button>`).join("")}</nav><span class="row"><small class="mu">${echapperHtml(utilisateurActif.name)}</small><button data-a="deconnecter">Quitter</button></span></header><main class="wrap">${m}</main>`;
}
