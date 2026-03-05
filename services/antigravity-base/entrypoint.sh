#!/bin/bash
set -e

# Start D-Bus daemon
if [ ! -d /var/run/dbus ]; then
    sudo mkdir -p /var/run/dbus
fi
sudo dbus-daemon --system --fork 2>/dev/null || true

# Start Xvfb (virtual framebuffer)
echo "Starting Xvfb..."
Xvfb :99 -screen 0 1920x1080x24 -ac +extension GLX +render -noreset &
XVFB_PID=$!

# Wait for Xvfb to start
sleep 2

# Verify Xvfb is running
if ! kill -0 $XVFB_PID 2>/dev/null; then
    echo "ERROR: Xvfb failed to start"
    exit 1
fi

echo "Xvfb started on display :99"

# Set up Chrome user data directory
mkdir -p /home/agent/.config/chromium

# Start Chromium in headless mode with remote debugging
echo "Starting headless Chromium..."
chromium \
    --headless=new \
    --disable-gpu \
    --no-sandbox \
    --disable-dev-shm-usage \
    --disable-software-rasterizer \
    --remote-debugging-address=0.0.0.0 \
    --remote-debugging-port=9222 \
    --user-data-dir=/home/agent/.config/chromium \
    &

# Wait for Chrome to start
sleep 2

echo "Chromium started on port 9222"

# Print instance info
echo "====================================="
echo "Antigravity Container Ready"
echo "Instance ID: ${INSTANCE_ID:-unknown}"
echo "Display: $DISPLAY"
echo "Chrome DevTools: http://localhost:9222"
echo "Antigravity Daemon: http://localhost:3333"
echo "====================================="

# Execute the main command
exec "$@"
