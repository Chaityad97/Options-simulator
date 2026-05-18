import yfinance as yf
import pandas as pd

def diagnose_yahoo_options(symbol):
    ticker = yf.Ticker(symbol)

    spot = ticker.info.get("regularMarketPrice")
    print(f"\nSymbol: {symbol}")
    print(f"Spot price: {spot}")

    if spot is None or spot <= 0:
        print("❌ Invalid spot price")
        return

    expiries = ticker.options
    today = pd.Timestamp.today().normalize()

    report = []

    for expiry in expiries:
        expiry_date = pd.to_datetime(expiry).normalize()
        dte = (expiry_date - today).days

        try:
            chain = ticker.option_chain(expiry)
            calls = chain.calls.copy()
        except Exception as e:
            print(f"{expiry}: failed to load ({e})")
            continue

        total = len(calls)

        if total == 0:
            continue

        iv_non_null = calls["impliedVolatility"].notna().sum()
        iv_positive = (calls["impliedVolatility"] > 0).sum()

        bid_positive = (calls["bid"] > 0).sum()
        ask_positive = (calls["ask"] > 0).sum()

        # IV sanity buckets
        iv_lt_5 = (calls["impliedVolatility"] < 0.05).sum()
        iv_5_200 = ((calls["impliedVolatility"] >= 0.05) & (calls["impliedVolatility"] <= 2.0)).sum()
        iv_gt_200 = (calls["impliedVolatility"] > 2.0).sum()

        # Moneyness
        calls["moneyness"] = calls["strike"] / spot
        atm_band = ((calls["moneyness"] >= 0.9) & (calls["moneyness"] <= 1.1)).sum()

        report.append({
            "expiry": expiry,
            "dte": dte,
            "total_strikes": total,
            "iv_non_null": iv_non_null,
            "iv_positive": iv_positive,
            "bid>0": bid_positive,
            "ask>0": ask_positive,
            "iv_5%_to_200%": iv_5_200,
            "iv_gt_200%": iv_gt_200,
            "atm_strikes_(0.9-1.1)": atm_band
        })

    df = pd.DataFrame(report)

    # Sort by expiry
    df = df.sort_values("dte")

    print("\n===== Yahoo Options Diagnostics =====")
    print(df.to_string(index=False))

    return df
diagnose_yahoo_options("AAPL")
diagnose_yahoo_options("MSFT")
diagnose_yahoo_options("NVDA")
diagnose_yahoo_options("^NIFTY")
