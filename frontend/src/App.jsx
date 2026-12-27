
import { useState } from 'react'
import './App.css'

const initialTransactions = [
  { id: 1, title: 'Monthly Salary', category: 'Income', date: '27 Dec 2026', amount: 45000, type: 'income' },
  { id: 2, title: 'Grocery Shopping', category: 'Food', date: '26 Dec 2026', amount: 2500, type: 'expense' },
  { id: 3, title: 'Electricity Bill', category: 'Bills', date: '25 Dec 2026', amount: 1800, type: 'expense' },
  { id: 4, title: 'Freelance Work', category: 'Income', date: '24 Dec 2026', amount: 8000, type: 'income' },
]

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [transactions, setTransactions] = useState(initialTransactions)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('Food')

  const income = transactions
    .filter(item => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const expenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  const balance = income - expenses

  function addTransaction(event) {
    event.preventDefault()

    if (!title.trim() || !amount || Number(amount) <= 0) return

    const newTransaction = {
      id: Date.now(),
      title,
      category: type === 'income' ? 'Income' : category,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      amount: Number(amount),
      type,
    }

    setTransactions(previous => [newTransaction, ...previous])
    setTitle('')
    setAmount('')
    setShowForm(false)
  }

  const navigation = [
    { name: 'Dashboard', icon: '▦' },
    { name: 'Transactions', icon: '⇄' },
    { name: 'Budgets', icon: '◷' },
    { name: 'AI Insights', icon: '✦' },
  ]

  return (
    <div className="app-layout">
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
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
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

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Pages / {activePage}</p>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-right">
            <span className="date-label">📅 December 2026</span>
            <div className="top-avatar">A</div>
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <>
            <section className="welcome-row">
              <div>
                <h2>Welcome back! 👋</h2>
                <p>Here is what's happening with your money today.</p>
              </div>
              <button className="primary-button" onClick={() => setShowForm(true)}>
                + Add Transaction
              </button>
            </section>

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

            <section className="content-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending Overview</h3>
                    <p>Your illustrative monthly activity</p>
                  </div>
                  <span className="small-tag">Last 6 months</span>
                </div>

                <div className="chart">
                  <div className="chart-lines">
                    <span>₹20k</span>
                    <span>₹15k</span>
                    <span>₹10k</span>
                    <span>₹5k</span>
                    <span>₹0</span>
                  </div>
                  <div className="bars">
                    {[45, 65, 38, 78, 55, 88].map((height, index) => (
                      <div className="bar-column" key={index}>
                        <div
                          className={`bar ${index === 5 ? 'highlight-bar' : ''}`}
                          style={{ height: `${height}%` }}
                        />
                        <span>{['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="panel insight-panel">
                <div className="insight-icon">✦</div>
                <h3>AI Financial Insights</h3>
                <p className="insight-intro">
                  Your smart financial assistant
                </p>
                <div className="insight-message">
                  <strong>💡 Spending tip</strong>
                  <p>
                    Track your food and shopping expenses regularly to
                    identify opportunities to save more.
                  </p>
                </div>
                <button
                  className="insight-button"
                  onClick={() => setActivePage('AI Insights')}
                >
                  View AI Insights →
                </button>
                <small>Sample insight — AI integration comes later.</small>
              </div>
            </section>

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
                {transactions.slice(0, 5).map(item => (
                  <div className="transaction-row" key={item.id}>
                    <div className={`transaction-icon ${item.type}`}>
                      {item.type === 'income' ? '↙' : '↗'}
                    </div>
                    <div className="transaction-info">
                      <strong>{item.title}</strong>
                      <span>{item.category} · {item.date}</span>
                    </div>
                    <strong className={item.type === 'income' ? 'positive' : 'negative'}>
                      {item.type === 'income' ? '+' : '-'}₹
                      {item.amount.toLocaleString('en-IN')}
                    </strong>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {activePage === 'Transactions' && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>All Transactions</h3>
                <p>Manage your income and expenses.</p>
              </div>
              <button className="primary-button" onClick={() => setShowForm(true)}>
                + Add Transaction
              </button>
            </div>
            {transactions.map(item => (
              <div className="transaction-row" key={item.id}>
                <div className={`transaction-icon ${item.type}`}>
                  {item.type === 'income' ? '↙' : '↗'}
                </div>
                <div className="transaction-info">
                  <strong>{item.title}</strong>
                  <span>{item.category} · {item.date}</span>
                </div>
                <strong className={item.type === 'income' ? 'positive' : 'negative'}>
                  {item.type === 'income' ? '+' : '-'}₹{item.amount.toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </section>
        )}

        {activePage === 'Budgets' && (
          <section className="panel page-panel">
            <h3>Monthly Budgets</h3>
            <p>Example budget categories for your future budget tracker.</p>
            {[
              { name: 'Food & Groceries', spent: 2500, limit: 6000 },
              { name: 'Shopping', spent: 3200, limit: 5000 },
              { name: 'Bills', spent: 1800, limit: 4000 },
            ].map(item => (
              <div className="budget-item" key={item.name}>
                <div className="budget-heading">
                  <strong>{item.name}</strong>
                  <span>₹{item.spent} / ₹{item.limit}</span>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${item.spent / item.limit * 100}%` }} />
                </div>
              </div>
            ))}
          </section>
        )}

        {activePage === 'AI Insights' && (
          <section className="panel page-panel">
            <div className="insight-icon">✦</div>
            <h3>Your AI Financial Assistant</h3>
            <p>
              This section will later connect to an AI API to analyze your
              transactions and provide personalized saving recommendations.
            </p>
            <div className="insight-message">
              <strong>Sample recommendation</strong>
              <p>Review your monthly food and shopping expenses to find possible savings.</p>
            </div>
            <small>Currently a demonstration. Live AI features will be added in a later development stage.</small>
          </section>
        )}
      </main>

      {showForm && (
        <div className="modal-backdrop">
          <form className="transaction-form" onSubmit={addTransaction}>
            <div className="form-heading">
              <h2>Add Transaction</h2>
              <button type="button" onClick={() => setShowForm(false)}>✕</button>
            </div>

            <label>Transaction name</label>
            <input
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="e.g. Grocery shopping"
              required
            />

            <label>Amount (₹)</label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={event => setAmount(event.target.value)}
              placeholder="Enter amount"
              required
            />

            <label>Transaction type</label>
            <select value={type} onChange={event => setType(event.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            {type === 'expense' && (
              <>
                <label>Category</label>
                <select value={category} onChange={event => setCategory(event.target.value)}>
                  <option>Food</option>
                  <option>Shopping</option>
                  <option>Bills</option>
                  <option>Travel</option>
                  <option>Education</option>
                  <option>Other</option>
                </select>
              </>
            )}

            <button className="primary-button submit-button" type="submit">
              Save Transaction
            </button>
          </form>
        </div>
      )}
    </div>
  )
}

export default App
