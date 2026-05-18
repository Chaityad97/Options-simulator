# ticker.py
import yfinance as yf
import pandas as pd

def explore_ticker(symbol):
    print(f"\n=== Exploring Ticker: {symbol} ===")
    ticker = yf.Ticker(symbol)

    # 1️⃣ Basic info
    try:
        info = ticker.info
        print(f"Name: {info.get('longName', 'N/A')}")
        print(f"Exchange: {info.get('exchange', 'N/A')}")
        print(f"Currency: {info.get('currency', 'N/A')}")
        print(f"Market Price: {info.get('regularMarketPrice', 'N/A')}")
    except Exception as e:
        print("Error fetching basic info:", e)

    # 2️⃣ Available expirations (for options)
    try:
        expirations = ticker.options
        print(f"\nAvailable Expirations ({len(expirations)}):")
        print(expirations)
    except Exception as e:
        print("Error fetching expirations:", e)
        return

    # 3️⃣ Pick the nearest expiry (for example)
    if not expirations:
        print("⚠️ No options available for this symbol.")
        return

    nearest_expiry = expirations[0]
    print(f"\nFetching Option Chain for nearest expiry: {nearest_expiry}")

    try:
        chain = ticker.option_chain(nearest_expiry)
        calls = chain.calls
        puts = chain.puts

        print(f"\nCalls Sample ({len(calls)} rows):")
        print(calls.head(5)[["strike", "lastPrice", "impliedVolatility", "openInterest", "volume"]])

        print(f"\nPuts Sample ({len(puts)} rows):")
        print(puts.head(5)[["strike", "lastPrice", "impliedVolatility", "openInterest", "volume"]])

    except Exception as e:
        print("Error fetching option chain:", e)


if __name__ == "__main__":
    symbols = ["AAPL", "TSLA", "MSFT", "^NSEI", "^NSEBANK", "INFY.NS", "RELIANCE.NS"]

    for s in symbols:
        explore_ticker(s)
