import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCategory, timeAgo } from '../lib/helpers'

const claimStyles = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
}

function Thumb({ item }) {
  const cat = getCategory(item.category)
  return item.image_url ? (
    <img src={item.image_url} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
  ) : (
    <div className="w-16 h-16 rounded-xl bg-slate-100 grid place-items-center text-2xl shrink-0">{cat.icon}</div>
  )
}

export default function MyActivity() {
  const { user } = useAuth()
  const [tab, setTab] = useState('reports')
  const [reports, setReports] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const [r, c] = await Promise.all([
        supabase
          .from('items')
          .select('*, claims(status)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('claims')
          .select('*, items(*)')
          .eq('claimant_id', user.id)
          .order('created_at', { ascending: false }),
      ])
      if (cancelled) return
      setReports(r.data || [])
      setClaims(c.data || [])
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user.id])

  const tabClass = (name) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition ${
      tab === name ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'
    }`

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">My Activity</h1>
      <p className="mt-1 text-slate-500">Track your reports and claims.</p>

      <div className="mt-6 inline-flex bg-slate-100 rounded-xl p-1">
        <button onClick={() => setTab('reports')} className={tabClass('reports')}>
          My reports ({reports.length})
        </button>
        <button onClick={() => setTab('claims')} className={tabClass('claims')}>
          My claims ({claims.length})
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : tab === 'reports' ? (
        reports.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-slate-500">You haven't reported anything yet.</p>
            <div className="mt-4 flex gap-3 justify-center">
              <Link to="/report-lost" className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold">Report lost</Link>
              <Link to="/report-found" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">Report found</Link>
            </div>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {reports.map((item) => {
              const pending = item.claims.filter((c) => c.status === 'pending').length
              return (
                <li key={item.id}>
                  <Link
                    to={`/items/${item.id}`}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition"
                  >
                    <Thumb item={item} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold ${item.type === 'lost' ? 'text-red-600' : 'text-emerald-600'}`}>
                          {item.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400">· {item.status} · {timeAgo(item.created_at)}</span>
                      </div>
                      <p className="font-semibold text-slate-900 truncate">{item.title}</p>
                      <p className="text-sm text-slate-500 truncate">📍 {item.location}</p>
                    </div>
                    {pending > 0 && (
                      <span className="shrink-0 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                        {pending} new claim{pending > 1 && 's'}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )
      ) : claims.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-slate-500">You haven't claimed any items.</p>
          <Link to="/search?type=found" className="inline-block mt-4 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
            Browse found items
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {claims.map((claim) => (
            <li key={claim.id}>
              <Link
                to={`/items/${claim.item_id}`}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:shadow-md transition"
              >
                {claim.items && <Thumb item={claim.items} />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-400">Claimed {timeAgo(claim.created_at)}</p>
                  <p className="font-semibold text-slate-900 truncate">{claim.items?.title}</p>
                  <p className="text-sm text-slate-500 truncate">Your answer: {claim.proof}</p>
                </div>
                <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-bold uppercase ${claimStyles[claim.status]}`}>
                  {claim.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}