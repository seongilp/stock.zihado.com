#!/bin/bash
# 토스 CLI에서 데이터를 새로 뽑아 빌드·배포하고, 데이터 변경을 커밋·푸시한다.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:$PATH"

python3 scripts/build_data.py
pnpm build
pnpm exec wrangler deploy

if ! git diff --quiet -- data/dashboard.json; then
  git add data/dashboard.json
  git commit -q -m "chore: 데이터 갱신 $(date +%Y-%m-%d)"
  git push -q
fi
echo "완료: https://stock.zihado.com"
