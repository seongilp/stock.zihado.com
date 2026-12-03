#!/usr/bin/env python3
"""data/dashboard.json으로 단일 HTML 정리 페이지(2026-review.html)를 다시 만든다.

출력 위치는 REVIEW_OUT 환경변수로 바꿀 수 있다. 출력 폴더가 없으면 건너뛴다.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "dashboard.json"
TEMPLATE = ROOT / "scripts" / "review_template.html"
DEFAULT_OUT = Path.home() / "work" / "playground" / "investment" / "2026-review.html"
MARKER = "/*DATA*/null/*END*/"
KEYS = ("generatedAt", "asOf", "year", "fx", "summary", "yearStats", "holdings", "series", "bySymbol")


def main():
    out = Path(os.environ.get("REVIEW_OUT", DEFAULT_OUT))
    if not out.parent.is_dir():
        print(f"정리 HTML 건너뜀: {out.parent} 없음")
        return
    data = json.loads(DATA.read_text())
    template = TEMPLATE.read_text()
    if MARKER not in template:
        sys.exit("템플릿에 데이터 자리 표시가 없습니다")
    payload = json.dumps({k: data[k] for k in KEYS}, ensure_ascii=False, separators=(",", ":"))
    html = template.replace(MARKER, payload.replace("</", "<\\/"))
    if out.exists() and out.read_text() == html:
        print("정리 HTML 변경 없음")
        return
    out.write_text(html)
    print(f"정리 HTML 갱신: {out} ({data['asOf']})")


if __name__ == "__main__":
    main()
