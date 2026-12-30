import { useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts'


import './App.css'
import SummaryCard from './components/SummaryCard'
import PageHeader from './components/PageHeader'
import BudgetProgress from './components/BudgetProgress'
import TransactionItem from './components/TransactionItem'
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

const COLORS = [
  '#6558e8',
  '#22b989',
  '#f59e0b',
  '#ef6685',
  '#4299e1',
  '#9b6ee8',
  '#64748b',
]

const BUDGET_LIMITS = [
  { name: 'Food & Groceries', category: 'Food', limit: 6000 },
  { name: 'Shopping', category: 'Shopping', limit: 5000 },
  { name: 'Bills', category: 'Bills', limit: 4000 },
  { name: 'Travel', category: 'Travel', limit: 3000 },
  { name: 'Education', category: 'Education', limit: 5000 },
  { name: 'Other', category: 'Other', limit: 2000 },
]

const money = (value) =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

function parseTransactionDate(value) {
  if (!value) return null

  const parts = String(value).trim().split(/\s+/)

  if (parts.length === 3 && /^\d{1,2}$/.test(parts[0])) {
    const parsed = new Date(
      `${parts[1]} ${parts[0]}, ${parts[2]}`
    )

    return Number.isNaN(parsed.getTime()) ? null : parsed
  }

  const parsed = new Date(value)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem(
        'finwise_transactions'
      )

      return savedTransactions
        ? JSON.parse(savedTransactions)
        : initialTransactions
    } catch {
      return initialTransactions
    }
  })

  // React Router navigation
  const location = useLocation()
  const navigate = useNavigate()

  const pageRoutes = {
    Dashboard: '/dashboard',
    Transactions: '/transactions',
    Budgets: '/budgets',
    'AI Insights': '/ai-insights',
  }

  const activePage =
    Object.keys(pageRoutes).find(
      (page) => pageRoutes[page] === location.pathname
    ) || 'Dashboard'

  function navigateToPage(page) {
    navigate(pageRoutes[page])
  }

  // Other states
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
  // Financial calculations

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const expenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0)

  const balance = income - expenses

  const savingsRate =
    income > 0 ? Math.max(0, (balance / income) * 100) : 0

  // Monthly income and expenses

  const monthlyData = (() => {
    const today = new Date()
    const months = []

    for (let i = 5; i >= 0; i -= 1) {
      const monthDate = new Date(
        today.getFullYear(),
        today.getMonth() - i,
        1
      )

      let monthIncome = 0
      let monthExpense = 0

      transactions.forEach((item) => {
        const date = parseTransactionDate(item.date)

        if (
          !date ||
          date.getMonth() !== monthDate.getMonth() ||
          date.getFullYear() !== monthDate.getFullYear()
        ) {
          return
        }

        if (item.type === 'income') {
          monthIncome += Number(item.amount || 0)
        } else {
          monthExpense += Number(item.amount || 0)
        }
      })

      months.push({
        month: monthDate.toLocaleDateString('en-IN', {
          month: 'short',
        }),
        income: monthIncome,
        expenses: monthExpense,
      })
    }

    return months
  })()

  // Expense category breakdown

  const categoryData = (() => {
    const totals = {}

    transactions
      .filter((item) => item.type === 'expense')
      .forEach((item) => {
        const name = item.category || 'Other'

        totals[name] =
          (totals[name] || 0) + Number(item.amount || 0)
      })

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value,
    }))
  })()

  // Dynamic budget calculations

  const budgetData = BUDGET_LIMITS.map((budget) => {
    const now = new Date()

    const spent = transactions
      .filter((item) => {
        const date = parseTransactionDate(item.date)

        return (
          item.type === 'expense' &&
          item.category === budget.category &&
          date &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        )
      })
      .reduce(
        (total, item) => total + Number(item.amount || 0),
        0
      )

    return {
      ...budget,
      spent,
      percentage: (spent / budget.limit) * 100,
      remaining: budget.limit - spent,
    }
  })

  const monthlySpending = monthlyData.map((item) => ({
    month: item.month,
    amount: item.expenses,
  }))

  // AI Insights calculations
  // Demo analysis using transaction data

  const currentMonthCategoryData = (() => {
    const now = new Date()
    const totals = {}

    transactions
      .filter((item) => {
        const date = parseTransactionDate(item.date)

        return (
          item.type === 'expense' &&
          date &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        )
      })
      .forEach((item) => {
        const name = item.category || 'Other'

        totals[name] =
          (totals[name] || 0) + Number(item.amount || 0)
      })

    return Object.entries(totals).map(([name, value]) => ({
      name,
      value,
    }))
  })()

  const topExpenseCategory = [...currentMonthCategoryData].sort(
    (a, b) => b.value - a.value
  )[0]

  const currentMonthExpenses = budgetData.reduce(
    (total, item) => total + item.spent,
    0
  )

  const totalMonthlyBudget = BUDGET_LIMITS.reduce(
    (total, item) => total + item.limit,
    0
  )

  const budgetUsage =
    totalMonthlyBudget > 0
      ? (currentMonthExpenses / totalMonthlyBudget) * 100
      : 0

  const financialHealthScore = Math.min(
    100,
    Math.round(
      (Math.min(savingsRate, 30) / 30) * 60 +
      (budgetUsage <= 80 ? 40 : budgetUsage <= 100 ? 25 : 10)
    )
  )

  const suggestedSaving = Math.max(
    0,
    Math.round(currentMonthExpenses * 0.1)
  )

  // Add transaction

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

  // Delete transaction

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

  // Navigation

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
              onClick={() => navigateToPage(item.name)}            >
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

            <button onClick={() => navigateToPage('AI Insights')}>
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

      {/* Main content */}

      <main className="main-content">

        {/* Header */}

