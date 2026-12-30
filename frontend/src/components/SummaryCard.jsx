
function SummaryCard({ title, value, description, note, symbol, symbolClass = '', cardClass = '' }) {
  return (
    <div className={`summary-card ${cardClass}`}>
      <div className="card-heading">
        <span>{title}</span>
        <span className={`card-symbol ${symbolClass}`}>
          {symbol}
        </span>
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
      <small>{note}</small>
    </div>
  )
}

export default SummaryCard
