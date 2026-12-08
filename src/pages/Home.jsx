import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { APP_NAME } from '../config'
import ItemCard from '../components/ItemCard'

const steps = [
  {
    icon: '📝',
    title: 'Report it',
    text: 'Lost something? Post it in seconds. Found something? Post it with a secret verification question.',
  },
  {
    icon: '🔍',
    title: 'Search & match',
    text: 'Browse and filter every report on campus by category, location and keyword.',
  },
  {
    icon: '🔒',
    title: 'Verify & reunite',
    text: 'Owners answer the finder\'s question. Only approved claims get contact details, so no fake claims.',
  },
]

export default function Home() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [stats, setStats] = useState({ total: 0, returned: 0 })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [total, returned, recentRes] = await Promise.all([
        supabase.from('items').select('*', { count: 'exact', head: true }),
        supabase.from('items').select('*', { count: 'exact', head: true }).eq('status', 'returned'),
        supabase
          .from('items')
          .select('*')
          .neq('status', 'returned')
          .order('created_at', { ascending: false })
          .limit(6),
      ])
      setStats({ total: total.count || 0, returned: returned.count || 0 })
      setRecent(recentRes.data || [])
      setLoading(false)
    }
    load()
  }, [])

  function handleSearch(e) {
    e.preventDefault()
    const term = search.trim()
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/search')
  }

  return (
    <div>
      {/* ---------- HERO ---------- */}
      <section
        className="text-white"
        style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 45%, #0f172a 100%)' }}
      >
        <div className="max-w-6xl mx-auto px-4 py-20 md:py-28 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 text-sm font-medium">
            🎓 Built for students, by students
          </span>
          <h1 className="mt-6 text-4xl md:text-6xl font-extrabold leading-tight">
            Lost something on campus?
            <br />
            <span className="text-emerald-200">Let's get it back.</span>
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-lg text-emerald-50/90">
            {APP_NAME} connects students who lost items with those who found them, safely, with no need to ask around.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mt-8 max-w-xl mx-auto flex bg-white rounded-2xl p-2 shadow-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for phone, wallet, ID card..."
              className="flex-1 px-4 py-3 text-slate-900 rounded-xl focus:outline-none"
            />
            <button type="submit" className="px-6 py-3 rounded-xl bg-emerald-600 font-semibold hover:bg-emerald-700">
              Search
            </button>
          </form>

          {/* Action buttons */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/report-lost" className="px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-100">
              😟 I lost something
            </Link>
            <Link to="/report-found" className="px-6 py-3 rounded-xl border-2 border-white/70 font-semibold hover:bg-white/10">
              🙌 I found something
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-14 grid grid-cols-3 max-w-lg mx-auto gap-4">
            <div>
              <p className="text-3xl md:text-4xl font-extrabold">{stats.total}</p>
              <p className="text-sm text-emerald-100">Items reported</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-extrabold">{stats.returned}</p>
              <p className="text-sm text-emerald-100">Items returned</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-extrabold">100%</p>
              <p className="text-sm text-emerald-100">Free to use</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- RECENT ITEMS ---------- */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Recently reported</h2>
            <p className="mt-1 text-slate-500">The latest lost and found items on campus.</p>
          </div>
          <Link to="/search" className="hidden sm:inline text-emerald-700 font-semibold hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="mt-8 p-10 rounded-2xl bg-white border border-slate-200 text-center">
            <p className="text-slate-500">No items yet. Be the first to report one!</p>
          </div>
        ) : (
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recent.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}

        <Link to="/search" className="sm:hidden block mt-6 text-center text-emerald-700 font-semibold">
          View all →
        </Link>
      </section>

      {/* ---------- HOW IT WORKS ---------- */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 text-center">How it works</h2>
          <p className="mt-2 text-slate-500 text-center">Three simple steps to get your things back.</p>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <div key={s.title} className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="w-12 h-12 rounded-xl bg-emerald-100 grid place-items-center text-2xl">{s.icon}</span>
                  <span className="text-sm font-bold text-emerald-700">STEP {i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-slate-500">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CALL TO ACTION ---------- */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <div className="rounded-3xl bg-slate-900 text-white p-10 md:p-14 text-center">
          <h2 className="text-2xl md:text-4xl font-bold">Found something that isn't yours?</h2>
          <p className="mt-3 text-slate-300 max-w-xl mx-auto">
            Take 30 seconds to report it. Someone out there is looking for it right now.
          </p>
          <Link
            to="/report-found"
            className="inline-block mt-8 px-8 py-3 rounded-xl bg-emerald-500 font-semibold hover:bg-emerald-600"
          >
            Report a found item
          </Link>
        </div>
      </section>
    </div>
  )
}