{/* Header */}
<PageHeader activePage={activePage} />

      

        {/* Dashboard */}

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

            {/* Summary cards */}
<section className="summary-grid">
  <SummaryCard
    title="Total Balance"
    value={money(balance)}
    description="Your available balance"
    note="✦ Your current financial position"
    symbol="₹"
    cardClass="balance-card"
  />

  <SummaryCard
    title="Total Income"
    value={money(income)}
    description="↑ Money received"
    note="All recorded income"
    symbol="↗"
    symbolClass="green"
  />

  <SummaryCard
    title="Total Expenses"
    value={money(expenses)}
    description="↓ Money spent"
    note="All recorded expenses"
    symbol="↘"
    symbolClass="red"
  />

  <SummaryCard
    title="Savings Rate"
    value={`${savingsRate.toFixed(1)}%`}
    description="Your income retained"
    note="Based on recorded transactions"
    symbol="%"
    symbolClass="green"
  />
</section>

            {/* Charts */}

            <section className="content-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Income vs Expenses</h3>
                    <p>Monthly financial comparison</p>
                  </div>

                  <span className="small-tag">Last 6 months</span>
                </div>

                <div className="modern-chart">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={monthlyData}
                      margin={{
                        top: 15,
                        right: 10,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#edf0f6"
                      />

                      <XAxis dataKey="month" />

                      <YAxis
                        tickFormatter={(value) => `₹${value / 1000}k`}
                      />

                      <Tooltip
                        formatter={(value) => money(value)}
                      />

                      <Legend />

                      <Bar
                        dataKey="income"
                        name="Income"
                        fill="#22b989"
                        radius={[6, 6, 0, 0]}
                      />

                      <Bar
                        dataKey="expenses"
                        name="Expenses"
                        fill="#6558e8"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Expense breakdown */}

              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Expense Breakdown</h3>
                    <p>Where your money goes</p>
                  </div>

                  <span className="small-tag">By category</span>
                </div>

                {categoryData.length > 0 ? (
                  <div className="modern-chart donut-chart">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={categoryData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                        >
                          {categoryData.map((item, index) => (
                            <Cell
                              key={item.name}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          formatter={(value) => money(value)}
                        />

                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="empty-chart">
                    Add an expense to see your category breakdown.
                  </p>
                )}
              </div>
            </section>

            {/* Spending trends */}

            <section className="panel chart-panel trend-panel">
              <div className="panel-heading">
                <div>
                  <h3>Spending Trends</h3>
                  <p>Track your expenses over the last six months</p>
                </div>

                <span className="small-tag">Monthly analysis</span>
              </div>

              <div className="modern-chart">
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={monthlySpending}>
                    <defs>
                      <linearGradient
                        id="spendingGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#6558e8"
                          stopOpacity={0.35}
                        />

                        <stop
                          offset="100%"
                          stopColor="#6558e8"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="month" />

                    <YAxis
                      tickFormatter={(value) => `₹${value / 1000}k`}
                    />

                    <Tooltip
                      formatter={(value) => money(value)}
                    />

                    <Area
                      type="monotone"
                      dataKey="amount"
                      name="Expenses"
                      stroke="#6558e8"
                      strokeWidth={3}
                      fill="url(#spendingGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* AI insight preview */}

            <section className="panel insight-panel">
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
                Sample insight — real AI integration comes later.
              </small>
            </section>
{/* Recent transactions */}

<section className="panel transactions-panel">
  <div className="panel-heading">
    <div>
      <h3>Recent Transactions</h3>
      <p>Your latest income and expenses</p>
    </div>

    <button
      className="text-button"
      onClick={() => navigateToPage('Transactions')}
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
        <TransactionItem
          key={item.id}
          item={item}
          money={money}
        />
      ))
    )}
  </div>
</section>
          </>
        )}

      
        {/* Transactions Page */}

        {activePage === 'Transactions' && (
          <div className="transactions-page">
            <section className="transaction-overview">
              <div className="transaction-overview-heading">
                <div>
                  <h2>Your Financial Activity</h2>
                  <p>A complete overview of your money movement.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  + Add Transaction
                </button>
              </div>

              <div className="transaction-stats">
                <div className="transaction-stat income-stat">
                  <span className="stat-icon">↙</span>
                  <p>Total Income</p>
                  <h2>{money(income)}</h2>
                  <small>Money received</small>
                </div>

                <div className="transaction-stat expense-stat">
                  <span className="stat-icon">↗</span>
                  <p>Total Expenses</p>
                  <h2>{money(expenses)}</h2>
                  <small>Money spent</small>
                </div>

                <div className="transaction-stat balance-stat">
                  <span className="stat-icon">₹</span>
                  <p>Net Balance</p>
                  <h2>{money(balance)}</h2>
                  <small>Income minus expenses</small>
                </div>
              </div>
            </section>

            <section className="panel page-panel transaction-history">
              <div className="panel-heading">
                <div>
                  <h3>Transaction History</h3>
                  <p>
                    {transactions.length} recorded transactions
                  </p>
                </div>

                <span className="small-tag">All activity</span>
              </div>

              {transactions.length === 0 ? (
                <div className="empty-transactions">
                  <span>💳</span>
                  <h3>No transactions yet</h3>
                  <p>Add your first transaction to get started.</p>
                </div>
              ) : (
                <div className="transaction-list">
                  {transactions.map((item) => (
                    <TransactionItem
                      key={item.id}
                      item={item}
                      money={money}
                      onDelete={deleteTransaction}
                      showDelete={true}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Budgets Page */}

        
        {/* Budgets Page */}

        {activePage === 'Budgets' && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>Monthly Budgets</h3>

                <p>
                  Track your actual spending against your monthly limits.
                </p>
              </div>

              <span className="small-tag">Current month</span>
            </div>

            <div className="budget-summary">
              <div>
                <span>Total Budget</span>

                <h2>
                  {money(
                    BUDGET_LIMITS.reduce(
                      (total, item) => total + item.limit,
                      0
                    )
                  )}
                </h2>
              </div>

              <div>
                <span>Total Spent</span>

                <h2>
                  {money(
                    budgetData.reduce(
                      (total, item) => total + item.spent,
                      0
                    )
                  )}
                </h2>
              </div>
            </div>

            {budgetData.map((item) => (
              <BudgetProgress
                key={item.name}
                item={item}
                money={money}
              />
            ))}
          </section>
        )}

        {/* AI Insights Page */}

        {activePage === 'AI Insights' && (
          <div className="ai-insights-page">

            <section className="ai-hero">
              <div className="ai-hero-content">
                <span className="ai-label">
                  ✦ FINWISE INTELLIGENCE
                </span>

                <h2>Your money, understood better.</h2>

                <p>
                  Explore your spending patterns and discover opportunities
                  to improve your financial habits.
                </p>
              </div>

              <div className="ai-hero-icon">✦</div>
            </section>

            <section className="ai-score-grid">

              <div className="ai-score-card">
                <span>Financial Health Score</span>

                <h2>
                  {financialHealthScore}
                  <small>/100</small>
                </h2>

                <p>
                  {financialHealthScore >= 75
                    ? 'Looking healthy!'
                    : financialHealthScore >= 45
                      ? 'Room for improvement'
                      : 'Focus on saving more'}
                </p>
              </div>

              <div className="ai-score-card">
                <span>Current Month Spending</span>

                <h2>{money(currentMonthExpenses)}</h2>

                <p>Recorded expenses this month</p>
              </div>

              <div className="ai-score-card">
                <span>Potential Savings</span>

                <h2>{money(suggestedSaving)}</h2>

                <p>Illustrative 10% saving target</p>
              </div>

            </section>

            <section className="ai-analysis-grid">

              <div className="panel ai-analysis-card">
                <div className="ai-card-heading">
                  <span className="ai-mini-icon">📊</span>

                  <div>
                    <h3>Spending Analysis</h3>
                    <p>Your highest expense category this month</p>
                  </div>
                </div>

                {topExpenseCategory ? (
                  <>
                    <h2>{topExpenseCategory.name}</h2>

                    <div className="ai-highlight-amount">
                      {money(topExpenseCategory.value)}
                    </div>

                    <p>
                      This is your highest recorded expense category
                      for the current month.
                    </p>
                  </>
                ) : (
                  <p>
                    Add expenses this month to see your spending analysis.
                  </p>
                )}
              </div>

              <div className="panel ai-analysis-card">
                <div className="ai-card-heading">
                  <span className="ai-mini-icon">🎯</span>

                  <div>
                    <h3>Budget Overview</h3>
                    <p>Monthly budget utilisation</p>
                  </div>
                </div>

                <h2>{budgetUsage.toFixed(1)}%</h2>

                <div className="progress-track ai-progress">
                  <div
                    style={{
                      width: `${Math.min(budgetUsage, 100)}%`,
                      background:
                        budgetUsage > 100 ? '#e46770' : '#6958e8',
                    }}
                  />
                </div>

                <p>
                  {budgetUsage <= 80
                    ? 'Your recorded spending is within 80% of your budget.'
                    : budgetUsage <= 100
                      ? 'You are approaching your monthly budget limit.'
                      : 'Your recorded spending has exceeded your monthly budget.'}
                </p>
              </div>

            </section>

            <section className="panel ai-recommendations">
              <div className="panel-heading">
                <div>
                  <h3>Smart Recommendations</h3>

                  <p>
                    Suggestions based on your recorded financial activity
                  </p>
                </div>

                <span className="small-tag">
                  ✦ AI-style analysis
                </span>
              </div>

              <div className="recommendation-item">
                <span>💰</span>

                <div>
                  <strong>Build your savings</strong>

                  <p>
                    Consider setting aside a portion of your income
                    before making discretionary purchases.
                  </p>
                </div>
              </div>

              <div className="recommendation-item">
                <span>📉</span>

                <div>
                  <strong>Monitor your spending</strong>

                  <p>
                    Review your expense categories regularly and
                    compare them with your monthly budget.
                  </p>
                </div>
              </div>

              <div className="recommendation-item">
                <span>🎯</span>

                <div>
                  <strong>Set a savings target</strong>

                  <p>
                    Try working towards saving at least 10% of your
                    monthly income.
                  </p>
                </div>
              </div>

            </section>

            <p className="ai-disclaimer">
              These are illustrative insights calculated from your recorded
              transactions. Live AI-generated recommendations will be
              integrated in a later development stage.
            </p>

          </div>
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
