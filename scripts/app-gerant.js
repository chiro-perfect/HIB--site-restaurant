// Écrans de gestion du gérant.
/* ---------- ESPACE GERANT ---------- */
function etatTable(t) {
  const o = donneesRestaurant.cmd.find((c) => c.tab == t.id && c.st != "payee");
  if (o) return "occ";
  return donneesRestaurant.res.some(
    (r) => r.tab == t.id && r.date == dateDuJour() && r.st != "annulée",
  )
    ? "res"
    : "libre";
}
function afficherEspaceGerant() {
  const nav = [
    ["pil", "Tableau de bord"],
    ["cmd", "Commandes"],
    ["res", "Réservations"],
    ["stock", "Stock"],
    ["fac", "Facturation"],
    ["carte", "Carte"],
    ["appro", "Approvisionnement"],
  ];
  let m = "";
  if (pageActive == "pil") m = afficherTableauBordGerant();
  if (pageActive == "cmd")
    m = `<h2>Flux cuisine</h2><div class="kb" style="margin-top:1rem">${[
      "attente",
      "prep",
      "prete",
      "servie",
    ]
      .map(
        (s) =>
          `<div><b>${LIBELLES_STATUTS[s]}</b>${donneesRestaurant.cmd
            .filter((c) => c.st == s)
            .map(
              (c) =>
                `<div class="kc"><b>n°${c.id}</b> · ${c.adr ? "Livraison" : "Table " + c.tab}<br><small>${lignesCommande(c)}</small><div class="row sp" style="margin-top:.4rem"><small>${formaterMontant(totalCommande(c))}</small>${s == "servie" ? (factureAssociee(c.id) ? "" : `<button data-a="creerFactureCommande" data-c="${c.id}">Facturer</button>`) : `<button class="f" data-a="avancerCommandeCuisine" data-c="${c.id}">Suivant</button>`}</div></div>`,
            )
            .join("")}</div>`,
      )
      .join("")}</div>`;
  if (pageActive == "res") {
    const dayReservations = donneesRestaurant.res
      .filter(
        (reservation) =>
          reservation.date === dateReservationsGerant &&
          reservation.st !== "annulée",
      )
      .sort((a, b) => a.h.localeCompare(b.h));
    m = `<div class="row sp"><div><h2>Réservations du jour</h2><p class="mu">Planning par créneau et état des tables.</p></div><div><label for="manager-res-date">Choisir une journée</label><input id="manager-res-date" type="date" value="${dateReservationsGerant}" data-a="modifierDateReservationsGerant"></div></div><div class="day-calendar">${HEURES_RESERVATION.map(
      (hour) => {
        const entries = dayReservations.filter(
          (reservation) => reservation.h === hour,
        );
        return `<section class="calendar-slot"><h3>${hour}</h3><div>${
          entries.length
            ? entries
                .map(
                  (reservation) =>
                    `<article class="calendar-booking"><div><b>${nomClient(reservation.cli)}</b><small>Table ${reservation.tab} · ${reservation.n} convives</small></div><div class="row">${afficherBadge(reservation.st)}${reservation.st === "en attente" ? `<button data-a="modifierStatutReservation" data-r="${reservation.id}" data-s="confirmée">Confirmer</button>` : ""}<button data-a="modifierStatutReservation" data-r="${reservation.id}" data-s="annulée">Annuler</button></div></article>`,
                )
                .join("")
            : '<p class="mu">Aucune réservation</p>'
        }</div></section>`;
      },
    ).join("")}</div>`;
  }
  if (pageActive == "stock")
    m = `<h2>Stock d’ingrédients</h2><p class="mu">Ingrédients disponibles et non périmés. Les produits périmés sont signalés au gérant dans les demandes d’approvisionnement.</p><div class="pn" style="margin-top:1rem"><table><tr><th>Ingrédient</th><th>Niveau</th><th>Stock</th><th>Péremption</th><th>Action</th></tr>${
      donneesRestaurant.ing
        .filter(
          (ingredient) => ingredient.stock > 0 && !ingredientPerime(ingredient),
        )
        .map((i) => {
          const p = Math.min(100, (i.stock / (i.seuil * 3)) * 100),
            lo = i.stock <= i.seuil,
            perime = ingredientPerime(i),
            daysUntilExpiry = joursAvantPeremption(i),
            soon = daysUntilExpiry <= 10;
          const requestExists = donneesRestaurant.stockRequests.some(
            (request) =>
              request.ingredientId === i.id && request.status === "en attente",
          );
          return `<tr><td>${echapperHtml(i.nom)}${i.restockedAt === dateDuJour() ? ' <span class="tg ok">Nouveau stock</span>' : ""}</td><td style="width:28%"><div class="pg"><i style="width:${p}%;background:${lo || perime ? "var(--ko)" : "var(--ok)"}"></i></div></td><td>${+i.stock.toFixed(2)} ${echapperHtml(i.unite)} <small class="mu">(seuil ${i.seuil})</small></td><td class="${perime || soon ? "ko" : ""}">${echapperHtml(i.per)}${perime ? " · Périmé" : ` · expire dans ${daysUntilExpiry} j`}</td><td>${lo || soon ? (requestExists ? '<span class="tg wa">Demande envoyée</span>' : `<button class="f" data-a="demanderReapprovisionnement" data-i="${i.id}">Demander au gérant</button>`) : '<span class="tg ok">Disponible</span>'}</td></tr>`;
        })
        .join("") ||
      '<tr><td colspan="5" class="mu">Aucun ingrédient disponible et non périmé.</td></tr>'
    }</table></div>`;
  if (pageActive == "appro")
    m = `<div class="g g2"><div class="pn"><h2>Demandes d’approvisionnement</h2>${
      donneesRestaurant.stockRequests.length
        ? donneesRestaurant.stockRequests
            .slice()
            .reverse()
            .map((request) => {
              const ingredient = donneesRestaurant.ing.find(
                (item) => item.id === request.ingredientId,
              );
              if (!ingredient) return "";
              return `<div class="row sp" style="padding:.55rem 0;border-bottom:1px solid var(--ln)"><div><b>${echapperHtml(ingredient.nom)}</b><small class="mu" style="display:block">${Math.max(0, request.quantity - (request.receivedQuantity || 0))} ${echapperHtml(ingredient.unite)} à recevoir · demande du ${request.date}</small></div>${afficherBadge(request.status === "en attente" ? "attente" : "confirmée")}</div>`;
            })
            .join("")
        : '<p class="mu">Aucune demande du stock.</p>'
    }</div><div class="pn"><h2>Nouvelle commande fournisseur</h2><label>Fournisseur</label><select id="fo" data-a="filtrerMatieresFournisseur">${donneesRestaurant.four.map((f) => `<option value="${f.id}" ${Number(fournisseurActif ?? donneesRestaurant.four[0]?.id) === f.id ? "selected" : ""}>${echapperHtml(f.nom)}</option>`).join("")}</select><label>Matière fournie</label><select id="fi">${donneesRestaurant.ing
      .filter((ingredient) =>
        donneesRestaurant.four
          .find(
            (supplier) =>
              supplier.id ===
              Number(fournisseurActif ?? donneesRestaurant.four[0]?.id),
          )
          ?.ingredients?.includes(ingredient.id),
      )
      .map(
        (ingredient) =>
          `<option value="${ingredient.id}">${echapperHtml(ingredient.nom)}</option>`,
      )
      .join(
        "",
      )}</select><label>Quantité</label><input id="fq" type="number" min="1" value="10"><label>Prix unitaire (MAD)</label><input id="fp" type="number" min="0.01" step="0.01" value="100"><button class="f" data-a="creerCommandeFournisseur" style="margin-top:1rem" ${donneesRestaurant.four.length && donneesRestaurant.ing.some((ingredient) => donneesRestaurant.four.find((supplier) => supplier.id === Number(fournisseurActif ?? donneesRestaurant.four[0]?.id))?.ingredients?.includes(ingredient.id)) ? "" : "disabled"}>Passer la commande</button></div><div class="pn"><h2>Historique</h2>${
      donneesRestaurant.appro.length
        ? `<div class="table-scroll"><table>${donneesRestaurant.appro
            .slice()
            .reverse()
            .map(
              (a) =>
                `<tr><td>${echapperHtml(a.date)}</td><td>${echapperHtml(donneesRestaurant.four.find((f) => f.id == a.f)?.nom || a.fNom || "Fournisseur supprimé")}</td><td>${a.l.map(([i, q]) => q + "× " + echapperHtml(donneesRestaurant.ing.find((x) => x.id == i)?.nom || "Ingrédient supprimé")).join(", ")}</td><td>${formaterMontant(a.l.reduce((s, [i, q, p]) => s + q * p, 0))}</td><td>${a.st == "livrée" ? afficherBadge("livrée") + ' <small class="mu">' + echapperHtml(a.dl) + "</small>" : `<button class="f" data-a="receptionnerLivraison" data-i="${a.id}">Réceptionner</button>`}</td></tr>`,
            )
            .join("")}</table></div>`
        : '<p class="mu">Aucun achat enregistré.</p>'
    }</div></div>`;
  if (pageActive == "fac")
    m = `<h2>Facturation et encaissement</h2><div class="pn" style="margin-top:1rem"><table><tr><th>N°</th><th>Commande</th><th>HT</th><th>TVA 10 %</th><th>TTC</th><th>Statut</th><th></th></tr>${donneesRestaurant.fac
      .slice()
      .reverse()
      .map(
        (f) =>
          `<tr><td>${f.id}</td><td>${f.cmd}</td><td>${formaterMontant(f.ht)}</td><td>${formaterMontant(f.ttc - f.ht)}</td><td><b>${formaterMontant(f.ttc)}</b></td><td>${afficherBadge(f.st == "payée" ? "payée · " + f.mode : "impayée")}</td><td>${f.st == "payée" ? "" : `<select id="m${f.id}" style="width:auto"><option>Espèces</option><option>Carte bancaire</option></select> <button class="f" data-a="encaisserFacture" data-f="${f.id}">Encaisser</button>`}</td></tr>`,
      )
      .join("")}</table></div>`;
  if (pageActive == "carte")
    m = `<h2>Disponibilité de la carte</h2><div class="pn" style="margin-top:1rem"><table>${donneesRestaurant.plats
      .map(
        (p) =>
          `<tr><td>${echapperHtml(p.nom)}</td><td>${formaterMontant(p.prix)}</td><td>${afficherBadge(
            p.dispo ? "servie" : "annulée",
          )
            .replace("servie", "Disponible")
            .replace(
              "annulée",
              "Épuisé",
            )}</td><td><button data-a="basculerDisponibilitePlat" data-p="${p.id}">Basculer</button></td></tr>`,
      )
      .join("")}</table></div>`;
  return `<div class="sh"><aside class="sd"><h2 class="brand-lockup"><img class="brand-logo" src="hib-logo.svg" alt="Logo HIB"><span>HIB<br><small style="font:300 .8rem var(--f);opacity:.7">Espace gérant · ${echapperHtml(utilisateurActif.name)}</small></span></h2><nav class="nv">${nav.map(([k, l]) => `<a class="${pageActive == k ? "on" : ""}" data-a="naviguer" data-v="${k}">${l}</a>`).join("")}</nav><button data-a="deconnecter">Quitter</button></aside><main class="wrap" style="width:100%">${m}</main></div>`;
}
function creerGraphiqueLigne(v, lb) {
  const W = 520,
    H = 190,
    m = 24,
    mx = Math.max(...v, 1),
    px = (i) => m + (i * (W - 2 * m)) / (v.length - 1),
    py = (y) => H - m - (y / mx) * (H - 2 * m),
    pts = v.map((y, i) => [px(i), py(y)]),
    d = "M" + pts.map((p) => p.join(",")).join("L");
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d6b57" stop-opacity=".35"/><stop offset="1" stop-color="#1d6b57" stop-opacity="0"/></linearGradient></defs><path d="${d}L${px(v.length - 1)},${H - m}L${m},${H - m}Z" fill="url(#gr)" style="animation:fi .8s 1s both"/><path d="${d}" fill="none" stroke="#1d6b57" stroke-width="3" pathLength="1" stroke-dasharray="1" style="animation:dr 1.6s ease both"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="#1d6b57" stroke-width="2" style="animation:fi .3s ${0.9 + i * 0.1}s both"><title>${lb[i]} : ${formaterMontant(v[i])}</title></circle><text x="${p[0]}" y="${H - 6}" font-size="11" text-anchor="middle" fill="#66756f">${lb[i]}</text>`).join("")}</svg>`;
}
function creerGraphiqueAnneau(a) {
  const T = a.reduce((s, x) => s + x[1], 0) || 1,
    C = ["#1d6b57", "#d49a3a", "#c4554b", "#4a7fb5"];
  let o = 0;
  return `<div class="row" style="gap:1.2rem"><svg viewBox="0 0 120 120" width="140" style="transform:rotate(-90deg)">${a
    .map((x, i) => {
      const f = x[1] / T,
        s = `<circle cx="60" cy="60" r="44" fill="none" stroke="${C[i % 4]}" stroke-width="18" pathLength="100" stroke-dasharray="${f * 100} 100" stroke-dashoffset="${-o}" style="animation:dn 1.1s ${i * 0.2}s both"><title>${x[0]}</title></circle>`;
      o += f * 100;
      return s;
    })
    .join(
      "",
    )}</svg><div>${a.map((x, i) => `<div><span style="color:${C[i % 4]}">●</span> ${x[0]} <b>${Math.round((x[1] / T) * 100)} %</b></div>`).join("")}</div></div>`;
}
function afficherTableauBordGerant() {
  const pd = donneesRestaurant.fac.filter((f) => f.st == "payée"),
    days = [...Array(7)].map((_, i) => dateDuJour(i - 6)),
    dv = days.map((d) =>
      pd.filter((f) => f.date == d).reduce((s, f) => s + f.ttc, 0),
    ),
    open = donneesRestaurant.cmd.filter((c) => c.st != "payee").length,
    occ = donneesRestaurant.tables.filter(
      (t) => etatTable(t) != "libre",
    ).length,
    low = donneesRestaurant.ing.filter((i) => i.stock <= i.seuil),
    imp = donneesRestaurant.fac
      .filter((f) => f.st != "payée")
      .reduce((s, f) => s + f.ttc, 0),
    cat = {},
    md = {},
    cnt = {};
  donneesRestaurant.cmd.forEach((c) =>
    c.l.forEach(([k, q]) => {
      if (k[0] == "p") {
        const p = articleParCle(k),
          n = donneesRestaurant.cats.find((x) => x[0] == p.cat)[1];
        cat[n] = (cat[n] || 0) + p.prix * q;
      }
      platsInclusDansArticle(k).forEach((id) => (cnt[id] = (cnt[id] || 0) + q));
    }),
  );
  pd.forEach((f) => (md[f.mode] = (md[f.mode] || 0) + f.ttc));
  const top = Object.entries(cnt)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    mx = top[0] ? top[0][1] : 1;
  const dailyInvoices = donneesRestaurant.fac.filter(
      (invoice) => invoice.date === dateDuJour(),
    ),
    dailyByMode = {};
  dailyInvoices.forEach(
    (invoice) =>
      (dailyByMode[invoice.mode || "À encaisser"] =
        (dailyByMode[invoice.mode || "À encaisser"] || 0) + invoice.ttc),
  );
  return `${
    detailChiffreAffairesOuvert
      ? `<div class="modal-backdrop" role="presentation"><section class="revenue-dialog pn" role="dialog" aria-modal="true" aria-labelledby="revenue-title"><button class="dialog-close" data-a="fermerChiffreAffaires" aria-label="Fermer">×</button><small class="mu">Chiffre d’affaires du ${dateDuJour()}</small><h2 id="revenue-title">${formaterMontant(dv[6])}</h2><h3>Encaissements du jour</h3>${
          Object.entries(dailyByMode).length
            ? `<table><tbody>${Object.entries(dailyByMode)
                .map(
                  ([paymentMode, amount]) =>
                    `<tr><td>${echapperHtml(paymentMode)}</td><td><b>${formaterMontant(amount)}</b></td></tr>`,
                )
                .join("")}</tbody></table>`
            : '<p class="mu">Aucun encaissement enregistré aujourd’hui.</p>'
        }<h3>Factures du jour (${dailyInvoices.length})</h3>${dailyInvoices.length ? `<table><tbody>${dailyInvoices.map((invoice) => `<tr><td>Commande n°${invoice.cmd}</td><td>${echapperHtml(invoice.mode || "À encaisser")}</td><td>${formaterMontant(invoice.ttc)}</td></tr>`).join("")}</tbody></table>` : ""}</section></div>`
      : ""
  }<h2>Tableau de bord</h2><div class="g g4" style="margin:1rem 0">${[
    ["Chiffre d’affaires du jour", dv[6], 1],
    ["Commandes en cours", open],
    ["Tables occupées", occ],
    ["Impayés", imp, 1],
  ]
    .map(([l, v, m], index) =>
      index === 0
        ? `<button class="pn dashboard-revenue" data-a="afficherChiffreAffaires"><small class="mu">${l}</small><div class="kp" data-n="${v}" ${m ? 'data-m="1"' : ""}>0</div><small class="mu">Cliquer pour le détail</small></button>`
        : `<div class="pn"><small class="mu">${l}</small><div class="kp" data-n="${v}" ${m ? 'data-m="1"' : ""}>0</div></div>`,
    )
    .join("")}</div>
<div class="g g2"><div class="pn"><h3>Chiffre d’affaires TTC, 7 jours</h3>${creerGraphiqueLigne(
    dv,
    days.map((d) => d.slice(5)),
  )}</div><div class="pn"><h3>Ventes par catégorie</h3>${creerGraphiqueAnneau(Object.entries(cat))}<h3 style="margin-top:1rem">Modes de paiement</h3>${creerGraphiqueAnneau(Object.entries(md))}</div>
<div class="pn"><h3>Plats les plus commandés</h3>${top.map(([id, q]) => `<div class="bar"><span>${echapperHtml(articleParCle("p" + id).nom)}</span><div><i style="width:${(q / mx) * 100}%"></i></div><b>${q}</b></div>`).join("")}</div>
<div class="pn"><h3>Stock à surveiller</h3>${low.map((i) => `<div class="row sp"><span>${echapperHtml(i.nom)}</span><span class="tg ko">${+i.stock.toFixed(1)} ${echapperHtml(i.unite)}</span></div>`).join("") || '<p class="mu">Tous les stocks sont conformes.</p>'}<h3 style="margin-top:1rem">Réservations du jour</h3>${
    donneesRestaurant.res
      .filter((r) => r.date == dateDuJour() && r.st != "annulée")
      .map(
        (r) =>
          `<div class="row sp"><span>${r.h} · ${nomClient(r.cli)}</span><span>${r.n} pers. · table ${r.tab}</span></div>`,
      )
      .join("") || '<p class="mu">Aucune réservation.</p>'
  }</div></div>`;
}
