import "./StrategyCard.css";


const StrategyCard = ({ strategy, selected, onClick }) => {
  return (
    <div
      className={`strategy-card ${selected ? "active" : ""}`}
      onClick={onClick}
    >
      <h4>{strategy.name}</h4>

      <div className="payoff-preview">
        {strategy.payoff}
      </div>

      <div className="strategy-meta">
        <span>Risk: {strategy.risk}</span>
        <span>Reward: {strategy.reward}</span>
      </div>
    </div>
  );
};

export default StrategyCard;