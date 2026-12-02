#!/usr/bin/env bash
# Opens Closetly on the iPhone (Expo Go) from anywhere.
# Usage: ./iphone.sh
set -euo pipefail
cd "$(dirname "$0")"

SHARED="$HOME/shared/closetly-qrcode.png"

echo "== Closetly -> iPhone =="

# 1. Expo login (only asks once; the session is saved on this computer)
if ! npx expo whoami >/dev/null 2>&1; then
  echo
  echo "Log in to your Expo account (free: https://expo.dev/signup)."
  echo "Use the SAME account in the Expo Go app on the iPhone."
  npx expo login --no-browser
fi
echo "Logged in as: $(npx expo whoami)"

# 2. Stop any old Closetly server still holding the ports
for port in 8081 8082; do
  pid=$(lsof -ti tcp:"$port" 2>/dev/null || true)
  [ -n "$pid" ] && kill $pid 2>/dev/null || true
done
sleep 1

# 3. Save the QR code to ~/shared once the tunnel is up (runs in background)
(
  for _ in $(seq 1 120); do
    host=$(curl -s localhost:4040/api/tunnels 2>/dev/null | grep -o 'https://[^"]*exp.direct' | head -1 || true)
    if [ -n "$host" ]; then
      url="exp://${host#https://}"
      npx --yes qrcode -w 600 -o "$SHARED" "$url" >/dev/null 2>&1 \
        && echo -e "\n>> QR code saved to $SHARED  ($url)\n"
      exit 0
    fi
    sleep 1
  done
) &

# 4. Start the tunnel; the QR code also shows right here in the terminal
echo
echo "On the iPhone: open the Camera and scan the QR code below."
echo "Keep this window open while using the app. Ctrl+C to stop."
echo
npx expo start --tunnel ngrok --port 8081
