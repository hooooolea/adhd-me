#!/usr/bin/env bash
# 打包 macOS 桌面版「adhd-me」
# 用法：bash mac/build.sh

set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
APP="$HERE/adhd-me.app"
BIN="$APP/Contents/MacOS/MenuBarPlanner"
MODULE_CACHE="/tmp/adhdme-swift-module-cache"

mkdir -p "$MODULE_CACHE"

rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources/site"

cp "$HERE/AppIcon.icns" "$APP/Contents/Resources/AppIcon.icns"

# 把网页一起打进 App，避免 macOS 隐私权限挡住读取桌面文件
cp "$ROOT/index.html" "$ROOT/styles.css" "$ROOT/app.js" "$ROOT/config.js" \
   "$ROOT/favicon-32.png" "$ROOT/apple-touch-icon.png" \
   "$ROOT/manifest.webmanifest" "$ROOT/sw.js" "$ROOT/pwa-192.png" "$ROOT/pwa-512.png" "$ROOT/pwa-maskable.png" \
   "$APP/Contents/Resources/site/"
mkdir -p "$APP/Contents/Resources/site/vendor"
cp "$ROOT/vendor/supabase.js" "$APP/Contents/Resources/site/vendor/"
cp -R "$ROOT/fonts" "$APP/Contents/Resources/site/"

cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key><string>adhd-me</string>
  <key>CFBundleDisplayName</key><string>adhd-me</string>
  <key>CFBundleIdentifier</key><string>local.adhdme.menubar</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleExecutable</key><string>MenuBarPlanner</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>LSMinimumSystemVersion</key><string>14.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSAppTransportSecurity</key>
  <dict>
    <key>NSAllowsLocalNetworking</key><true/>
  </dict>
  <key>SitePath</key><string>$ROOT</string>
</dict>
</plist>
PLIST

swiftc -O -target arm64-apple-macosx14.0 \
  -module-cache-path "$MODULE_CACHE" \
  -o "$BIN" "$HERE/MenuBarPlanner.swift" \
  -framework AppKit -framework WebKit -framework Network

codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true

echo "已生成：$APP"
echo "运行：open \"$APP\""
