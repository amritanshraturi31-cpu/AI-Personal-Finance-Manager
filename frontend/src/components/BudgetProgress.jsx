function BudgetProgress({ item, money }) {
  const percentage = Math.min(item.percentage, 100)

  const status =
    item.percentage > 100
      ? 'Over budget'
      : item.percentage >= 80
        ? 'Near budget limit'
        : 'Within budget'

  const progressColor =
    item.percentage > 100
      ? '#e46770'
      : item.percentage >= 80
        ? '#f59e0b'
        : '#16a673'

  return (
    <div className="budget-item">
      <div className="budget-heading">
        <strong>{item.name}</strong>
        <span>
          {money(item.spent)} / {money(item.limit)}
        </span>
      </div>

      <div className="budget-meta">
        <span>{status}</span>
        <strong style={{ color: progressColor }}>
          {item.percentage.toFixed(1)}%
        </strong>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${percentage}%`,
            background: progressColor,
          }}
        />
      </div>

      <p className="budget-status">
        {item.remaining >= 0
          ? `${money(item.remaining)} remaining`
          : `${money(Math.abs(item.remaining))} over budget`}
      </p>
    </div>
  )
}

export default BudgetProgress