
import React, { useState, useEffect } from 'react'

const defaultCategories = [
  'Food',
  'Transportation',
  'Housing',
  'Entertainment'
]

function loadData() {
  try {
    return JSON.parse(localStorage.getItem('spendsmart')) || {}
  } catch {
    return {}
  }
}

export default function App() {
  const [saved] = useState(loadData)

  const [name, setName] = useState(saved.name || '')
  const [expenses, setExpenses] = useState(saved.expenses || [])
  const [categories, setCategories] = useState(
    saved.categories || defaultCategories
  )
  const [budgets, setBudgets] = useState(saved.budgets || {})

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [newCategory, setNewCategory] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    localStorage.setItem(
      'spendsmart',
      JSON.stringify({
        name,
        expenses,
        categories,
        budgets
      })
    )
  }, [name, expenses, categories, budgets])

  function addExpense(event) {
    event.preventDefault()

    const value = Number(amount)

    if (
      !description.trim() ||
      !categories.includes(category) ||
      !Number.isFinite(value) ||
      value <= 0
    ) return

    const expense = {
      id: crypto.randomUUID(),
      description: description.trim(),
      amount: value,
      category,
      date: new Date().toISOString()
    }

    setExpenses(previous => [expense, ...previous])
    setDescription('')
    setAmount('')
    setCategory('')
  }

  function deleteExpense(id) {
    setExpenses(previous =>
      previous.filter(item => item.id !== id)
    )
  }

  function addCategory(event) {
    event.preventDefault()

    const value = newCategory.trim()

    if (!value) return

    if (
      categories.some(
        item => item.toLowerCase() === value.toLowerCase()
      )
    ) {
      alert('This category already exists.')
      return
    }

    setCategories(previous => [...previous, value])
    setNewCategory('')
  }

  function deleteCategory(item) {
    if (expenses.some(expense => expense.category === item)) {
      alert('Delete the expenses in this category first.')
      return
    }

    if (!window.confirm(`Delete "${item}" category?`)) return

    setCategories(previous =>
      previous.filter(value => value !== item)
    )

    setBudgets(previous => {
      const updated = { ...previous }
      delete updated[item]
      return updated
    })

    if (category === item) setCategory('')
    if (filter === item) setFilter('all')
  }

  function updateBudget(item, value) {
    const number = Number(value)

    if (!Number.isFinite(number) || number < 0) return

    setBudgets(previous => ({
      ...previous,
      [item]: value === '' ? '' : number
    }))
  }

  const total = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  )

  const totalBudget = categories.reduce(
    (sum, item) => sum + Number(budgets[item] || 0),
    0
  )

  const visibleExpenses = expenses
    .filter(expense =>
      filter === 'all' || expense.category === filter
    )
    .sort((a, b) => {
      if (sort === 'highest') return b.amount - a.amount
      if (sort === 'lowest') return a.amount - b.amount
      if (sort === 'oldest') {
        return new Date(a.date) - new Date(b.date)
      }

      return new Date(b.date) - new Date(a.date)
    })

  return (
    <main className="container">

      <header className="panel">
        <h1>SpendSmart</h1>
        <p>Track your spending. Plan your budget.</p>

        <label htmlFor="name">Your name</label>

        <input
          id="name"
          value={name}
          placeholder="Enter your name"
          onChange={event => setName(event.target.value)}
        />

        <h2>Welcome, {name || 'Guest'}!</h2>
      </header>

      <div className="summary-grid">
        <div className="summary-card">
          <p>Total spending</p>
          <h2>${total.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <p>Total budget</p>
          <h2>${totalBudget.toFixed(2)}</h2>
        </div>

        <div className="summary-card">
          <p>Budget balance</p>
          <h2 className={
            totalBudget - total < 0
              ? 'negative'
              : 'positive'
          }>
            ${(totalBudget - total).toFixed(2)}
          </h2>
        </div>
      </div>

      <div className="grid">

        <section className="card">
          <h2>Add expense</h2>

          <form onSubmit={addExpense}>
            <label htmlFor="description">
              Expense description
            </label>

            <input
              id="description"
              type="text"
              placeholder="e.g. Groceries"
              value={description}
              onChange={event =>
                setDescription(event.target.value)
              }
              required
            />

            <label htmlFor="amount">Amount ($)</label>

            <input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={event => setAmount(event.target.value)}
              required
            />

            <label htmlFor="category">Category</label>

            <select
              id="category"
              value={category}
              onChange={event => setCategory(event.target.value)}
              required
            >
              <option value="">Select category</option>

              {categories.map(item => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button type="submit">Add Expense</button>
          </form>
        </section>

        <section className="card">
          <h2>Manage categories</h2>

          <form onSubmit={addCategory}>
            <label htmlFor="newCategory">
              New category name
            </label>

            <input
              id="newCategory"
              placeholder="e.g. Shopping"
              value={newCategory}
              onChange={event =>
                setNewCategory(event.target.value)
              }
              required
            />

            <button type="submit">+ Add Category</button>
          </form>

          <div className="category-list">
            {categories.map(item => (
              <div className="category-row" key={item}>
                <span>{item}</span>

                <button
                  className="category-delete"
                  type="button"
                  onClick={() => deleteCategory(item)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2>Category budgets</h2>

          {categories.map(item => {
            const budget = Number(budgets[item] || 0)

            const spent = expenses
              .filter(expense => expense.category === item)
              .reduce(
                (sum, expense) => sum + expense.amount,
                0
              )

            const remaining = budget - spent
            const overBudget = budget > 0 && spent > budget

            const percentage = budget > 0
              ? Math.min((spent / budget) * 100, 100)
              : 0

            return (
              <div className="budget-card" key={item}>
                <h3>{item}</h3>

                <label htmlFor={`budget-${item}`}>
                  Set budget ($)
                </label>

                <input
                  id={`budget-${item}`}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter budget amount"
                  value={budgets[item] ?? ''}
                  onChange={event =>
                    updateBudget(item, event.target.value)
                  }
                />

                <div className="budget-details">
                  <span>Budget: ${budget.toFixed(2)}</span>
                  <span>Spent: ${spent.toFixed(2)}</span>
                </div>

                <div className="progress-track">
                  <div
                    className={
                      overBudget
                        ? 'progress-fill over-budget'
                        : 'progress-fill'
                    }
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <p className={
                  budget === 0
                    ? 'neutral'
                    : overBudget
                      ? 'negative'
                      : 'positive'
                }>
                  {budget === 0
                    ? 'No budget set'
                    : overBudget
                      ? `$${Math.abs(remaining).toFixed(2)} over budget`
                      : `$${remaining.toFixed(2)} remaining`}
                </p>
              </div>
            )
          })}
        </section>

        <section className="card">
          <h2>Transactions</h2>

          <h3>Total: ${total.toFixed(2)}</h3>

          <label htmlFor="filter">Filter by category</label>

          <select
            id="filter"
            value={filter}
            onChange={event => setFilter(event.target.value)}
          >
            <option value="all">All Categories</option>

            {categories.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="sort">Sort transactions</label>

          <select
            id="sort"
            value={sort}
            onChange={event => setSort(event.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Amount</option>
            <option value="lowest">Lowest Amount</option>
          </select>

          <p>{visibleExpenses.length} transaction(s)</p>

          {visibleExpenses.length === 0 ? (
            <p>No matching expenses.</p>
          ) : (
            visibleExpenses.map(expense => (
              <div className="transaction" key={expense.id}>
                <h3>{expense.description}</h3>
                <p>{expense.category}</p>
                <p>
                  {new Date(expense.date).toLocaleDateString()}
                </p>

                <strong>${expense.amount.toFixed(2)}</strong>

                <button
                  type="button"
                  onClick={() => deleteExpense(expense.id)}
                >
                  Delete
                </button>

                <hr />
              </div>
            ))
          )}
        </section>

      </div>

      <footer className="app-footer">
        SpendSmart — Personal Expense Tracker
      </footer>

    </main>
  )
}
