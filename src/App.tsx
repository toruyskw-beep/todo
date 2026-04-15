import { useState, useEffect, useRef } from 'react'
import './App.css'

type Filter = 'all' | 'active' | 'completed'

interface Category {
  id: number
  name: string
  color: string
}

interface Todo {
  id: number
  text: string
  completed: boolean
  categoryId: number | null
}

const PALETTE = [
  '#e94560', '#f39c12', '#2ecc71', '#3498db',
  '#9b59b6', '#1abc9c', '#e67e22', '#00bcd4',
]

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('todos')
    return saved ? JSON.parse(saved) : []
  })
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories')
    return saved ? JSON.parse(saved) : []
  })
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null)
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)
  const [newCatName, setNewCatName] = useState('')
  const [showCatInput, setShowCatInput] = useState(false)
  const [newCatColor, setNewCatColor] = useState(PALETTE[0])
  const catInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    if (showCatInput) catInputRef.current?.focus()
  }, [showCatInput])

  const addTodo = () => {
    const text = input.trim()
    if (!text) return
    setTodos(prev => [...prev, { id: Date.now(), text, completed: false, categoryId: selectedCategoryId }])
    setInput('')
  }

  const toggleTodo = (id: number) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const deleteTodo = (id: number) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  const clearCompleted = () => {
    setTodos(prev => prev.filter(t => !t.completed))
  }

  const addCategory = () => {
    const name = newCatName.trim()
    if (!name) return
    setCategories(prev => [...prev, { id: Date.now(), name, color: newCatColor }])
    setNewCatName('')
    setShowCatInput(false)
    const usedColors = categories.map(c => c.color)
    setNewCatColor(PALETTE.find(c => !usedColors.includes(c)) ?? PALETTE[0])
  }

  const deleteCategory = (id: number) => {
    setCategories(prev => prev.filter(c => c.id !== id))
    setTodos(prev => prev.map(t => t.categoryId === id ? { ...t, categoryId: null } : t))
    if (categoryFilter === id) setCategoryFilter(null)
    if (selectedCategoryId === id) setSelectedCategoryId(null)
  }

  const filtered = todos.filter(t => {
    const statusOk = filter === 'all' || (filter === 'active' ? !t.completed : t.completed)
    const catOk = categoryFilter === null || t.categoryId === categoryFilter
    return statusOk && catOk
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length
  const getCat = (id: number | null) => categories.find(c => c.id === id)

  const filterLabels: Record<Filter, string> = { all: 'すべて', active: '未完了', completed: '完了' }

  return (
    <div className="app">
      <div className="container">
        <h1>TODO</h1>

        {/* Input */}
        <div className="input-area">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            placeholder="新しいタスクを入力..."
            className="todo-input"
          />
          <button onClick={addTodo} className="add-btn">追加</button>
        </div>

        {/* Category picker for new todo */}
        {categories.length > 0 && (
          <div className="cat-picker">
            <span className="cat-picker-label">カテゴリ</span>
            <button
              className={`cat-pick-chip ${selectedCategoryId === null ? 'active' : ''}`}
              onClick={() => setSelectedCategoryId(null)}
            >
              なし
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`cat-pick-chip ${selectedCategoryId === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategoryId(prev => prev === cat.id ? null : cat.id)}
                style={{
                  borderColor: selectedCategoryId === cat.id ? cat.color : 'transparent',
                  background: selectedCategoryId === cat.id ? `${cat.color}28` : 'rgba(255,255,255,0.05)',
                  color: cat.color,
                }}
              >
                <span className="cat-dot" style={{ background: cat.color }} />
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Status filter */}
        <div className="filters">
          {(['all', 'active', 'completed'] as Filter[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
            >
              {filterLabels[f]}
            </button>
          ))}
        </div>

        {/* Category filter + management */}
        <div className="cat-filters">
          <button
            className={`cat-chip ${categoryFilter === null ? 'active' : ''}`}
            onClick={() => setCategoryFilter(null)}
          >
            すべて
          </button>
          {categories.map(cat => (
            <div key={cat.id} className="cat-chip-wrap">
              <button
                className={`cat-chip ${categoryFilter === cat.id ? 'active' : ''}`}
                onClick={() => setCategoryFilter(prev => prev === cat.id ? null : cat.id)}
                style={categoryFilter === cat.id
                  ? { background: `${cat.color}28`, borderColor: cat.color, color: cat.color }
                  : { color: cat.color }}
              >
                <span className="cat-dot" style={{ background: cat.color }} />
                {cat.name}
              </button>
              <button className="cat-delete" onClick={() => deleteCategory(cat.id)} title="削除">×</button>
            </div>
          ))}

          {showCatInput ? (
            <div className="cat-new-form">
              <input
                ref={catInputRef}
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') addCategory()
                  if (e.key === 'Escape') { setShowCatInput(false); setNewCatName('') }
                }}
                placeholder="カテゴリ名"
                className="cat-input"
              />
              <div className="color-picker">
                {PALETTE.map(color => (
                  <button
                    key={color}
                    className={`color-swatch ${newCatColor === color ? 'selected' : ''}`}
                    style={{ background: color }}
                    onClick={() => setNewCatColor(color)}
                  />
                ))}
              </div>
              <button className="cat-confirm-btn" onClick={addCategory}>✓</button>
              <button className="cat-cancel-btn" onClick={() => { setShowCatInput(false); setNewCatName('') }}>✕</button>
            </div>
          ) : (
            <button className="cat-add-btn" onClick={() => setShowCatInput(true)}>＋ カテゴリ</button>
          )}
        </div>

        {/* Todo list */}
        <ul className="todo-list">
          {filtered.length === 0 && (
            <li className="empty">タスクはありません</li>
          )}
          {filtered.map(todo => {
            const cat = getCat(todo.categoryId)
            return (
              <li
                key={todo.id}
                className={`todo-item ${todo.completed ? 'completed' : ''}`}
                style={{ borderLeft: `3px solid ${cat ? cat.color : 'transparent'}` }}
              >
                <button
                  className={`check-btn ${todo.completed ? 'checked' : ''}`}
                  onClick={() => toggleTodo(todo.id)}
                  aria-label={todo.completed ? '未完了に戻す' : '完了にする'}
                >
                  {todo.completed && (
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                      <path d="M1 5L4.5 8.5L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <div className="todo-content">
                  <span className="todo-text">{todo.text}</span>
                  {cat && (
                    <span className="todo-cat-tag" style={{ color: cat.color, background: `${cat.color}1a` }}>
                      {cat.name}
                    </span>
                  )}
                </div>
                <button className="delete-btn" onClick={() => deleteTodo(todo.id)} aria-label="削除">×</button>
              </li>
            )
          })}
        </ul>

        {todos.length > 0 && (
          <div className="footer">
            <span>{activeCount} 件残り</span>
            {completedCount > 0 && (
              <button className="clear-btn" onClick={clearCompleted}>完了済みを削除</button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
