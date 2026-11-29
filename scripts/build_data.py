#!/usr/bin/env python3
"""토스증권 CLI에서 계좌 데이터를 읽어 data/dashboard.json 을 만든다.

- 실제 계좌 곡선: 연초 보유 주식 평가액 + 누적 매매 손익 (입출금 제외)
- 무거래 곡선: 연초 보유 주식을 그대로 들고 있었을 때의 평가액
- 달러는 전 기간 현재 환율로 고정 환산
"""
import csv
import io
import json
import os
import subprocess
import sys
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

YEAR = int(os.environ.get("DASH_YEAR", date.today().year))
ACCOUNT = os.environ.get("TOSS_ACCOUNT_SEQ", "1")
HISTORY_FROM = "2025-01-01"
OUT = Path(__file__).resolve().parent.parent / "data" / "dashboard.json"
# 액면분할: 심볼 -> (적용일, 배수). 비수정 주가를 쓰므로 수량을 직접 보정한다.
SPLITS = {"KORU": ("2026-07-15", 20)}
MIN_VALUE_KRW = 1000  # 이보다 작은 소수점 잔량은 무시
US_SESSION_CUTOFF_HOUR = 7  # KST 07시 이전 체결은 전날 미국 세션
RULES = {"core": "PLTR", "core_max": 0.5, "bet_each_max": 0.03, "bet_total_max": 0.10}
KST = timezone(timedelta(hours=9))


def toss(*args, account=False):
    cmd = ["toss"] + (["-a", ACCOUNT] if account else []) + list(args)
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if res.returncode != 0 or res.stdout.lstrip().startswith("오류"):
        raise RuntimeError(f"toss 명령 실패: {' '.join(args)}\n{res.stdout[:300]}{res.stderr[:300]}")
    return res.stdout


def toss_json(*args, account=False):
    return json.loads(toss("--json", *args, account=account))


def toss_csv(*args, account=False):
    return list(csv.DictReader(io.StringIO(toss("--csv", *args, account=account))))


def num(v):
    return float(v) if v not in (None, "") else 0.0


def fetch_candles(symbol, since):
    """since(YYYY-MM-DD) 이전 1거래일까지 포함하도록 일봉을 페이지로 모은다."""
    out, before = {}, None
    for _ in range(8):
        args = ["market", "candles", symbol, "-n", "200", "--no-adjusted"]
        if before:
            args += ["--before", before]
        try:
            rows = toss_csv(*args)
        except RuntimeError:
            break
        new = {r["timestamp"][:10]: num(r["closePrice"]) for r in rows if r.get("closePrice")}
        if not new or set(new) <= set(out):
            break
        out.update(new)
        earliest = min(out)
        if earliest < since or len(rows) < 200:
            break
        before = earliest + "T00:00:00Z"
    return out


def session_date(order):
    d = date.fromisoformat(order["orderedAt"][:10])
    if order["currency"] == "USD" and int(order["orderedAt"][11:13]) < US_SESSION_CUTOFF_HOUR:
        d -= timedelta(days=1)
    return d.isoformat()


def load_fills():
    rows = toss_csv("order", "list", "-s", "CLOSED", "--from", HISTORY_FROM,
                    "--to", date.today().isoformat(), "--all", account=True)
    fills = []
    for r in rows:
        qty = num(r["execution.filledQuantity"])
        if qty <= 0:
            continue
        fills.append({
            "d": session_date(r), "at": r["orderedAt"], "symbol": r["symbol"], "side": r["side"],
            "qty": qty, "amount": num(r["execution.filledAmount"]), "currency": r["currency"],
            "fee": num(r["execution.commission"]) + num(r["execution.tax"]),
        })
    return sorted(fills, key=lambda f: f["at"])


def split_factor(symbol, d):
    """d 시점 수량을 현재(분할 후) 수량 단위로 바꾸는 배수."""
    s = SPLITS.get(symbol)
    return s[1] if s and d < s[0] else 1


