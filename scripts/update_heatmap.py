"""Refresh heatmap/data.json with each Nasdaq-100 constituent's latest daily % change.

Runs on GitHub Actions after the US close (see .github/workflows/heatmap.yml).
Tile sizes come from heatmap/constituents.json (Nasdaq's official NDX weights);
only the daily change is fetched here. If prices cannot be fetched, the existing
data.json is left untouched so the site never shows a broken map.
"""
import json, sys, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONS = ROOT / "heatmap" / "constituents.json"
OUT = ROOT / "heatmap" / "data.json"


def fetch_closes(tickers):
    """Return {ticker: (last_date, last_close, prev_close)} using yfinance."""
    import yfinance as yf
    df = yf.download(tickers, period="10d", interval="1d", auto_adjust=False,
                     progress=False, group_by="column", threads=True)
    close = df["Close"]
    res = {}
    for t in tickers:
        if t not in close:
            continue
        s = close[t].dropna()
        if len(s) >= 2:
            res[t] = (s.index[-1].date().isoformat(), float(s.iloc[-1]), float(s.iloc[-2]))
    return res


def build(cons, closes, source):
    merge = cons.get("merge", {})
    fetch_dates = [v[0] for v in closes.values()]
    if not fetch_dates:
        raise RuntimeError("no prices fetched")
    asof = max(set(fetch_dates), key=fetch_dates.count)  # most common trading date

    def chg_of(t):
        v = closes.get(t)
        if not v or v[0] != asof or v[2] == 0:
            return None
        return round((v[1] / v[2] - 1) * 100, 2)

    sectors, missing = [], []
    for s in cons["sectors"]:
        items = []
        for it in s["tickers"]:
            k = it["k"]
            if k in merge:  # e.g. GOOGL + GOOG shown as one tile, weight-averaged move
                parts = [(chg_of(p), w) for p, w in merge[k].items()]
                parts = [(c, w) for c, w in parts if c is not None]
                c = round(sum(c * w for c, w in parts) / sum(w for _, w in parts), 2) if parts else None
            else:
                c = chg_of(k)
            if c is None:
                missing.append(k)
            items.append({"k": k, "w": it["w"], "chg": c})
        sectors.append({"zh": s["zh"], "en": s["en"], "items": items})
    if len(missing) > 15:
        raise RuntimeError(f"too many missing tickers: {missing}")
    return {
        "status": "live",
        "asof": asof,
        "source": source,
        "updated_utc": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
        "weights_asof": cons["weights_asof"],
        "weights_source": cons["weights_source"],
        "missing": missing,
        "sectors": sectors,
    }


def main():
    cons = json.loads(CONS.read_text(encoding="utf-8"))
    tickers = []
    for s in cons["sectors"]:
        for it in s["tickers"]:
            tickers += list(cons.get("merge", {}).get(it["k"], {it["k"]: 0}).keys())
    try:
        closes = fetch_closes(tickers)
        data = build(cons, closes, "Yahoo Finance (daily close)")
    except Exception as e:  # keep the last good file
        print(f"update skipped: {e}", file=sys.stderr)
        return 0
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"updated {data['asof']}, missing {data['missing']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
