import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { timeAgo } from '../lib/helpers'
import ContactCard from './ContactCard'

const boxClass = 'mt-8 p-5 rounded-2xl bg-white border border-slate-200'

export default function ClaimSection({ item }) {
  const { user } = useAuth()
  const location = useLocation()

  const [claim, setClaim] = useState(null)
  const [contacts, setContacts] = useState(null)
  const [checking, setChecking] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [proof, setProof] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Check if this user already claimed this item
  useEffect(() => {
    if (!user) return
    let cancelled = false

    async function load() {
      const { data } = await supabase
        .from('claims')
        .select('*')
        .eq('item_id', item.id)
        .eq('claimant_id', user.id)
        .maybeSingle()
      if (cancelled) return
      setClaim(data)

      if (data?.status === 'approved') {
        const { data: c } = await supabase.rpc('get_claim_contacts', { p_claim_id: data.id })
        if (!cancelled) setContacts(c?.[0] || null)
      }
      setChecking(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user, item.id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const { data, error } = await supabase
      .from('claims')
      .insert({ item_id: item.id, claimant_id: user.id, proof: proof.trim() })
      .select()
      .single()
    setSubmitting(false)

    if (error) {
      setError(error.code === '23505' ? 'You have already claimed this item.' : error.message)
      return
    }
    setClaim(data)
  }

  // ---------- Not logged in ----------
  if (!user) {
    return (
      <div className={boxClass}>
        <p className="font-semibold text-slate-900">Is this yours?</p>
        <p className="mt-1 text-sm text-slate-500">Log in to claim this item.</p>
        <Link
          to="/login"
          state={{ from: location.pathname }}
          className="mt-4 block text-center w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
        >
          Log in to claim
        </Link>
      </div>
    )
  }

  if (checking) {
    return (
      <div className={`${boxClass} flex justify-center`}>
        <div className="w-6 h-6 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  // ---------- Already claimed by this user ----------
  if (claim) {
    return (
      <div className={boxClass}>
        {claim.status === 'pending' && (
          <>
            <p className="font-semibold text-amber-700">⏳ Claim submitted</p>
            <p className="mt-1 text-sm text-slate-500">
              The finder is reviewing your answer. Check back on <Link to="/my-activity" className="text-emerald-700 underline">My Activity</Link>.
            </p>
          </>
        )}
        {claim.status === 'approved' && (
          <>
            <p className="font-semibold text-emerald-700">✅ Your claim was approved!</p>
            <p className="mt-1 text-sm text-slate-500">
              Contact the finder to arrange pickup.
              {item.current_location && <> The item is currently: <b>{item.current_location}</b>.</>}
            </p>
            {contacts && (
              <ContactCard label="Finder" name={contacts.finder_name} phone={contacts.finder_phone} />
            )}
          </>
        )}
        {claim.status === 'rejected' && (
          <>
            <p className="font-semibold text-red-700">❌ Claim not approved</p>
            <p className="mt-1 text-sm text-slate-500">
              The finder didn't think your answer matched. If you believe it's yours, contact an admin.
            </p>
          </>
        )}
        <div className="mt-4 p-3 rounded-lg bg-slate-50 text-sm">
          <p className="text-slate-400">Your answer · {timeAgo(claim.created_at)}</p>
          <p className="text-slate-700 mt-1">{claim.proof}</p>
        </div>
      </div>
    )
  }

  // ---------- Item already taken ----------
  if (item.status !== 'open') {
    return (
      <div className={boxClass}>
        <p className="font-semibold text-slate-900">This item has already been claimed.</p>
        <p className="mt-1 text-sm text-slate-500">The finder approved someone else's claim.</p>
      </div>
    )
  }

  // ---------- Claim form ----------
  return (
    <div className={boxClass}>
      <p className="font-semibold text-slate-900">Is this yours?</p>
      <p className="mt-1 text-sm text-slate-500">
        Answer the finder's question to prove it. Your contact is only shared if they approve.
      </p>

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="mt-4 w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
        >
          Claim this item
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-xs font-semibold text-amber-800">🔒 Finder's question</p>
            <p className="mt-1 text-slate-900 font-medium">{item.verification_question}</p>
          </div>

          {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

          <textarea
            required
            rows={3}
            value={proof}
            onChange={(e) => setProof(e.target.value)}
            placeholder="Your answer, plus any other detail that proves it's yours"
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 py-3 rounded-xl border border-slate-300 font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Submit claim'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}