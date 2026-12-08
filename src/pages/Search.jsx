import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../config'
import ItemCard from '../components/ItemCard'

const TYPES = [
  { value: 'all', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
]

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const type = searchParams.get('type') || 'all'
  const category = searchParams.get('category') || 'all'
  const showReturned = searchParams.get('returned') === '1'

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters are stored in the URL, e.g. /search?type=found&category=phone
  function setParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setSearchParams(next, { replace: true })
  }

  useEffect(() => {
    let cancelled = false

    // Wait 300ms after the user stops typing before searching
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      let query = supabase.from('items').select('*').order('created_at', { ascending: false })

      if (type !== 'all') query = query.eq('type', type)
      if (category !== 'all') query = query.eq('category', category)
      if (!showReturned) query = query.neq('status', 'returned')

      // Remove characters that break the search filter
      const term = q.trim().replace(/[,():%*]/g, ' ')
      if (term) {
        query = query.or(
          `title.ilike.%${term}%,description.ilike.%${term}%,location.ilike.%${term}%`
        )
      }

      const { data, error } = await query
      if (cancelled) return

      if (error) setError(error.message)
      else setItems(data)
      setLoading(false)
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [q, type, category, showReturned])

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <h1 className="text-3xl font-bold text-slate-900">Browse items</h1>
      <p className="mt-1 text-slate-500">Search through everything reported lost or found on campus.</p>

      {/* Search + filters */}
      <div className="mt-6 bg-white p-4 rounded-2xl border border-slate-200 space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
            placeholder="Search e.g. phone, wallet, library..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Lost / Found toggle */}
          <div className="flex bg-slate-100 rounded-xl p-1">
            {TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setParam('type', t.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  type === t.value ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Category */}
          <select
            value={category}
            onChange={(e) => setParam('category', e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>

          {/* Show returned */}
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input
              type="checkbox"
              checked={showReturned}
              onChange={(e) => setParam('returned', e.target.checked ? '1' : '')}
              className="w-4 h-4 accent-emerald-600"
            />
            Show returned items
          </label>
        </div>
      </div>

      {/* Results */}
      {error && <div className="mt-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

      {loading ? (
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-16 text-center">
          <div className="text-5xl">🤷</div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">No items found</h2>
          <p className="mt-1 text-slate-500">Try a different search or remove some filters.</p>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-slate-500">
            {items.length} item{items.length !== 1 && 's'} found
          </p>
          <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}