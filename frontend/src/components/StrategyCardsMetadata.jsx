const STRATEGY_CARDS = {
  BULLISH: [
    {
      name: "Long Call",
      payoff: "↗",
      risk: "Limited",
      reward: "Unlimited"
    },
    {
      name: "Bull Call Spread",
      payoff: "↗─",
      risk: "Limited",
      reward: "Limited"
    }
  ],

  BEARISH: [
    {
      name: "Long Put",
      payoff: "↘",
      risk: "Limited",
      reward: "Unlimited"
    },
    {
      name: "Bear Put Spread",
      payoff: "↘─",
      risk: "Limited",
      reward: "Limited"
    }
  ],

  NEUTRAL: [
    {
      name: "Iron Condor",
      payoff: "∩",
      risk: "Limited",
      reward: "Limited",

      legsTemplate: [
        { position: "BUY",  type: "PE", offset: -2 },
        { position: "SELL", type: "PE", offset: -1 },
        { position: "SELL", type: "CE", offset: +1 },
        { position: "BUY",  type: "CE", offset: +2 }
      ],

      defaultLotQty: 1
    }
  ]
};
export default STRATEGY_CARDS;