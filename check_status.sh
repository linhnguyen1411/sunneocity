#!/bin/bash
echo "=== PM2 ==="
pm2 list

echo ""
echo "=== API health ==="
curl -s -o /dev/null -w "HTTP %{http_code}" http://127.0.0.1:3010/api/public/settings/general
echo ""

echo ""
echo "=== Nginx sites-enabled ==="
ls -la /etc/nginx/sites-enabled/

echo ""
echo "=== DNS check ==="
host sunneocity.info 2>/dev/null || nslookup sunneocity.info 2>/dev/null | grep Address | tail -1

echo ""
echo "=== SSL cert ==="
ls /etc/letsencrypt/live/ 2>/dev/null || echo "No certs"
