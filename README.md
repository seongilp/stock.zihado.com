# stock.zihado.com

토스증권 계좌를 한눈에 보는 개인 대시보드입니다. 투자 권유가 아닌 개인 기록입니다.

- 총자산, 보유 종목, 운용 규칙 점검
- 올해 실제 계좌와 "아무 거래도 안 했다면"의 비교 그래프
- 종목별 손익, 체결 내역

## 구조

- `scripts/build_data.py`: 토스증권 CLI(`toss`)에서 보유·주문·일봉을 읽어 `data/dashboard.json`을 만듭니다.
- `app/`, `components/`, `lib/`: Next.js 정적 사이트. 빌드할 때 `data/dashboard.json`을 읽습니다.
- `wrangler.jsonc`: Cloudflare Workers 정적 자산으로 `stock.zihado.com`에 배포합니다.

## 갱신

```bash
./update.sh   # 데이터 생성 → 빌드 → 배포 → 데이터 커밋·푸시
```

`toss` CLI 로그인이 된 컴퓨터에서만 실행할 수 있습니다. 계좌 번호는 `TOSS_ACCOUNT_SEQ`(기본 1), 기준 연도는 `DASH_YEAR`(기본 올해)로 바꿉니다.

## 계산 방식

- 실제 곡선: 연초 보유 주식 평가액 + 누적 매매 손익. 입출금은 제외합니다.
- 무거래 곡선: 연초 보유 주식을 그대로 들고 있었을 때의 평가액.
- 달러는 전 기간 현재 환율로 고정 환산합니다.
- 미국 주문 중 한국시간 07시 이전 체결분은 전날 세션으로 처리합니다.

## 자동 갱신

macOS LaunchAgent `com.zihado.stock-dashboard`가 매시 5분에 `update.sh`를 실행합니다. 데이터가 바뀌지 않았으면 배포와 커밋을 건너뜁니다.

- 로그: `~/Library/Logs/stock-dashboard.log`
- 중지: `launchctl bootout gui/$(id -u)/com.zihado.stock-dashboard`
