// Écrans de connexion et espace client.
/* ---------- CONNEXION ---------- */
function afficherConnexion() {
  const accounts = comptesConnexion();

  document.body.className = "r-c";
  $("#app").innerHTML =
    `<div id="lg" class="${modeInscription ? "register-mode" : ""}"><video class="welcome-backdrop" autoplay muted loop playsinline poster="sushi-preparation.svg" aria-hidden="true"><source src="sushi-preparation-landscape.mp4" type="video/mp4"></video><div class="welcome-vignette" aria-hidden="true"></div><div class="auth-shell"><div class="auth-brand"><h1>HIB</h1></div><div class="rule"></div>
<p class="auth-welcome late">Bienvenue chez votre restaurant HIB</p>
<p class="auth-tagline late">Table gastronomique · Casablanca</p>
<div class="late">${
      modeInscription
        ? `<section class="pn auth-panel register-panel"><h2>Créer votre compte client</h2><p class="mu">Rejoignez HIB pour réserver et commander.</p><form id="register-form"><div class="auth-grid register-grid"><div class="register-field"><label for="reg-firstname">Prénom</label><input id="reg-firstname" name="prenom" maxlength="100" autocomplete="given-name" required></div><div class="register-field"><label for="reg-lastname">Nom</label><input id="reg-lastname" name="nom" maxlength="100" autocomplete="family-name" required></div></div><div class="register-field"><label for="reg-phone">Téléphone <small>(facultatif)</small></label><input id="reg-phone" name="telephone" type="tel" maxlength="30" autocomplete="tel"></div><div class="register-field"><label for="reg-email">Adresse e-mail</label><input id="reg-email" name="email" type="email" maxlength="254" autocomplete="email" required></div><div class="register-field"><label for="reg-password">Mot de passe (8 caractères minimum)</label><input id="reg-password" name="password" type="password" minlength="8" maxlength="1024" autocomplete="new-password" required></div><button class="f auth-submit" type="submit">Créer mon compte</button></form><button class="auth-link" data-a="afficherConnexion">Déjà client ? Se connecter</button></section>`
        : `<div class="roles">${accounts.map((a, i) => `<button data-a="remplirCompte" data-i="${i}"><b>${a.t}</b><small>${echapperHtml(a.name)} · ${a.d}</small></button>`).join("")}</div>
<div class="pn auth-panel"><label for="em">Adresse e-mail</label><input id="em" value="${echapperHtml(accounts[0].e)}" autocomplete="username"><label for="pw">Mot de passe</label><input id="pw" type="password" value="${accounts[0].managed ? "" : "1234"}" autocomplete="current-password"><button class="f auth-submit" data-a="connecter">Entrer</button><small class="mu auth-hint">Comptes de démonstration : mot de passe 1234. Les nouveaux gérants utilisent le mot de passe attribué par la direction.</small><button class="auth-link" data-a="afficherInscription">Créer un compte client</button></div>`
    }</div></div></div>`;
  const backgroundVideo = $(".welcome-backdrop");
  backgroundVideo.playbackRate = 0.6;
  if (
    document.documentElement.dataset.motion === "off" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    backgroundVideo.pause();
    backgroundVideo.removeAttribute("autoplay");
  }
}
/* ---------- ESPACE CLIENT ---------- */
const nombreArticlesPanier = () =>
  Object.values(panier).reduce((a, b) => a + b, 0);
