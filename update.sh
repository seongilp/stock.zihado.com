#!/bin/bash
# 토스 CLI에서 데이터를 새로 뽑고, 바뀐 게 있으면 빌드·배포·커밋·푸시한다.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin:$PATH"
echo "== $(date '+%Y-%m-%d %H:%M:%S') 갱신 시작"

python3 scripts/build_data.py
python3 scripts/build_review.py
if git diff --quiet -- data/dashboard.json; then
  echo "데이터 변경 없음: 배포 생략"
  exit 0
fi

pnpm build
pnpm exec wrangler deploy
git add data/dashboard.json
git commit -q -m "chore: 데이터 갱신 $(date '+%Y-%m-%d %H:%M')"
git push -q
echo "완료: https://stock.zihado.com"
