// Inscription, connexion et navigation.
Object.assign(actions, {
  afficherInscription() {
    modeInscription = true;
    afficherApplication();
  },
  afficherConnexion() {
    modeInscription = false;
    afficherApplication();
  },
  async inscrireClient() {
    const form = $("#register-form");
    if (!form.reportValidity()) return;

    const payload = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        return afficherNotification(
          result.error || "La création du compte a échoué.",
        );
      }

      const client = result.client;
      if (
        !donneesRestaurant.cli.some(
          (savedClient) => savedClient.id === client.id,
        )
      ) {
        donneesRestaurant.cli.push(client);
      }
      modeInscription = false;
      utilisateurActif = enregistrerSession({
        role: "c",
        id: client.id,
        name: `${client.prenom} ${client.nom}`,
        t: "Client",
      });
      window.location.assign("/client.html");
    } catch (error) {
      console.error("Impossible de créer le compte client :", error);
      afficherNotification(
        "Impossible de créer le compte. Vérifiez la connexion au serveur.",
      );
    }
  },
  remplirCompte(d) {
    const a = comptesConnexion()[Number(d.i)];
    $("#em").value = a.e;
    $("#pw").value = a.managed ? "" : "1234";
  },
  async connecter() {
    const email = lireValeurChamp("em").trim().toLowerCase();
    const password = lireValeurChamp("pw");
    let account = comptesConnexion().find(
      (candidate) => candidate.e.toLowerCase() === email,
    );
    let valid = account
      ? account.managed
        ? await verifierMotDePasseGerant(password, account.manager)
        : password === MOT_DE_PASSE_DEMO
      : false;

    if (!account) {
      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const result = await response.json();

        if (!response.ok) {
          return afficherNotification(
            result.error || "E-mail ou mot de passe incorrect.",
          );
        }

        account = {
          role: "c",
          id: result.client.id,
          name: `${result.client.prenom} ${result.client.nom}`,
          t: "Client",
        };
        valid = true;
      } catch (error) {
        console.error("Impossible de vérifier le compte client :", error);
        return afficherNotification(
          "Impossible de se connecter. Vérifiez la connexion au serveur.",
        );
      }
    }

    if (!valid)
      return afficherNotification("E-mail ou mot de passe incorrect.");
    utilisateurActif = enregistrerSession(account);
    window.location.assign(
      { c: "/client.html", g: "/gerant.html", d: "/direction.html" }[
        account.role
      ],
    );
  },
  deconnecter() {
    sessionStorage.removeItem("hib_session");
    window.location.assign("/");
  },
  naviguer(d) {
    pageActive = d.v;
    detailDirection = null;
    detailChiffreAffairesOuvert = false;
    window.SW = 1;
    afficherApplication();
  },
});
