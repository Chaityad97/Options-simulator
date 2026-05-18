def calculate_leg_pnl_mtm(leg, price, T, r):
    K = leg["strike"]
    premium = leg["premium"]
    lot_size = leg.get("lot_size", 1)

    sigma = leg.get("iv")
    if sigma is None or sigma <= 0:
        raise ValueError("IV missing or invalid for leg")

    option_price = black_scholes_price(
        S=price,
        K=K,
        T=T,
        r=r,
        sigma=sigma,
        option_type=leg["type"]
    )

    pnl = (
        option_price - premium
        if leg["position"] == "BUY"
        else premium - option_price
    )

    return pnl * lot_size
import math
from scipy.stats import norm                
from .pricing import black_scholes_price