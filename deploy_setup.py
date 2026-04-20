#!/usr/bin/env python3
"""Deploy setup script - runs on VPS"""
import subprocess, os, sys

PW = "suntower2026"
DB_USER = "sun_tower_user"
DB_NAME = "sun_tower"
DB_URL = f"postgresql://{DB_USER}:{PW}@127.0.0.1:5432/{DB_NAME}"

# Reset DB password
sql = f"ALTER USER {DB_USER} WITH PASSWORD '{PW}';"
r = subprocess.run(["runuser", "-u", "postgres", "--", "psql", "-c", sql],
                   capture_output=True, text=True)
print("ALTER ROLE:", r.stdout.strip(), r.stderr.strip())

# Test connection
r2 = subprocess.run(["psql", DB_URL, "-c", "SELECT 1 AS ok;"],
                    capture_output=True, text=True)
print("CONNECT TEST:", r2.stdout.strip() or r2.stderr.strip())

if r2.returncode != 0:
    print("ERROR: DB connection failed. Check pg_hba.conf.", file=sys.stderr)
    sys.exit(1)

print("DB OK")

# Write .env
env_content = f"""DATABASE_URL={DB_URL}
ADMIN_PASSWORD=SunAdmin2026
ADMIN_SESSION_SECRET=sunneocity-cms-session-secret-2026-prod
PORT=3010
APP_URL=https://sunneocity.info
NODE_ENV=production
"""
env_path = "/var/www/sun-tower/.env"
with open(env_path, "w") as f:
    f.write(env_content)
os.chmod(env_path, 0o600)
print("ENV written OK")
print(env_content)
