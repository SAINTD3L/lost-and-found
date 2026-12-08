import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { timeAgo } from '../lib/helpers'
import ContactCard from './ContactCard'

const statusStyles = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
}

export default function ClaimsManager({ item, onItemChange }) {
  const [claims, setClaims] = useState([])
  const [contacts, setContacts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data } = await supabase.rpc('get_item_claims', { p_item_id: item.id })
      if (cancelled) return
      const list = data || []
      setClaims(list)

      const approved = list.find((c) => c.status === 'approved')
      if (approved) {
        const { data: c } = await supabase.rpc('get_claim_contacts', { p_claim_id: approved.id })
        if (!cancelled) setContacts(c?.[0] || null)
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [item.id, reloadKey])

  async function approve(id) {
    setError('')
    setBusyId(id)
    const { error } = await supabase.rpc('approve_claim', { p_claim_id: id })
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    onItemChange({ ...item, status: 'claimed' })
    setReloadKey((k) => k + 1)
  }

  async function reject(id) {
    setError('')
    setBusyId(id)
    const { error } = await supabase.from('claims').update({ status: 'rejected' }).eq('id', id)
    setBusyId(null)
    if (error) {
      setError(error.message)
      return
    }
    setReloadKey((k) => k + 1)
  }

  return (
    <div className="mt-6 p-5 rounded-2xl bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <p className="font-semibold text-slate-900">Claims ({claims.length})</p>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Your question: <span className="font-medium text-slate-700">{item.verification_question}</span>
      </p>

      {error && <div className="mt-3 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

      {contacts && (
        <ContactCard label="Owner (approved claim)" name={contacts.claimant_name} phone={contacts.claimant_phone} />
      )}

      {loading ? (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : claims.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">No claims yet. You'll see them here when someone claims this item.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {claims.map((c) => (
            <li key={c.id} className="p-4 rounded-xl border border-slate-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900">{c.claimant_name}</p>
                  <p className="text-xs text-slate-400">
                    {c.claimant_matric} · {timeAgo(c.created_at)}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${statusStyles[c.status]}`}>
                  {c.status}
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">{c.proof}</p>

              {c.status === 'pending' && item.status === 'open' && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => reject(c.id)}
                    disabled={busyId === c.id}
                    className="flex-1 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 disabled:opacity-60"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => approve(c.id)}
                    disabled={busyId === c.id}
                    className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {busyId === c.id ? '...' : 'Approve'}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}