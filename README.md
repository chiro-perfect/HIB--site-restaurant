# HIB — gestion de restaurant

Application complète avec espaces client, gérant et direction. Les opérations
sont enregistrées dans la base SQLite locale.

![Aperçu de l’application HIB](assets/hib-restaurant-preview.png)

## Version portable

Télécharger [HIB-Complet-Portable.zip](dist/HIB-Complet-Portable.zip), le
décompresser, puis lancer `Demarrer.bat`. Node.js est inclus dans cette archive.

## Lancer depuis le code source

Installer Node.js 22.5 ou plus récent, puis lancer `node server.js` dans ce
dossier. Sous Windows, cette commande installe la version LTS :

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
```

Ouvrir ensuite <http://127.0.0.1:3000>.

## Comptes de démonstration

| Espace | E-mail | Mot de passe |
|---|---|---|
| Client | `client@hib.ma` | `1234` |
| Gérant | `gerant@hib.ma` | `1234` |
| Direction | `directeur@hib.ma` | `1234` |

`database.sql` contient le schéma et les exemples. `restaurant.sqlite` est une
copie de démonstration anonymisée; les modifications sont conservées sur
l’ordinateur qui exécute l’application. Ne publiez pas une base contenant des
données réelles.