def main():
    year_start, prev_close_day = f"{YEAR}-01-01", f"{YEAR - 1}-12-31"
    fx = num(toss_json("info", "fx")["rate"])
    hold = toss_json("account", "holdings", account=True)
    cash = {c["currency"]: num(c["cashBuyingPower"]) for c in toss_json("account", "buying-power", account=True)}
    fills = load_fills()
    yfills = [f for f in fills if f["d"] >= year_start]

    items = hold["items"]
    cur_qty = {i["symbol"]: num(i["quantity"]) for i in items}
    currency = {i["symbol"]: i["currency"] for i in items}
    currency.update({f["symbol"]: f["currency"] for f in fills})
    rate = lambda s: fx if currency[s] == "USD" else 1.0

    # 연초 보유 수량 = 현재 수량에서 올해 체결을 되돌린 값 (현재 수량 단위)
    start_qty = defaultdict(float, cur_qty)
    for f in yfills:
        q = f["qty"] * split_factor(f["symbol"], f["d"])
        start_qty[f["symbol"]] += -q if f["side"] == "BUY" else q
    symbols = sorted({s for s, q in start_qty.items() if abs(q) > 1e-9} | {f["symbol"] for f in yfills} | set(cur_qty))

    info = {}
    for s in symbols:
        try:
            info[s] = toss_json("stock", "info", s)[0]
        except Exception as e:  # 상장폐지 등 조회 실패는 심볼명으로 대체
            print(f"경고: {s} 종목정보 조회 실패 ({e})", file=sys.stderr)
            info[s] = {"name": s, "leverageFactor": None}
    name = lambda s: info[s].get("name") or s
    lev = lambda s: info[s].get("leverageFactor") not in (None, "", "1", "1.0")

    prices = {s: fetch_candles(s, prev_close_day) for s in symbols}
    # 분할 전 종가를 현재 수량 단위 가격으로 맞춘다
    for s, (sd, k) in SPLITS.items():
        if s in prices:
            prices[s] = {d: (p / k if d < sd else p) for d, p in prices[s].items()}

    def px(s, d):
        ds = [x for x in prices[s] if x <= d]
        return prices[s][max(ds)] if ds else None

    start_pos = {s: q for s, q in start_qty.items()
                 if abs(q) > 1e-9 and (px(s, prev_close_day) or 0) * abs(q) * rate(s) >= MIN_VALUE_KRW}
    days = sorted({d for s in symbols for d in prices[s] if d >= prev_close_day})
    by_day = defaultdict(list)
    for f in yfills:
        by_day[f["d"]].append(f)

    pos, cashflow, series = dict(start_pos), 0.0, []
    sym_cash = defaultdict(float)
    pending = sorted(by_day)
    for d in days:
        while pending and pending[0] <= d:
            for f in by_day[pending.pop(0)]:
                s, m = f["symbol"], rate(f["symbol"])
                q = f["qty"] * split_factor(s, f["d"])
                sign = 1 if f["side"] == "BUY" else -1
                pos[s] = pos.get(s, 0.0) + sign * q
                flow = (-sign * f["amount"] - f["fee"]) * m
                cashflow += flow
                sym_cash[s] += flow
        value = lambda p: sum(q * (px(s, d) or 0) * rate(s) for s, q in p.items() if abs(q) > 1e-9)
        series.append({"d": d, "a": round(value(pos) + cashflow), "n": round(value(start_pos))})

    first, last = series[0], series[-1]
    by_symbol = []
    for s in symbols:
        sv = start_pos.get(s, 0.0) * (px(s, prev_close_day) or 0) * rate(s)
        ev = pos.get(s, 0.0) * (px(s, last["d"]) or 0) * rate(s)
        hv = start_pos.get(s, 0.0) * (px(s, last["d"]) or 0) * rate(s)
        pnl = ev + sym_cash[s] - sv
        if abs(pnl) < 1 and abs(sv) < 1:
            continue
        by_symbol.append({"symbol": s, "name": name(s), "pnl": round(pnl), "noTradePnl": round(hv - sv),
                          "held": abs(pos.get(s, 0.0)) > 1e-9, "leveraged": lev(s)})
    by_symbol.sort(key=lambda r: r["pnl"])

    usd_stock, krw_stock = num(hold["marketValue"]["amount"]["usd"]), num(hold["marketValue"]["amount"]["krw"])
    total = (usd_stock + cash.get("USD", 0)) * fx + krw_stock + cash.get("KRW", 0)
    holdings = []
    for i in items:
        v = num(i["marketValue"]["amount"]) * rate(i["symbol"])
        if v < MIN_VALUE_KRW:
            continue
        day = num(i["dailyProfitLoss"]["amount"])
        base = num(i["marketValue"]["amount"]) - day
        holdings.append({
            "symbol": i["symbol"], "name": i["name"], "currency": i["currency"], "qty": num(i["quantity"]),
            "avg": num(i["averagePurchasePrice"]), "price": num(i["lastPrice"]),
            "value": num(i["marketValue"]["amount"]), "valueKrw": round(v), "weight": v / total,
            "pnl": num(i["profitLoss"]["amount"]), "pnlRate": num(i["profitLoss"]["rate"]),
            "dayRate": day / base if base else 0.0, "leveraged": lev(i["symbol"]),
        })
    holdings.sort(key=lambda h: -h["valueKrw"])

    core = next((h for h in holdings if h["symbol"] == RULES["core"]), None)
    bets = [h for h in holdings if h["symbol"] != RULES["core"]]
    levs = [h for h in holdings if h["leveraged"]]
    bet_total = sum(h["weight"] for h in bets)
    biggest = max(bets, key=lambda h: h["weight"], default=None)
    rules = [
        {"label": f"{RULES['core']} 비중 {RULES['core_max']:.0%} 이하", "value": f"{core['weight']:.1%}" if core else "0%",
         "ok": bool(core) and core["weight"] <= RULES["core_max"]},
        {"label": "레버리지·인버스 보유 없음", "value": f"{len(levs)}종목" if levs else "없음", "ok": not levs},
        {"label": f"베팅 한 종목 {RULES['bet_each_max']:.0%} 이하", "value": f"{biggest['name']} {biggest['weight']:.1%}" if biggest else "없음",
         "ok": not biggest or biggest["weight"] <= RULES["bet_each_max"]},
        {"label": f"베팅 합계 {RULES['bet_total_max']:.0%} 이하", "value": f"{bet_total:.1%}", "ok": bet_total <= RULES["bet_total_max"]},
    ]

    monthly = {}
    for p in series:
        monthly[p["d"][:7]] = p
    gap_day = min(series, key=lambda p: p["a"] - p["n"])
    trades = [{"d": f["d"], "symbol": f["symbol"], "name": name(f["symbol"]), "side": f["side"], "qty": f["qty"],
               "price": f["amount"] / f["qty"], "amount": f["amount"], "currency": f["currency"]}
              for f in reversed(yfills)]

    data = {
        "generatedAt": datetime.now(KST).isoformat(timespec="minutes"), "asOf": last["d"], "year": YEAR, "fx": fx,
        "summary": {
            "total": round(total), "usStockUsd": usd_stock, "usdCash": cash.get("USD", 0.0),
            "krStock": krw_stock, "krwCash": cash.get("KRW", 0.0),
            "pnlUsd": num(hold["profitLoss"]["amount"]["usd"]), "pnlKrw": num(hold["profitLoss"]["amount"]["krw"]),
            "returnRate": num(hold["profitLoss"]["rate"]),
            "dayUsd": num(hold["dailyProfitLoss"]["amount"]["usd"]), "dayKrw": num(hold["dailyProfitLoss"]["amount"]["krw"]),
        },
        "yearStats": {"start": first["a"], "actual": last["a"], "noTrade": last["n"],
                      "actualPnl": last["a"] - first["a"], "noTradePnl": last["n"] - first["n"],
                      "gap": last["a"] - last["n"], "maxGap": gap_day},
        "holdings": holdings, "rules": rules, "series": series,
        "monthly": [{"m": m, **{k: p[k] for k in ("a", "n")}} for m, p in monthly.items()],
        "bySymbol": by_symbol, "trades": trades,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        try:
            old = json.loads(OUT.read_text())
        except ValueError:
            old = None
        strip = lambda d: {k: v for k, v in d.items() if k != "generatedAt"}
        # 갱신 시각만 다르면 파일을 건드리지 않는다 (불필요한 배포·커밋 방지)
        if old and strip(old) == json.loads(json.dumps(strip(data))):
            print("변경 없음")
            return
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"{OUT} 저장: 총자산 {total:,.0f}원, 실제 {last['a']:,} / 무거래 {last['n']:,} ({last['d']})")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"실패: {e}", file=sys.stderr)
        sys.exit(1)
