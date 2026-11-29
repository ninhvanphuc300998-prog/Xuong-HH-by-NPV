#!/bin/sh
# Mở ứng dụng trong cửa sổ riêng, không có thanh địa chỉ (cần Chrome/Chromium). Không cần cài đặt gì.
DIR="$(cd "$(dirname "$0")" && pwd)"
if command -v google-chrome >/dev/null 2>&1; then exec google-chrome --app="file://$DIR/app/index.html"; fi
if command -v chromium >/dev/null 2>&1; then exec chromium --app="file://$DIR/app/index.html"; fi
if [ -d "/Applications/Google Chrome.app" ]; then exec open -na "Google Chrome" --args --app="file://$DIR/app/index.html"; fi
echo "Không tìm thấy Chrome hoặc Chromium."; exit 1
