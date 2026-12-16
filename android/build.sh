#!/bin/bash
# Fabrique l APK Ardoise (fichier pompon-tv.apk, nom gardé pour l adresse Downloader) à partir du prototype web (un seul code de jeu).
# Usage : ./build.sh <pompon-v1.html> <dossier de sortie>
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; SRC_HTML="$1"; OUT="$2"
SDK=/usr/lib/android-sdk/platforms/android-23/android.jar
W=$(mktemp -d); mkdir -p "$W/assets" "$W/classes" "$OUT"
# 1. le jeu : prototype + pont Android injecté avant le script du jeu
python3 -I - "$SRC_HTML" "$HERE/web/shim.js" "$W/assets/index.html" <<'PY'
import sys,re
h=open(sys.argv[1],encoding='utf-8').read(); s=open(sys.argv[2],encoding='utf-8').read()
h=re.sub(r'<meta name="claude:search"[^>]*>','',h,count=1)
i=h.index('<script>'); h=h[:i]+'<script>'+s+'</script>'+h[i:]
open(sys.argv[3],'w',encoding='utf-8').write(h)
PY
# 2. code Java
javac -source 8 -target 8 -nowarn -bootclasspath "$SDK" -d "$W/classes" $(find "$HERE/src" -name '*.java') 2>&1 | grep -v "warning" || true
dalvik-exchange --dex --min-sdk-version=21 --output="$W/classes.dex" "$W/classes"
# 3. paquet
aapt package -f -M "$HERE/AndroidManifest.xml" -S "$HERE/res" -A "$W/assets" -I "$SDK" -F "$W/u.apk" -0 arsc
(cd "$W" && aapt add u.apk classes.dex >/dev/null)
zipalign -f -p 4 "$W/u.apk" "$W/a.apk"
apksigner sign --ks "$HERE/signature/pompon.keystore" --ks-pass pass:pompon-tv --out "$OUT/pompon-tv.apk" "$W/a.apk"
apksigner verify -v "$OUT/pompon-tv.apk" | head -4
rm -rf "$W"; ls -la "$OUT/pompon-tv.apk"
