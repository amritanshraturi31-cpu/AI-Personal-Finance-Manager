function TransactionItem({ item, money, onDelete, showDelete = false }) {
  const getIcon = () => {
    if (item.type === 'income') return '↙'

    const icons = {
      Food: '🛒',
      Bills: '🧾',
      Shopping: '🛍️',
      Travel: '✈️',
      Education: '📚',
    }

    return icons[item.category] || '↗'
  }

  return (
    <div className="transaction-row">
      <div className={`transaction-icon ${item.type}`}>
        {getIcon()}
      </div>

      <div className="transaction-info">
        <strong>{item.title}</strong>
        <span>
          {item.category} · {item.date}
        </span>
      </div>

      <strong className={item.type === 'income' ? 'positive' : 'negative'}>
        {item.type === 'income' ? '+' : '-'}
        {money(item.amount)}
      </strong>

      {showDelete && (
        <button
          type="button"
          className="text-button"
          onClick={() => onDelete(item.id)}
          aria-label={`Delete ${item.title}`}
        >
          Delete
        </button>
      )}
    </div>
  )
}

export default TransactionItem