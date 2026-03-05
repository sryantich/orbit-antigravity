# Antigravity Base Container Image
# Headless Linux environment for running Antigravity AI agents

FROM debian:bookworm-slim

# Environment
ENV DEBIAN_FRONTEND=noninteractive
ENV DISPLAY=:99
ENV ANTIGRAVITY_HEADLESS=true
ENV NODE_VERSION=20
ENV CHROME_BIN=/usr/bin/chromium

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    # Core utilities
    ca-certificates \
    curl \
    wget \
    git \
    gnupg \
    unzip \
    # Build essentials
    build-essential \
    python3 \
    python3-pip \
    # X11 virtual framebuffer
    xvfb \
    x11-xserver-utils \
    # Browser dependencies
    chromium \
    chromium-driver \
    # D-Bus for Chrome
    dbus-x11 \
    # Fonts
    fonts-liberation \
    fonts-noto-color-emoji \
    # Process management
    supervisor \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js
RUN curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

# Install pnpm
RUN npm install -g pnpm

# Install Antigravity CLI (placeholder - adjust based on actual package)
# In reality, this would be the actual Antigravity installation
RUN npm install -g @anthropic/antigravity-cli || echo "Using mock antigravity"

# Create non-root user for security
RUN useradd -m -s /bin/bash agent \
    && mkdir -p /home/agent/workspace \
    && chown -R agent:agent /home/agent

# Create directory structure
WORKDIR /home/agent/workspace

# Copy supervisor configuration
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf

# Copy entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

# Copy mock antigravity script (for development/testing)
COPY antigravity-mock.sh /usr/local/bin/antigravity
RUN chmod +x /usr/local/bin/antigravity

# Expose ports
# 9222 - Chrome DevTools Protocol
# 3333 - Antigravity daemon
EXPOSE 9222 3333

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -sf http://localhost:3333/health || exit 1

# Run as non-root user
USER agent

ENTRYPOINT ["/entrypoint.sh"]
CMD ["supervisord", "-c", "/etc/supervisor/conf.d/supervisord.conf"]
