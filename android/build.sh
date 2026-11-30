#!/usr/bin/env bash
# Build mobile-cc.apk without Gradle: javac -> d8 -> aapt2 -> zipalign -> apksigner
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-$(ls -d ~/.local/jdk/jdk-17* | head -1)}"
export PATH="$JAVA_HOME/bin:$PATH"
SDK=~/Android/Sdk
BT=$SDK/build-tools/35.0.0
JAR=$SDK/platforms/android-35/android.jar
KS=release.keystore
rm -rf build && mkdir -p build/classes build/dex build/gen/kr/manig/mobilecc
# Server URL: MOBILE_CC_URL, or android/server.url (gitignored), e.g. https://my-pc.tailXXXX.ts.net
URL="${MOBILE_CC_URL:-$(cat server.url 2>/dev/null || true)}"
URL="${URL%/}"
[[ "$URL" == https://* ]] || { echo "Set MOBILE_CC_URL or write your https URL to android/server.url" >&2; exit 1; }
printf 'package kr.manig.mobilecc;\nfinal class Config { static final String BASE = "%s"; }\n' "$URL" > build/gen/kr/manig/mobilecc/Config.java
[ -f "$KS" ] || keytool -genkeypair -keystore "$KS" -storepass mobilecc -keypass mobilecc \
  -alias mcc -keyalg RSA -keysize 2048 -validity 36500 -dname "CN=mobile-cc" >/dev/null
"$BT/aapt2" compile --dir res -o build/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -o build/unsigned.apk build/res.zip
javac -source 11 -target 11 -classpath "$JAR" -d build/classes $(find src build/gen -name '*.java') 2>&1 | grep -v "bootstrap classpath" || true
"$BT/d8" --min-api 26 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
python3 -c "import zipfile; zipfile.ZipFile('build/unsigned.apk','a',zipfile.ZIP_DEFLATED).write('build/dex/classes.dex','classes.dex')"
"$BT/zipalign" -f 4 build/unsigned.apk build/aligned.apk
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:mobilecc --ks-key-alias mcc --out mobile-cc.apk build/aligned.apk
rm -f mobile-cc.apk.idsig
cp mobile-cc.apk ../static/mobile-cc.apk
# drop it in the shared folder too (MOBILE_CC_SHARED, default ~/shared) so the phone can grab it from Files
SHARED_DIR="${MOBILE_CC_SHARED:-$HOME/shared}"
[ -d "$SHARED_DIR" ] && cp mobile-cc.apk "$SHARED_DIR/mobile-cc.apk" && echo "copied to $SHARED_DIR/mobile-cc.apk"
echo "built $(pwd)/mobile-cc.apk"
