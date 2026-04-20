#!/bin/bash
set -e

echo "=== Pull latest code ==="
cd /var/www/sun-tower
git pull origin master

echo ""
echo "=== Install deps ==="
npm install --production=false

echo ""
echo "=== Build frontend ==="
npm run build

echo ""
echo "=== Restart API ==="
pm2 restart sun-tower-api

echo ""
echo "=== Done ==="
pm2 list
