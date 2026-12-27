
import { useState, useEffect } from 'react'
import './App.css'

const initialTransactions = [
  {
    id: 1,
    title: 'Monthly Salary',
    category: 'Income',
    date: '27 Dec 2026',
    amount: 45000,
    type: 'income',
  },
  {
    id: 2,
    title: 'Grocery Shopping',
    category: 'Food',
    date: '26 Dec 2026',
    amount: 2500,
    type: 'expense',
  },
  {
    id: 3,
    title: 'Electricity Bill',
    category: 'Bills',
    date: '25 Dec 2026',
    amount: 1800,
    type: 'expense',
  },
  {
    id: 4,
    title: 'Freelance Work',
    category: 'Income',
    date: '24 Dec 2026',
    amount: 8000,
    type: 'income',
  },
]

function parseTransactionDate(value) {
  if (!value) return null

  const parts = String(value).trim().split(/\s+/)

  if (parts.length === 3 && /^\d{1,2}$/.test(parts[0])) {
    const parsed = new Date(`${parts[1]} ${parts[0]}, ${parts[2]}`)
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem('finwise_transactions')

      return savedTransactions
        ? JSON.parse(savedTransactions)
        : initialTransactions
    } catch {
      return initialTransactions
    }
  })

  const [activePage, setActivePage] = useState('Dashboard')
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('Food')

  useEffect(() => {
    localStorage.setItem(
      'finwise_transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const expenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const balance = income - expenses

  const monthlySpending = (() => {
    const today = new Date()
    const months = []

    for (let i = 5; i >= 0; i -= 1) {
      const monthDate = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      )

      const monthTotal = transactions
        .filter((item) => {
          if (item.type !== 'expense') return false

          const transactionDate = parseTransactionDate(item.date)

          if (!transactionDate) return false

          return (
            transactionDate.getMonth() === monthDate.getMonth() &&
            transactionDate.getFullYear() === monthDate.getFullYear()
          )
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0)

      months.push({
        month: monthDate.toLocaleDateString('en-IN', {
          month: 'short',
        }),
        amount: monthTotal,
      })
    }

    return months
  })()

  const maxSpending = Math.max(
    ...monthlySpending.map((item) => item.amount),
    5000
  )

  const chartMaximum = Math.ceil(maxSpending / 5000) * 5000

  function addTransaction(event) {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (
      !title.trim() ||
      !amount ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      return
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      category: type === 'income' ? 'Income' : category,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      amount: numericAmount,
      type,
    }

    setTransactions((previous) => [
      newTransaction,
      ...previous,
    ])

    setTitle('')
    setAmount('')
    setType('expense')
    setCategory('Food')
    setShowForm(false)
  }

  function deleteTransaction(id) {
    const shouldDelete = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (shouldDelete) {
      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      )
    }
  }

  const navigation = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Transactions', icon: '⇄' },
    { name: 'Budgets', icon: '◷' },
    { name: 'AI Insights', icon: '✦' },
  ]

  return (
    <div className="app-layout">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">₹</div>

          <div>
            <h2>FinWise</h2>
            <span>PERSONAL FINANCE</span>
          </div>
        </div>

        <p className="menu-label">MENU</p>

        <nav>
          {navigation.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="help-card">
            <span>✦</span>
            <h3>Need financial help?</h3>
            <p>Explore smart money insights with AI.</p>

            <button onClick={() => setActivePage('AI Insights')}>
              Explore AI →
            </button>
          </div>

          <div className="profile">
            <div className="avatar">A</div>

            <div>
              <strong>My Account</strong>
              <span>Personal User</span>
            </div>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">

          <div>
            <p className="breadcrumb">
              Pages / {activePage}
            </p>

            <h1>{activePage}</h1>
          </div>

          <div className="topbar-right">

            <span className="date-label">
              📅{' '}
              {new Date().toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric',
              })}
            </span>

            <div className="top-avatar">A</div>

          </div>
        </header>

        {/* Dashboard Page */}
        {activePage === 'Dashboard' && (
          <>

            <section className="welcome-row">

              <div>
                <h2>Welcome back! 👋</h2>
                <p>
                  Here is what's happening with your money today.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                + Add Transaction
              </button>

            </section>

            {/* Summary Cards */}
            <section className="summary-grid">

              <div className="summary-card balance-card">

                <div className="card-heading">
                  <span>Total Balance</span>
                  <span className="card-symbol">₹</span>
                </div>

                <h2>₹{balance.toLocaleString('en-IN')}</h2>
                <p>Your available balance</p>

              </div>

              <div className="summary-card">

                <div className="card-heading">
                  <span>Total Income</span>
                  <span className="card-symbol green">↗</span>
                </div>

                <h2>₹{income.toLocaleString('en-IN')}</h2>
                <p className="positive">↑ Money received</p>

              </div>

              <div className="summary-card">

                <div className="card-heading">
                  <span>Total Expenses</span>
                  <span className="card-symbol red">↘</span>
                </div>

                <h2>₹{expenses.toLocaleString('en-IN')}</h2>
                <p className="negative">↓ Money spent</p>

              </div>

            </section>

            {/* Spending Overview and AI Insights */}
            <section className="content-grid">

              <div className="panel chart-panel">

                <div className="panel-heading">

                  <div>
                    <h3>Spending Overview</h3>
                    <p>Your actual monthly expenses</p>
                  </div>

                  <span className="small-tag">
                    Last 6 months
                  </span>

                </div>

                <div className="chart">

                  <div className="chart-lines">
                    {[1, 0.75, 0.5, 0.25, 0].map(
                      (percentage, index) => (
                        <span key={index}>
                          ₹
                          {Math.round(
                            (chartMaximum * percentage) / 1000
                          )}
                          k
                        </span>
                      )
                    )}
                  </div>

                  <div className="bars">

                    {monthlySpending.map((item, index) => {

                      const barHeight =
                        item.amount > 0
                          ? Math.max(
                              (item.amount / chartMaximum) * 100,
                              2
                            )
                          : 0

                      return (
                        <div
                          className="bar-column"
                          key={`${item.month}-${index}`}
                        >

                          <div
                            className={`bar ${
                              index === 5 ? 'highlight-bar' : ''
                            }`}
                            style={{
                              height: `${barHeight}%`,
                            }}
                            title={`${item.month}: ₹${item.amount.toLocaleString('en-IN')}`}
                          />

                          <span>{item.month}</span>

                        </div>
                      )
                    })}

                  </div>

                </div>

              </div>

              {/* AI Insights Card */}
              <div className="panel insight-panel">

                <div className="insight-icon">✦</div>

                <h3>AI Financial Insights</h3>

                <p className="insight-intro">
                  Your smart financial assistant
                </p>

                <div className="insight-message">

                  <strong>💡 Spending tip</strong>

                  <p>
                    Track your food and shopping expenses regularly
                    to identify opportunities to save more.
                  </p>

                </div>

                <button
                  className="insight-button"
                  onClick={() => setActivePage('AI Insights')}
                >
                  View AI Insights →
                </button>

                <small>
                  Sample insight — AI integration comes later.
                </small>

              </div>

            </section>

            {/* Recent Transactions */}
            <section className="panel transactions-panel">

              <div className="panel-heading">

                <div>
                  <h3>Recent Transactions</h3>
                  <p>Your latest income and expenses</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => setActivePage('Transactions')}
                >
                  View all →
                </button>

              </div>

              <div className="transaction-list">

                {transactions.length === 0 ? (
                  <p>
                    No transactions yet. Add your first transaction.
                  </p>
                ) : (

                  transactions.slice(0, 5).map((item) => (

                    <div
                      className="transaction-row"
                      key={item.id}
                    >

                      <div
                        className={`transaction-icon ${item.type}`}
                      >
                        {item.type === 'income' ? '↙' : '↗'}
                      </div>

                      <div className="transaction-info">

                        <strong>{item.title}</strong>

                        <span>
                          {item.category} · {item.date}
                        </span>

                      </div>

                      <strong
                        className={
                          item.type === 'income'
                            ? 'positive'
                            : 'negative'
                        }
                      >
                        {item.type === 'income' ? '+' : '-'}₹
                        {Number(item.amount).toLocaleString('en-IN')}
                      </strong>

                    </div>

                  ))

                )}

              </div>

            </section>

          </>
        )}

        {/* Transactions Page */}
        {activePage === 'Transactions' && (

          <section className="panel page-panel">

            <div className="panel-heading">

              <div>
                <h3>All Transactions</h3>
                <p>Manage your income and expenses.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setShowForm(true)}
              >
                + Add Transaction
              </button>

            </div>

            {transactions.length === 0 ? (

              <p>No transactions available.</p>

            ) : (

              transactions.map((item) => (

                <div className="transaction-row" key={item.id}>

                  <div
                    className={`transaction-icon ${item.type}`}
                  >
                    {item.type === 'income' ? '↙' : '↗'}
                  </div>

                  <div className="transaction-info">

                    <strong>{item.title}</strong>

                    <span>
                      {item.category} · {item.date}
                    </span>

                  </div>

                  <strong
                    className={
                      item.type === 'income'
                        ? 'positive'
                        : 'negative'
                    }
                  >
                    {item.type === 'income' ? '+' : '-'}₹
                    {Number(item.amount).toLocaleString('en-IN')}
                  </strong>

                  <button
                    type="button"
                    className="text-button"
                    onClick={() => deleteTransaction(item.id)}
                    aria-label={`Delete ${item.title}`}
                  >
                    Delete
                  </button>

                </div>

              ))

            )}

          </section>

        )}

        {/* Budgets Page */}
        {activePage === 'Budgets' && (

          <section className="panel page-panel">

            <h3>Monthly Budgets</h3>

            <p>
              Example budget categories for your future budget tracker.
            </p>

            {[
              {
                name: 'Food & Groceries',
                spent: 2500,
                limit: 6000,
              },
              {
                name: 'Shopping',
                spent: 3200,
                limit: 5000,
              },
              {
                name: 'Bills',
                spent: 1800,
                limit: 4000,
              },
            ].map((item) => (

              <div className="budget-item" key={item.name}>

                <div className="budget-heading">

                  <strong>{item.name}</strong>

                  <span>
                    ₹{item.spent.toLocaleString('en-IN')} /
                    ₹{item.limit.toLocaleString('en-IN')}
                  </span>

                </div>

                <div className="progress-track">

                  <div
                    style={{
                      width: `${Math.min(
                        (item.spent / item.limit) * 100,
                        100
                      )}%`,
                    }}
                  />

                </div>

              </div>

            ))}

          </section>

        )}

        {/* AI Insights Page */}
        {activePage === 'AI Insights' && (

          <section className="panel page-panel">

            <div className="insight-icon">✦</div>

            <h3>Your AI Financial Assistant</h3>

            <p>
              This section will later connect to an AI API to analyze
              your transactions and provide personalized saving
              recommendations.
            </p>

            <div className="insight-message">

              <strong>Sample recommendation</strong>

              <p>
                Review your monthly food and shopping expenses
                to find possible savings.
              </p>

            </div>

            <small>
              Currently a demonstration. Live AI features will be
              added in a later development stage.
            </small>

          </section>

        )}

      </main>

      {/* Add Transaction Modal */}
      {showForm && (

        <div className="modal-backdrop">

          <form
            className="transaction-form"
            onSubmit={addTransaction}
          >

            <div className="form-heading">

              <h2>Add Transaction</h2>

              <button
                type="button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>

            </div>

            <label>Transaction name</label>

            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Grocery shopping"
              required
            />

            <label>Amount (₹)</label>

            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              required
            />

            <label>Transaction type</label>

            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            {type === 'expense' && (

              <>
                <label>Category</label>

                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option>Food</option>
                  <option>Shopping</option>
                  <option>Bills</option>
                  <option>Travel</option>
                  <option>Education</option>
                  <option>Other</option>
                </select>
              </>

            )}

            <button
              className="primary-button submit-button"
              type="submit"
            >
              Save Transaction
            </button>

          </form>

        </div>

      )}

    </div>
  )
}

export default App
