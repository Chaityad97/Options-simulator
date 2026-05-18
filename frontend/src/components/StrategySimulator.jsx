import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import "./StrategySimulator.css";
// i am using this 
import StrategyCard from "./StrategyCard.jsx";
import { STRATEGY_PRESETS } from "./strategyPresets";



const US_SYMBOLS = [
  { symbol: "SPY", name: "S&P 500 ETF" },
  { symbol: "QQQ", name: "Nasdaq 100 ETF" },
  { symbol: "IWM", name: "Russell 2000 ETF" },
  { symbol: "DIA", name: "Dow Jones ETF" },
  { symbol: "AAPL", name: "Apple Inc" },
  { symbol: "MSFT", name: "Microsoft Corp" },
  { symbol: "AMZN", name: "Amazon.com Inc" },
  { symbol: "GOOGL", name: "Alphabet Inc" },
  { symbol: "NVDA", name: "NVIDIA Corp" },
  { symbol: "TSLA", name: "Tesla Inc" }
];
// i am using this for just information about strategies
import  STRATEGY_CARDS  from "./StrategyCardsMetadata";

const StrategySimulator = () => {
  // this is for modal for strategy presets 
  const [strategyConfig, setStrategyConfig] = useState(null);

  const [symbol, setSymbol] = useState(US_SYMBOLS[0].symbol);
  const [spot, setSpot] = useState("");
  const [direction, setDirection] = useState("BULLISH");
  const [selectedStrategy, setSelectedStrategy] = useState(null);

  const [expiries, setExpiries] = useState([]);
  const [selectedExpiry, setSelectedExpiry] = useState("");
  const [strikes, setStrikes] = useState([]);
  const [selectedStrike, setSelectedStrike] = useState("");
// this is to select date if it differs from expiry
  const [payoffDate, setPayoffDate] = useState("");
// this is to select valuation mode EXPIRY or PAYOFF DATE
  const [valuationMode, setValuationMode] = useState("EXPIRY");

// these need to change later and get actual values
  
  const [r, setR] = useState(0.05);        // 5% risk-free

 const [chartData, setChartData] = useState([]);
  const [maxProfit, setMaxProfit] = useState(null);
  const [maxLoss, setMaxLoss] = useState(null);

// we are fetching option chain data even in frontend
const [optionChain, setOptionChain] = useState(null);



// fetching option chain 
  useEffect(() => {
    if (!symbol) return;

    const fetchSpot = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/spot/${symbol}/`
        );
        setSpot(res.data.spot_price);
      } catch (err) {
        console.error("Failed to fetch spot price", err);
      }
    };

    fetchSpot();
  }, [symbol]);

  const [legs, setLegs] = useState([
    {
      position: "BUY",
      type: "CE",
      strike: 20000,
      premium: 100,
      lot_size: 50
    }
  ]);
  useEffect(() => {
  if (!symbol || !selectedExpiry) return;

  const fetchOptionChain = async () => {
    try {
      const res = await axios.get(
        `http://localhost:8000/api/option-chain/${symbol}/${selectedExpiry}/`
      );
      setOptionChain(res.data);
    } catch (err) {
      console.error("Failed to fetch option chain", err);
    }
  };

  fetchOptionChain();
}, [symbol, selectedExpiry]);



  // fetching expiry dates when symbol changes
  useEffect(() => {
    if (!symbol) return;

    const fetchExpiries = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/expiries/${symbol}/`
        );
        setExpiries(res.data.expiries);
        setSelectedExpiry(res.data.expiries[0]); // default
      } catch (err) {
        console.error("Failed to fetch expiries", err);
        setExpiries([]);
      }
    };

    fetchExpiries();
  }, [symbol]);

  // defaulting payoff date to selected expiry
  useEffect(() => {
  if (selectedExpiry) {
    setPayoffDate(selectedExpiry); // default to expiry
  }
}, [selectedExpiry]);

  // fetching strikes when expiry changes and symbol
  useEffect(() => {
    if (!symbol || !selectedExpiry) return;

    const fetchStrikes = async () => {
      try {
        const res = await axios.get(
          `http://localhost:8000/api/strikes/${symbol}/${selectedExpiry}/`
        );

        const strikesList = res.data.strikes;
        setStrikes(strikesList);

        // Auto-select ATM
        if (spot && strikesList.length > 0) {
          const atm = strikesList.reduce((prev, curr) =>
            Math.abs(curr - spot) < Math.abs(prev - spot) ? curr : prev
          );
          setSelectedStrike(atm);
        }
      } catch (err) {
        console.error("Failed to fetch strikes", err);
      }
    };

    fetchStrikes();
  }, [symbol, selectedExpiry, spot]);

  // this is for strategy presets modal 
  const openStrategyConfig = (strategy) => {
  const atmIndex = strikes.indexOf(selectedStrike);

  const legs = strategy.legsTemplate.map(l => ({
    position: l.position,
    type: l.type,
    strike: strikes[atmIndex + l.offset],
  }));

  setStrategyConfig({
    name: strategy.name,
    legs,
    expiry: selectedExpiry,
    lotQty: strategy.defaultLotQty
  });
};
  const applyConfiguredStrategy = () => {
  const finalLegs = strategyConfig.legs.map(leg => {
    const chain =
      leg.type === "CE"
        ? optionChain.callsData
        : optionChain.putsData;

    const option = chain.find(
      o => Number(o.strike) === Number(leg.strike)
    );

    return {
      position: leg.position,
      type: leg.type,
      strike: leg.strike,
      premium: option ? option.ltp : 0,
      iv: option ? option.iv / 100 : null,
      lot_size: strategyConfig.lotQty
    };
  });

  setLegs(finalLegs);
  setStrategyConfig(null);
};

