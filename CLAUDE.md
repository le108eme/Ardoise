# Ardoise : repères pour travailler sur le projet

Jeu éducatif pour une enfant de CP : un compagnon façon Tamagotchi, des missions de lecture et de calcul, des cartes à collectionner. Cibles : Google TV (APK) et iPad / iPhone (web).

Ce fichier résume les règles et renvoie vers les documents de référence, sans les recopier.

## Où trouver quoi

| Sujet | Fichier |
|---|---|
| Présentation, installation, profil Admin, sauvegarde | `README.md` |
| Exercices, missions, adaptation du niveau, choix validés | `export/exercices.md` (généré) |
| Prononciation des sons | `voix/sons-voix.md` |
| Sauvegarde partagée par code famille (Cloudflare) | `sync/README.md`, `sync/worker.js`, `sync/schema.sql` |
| Jeu (logique et styles) | `web/src/app.js`, `web/src/style.css` |
| Enveloppe Android | `android/` (pont JavaScript : `android/web/shim.js`) |

## Règles à ne pas enfreindre

- **Sauvegarde de l'enfant** : lire la section « À ne jamais changer » du `README.md` avant de toucher au paquet Android, à la signature, aux clés `localStorage` ou au nom de l'APK.
- **Fichiers générés** : ne pas modifier à la main `docs/` ni `export/exercices.md`.
- **Dépôt publié** : aucune donnée sur l'enfant (prénom, progression), aucune clé de signature.
- **Un seul code de jeu** pour le web et Android.
- **Anciens Safari** : le build vise Safari / iOS 9. Babel convertit la syntaxe, mais n'ajoute pas les API manquantes.

## Principes de jeu et d'interface

- Tout doit se jouer aux flèches de la télécommande et au doigt.
- 4 choix au maximum par écran d'exercice (exceptions dans `export/exercices.md`).
- La voix dit le son des lettres, pas leur nom.
- Un exercice impossible à construire ne bloque jamais la séance.
- Le suivi et le temps de jeu sont réservés aux parents.
- Progression : lecture d'après la méthode Kit et Siam (Hachette, 2024), calcul d'après le programme de CP 2024.

## Commandes

- Construire le jeu web : `cd web && node build.js` (nécessite `@babel/core` et `@babel/preset-env`).
- Régénérer la liste des exercices, après toute modification de ceux-ci : `node export/export-exercices.js > export/exercices.md`
- Publier : augmenter `versionCode` et `versionName` dans `android/AndroidManifest.xml`, puis `bash publier.sh`. La fabrication de l'APK attend un SDK Android sous Linux (`/usr/lib/android-sdk`) et `android/signature/pompon.keystore`.

## Essayer dans le navigateur

À ajouter à l'adresse du jeu :

- `#sons` : planche des sons.
- `#lecon=xx` : régler la leçon atteinte.
- `#toutes` : mode « tout afficher ».
- `#reset` : **efface la sauvegarde** du profil actif sur l'appareil.

## Conventions

- Documentation et commentaires existants en français.
- Une version publiée = un commit préfixé par son numéro (ex. `1.16.1 : …`), intégré par pull request.

## À compléter

- Objectifs pédagogiques et intention du jeu.
- Observations pendant que l'enfant joue (sans donnée personnelle) et ce qu'elles changent.
- Suite prévue.
