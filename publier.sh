#!/bin/bash
# Publie une version d'Ardoise, en une commande, depuis la racine du dépôt :
#   1. augmenter versionCode (et versionName) dans android/AndroidManifest.xml
#   2. bash publier.sh
# Produit docs/index.html (jeu web), docs/version.json (lu par les jeux déjà installés pour
# afficher « mise à jour disponible ») et docs/ardoise.apk (signé avec pompon.keystore).
set -e
cd "$(dirname "$0")"
(cd web && node build.js)
cp web/dist/index.html docs/index.html
cp web/dist/version.json docs/version.json
cp web/dist/favicon.ico docs/favicon.ico
if [ -f android/signature/pompon.keystore ]; then
  bash android/build.sh docs/index.html docs
else
  echo "ATTENTION : android/signature/pompon.keystore absent, APK non refait." >&2
  echo "Ne pas publier version.json sans l'APK de la même version." >&2
  exit 1
fi
echo "Publié : $(cat docs/version.json)"
