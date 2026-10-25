#!/usr/bin/env bash
# Sobe os serviços locais (Supabase + RustFS, compatível com S3, no papel do R2) e gera .env.local e .env.test.
set -euo pipefail
cd "$(dirname "$0")/.."

docker info >/dev/null 2>&1 || { echo "Docker não está rodando." >&2; exit 1; }

npx supabase start -x realtime,storage-api,imgproxy,studio,edge-runtime,logflare,vector,supavisor,postgres-meta

if docker ps -a --format '{{.Names}}' | grep -qx demos-s3; then
  docker start demos-s3 >/dev/null
else
  docker run -d --name demos-s3 -p 9000:9000 \
    -e RUSTFS_ACCESS_KEY=minio -e RUSTFS_SECRET_KEY=minio12345 \
    rustfs/rustfs:latest >/dev/null
fi

eval "$(npx supabase status -o env)"

for file in .env.local .env.test; do
  cat > "$file" <<ENV
NEXT_PUBLIC_SUPABASE_URL=$API_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=$ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY
SUPABASE_DB_URL=$DB_URL
MAILPIT_URL=$MAILPIT_URL
R2_ENDPOINT=http://127.0.0.1:9000
R2_ACCOUNT_ID=local
R2_ACCESS_KEY_ID=minio
R2_SECRET_ACCESS_KEY=minio12345
R2_BUCKET=demos-test
CRON_SECRET=local-cron-secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_EMAIL=contato@example.com
ENV
done

node scripts/setup-bucket.mjs
echo "Serviços prontos. Variáveis em .env.local e .env.test."
