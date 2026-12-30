# Ardoise

![Ardoise](visuels/banniere-tv.png)

Icône et bannière : dossier [`visuels/`](visuels/) (`icone-512.png`, `icone.svg` vectoriel, `banniere-tv.png`).

Jeu éducatif pour une enfant de CP : un compagnon façon Tamagotchi, des missions de lecture et de calcul, des cartes à collectionner.

- `docs/index.html` : le jeu (version web, pour iPad et iPhone). Publié sur https://le108eme.github.io/Ardoise/
- `docs/ardoise.apk` : l'application Google TV / Android TV.
- `android/` : l'enveloppe Android (WebView plein écran, voix Google en français, touche Retour). `build.sh` fabrique l'APK à partir de `docs/index.html`, donc le jeu reste un seul code.
- `export/exercices.md` : la liste exhaustive des exercices (lecture et calcul), en tableaux. Se régénère avec `node export/export-exercices.js > export/exercices.md` après toute modification des exercices.
- `web/` : sources du jeu (`src/app.js`, `src/style.css`). `node build.js` (avec `@babel/core` et `@babel/preset-env`) produit `dist/index.html`, compatible avec un ancien Safari, polices incluses.
- `sync/` : la sauvegarde partagée entre appareils par code famille (Worker Cloudflare et base D1). Détails dans [`sync/README.md`](sync/README.md).

## Installer sur Google TV (Chromecast avec Google TV, Google TV Streamer)

1. Paramètres > Système > À propos > cliquer 7 fois sur « Build du système d'exploitation Android TV » : le mode développeur est activé.
2. Installer l'app **Downloader** (AFTVnews) depuis le Play Store.
3. Paramètres > Applications > Sécurité et restrictions > Sources inconnues > autoriser **Downloader**.
4. Ouvrir Downloader et taper l'adresse : `le108eme.github.io/Ardoise/ardoise.apk`
5. Installer. Ardoise apparaît dans « Vos applis » sur l'accueil.

Mises à jour : quand une version plus récente est publiée, une pastille lilas apparaît sur le bouton Réglages, et Réglages propose **Mettre à jour**. L'app télécharge la nouvelle version et Android demande de confirmer l'installation (la première fois, Android peut demander d'autoriser Ardoise comme source inconnue). La sauvegarde est gardée. Sinon, refaire l'étape 4.

## Installer sur iPad / iPhone

Ouvrir https://le108eme.github.io/Ardoise/ dans Safari, bouton Partager > « Sur l'écran d'accueil ».

Mises à jour : rouvrir l'app suffit en général. Si une version plus récente est publiée, Réglages propose **Mettre à jour**, qui recharge le jeu. Ne jamais supprimer l'icône de l'écran d'accueil : elle a son propre stockage, et la progression serait effacée.

## Profil Admin (pour les essais des parents)

Suivi (bouton graphique de l'accueil) > bouton **Admin** en bas à droite > répondre à la multiplication. Le profil Admin a sa propre progression, son prénom, son compagnon et ses cartes ; un badge « Admin » s'affiche sur l'accueil. Pour revenir : Suivi > bouton **Profil <prénom>**, sans question.

## À ne jamais changer (sinon la sauvegarde de l'enfant est perdue)

- Identifiant du paquet Android : `fr.pompon.tv` (seul le nom affiché a changé en « Ardoise »).
- Clé de signature : `pompon.keystore` (alias `pompon`), gardée hors du dépôt dans les fichiers du projet. Sans elle, une mise à jour ne s'installe pas par-dessus et il faut désinstaller, donc tout perdre.
- Page chargée dans la WebView : `file:///android_asset/index.html` (même origine, même stockage).
- Clés de sauvegarde (`localStorage`) : `pomponV1b` = profil de l'enfant, `pomponV1b_admin` = profil Admin, `ardoiseProfil` = profil actif.
- Nom du fichier APK : `ardoise.apk` (adresse Downloader).
- À chaque nouvelle version : augmenter `versionCode` (et `versionName`) dans `android/AndroidManifest.xml`, puis `bash publier.sh` (clé `pompon.keystore` copiée dans `android/signature/`). Le script refait `docs/index.html`, `docs/ardoise.apk` et `docs/version.json` : ce petit fichier dit aux jeux déjà installés qu'une version plus récente existe. Ne jamais publier `version.json` sans l'APK et la page web de la même version.
