// Comptes gérants, fournisseurs, ingrédients et avis.
Object.assign(actions, {
  async creerCompteGerant() {
    const employee = donneesRestaurant.emp.find(
      (candidate) => candidate.id === Number(lireValeurChamp("gm-employee")),
    );
    const email = lireValeurChamp("gm-email").trim().toLowerCase();
    const password = lireValeurChamp("gm-password");

    if (
      !employee ||
      !employee.poste.toLocaleLowerCase().includes("gérant") ||
      donneesRestaurant.gerants.some(
        (account) => account.employeeId === employee.id,
      )
    )
      return afficherNotification(
        "Sélectionnez un gérant disponible de l’équipe.",
      );
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return afficherNotification("Renseignez une adresse e-mail valide.");
    if (password.length < 8)
      return afficherNotification(
        "Le mot de passe doit contenir au moins 8 caractères.",
      );
    if (
      COMPTES_DEMO.some((account) => account.e.toLowerCase() === email) ||
      donneesRestaurant.gerants.some(
        (account) => account.email.toLowerCase() === email,
      )
    )
      return afficherNotification("Cette adresse e-mail est déjà utilisée.");

    let credentials;
    try {
      credentials = await creerIdentifiantsMotDePasse(password);
    } catch (error) {
      console.error("Impossible de protéger le mot de passe :", error);
      return afficherNotification(
        "Impossible de créer le compte sur cet appareil.",
      );
    }

    const manager = {
      id: donneesRestaurant.nid.g++,
      employeeId: employee.id,
      name: `${employee.prenom} ${employee.nom}`.trim(),
      poste: employee.poste,
      email,
      active: true,
      createdAt: dateDuJour(),
      ...credentials,
    };
    donneesRestaurant.gerants.push(manager);

    if (!(await sauvegarderDonnees())) {
      donneesRestaurant.gerants.pop();
      donneesRestaurant.nid.g--;
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification("Compte gérant créé.");
  },
  async basculerCompteGerant(d) {
    const manager = donneesRestaurant.gerants.find(
      (account) => account.id === Number(d.id),
    );
    if (!manager) return afficherNotification("Compte gérant introuvable.");

    manager.active = !manager.active;
    if (!(await sauvegarderDonnees())) {
      manager.active = !manager.active;
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification(
      manager.active ? "Compte réactivé." : "Compte désactivé.",
    );
  },
  async supprimerCompteGerant(d) {
    if (utilisateurActif.role !== "d")
      return afficherNotification(
        "Seule la direction peut supprimer un compte.",
      );
    const managerIndex = donneesRestaurant.gerants.findIndex(
      (account) => account.id === Number(d.id),
    );
    if (managerIndex < 0)
      return afficherNotification("Compte gérant introuvable.");

    const password = prompt(
      "Saisissez le mot de passe directeur pour confirmer.",
    );
    if (password === null) return;
    if (password !== MOT_DE_PASSE_DEMO)
      return afficherNotification("Mot de passe directeur incorrect.");
    if (!confirm("Supprimer définitivement ce compte gérant ?")) return;

    const [manager] = donneesRestaurant.gerants.splice(managerIndex, 1);
    if (!(await sauvegarderDonnees())) {
      donneesRestaurant.gerants.splice(managerIndex, 0, manager);
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification("Compte gérant supprimé.");
  },
  async ajouterFournisseur() {
    if (utilisateurActif.role !== "d")
      return afficherNotification(
        "Seule la direction peut gérer les fournisseurs.",
      );
    const name = lireValeurChamp("supplier-name").trim();
    const email = lireValeurChamp("supplier-email").trim().toLowerCase();
    const telephone = lireValeurChamp("supplier-phone").trim();
    const ingredients = Array.from(
      $("#supplier-materials").selectedOptions,
      (option) => Number(option.value),
    );

    if (!name) return afficherNotification("Renseignez le nom du fournisseur.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return afficherNotification("Renseignez une adresse e-mail valide.");
    if (!ingredients.length)
      return afficherNotification("Sélectionnez au moins une matière fournie.");

    const supplier = {
      id: [
        ...donneesRestaurant.four.map((item) => item.id),
        ...donneesRestaurant.appro.map((item) => item.f),
      ].reduce((nextId, id) => Math.max(nextId, id + 1), 1),
      nom: name,
      email,
      telephone,
      ingredients,
    };
    donneesRestaurant.four.push(supplier);
    if (!(await sauvegarderDonnees())) {
      donneesRestaurant.four.pop();
      return;
    }

    afficherApplication();
    afficherNotification("Fournisseur ajouté.");
  },
  async ajouterIngredient() {
    if (utilisateurActif.role !== "d")
      return afficherNotification(
        "Seule la direction peut ajouter un ingrédient.",
      );

    const name = lireValeurChamp("new-ingredient-name").trim();
    const unit = lireValeurChamp("new-ingredient-unit").trim();
    const stock = Number(lireValeurChamp("new-ingredient-stock"));
    const threshold = Number(lireValeurChamp("new-ingredient-threshold"));
    const expiry = lireValeurChamp("new-ingredient-expiry");
    const supplierId =
      Number(lireValeurChamp("new-ingredient-supplier")) || null;
    const supplier = supplierId
      ? donneesRestaurant.four.find((item) => item.id === supplierId)
      : null;

    if (!name || !unit)
      return afficherNotification("Renseignez le nom et l’unité.");
    if (
      donneesRestaurant.ing.some(
        (ingredient) =>
          ingredient.nom.toLocaleLowerCase() === name.toLocaleLowerCase(),
      )
    )
      return afficherNotification("Cet ingrédient existe déjà.");
    if (!Number.isFinite(stock) || stock < 0)
      return afficherNotification("Indiquez un stock valide.");
    if (!Number.isFinite(threshold) || threshold <= 0)
      return afficherNotification(
        "Indiquez un seuil minimum supérieur à zéro.",
      );
    if (!expiry || expiry < dateDuJour())
      return afficherNotification("Choisissez une date de péremption future.");
    if (supplierId && !supplier)
      return afficherNotification(
        "Le fournisseur sélectionné est introuvable.",
      );

    const ingredient = {
      id: donneesRestaurant.ing.reduce(
        (nextId, item) => Math.max(nextId, item.id + 1),
        1,
      ),
      nom: name,
      unite: unit,
      stock,
      seuil: threshold,
      per: expiry,
    };
    donneesRestaurant.ing.push(ingredient);
    if (supplier) {
      supplier.ingredients ||= [];
      supplier.ingredients.push(ingredient.id);
    }

    if (!(await sauvegarderDonnees())) {
      donneesRestaurant.ing.pop();
      if (supplier) supplier.ingredients.pop();
      return;
    }

    afficherApplication();
    afficherNotification("Ingrédient ajouté au stock.");
  },
  async supprimerFournisseur(d) {
    if (utilisateurActif.role !== "d")
      return afficherNotification(
        "Seule la direction peut gérer les fournisseurs.",
      );
    const supplierIndex = donneesRestaurant.four.findIndex(
      (supplier) => supplier.id === Number(d.id),
    );
    if (supplierIndex < 0)
      return afficherNotification("Fournisseur introuvable.");
    const [supplier] = donneesRestaurant.four.splice(supplierIndex, 1);
    const affectedOrders = donneesRestaurant.appro.filter(
      (order) => order.f === supplier.id && !order.fNom,
    );
    if (
      !confirm(
        `Supprimer ${supplier.nom} ? Les anciennes commandes resteront dans l’historique.`,
      )
    ) {
      donneesRestaurant.four.splice(supplierIndex, 0, supplier);
      return;
    }

    affectedOrders.forEach((order) => (order.fNom = supplier.nom));
    if (!(await sauvegarderDonnees())) {
      affectedOrders.forEach((order) => delete order.fNom);
      donneesRestaurant.four.splice(supplierIndex, 0, supplier);
      afficherApplication();
      return;
    }

    if (fournisseurActif === supplier.id)
      fournisseurActif = donneesRestaurant.four[0]?.id ?? null;
    afficherApplication();
    afficherNotification("Fournisseur supprimé.");
  },
  async supprimerAvis(d) {
    if (utilisateurActif.role !== "d")
      return afficherNotification("Seule la direction peut gérer les avis.");
    const reviewIndex = donneesRestaurant.avis.findIndex(
      (review) => review.id === Number(d.id),
    );
    if (reviewIndex < 0) return afficherNotification("Avis introuvable.");
    if (!confirm("Supprimer cet avis de façon définitive ?")) return;

    const [review] = donneesRestaurant.avis.splice(reviewIndex, 1);
    if (!(await sauvegarderDonnees())) {
      donneesRestaurant.avis.splice(reviewIndex, 0, review);
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification("Avis supprimé.");
  },
});
