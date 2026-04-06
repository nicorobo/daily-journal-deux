#!/bin/bash
# One-time droplet setup script.
# Run as root on a fresh Ubuntu 24.04 droplet:
#   curl -sSL https://raw.githubusercontent.com/<you>/daily-journal-deux/main/infra/setup-droplet.sh | bash
#
# Prerequisites:
#   - A domain/subdomain pointing at this droplet's IP (for Let's Encrypt)
#   - Set DOMAIN variable below before running

DOMAIN="journal-api.yourdomain.com"   # <-- update this

set -euo pipefail

echo "==> Updating system packages"
apt-get update -y && apt-get upgrade -y

echo "==> Installing Docker"
curl -fsSL https://get.docker.com | sh
systemctl enable --now docker

echo "==> Installing Nginx + Certbot"
apt-get install -y nginx certbot python3-certbot-nginx

echo "==> Writing Nginx config"
cat > /etc/nginx/sites-available/journal-api <<NGINX
server {
    listen 80;
    server_name ${DOMAIN};

    location / {
        proxy_pass         http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade \$http_upgrade;
        proxy_set_header   Connection keep-alive;
        proxy_set_header   Host \$host;
        proxy_set_header   X-Real-IP \$remote_addr;
        proxy_set_header   X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/journal-api /etc/nginx/sites-enabled/
nginx -t
systemctl reload nginx

echo "==> Obtaining Let's Encrypt certificate"
certbot --nginx -d "${DOMAIN}" --non-interactive --agree-tos -m admin@yourdomain.com

echo "==> Creating app directory"
mkdir -p ~/daily-journal

echo "==> Done!"
echo ""
echo "Next steps:"
echo "  1. Add your GitHub Actions deploy SSH public key to ~/.ssh/authorized_keys"
echo "  2. Set these GitHub Secrets: DO_HOST, DO_USER, DO_SSH_KEY, API_KEY, VITE_API_URL, VITE_API_KEY, VITE_CLIENT_ORIGIN"
echo "  3. Push to main to trigger your first deploy"
