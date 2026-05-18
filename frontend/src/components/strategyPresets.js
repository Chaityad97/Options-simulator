export const STRATEGY_PRESETS = {
  "Long Call": ({ strike }) => ([
    {
      position: "BUY",
      type: "CE",
      strike,
      premium: 0,
      lot_size: 1
    }
  ]),

  "Long Put": ({ strike }) => ([
    {
      position: "BUY",
      type: "PE",
      strike,
      premium: 0,
      lot_size: 1
    }
  ]),

  "Bull Call Spread": ({ strike, strikes }) => {
    const higherStrike = strikes.find(s => s > strike);

    return [
      {
        position: "BUY",
        type: "CE",
        strike,
        premium: 0,
        lot_size: 1
      },
      {
        position: "SELL",
        type: "CE",
        strike: higherStrike,
        premium: 0,
        lot_size: 1
      }
    ];
  },

  "Bear Put Spread": ({ strike, strikes }) => {
    const lowerStrike = [...strikes].reverse().find(s => s < strike);

    return [
      {
        position: "BUY",
        type: "PE",
        strike,
        premium: 0,
        lot_size: 1
      },
      {
        position: "SELL",
        type: "PE",
        strike: lowerStrike,
        premium: 0,
        lot_size: 1
      }
    ];
  },

  "Short Straddle": ({ strike }) => ([
    {
      position: "SELL",
      type: "CE",
      strike,
      premium: 0,
      lot_size: 1
    },
    {
      position: "SELL",
      type: "PE",
      strike,
      premium: 0,
      lot_size: 1
    }
  ]),

  "Iron Condor": ({ strike, strikes }) => {
    const lowerPut = strikes.find(s => s < strike);
    const upperCall = strikes.find(s => s > strike);

    return [
      { position: "SELL", type: "PE", strike: lowerPut, premium: 0, lot_size: 1 },
      { position: "BUY",  type: "PE", strike: lowerPut - 50, premium: 0, lot_size: 1 },
      { position: "SELL", type: "CE", strike: upperCall, premium: 0, lot_size: 1 },
      { position: "BUY",  type: "CE", strike: upperCall + 50, premium: 0, lot_size: 1 }
    ];
  }
};
