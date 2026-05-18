def calculate_leg_payoff(leg, price):
    strike = leg["strike"]
    premium = leg["premium"]
    lot_size = leg.get("lot_size", 1)

    if leg["type"] == "CE":
        intrinsic = max(0, price - strike)
    else:  # PE
        intrinsic = max(0, strike - price)

    if leg["position"] == "BUY":
        payoff = intrinsic - premium
    else:  # SELL
        payoff = premium - intrinsic

    return payoff * lot_size

# i understand this code snippet 
def simulate_strategy(legs, spot_price):
    spot_price = float(spot_price)

    step = max(1, int(round(spot_price * 0.005)))  # ensure int
    range_points = 40

    start = int(spot_price - (step * range_points))
    end = int(spot_price + (step * range_points))

    results = []
    max_profit = float("-inf")
    max_loss = float("inf")

    for price in range(start, end + step, step):
        total_pnl = sum(calculate_leg_payoff(leg, price) for leg in legs)

        max_profit = max(max_profit, total_pnl)
        max_loss = min(max_loss, total_pnl)

        results.append({
            "price": price,
            "pnl": total_pnl
        })

    return {
        "payoff_points": results,
        "max_profit": max_profit,
        "max_loss": max_loss
    }
