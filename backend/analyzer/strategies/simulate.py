def simulate_strategy(
    legs,
    spot_price,
    valuation_mode="EXPIRY",
    T=0,
    r=0.05
):
    spot_price = float(spot_price)

    step = max(1, int(round(spot_price * 0.005)))
    range_points = 40

    start = int(spot_price - step * range_points)
    end = int(spot_price + step * range_points)

    results = []
    max_profit = float("-inf")
    max_loss = float("inf")

    for price in range(start, end + step, step):
        total_pnl = 0

        for leg in legs:
            if valuation_mode == "EXPIRY":
                pnl = calculate_leg_payoff(leg, price)
            else:
                pnl = calculate_leg_pnl_mtm(
                    leg=leg,
                    price=price,
                    T=T,
                    r=r
                )
            total_pnl += pnl

        max_profit = max(max_profit, total_pnl)
        max_loss = min(max_loss, total_pnl)

        results.append({
            "price": price,
            "pnl": round(total_pnl, 2)
        })

    return {
        "payoff_points": results,
        "max_profit": round(max_profit, 2),
        "max_loss": round(max_loss, 2)
    }
from .payoff import calculate_leg_payoff
from .strategy_pricing import calculate_leg_pnl_mtm