function afficherEspaceClient() {
  const me = utilisateurActif.id,
    mine = donneesRestaurant.cmd
      .filter((c) => c.cli == me)
      .sort((a, b) => b.id - a.id);
  const nav = [
    ["carte", "La carte"],
    ["res", "Réserver"],
    ["cmd", "Mes commandes"],
    ["avis", "Avis"],
  ];
  let m = "";
  if (pageActive == "carte") {
    const ck = Object.keys(panier),
      T = ck.reduce((s, k) => s + articleParCle(k).prix * panier[k], 0);
    m = `<div class="cl"><div>${donneesRestaurant.cats
      .map(
        ([id, l]) =>
          `<h2 class="cat">${l}</h2>` +
          donneesRestaurant.plats
            .filter(
              (p) =>
                p.cat == id &&
                !p.archive &&
                p.dispo &&
                ingredientsDuPlatDisponibles(p),
            )
            .map(
              (p) =>
                `<div class="dish"><b>${echapperHtml(p.nom)}</b><span class="pr">${formaterMontant(p.prix)}</span><p>${echapperHtml(p.desc)}</p>${platDisponible(p) ? `<button data-a="ajouterArticle" data-k="p${p.id}">Ajouter</button>` : '<small class="ko" style="grid-row:1/3;grid-column:2">Épuisé</small>'}</div>`,
            )
            .join(""),
      )
      .join("")}
<h2 class="cat">Menus à prix fixe</h2>${donneesRestaurant.menus
      .filter((menu) => menuDisponible(menu))
      .map(
        (x) =>
          `<div class="dish"><b>${echapperHtml(x.nom)}</b><span class="pr">${formaterMontant(x.prix)}</span><p>${echapperHtml(x.desc)} · jusqu’au ${echapperHtml(x.d2)}</p><button data-a="ajouterArticle" data-k="m${x.id}">Ajouter</button></div>`,
      )
      .join("")}<h2 class="cat">Packs</h2>${donneesRestaurant.packs
      .filter((pack) => packDisponible(pack))
      .map(
        (x) =>
          `<div class="dish"><b>${echapperHtml(x.nom)}</b><span class="pr">${formaterMontant(x.prix)}</span><p>${donneesRestaurant.inc
            .filter((i) => i[1] == x.id)
            .map(
              (i) => i[2] + "× " + echapperHtml(articleParCle("p" + i[0]).nom),
            )
            .join(
              ", ",
            )}</p><button data-a="ajouterArticle" data-k="k${x.id}">Ajouter</button></div>`,
      )
      .join("")}</div>
<aside class="st pn"><h3 style="font-size:1.7rem" class="ac">Votre commande</h3>${
      ck.length
        ? ck
            .map(
              (k) =>
                `<div class="row sp" style="margin:.5rem 0"><span>${panier[k]}× ${echapperHtml(articleParCle(k).nom)}</span><span><button data-a="retirerArticle" data-k="${k}" style="padding:0 .5em">−</button></span></div>`,
            )
            .join("") +
          `<hr style="border:0;border-top:1px solid var(--ln);margin:.8rem 0"><div class="row sp"><b>Total HT</b><b>${formaterMontant(T)}</b></div><small class="mu">TVA 10 % ajoutée à l’addition</small>
<label>Service</label><select id="md" data-a="changerModeService"><option value="t" ${modeDeService == "t" ? "selected" : ""}>Sur place</option><option value="l" ${modeDeService == "l" ? "selected" : ""}>Livraison</option></select>
${modeDeService == "t" ? `<label>Table</label><select id="tb">${donneesRestaurant.tables.map((t) => `<option value="${t.id}">Table ${echapperHtml(t.num)} · ${t.cap} pers. · ${echapperHtml(t.zone)}</option>`).join("")}</select>` : `<label>Adresse de livraison</label><input id="ad" placeholder="12 rue des Consuls, Casablanca">`}
<button class="f" data-a="envoyerCommande" style="width:100%;margin-top:1rem">Envoyer en cuisine</button>`
        : '<p class="mu" style="margin-top:.6rem">Votre panier est vide. Choisissez un plat à gauche.</p>'
    }</aside></div>`;
  }
  if (pageActive == "res") {
    const my = donneesRestaurant.res
      .filter((r) => r.cli == me)
      .sort((a, b) => `${a.date}${a.h}`.localeCompare(`${b.date}${b.h}`));
    const zones = [
      ...new Set(donneesRestaurant.tables.map((table) => table.zone)),
    ];
    const tablePlan = zones
      .map((zone) => {
        const tables = donneesRestaurant.tables.filter(
          (table) => table.zone === zone,
        );
        return `<section class="table-zone"><h3>${echapperHtml(zone)}</h3><div class="table-grid">${tables
          .map((table) => {
            const available = !donneesRestaurant.res.some(
              (reservation) =>
                reservation.date === dateReservation &&
                reservation.h === heureReservation &&
                reservation.tab === table.id &&
                reservation.st !== "annulée",
            );
            const fits = table.cap >= nombreConvives;
            const selected = tableReservationSelectionnee === table.id;
            return `<button type="button" class="table-choice ${selected ? "selected" : ""} ${!available ? "occupied" : ""}" data-a="selectionnerTableReservation" data-id="${table.id}" aria-pressed="${selected}" ${!available || !fits ? "disabled" : ""}><b>Table ${echapperHtml(table.num)}</b><small>${table.cap} places</small><span>${!available ? "Réservée" : !fits ? "Trop petite" : selected ? "Sélectionnée" : "Libre"}</span></button>`;
          })
          .join("")}</div></section>`;
      })
      .join("");
    m = `<div class="reservation-layout"><section class="pn"><h2>Réserver une table</h2><p class="mu">Choisissez une date, un créneau et une table disponible.</p><div class="reservation-fields"><div><label for="rd">Date</label><input id="rd" type="date" min="${dateDuJour()}" value="${dateReservation}" data-a="modifierDateReservation"></div><div><label for="rh">Heure</label><select id="rh" data-a="modifierHeureReservation">${HEURES_RESERVATION.map((hour) => `<option value="${hour}" ${heureReservation === hour ? "selected" : ""}>${hour}</option>`).join("")}</select></div><div><label for="rn">Convives</label><input id="rn" type="number" min="1" max="8" value="${nombreConvives}" data-a="modifierNombreConvives"></div></div><div class="row sp table-plan-heading"><h3>Plan des tables</h3><small class="mu">Cliquez sur une table libre</small></div><div class="table-legend"><span><i class="free"></i>Libre</span><span><i class="busy"></i>Réservée</span><span><i class="chosen"></i>Sélectionnée</span></div>${tablePlan}<button class="f" data-a="reserverTable" style="margin-top:1rem" ${tableReservationSelectionnee ? "" : "disabled"}>Demander cette réservation</button></section>
<section class="pn"><h2>Mes réservations</h2>${my.length ? `<div class="reservation-list">${my.map((reservation) => `<article class="reservation-item"><div><b>${reservation.date} · ${reservation.h}</b><small>Table ${reservation.tab} · ${reservation.n} convives</small></div>${afficherBadge(reservation.st)}</article>`).join("")}</div>` : '<p class="mu">Aucune réservation pour le moment.</p>'}</section></div>`;
  }
  if (pageActive == "cmd")
    m = mine.length
      ? mine
          .map((c) => {
            const f = factureAssociee(c.id),
              i = ETAPES_COMMANDE.indexOf(c.st);
            return `<div class="pn" style="margin-bottom:1rem"><div class="row sp"><h3 style="font-size:1.6rem">Commande n°${c.id}</h3>${afficherBadge(LIBELLES_STATUTS[c.st])}</div><div class="steps">${ETAPES_COMMANDE.map((s, j) => `<i class="${j <= i ? "d" : ""}" style="animation-delay:${j * 0.15}s"></i>`).join("")}</div><p class="mu">${lignesCommande(c)}${c.adr ? " · Livraison : " + c.adr : " · Table " + c.tab}</p>${f ? `<div class="row sp" style="margin-top:.7rem"><span>Addition : <b class="ac">${formaterMontant(f.ttc)}</b> TTC (HT ${formaterMontant(f.ht)})</span>${f.st == "payée" ? afficherBadge("Payée · " + f.mode) : `<button class="f" data-a="reglerFactureClient" data-f="${f.id}">Régler par carte</button>`}</div>` : '<small class="mu">L’addition sera disponible après le service.</small>'}</div>`;
          })
          .join("")
      : '<p class="mu">Vous n’avez pas encore commandé.</p>';
  if (pageActive == "avis")
    m = `<div class="g g2"><div class="pn"><h2>Votre avis</h2><label>Commande concernée</label><select id="ac">${mine.map((c) => `<option value="${c.id}">Commande n°${c.id} · ${c.date}</option>`).join("") || '<option value="">Aucune commande</option>'}</select><label>Note</label><select id="an">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${afficherEtoiles(n)}</option>`).join("")}</select><label>Commentaire</label><textarea id="at" rows="4"></textarea><button class="f" data-a="avis" style="margin-top:1rem">Publier</button></div><div class="pn"><h2>Ils ont dîné chez nous</h2>${donneesRestaurant.avis
      .slice()
      .reverse()
      .map(
        (a) =>
          `<div style="margin:.8rem 0"><span class="ac">${afficherEtoiles(a.note)}</span> <small class="mu">${nomClient(a.cli)}${a.cmd ? " · commande n°" + a.cmd : ""}</small><p>${echapperHtml(a.txt)}</p></div>`,
      )
      .join("")}</div></div>`;
  return `<header class="hd-c"><small class="mu row sp" style="max-width:1100px;margin:auto"><span>Bonsoir ${echapperHtml(utilisateurActif.name)}</span><span><button data-a="deconnecter" style="padding:.1em .8em">Quitter</button></span></small><h1 class="brand-lockup"><img class="brand-logo" src="hib-logo.svg" alt="Logo HIB"><span>HIB</span></h1><nav class="nav-c">${nav.map(([k, l]) => `<a class="${pageActive == k ? "on" : ""}" data-a="naviguer" data-v="${k}">${l}${k == "carte" && nombreArticlesPanier() ? " (" + nombreArticlesPanier() + ")" : ""}</a>`).join("")}</nav></header><main class="wrap">${m}</main>`;
}
