# Ardoise

Jeu éducatif pour une enfant de CP : un compagnon façon Tamagotchi, des missions de lecture et de calcul, des cartes à collectionner.

- `docs/index.html` : le jeu (version web, pour iPad et iPhone). Publié sur https://le108eme.github.io/pompon-tv/
- `docs/pompon-tv.apk` : l'application Google TV / Android TV.
- `android/` : l'enveloppe Android (WebView plein écran, voix Google en français, touche Retour). `build.sh` fabrique l'APK à partir de `docs/index.html`, donc le jeu reste un seul code.

## Installer sur Google TV (Chromecast avec Google TV, Google TV Streamer)

1. Paramètres > Système > À propos > cliquer 7 fois sur « Build du système d'exploitation Android TV » : le mode développeur est activé.
2. Installer l'app **Downloader** (AFTVnews) depuis le Play Store.
3. Paramètres > Applications > Sécurité et restrictions > Sources inconnues > autoriser **Downloader**.
4. Ouvrir Downloader et taper l'adresse : `le108eme.github.io/pompon-tv/pompon-tv.apk`
5. Installer. Pompon apparaît dans « Vos applis » sur l'accueil.

Pour une mise à jour : refaire l'étape 4, l'app se met à jour sans perdre la sauvegarde.

## Installer sur iPad / iPhone

Ouvrir https://le108eme.github.io/pompon-tv/ dans Safari, bouton Partager > « Sur l'écran d'accueil ».
