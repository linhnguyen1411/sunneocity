#!/bin/bash
set -e
cd /mnt/c/Users/linhn/workspace/sun-tower
git add index.html src/lib/seo.ts src/pages/LandingPage.tsx src/pages/ProjectLandingPage.tsx src/pages/AdminPage.tsx
git commit -m "feat: SEO - Fours Tower title, OG meta, JSON-LD, useSeoMeta per page"
git push origin master
