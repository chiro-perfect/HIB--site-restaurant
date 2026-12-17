// Gestion des employés et des plats.
Object.assign(actions, {
  modifierSalaire(d, e) {
    donneesRestaurant.emp.find((x) => x.id == d.e).sal = +e.value;
    sauvegarderDonnees();
    afficherNotification("Salaire enregistré");
  },
  async modifierChampEmploye(d, e) {
    const employee = donneesRestaurant.emp.find(
      (item) => item.id === Number(d.id),
    );
    if (!employee || employee.archived)
      return afficherNotification("Employé introuvable.");
    const field = d.field;
    const linkedManagers = donneesRestaurant.gerants.filter(
      (manager) => manager.employeeId === employee.id,
    );
    const previousValue = employee[field];
    let updatedValue = e.value;

    if (field === "prenom" || field === "nom") {
      updatedValue = updatedValue.trim();
      if (!updatedValue) {
        e.value = previousValue;
        return afficherNotification("Le prénom et le nom sont obligatoires.");
      }
    } else if (field === "sal") {
      updatedValue = Number(updatedValue);
      if (!Number.isFinite(updatedValue) || updatedValue < 0) {
        e.value = previousValue;
        return afficherNotification("Indiquez un salaire valide.");
      }
    } else if (field === "poste") {
      if (
        linkedManagers.length &&
        !updatedValue.toLocaleLowerCase().includes("gérant")
      ) {
        e.value = previousValue;
        return afficherNotification(
          "Supprimez d’abord le compte gérant associé avant de modifier ce poste.",
        );
      }
    } else {
      return afficherNotification("Champ employé non modifiable.");
    }

    const previousManagers = linkedManagers.map((manager) => ({
      manager,
      name: manager.name,
      poste: manager.poste,
    }));
    employee[field] = updatedValue;
    if (linkedManagers.length) {
      linkedManagers.forEach((manager) => {
        manager.name = `${employee.prenom} ${employee.nom}`.trim();
        manager.poste = employee.poste;
      });
    }

    if (!(await sauvegarderDonnees())) {
      employee[field] = previousValue;
      previousManagers.forEach(({ manager, name, poste }) => {
        manager.name = name;
        manager.poste = poste;
      });
      e.value = previousValue;
      return;
    }
    afficherNotification("Informations de l’employé mises à jour.");
  },
  async desactiverEmploye(d) {
    const employee = donneesRestaurant.emp.find(
      (item) => item.id === Number(d.id),
    );
    if (!employee || employee.archived)
      return afficherNotification("Employé introuvable.");
    if (
      !confirm(
        `Désactiver le profil de ${employee.prenom} ${employee.nom} ? L’historique sera conservé.`,
      )
    )
      return;

    employee.archived = true;
    const linkedManagers = donneesRestaurant.gerants.filter(
      (manager) => manager.employeeId === employee.id && manager.active,
    );
    linkedManagers.forEach((manager) => (manager.active = false));
    if (!(await sauvegarderDonnees())) {
      employee.archived = false;
      linkedManagers.forEach((manager) => (manager.active = true));
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification("Employé désactivé; son historique est conservé.");
  },
  async reactiverEmploye(d) {
    const employee = donneesRestaurant.emp.find(
      (item) => item.id === Number(d.id),
    );
    if (!employee || !employee.archived)
      return afficherNotification("Employé introuvable.");
    employee.archived = false;
    if (!(await sauvegarderDonnees())) {
      employee.archived = true;
      afficherApplication();
      return;
    }

    afficherApplication();
    afficherNotification("Employé réactivé.");
  },
  ajouterEmploye() {
    if (!lireValeurChamp("en").trim())
      return afficherNotification("Renseignez le nom.");
    donneesRestaurant.emp.push({
      id: donneesRestaurant.nid.e++,
      nom: lireValeurChamp("en"),
      prenom: lireValeurChamp("ep"),
      poste: lireValeurChamp("eo"),
      sal: +lireValeurChamp("es"),
      archived: false,
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Employé ajouté");
  },
  modifierPrixPlat(d, e) {
    donneesRestaurant.plats.find((x) => x.id == d.p).prix = +e.value;
    sauvegarderDonnees();
    afficherNotification("Prix mis à jour");
  },
  modifierPrixMenu(d, e) {
    donneesRestaurant.menus.find((x) => x.id == d.p).prix = +e.value;
    sauvegarderDonnees();
    afficherNotification("Prix du menu mis à jour");
  },
  ajouterPlat() {
    if (!lireValeurChamp("pn").trim())
      return afficherNotification("Donnez un nom au plat.");
    donneesRestaurant.plats.push({
      id: donneesRestaurant.nid.p++,
      nom: lireValeurChamp("pn"),
      desc: lireValeurChamp("pd"),
      prix: +lireValeurChamp("pp"),
      cat: +lireValeurChamp("pc"),
      dispo: true,
      archive: false,
    });
    sauvegarderDonnees();
    afficherApplication();
    afficherNotification("Plat ajouté à la carte");
  },
  async modifierChampPlat(d, e) {
    const dish = donneesRestaurant.plats.find(
      (item) => item.id === Number(d.id),
    );
    if (!dish) return afficherNotification("Plat introuvable.");
    const field = d.field;
    const previousValue = dish[field];
    let updatedValue = e.value;

    if (field === "nom" || field === "desc") {
      updatedValue = updatedValue.trim();
      if (field === "nom" && !updatedValue) {
        e.value = previousValue;
        return afficherNotification("Le nom du plat est obligatoire.");
      }
    } else if (field === "prix") {
      updatedValue = Number(updatedValue);
      if (!Number.isFinite(updatedValue) || updatedValue <= 0) {
        e.value = previousValue;
        return afficherNotification("Indiquez un prix supérieur à zéro.");
      }
    } else if (field === "cat") {
      updatedValue = Number(updatedValue);
      if (!donneesRestaurant.cats.some(([id]) => id === updatedValue))
        return afficherNotification("Choisissez une catégorie valide.");
    } else {
      return afficherNotification("Champ du plat non modifiable.");
    }

    dish[field] = updatedValue;
    if (!(await sauvegarderDonnees())) {
      dish[field] = previousValue;
      e.value = previousValue;
      return;
    }
    afficherNotification("Plat mis à jour.");
  },
  async retirerPlat(d) {
    const dish = donneesRestaurant.plats.find(
      (item) => item.id === Number(d.id),
    );
    if (!dish || dish.archive) return afficherNotification("Plat introuvable.");
    if (
      !confirm(
        `Retirer « ${dish.nom} » de la carte client ? Les commandes passées resteront intactes.`,
      )
    )
      return;

    dish.archive = true;
    if (!(await sauvegarderDonnees())) {
      dish.archive = false;
      afficherApplication();
      return;
    }
    afficherApplication();
    afficherNotification("Plat retiré de la carte.");
  },
  async restaurerPlat(d) {
    const dish = donneesRestaurant.plats.find(
      (item) => item.id === Number(d.id),
    );
    if (!dish || !dish.archive)
      return afficherNotification("Plat introuvable.");
    dish.archive = false;
    if (!(await sauvegarderDonnees())) {
      dish.archive = true;
      afficherApplication();
      return;
    }
    afficherApplication();
    afficherNotification("Plat réintégré à la carte.");
  },
});