const updateConfigLeg = (index, field, value) => {
  setStrategyConfig(prev => {
    const updated = { ...prev };
    updated.legs = [...updated.legs];
    updated.legs[index] = {
      ...updated.legs[index],
      [field]: value
    };
    return updated;
  });
};


  const updateLeg = (index, field, value) => {
    const updated = [...legs];
    updated[index][field] = value;

    // AUTO-FILL premium & IV from option chain
    if (optionChain && (field === "strike" || field === "type")) {
      const chain =
        updated[index].type === "CE"
          ? optionChain.callsData
          : optionChain.putsData;

      const option = chain.find(
        o => Number(o.strike) === Number(updated[index].strike)
      );

      if (option) {
        updated[index].premium = option.ltp;
        updated[index].iv = option.iv / 100; // store as decimal
      }
    }

    setLegs(updated);
  };



 const applyStrategy = () => {
    if (!selectedStrategy || !selectedStrike) return;

    const builder = STRATEGY_PRESETS[selectedStrategy];
    if (!builder) return;

    const newLegs = builder({
      strike: selectedStrike,
      strikes
    });

    setLegs(newLegs);
  };

  const addLeg = () => {
    setLegs([
      ...legs,
      {
        position: "BUY",
        type: "CE",
        strike: 20000,
        premium: 100,
        lot_size: 50
      }
    ]);
  };

  const removeLeg = (index) => {
    const updated = [...legs];
    updated.splice(index, 1);
    setLegs(updated);
  };

  const calculateDaysToExpiry = () => {
  if (!payoffDate || !selectedExpiry) return 0;

  const payoff = new Date(payoffDate);
  const expiry = new Date(selectedExpiry);

  const diffMs = expiry - payoff;
  return Math.max(diffMs / (1000 * 60 * 60 * 24), 0);
};


  const runSimulation = async () => {
    try {
      const res = await axios.post("http://localhost:8000/api/simulate/", {
      spot_price: Number(spot),
      legs,
      valuation_mode: valuationMode,
      days_to_expiry:
        valuationMode === "MTM" ? calculateDaysToExpiry() : 0,
      r
    });

      

      if (res.data.status !== "success") {
        alert(res.data.message || "Simulation failed");
        return;
      }

      const data = res.data.data;
      setChartData(data.payoff_points);
      setMaxProfit(data.max_profit);
      setMaxLoss(data.max_loss);
    } catch (err) {
      console.error("Simulation error:", err);
    }
  };


  return (
  <div className="strategy-container">

    {/* ===== MARKET SETUP ===== */}
    <div className="panel grid-4">
      <div>
        <label>Underlying</label>
        <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
          {US_SYMBOLS.map(item => (
            <option key={item.symbol} value={item.symbol}>
              {item.symbol}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Spot</label>
        <input value={spot} onChange={(e) => setSpot(Number(e.target.value))} />
      </div>

      

      <div>
        <label>Risk-Free</label>
        <input type="number" step="0.01" value={r}
          onChange={(e) => setR(Number(e.target.value))} />
      </div>
    </div>

    {/* ===== STRATEGY SELECTION ===== */}
    <div className="panel">
      <h3>Strategy</h3>

      <div className="tab-row">
        {["BULLISH", "BEARISH", "NEUTRAL"].map(dir => (
          <button
            key={dir}
            className={`tab ${direction === dir ? "active" : ""}`}
            onClick={() => {
              setDirection(dir);
              setSelectedStrategy(null);
            }}
          >
            {dir}
          </button>
        ))}
      </div>

      <div className="strategy-grid">
        {STRATEGY_CARDS[direction].map(strategy => (
          <StrategyCard
            key={strategy.name}
            strategy={strategy}
            selected={selectedStrategy === strategy.name}
            onClick={() => openStrategyConfig(strategy)}
          />

         
        ))}
      </div>
      {strategyConfig && strategyConfig.legs.map((leg, index) => (
        <select
          key={index}
          value={leg.strike}
          onChange={(e) =>
            updateConfigLeg(index, "strike", Number(e.target.value))
          }
        >
          {strikes.map(s => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ))}
      {strategyConfig && (
  <button
    className="primary-action"
    onClick={applyConfiguredStrategy}
  >
    Apply {strategyConfig.name}
  </button>
)}






    </div>

    {/* ===== VALUATION ===== */}
    <div className="panel grid-3">
      <div>
        <label>Expiry</label>
        <select value={selectedExpiry} onChange={e => setSelectedExpiry(e.target.value)}>
          {expiries.map(exp => (
            <option key={exp} value={exp}>{exp}</option>
          ))}
        </select>
      </div>

      <div>
        <label>Payoff Date</label>
        <input
          type="date"
          value={payoffDate}
          max={selectedExpiry}
          onChange={e => setPayoffDate(e.target.value)}
        />
      </div>

      <div>
        <label>Valuation</label>
        <select value={valuationMode} onChange={e => setValuationMode(e.target.value)}>
          <option value="EXPIRY">At Expiry</option>
          <option value="MTM">Mark-to-Market</option>
        </select>
      </div>
    </div>

    {/* ===== POSITION STRUCTURE ===== */}
    <div className="panel">
      <h3>Position Structure</h3>

      {legs.map((leg, index) => (
        <div key={index} className="strategy-leg">
          <span className={`badge ${leg.position}`}>{leg.position}</span>

          <select value={leg.type}
            onChange={e => updateLeg(index, "type", e.target.value)}>
            <option value="CE">CE</option>
            <option value="PE">PE</option>
          </select>

          <input type="number" value={leg.strike}
            onChange={e => updateLeg(index, "strike", e.target.value)} />

          <input type="number" value={leg.premium}
            onChange={e => updateLeg(index, "premium", e.target.value)} />

          <input type="number" value={leg.lot_size}
            onChange={e => updateLeg(index, "lot_size", e.target.value)} />

          <button className="remove-leg" onClick={() => removeLeg(index)}>✕</button>
        </div>
      ))}

      <button className="add-leg-btn" onClick={addLeg}>＋ Add Leg</button>
    </div>

    {/* ===== RUN ===== */}
    <button className="run-btn" onClick={runSimulation}>
      Run Simulation
    </button>

    {/* ===== RESULTS ===== */}
    {maxProfit !== null && (
      <div className="panel results-box">
        <h4>Max Profit: {maxProfit}</h4>
        <h4>Max Loss: {maxLoss}</h4>
      </div>
    )}

    {chartData.length > 0 && (
      <div className="panel chart-container">
        <ResponsiveContainer>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="price" />
            <YAxis />
            <Tooltip />
            <ReferenceLine y={0} stroke="#ef4444" />
            <Line type="monotone" dataKey="pnl" stroke="#22c55e" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    )}
  </div>
);

};

export default StrategySimulator;
