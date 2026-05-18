import numpy as np
from scipy.stats import norm
from scipy.optimize import brentq

def bs_call_price(S, K, T, r, sigma):
    if T <= 0:
        return max(0.0, S - K)

    d1 = (np.log(S / K) + (r + 0.5 * sigma**2) * T) / (sigma * np.sqrt(T))
    d2 = d1 - sigma * np.sqrt(T)

    return S * norm.cdf(d1) - K * np.exp(-r * T) * norm.cdf(d2)


def implied_vol_call(price, S, K, T, r):
    intrinsic = max(0.0, S - K * np.exp(-r * T))
    if price <= intrinsic:
        return None

    def f(sigma):
        return bs_call_price(S, K, T, r, sigma) - price

    try:
        return brentq(f, 0.01, 3.0, maxiter=100)
    except:
        return None
