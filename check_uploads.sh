#!/bin/bash
echo "=== Uploads dir ==="
ls -la /var/www/sun-tower/uploads 2>/dev/null || echo "NOT FOUND"

echo ""
echo "=== Test file upload API (no auth - expect 401) ==="
curl -s -o /dev/null -w "HTTP_STATUS=%{http_code}" \
  -X POST https://sunneocity.info/api/admin/uploads/file \
  -F "file=@/etc/hostname"

echo ""
echo "=== Test site HTTPS ==="
curl -sk -o /dev/null -w "HTTPS=%{http_code}" https://sunneocity.info/
echo ""

echo "=== PM2 env for sun-tower-api ==="
pm2 env 81 2>/dev/null | grep -E "PORT|DATABASE_URL|NODE_ENV|cwd|pm_cwd" | head -20
