import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCategory, timeAgo } from '../lib/helpers'

const statusStyles = {
  open: 'bg-sky-100 text-sky-800',
  claimed: 'bg-amber-100 text-amber-800',
  returned: 'bg-emerald-100 text-emerald-800',
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
  admin: 'bg-violet-100 text-violet-800',
  student: 'bg-slate-100 text-slate-700',
}

function StatCard({ label, value, icon, accent }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className="text-xl">{icon}</span>
      </div>
      <p className={`mt-2 text-3xl font-bold ${accent || 'text-slate-900'}`}>{value}</p>
    </div>
  )
}

function Badge({ value }) {
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${statusStyles[value] || ''}`}>
      {value}
    </span>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('items')
  const [items, setItems] = useState([])
  const [claims, setClaims] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [q, setQ] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')

  // Load everything
  useEffect(() => {
    let cancelled = false

    async function load() {
      const [i, c, u] = await Promise.all([
        supabase
          .from('items')
          .select('*, profiles(full_name)')
          .order('created_at', { ascending: false }),
        supabase
          .from('claims')
          .select('*, items(id, title, verification_question, status), profiles(full_name, matric_no)')
          .order('created_at', { ascending: false }),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      ])
      if (cancelled) return

      const firstError = i.error || c.error || u.error
      if (firstError) setError(firstError.message)

      setItems(i.data || [])
      setClaims(c.data || [])
      setUsers(u.data || [])
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const stats = useMemo(() => {
    const total = items.length
    const returned = items.filter((i) => i.status === 'returned').length
    return {
      total,
      lost: items.filter((i) => i.type === 'lost').length,
      found: items.filter((i) => i.type === 'found').length,
      returned,
      pendingClaims: claims.filter((c) => c.status === 'pending').length,
      users: users.length,
      rate: total ? Math.round((returned / total) * 100) : 0,
    }
  }, [items, claims, users])

  const filteredItems = items.filter((i) => {
    if (typeFilter !== 'all' && i.type !== typeFilter) return false
    if (!q.trim()) return true
    const term = q.toLowerCase()
    return [i.title, i.location, i.description, i.profiles?.full_name].some((v) =>
      v?.toLowerCase().includes(term)
    )
  })

  // Runs an action, shows errors, then reloads the data
  async function run(id, action) {
    setError('')
    setBusyId(id)
    const { error } = await action()
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    setReloadKey((k) => k + 1)
  }

  const updateStatus = (item, status) =>
    run(item.id, () => supabase.from('items').update({ status }).eq('id', item.id))

  function deleteItem(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return
    run(item.id, () => supabase.from('items').delete().eq('id', item.id))
  }

  const approveClaim = (id) => run(id, () => supabase.rpc('approve_claim', { p_claim_id: id }))
  const rejectClaim = (id) =>
    run(id, () => supabase.from('claims').update({ status: 'rejected' }).eq('id', id))

  const setRole = (u, role) =>
    run(u.id, () => supabase.rpc('set_user_role', { p_user_id: u.id, p_role: role }))

  const tabClass = (name) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
      tab === name ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
    }`

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
      <p className="mt-1 text-slate-500">Manage reports, claims and users.</p>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total reports" value={stats.total} icon="📋" />
        <StatCard label="Lost / Found" value={`${stats.lost} / ${stats.found}`} icon="🔁" />
        <StatCard label="Returned" value={stats.returned} icon="🎉" accent="text-emerald-600" />
        <StatCard label="Recovery rate" value={`${stats.rate}%`} icon="📈" accent="text-emerald-600" />
        <StatCard label="Pending claims" value={stats.pendingClaims} icon="⏳" accent="text-amber-600" />
        <StatCard label="Registered users" value={stats.users} icon="👥" />
      </div>

      {error && <div className="mt-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

      {/* Tabs */}
      <div className="mt-8 inline-flex bg-slate-100 rounded-xl p-1 max-w-full overflow-x-auto">
        <button onClick={() => setTab('items')} className={tabClass('items')}>
          Items ({items.length})
        </button>
        <button onClick={() => setTab('claims')} className={tabClass('claims')}>
          Claims ({claims.length})
          {stats.pendingClaims > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500 text-white text-xs">{stats.pendingClaims}</span>
          )}
        </button>
        <button onClick={() => setTab('users')} className={tabClass('users')}>
          Users ({users.length})
        </button>
      </div>

      {/* ---------- ITEMS TAB ---------- */}
      {tab === 'items' && (
        <>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search title, location, poster..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
            >
              <option value="all">All types</option>
              <option value="lost">Lost</option>
              <option value="found">Found</option>
            </select>
          </div>

          {filteredItems.length === 0 ? (
            <p className="mt-8 text-center text-slate-500">No items match.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {filteredItems.map((i) => {
                const cat = getCategory(i.category)
                return (
                  <li
                    key={i.id}
                    className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      {i.image_url ? (
                        <img src={i.image_url} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-slate-100 grid place-items-center text-2xl shrink-0">
                          {cat.icon}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs">
                          <span className={`font-bold ${i.type === 'lost' ? 'text-red-600' : 'text-emerald-600'}`}>
                            {i.type.toUpperCase()}
                          </span>
                          <span className="text-slate-400">
                            {' '}· {timeAgo(i.created_at)} · by {i.profiles?.full_name || 'Unknown'}
                          </span>
                        </p>
                        <Link to={`/items/${i.id}`} className="block font-semibold text-slate-900 hover:underline truncate">
                          {i.title}
                        </Link>
                        <p className="text-sm text-slate-500 truncate">📍 {i.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={i.status}
                        disabled={busyId === i.id}
                        onChange={(e) => updateStatus(i, e.target.value)}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                      >
                        <option value="open">Open</option>
                        <option value="claimed">Claimed</option>
                        <option value="returned">Returned</option>
                      </select>
                      <button
                        onClick={() => deleteItem(i)}
                        disabled={busyId === i.id}
                        className="px-3 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {/* ---------- CLAIMS TAB ---------- */}
      {tab === 'claims' &&
        (claims.length === 0 ? (
          <p className="mt-8 text-center text-slate-500">No claims yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {claims.map((c) => (
              <li key={c.id} className="p-4 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/items/${c.item_id}`} className="font-semibold text-slate-900 hover:underline">
                      {c.items?.title || 'Deleted item'}
                    </Link>
                    <p className="text-xs text-slate-400">
                      Claimed by {c.profiles?.full_name} ({c.profiles?.matric_no}) · {timeAgo(c.created_at)}
                    </p>
                  </div>
                  <Badge value={c.status} />
                </div>

                <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-amber-50">
                    <p className="text-xs font-semibold text-amber-800">🔒 Finder's question</p>
                    <p className="mt-1 text-slate-800">{c.items?.verification_question}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-xs font-semibold text-slate-500">Claimant's answer</p>
                    <p className="mt-1 text-slate-800">{c.proof}</p>
                  </div>
                </div>

                {c.status === 'pending' && c.items?.status === 'open' && (
                  <div className="mt-3 flex gap-2 sm:justify-end">
                    <button
                      onClick={() => rejectClaim(c.id)}
                      disabled={busyId === c.id}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 disabled:opacity-60"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => approveClaim(c.id)}
                      disabled={busyId === c.id}
                      className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
                    >
                      Approve
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ))}

      {/* ---------- USERS TAB ---------- */}
      {tab === 'users' && (
        <ul className="mt-4 space-y-3">
          {users.map((u) => (
            <li
              key={u.id}
              className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-700 font-bold grid place-items-center shrink-0">
                  {u.full_name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {u.full_name || 'No name'} {u.id === user.id && <span className="text-xs text-slate-400">(you)</span>}
                  </p>
                  <p className="text-sm text-slate-500 truncate">
                    {u.matric_no} · {u.phone} · joined {timeAgo(u.created_at)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge value={u.role} />
                {u.id !== user.id && (
                  <button
                    onClick={() => setRole(u, u.role === 'admin' ? 'student' : 'admin')}
                    disabled={busyId === u.id}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm font-medium hover:bg-slate-50 disabled:opacity-60"
                  >
                    {u.role === 'admin' ? 'Remove admin' : 'Make admin'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}