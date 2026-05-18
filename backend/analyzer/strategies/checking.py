from nsepython import nse_optionchain_scrapper

data = nse_optionchain_scrapper("NIFTY")
print(data.keys())  # should show 'records', 'expiryDates', etc.
from nsepython import nse_optionchain_scrapper

data = nse_optionchain_scrapper("BANKNIFTY")  # try another index
print(data.keys())

data = nse_optionchain_scrapper("RELIANCE")  # try a stock
print(data.keys())
