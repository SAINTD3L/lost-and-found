import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import ClaimSection from '../components/ClaimSection'
import ClaimsManager from '../components/ClaimsManager'
import { getCategory, formatDate, timeAgo } from '../lib/helpers'

export default function ItemDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        setItem(data)
        setLoading(false)
      })
  }, [id])

  async function markReturned() {
    setUpdating(true)
    const { data, error } = await supabase
      .from('items')
      .update({ status: 'returned' })
      .eq('id', id)
      .select()
      .single()
    setUpdating(false)
    if (!error) setItem(data)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!item) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl">🔎</div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Item not found</h1>
        <Link to="/search" className="inline-block mt-6 text-emerald-700 font-medium hover:underline">
          ← Back to browse
        </Link>
      </div>
    )
  }

  const cat = getCategory(item.category)
  const isLost = item.type === 'lost'
  const isOwner = user?.id === item.user_id

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Link to="/search" className="text-sm text-slate-500 hover:text-slate-700">
        ← Back to browse
      </Link>

      <div className="mt-4 grid md:grid-cols-2 gap-8">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 aspect-square">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full grid place-items-center text-8xl">{cat.icon}</div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex flex-wrap gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold text-white ${
                isLost ? 'bg-red-600' : 'bg-emerald-600'
              }`}
            >
              {isLost ? 'LOST' : 'FOUND'}
            </span>
            {item.status !== 'open' && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900 text-white">
                {item.status === 'returned' ? 'RETURNED' : 'CLAIMED'}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">{item.title}</h1>
          <p className="mt-1 text-sm text-slate-400">Posted {timeAgo(item.created_at)}</p>

          {item.description && (
            <p className="mt-4 text-slate-600 whitespace-pre-line">{item.description}</p>
          )}

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex gap-3">
              <dt className="w-32 shrink-0 text-slate-400">Category</dt>
              <dd className="text-slate-900 font-medium">{cat.icon} {cat.label}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-32 shrink-0 text-slate-400">{isLost ? 'Lost at' : 'Found at'}</dt>
              <dd className="text-slate-900 font-medium">📍 {item.location}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-32 shrink-0 text-slate-400">Date</dt>
              <dd className="text-slate-900 font-medium">{formatDate(item.date_occurred)}</dd>
            </div>
            {!isLost && item.current_location && (
              <div className="flex gap-3">
                <dt className="w-32 shrink-0 text-slate-400">Item is now</dt>
                <dd className="text-slate-900 font-medium">{item.current_location}</dd>
              </div>
            )}
          </dl>

          {/* ---------- Action area ---------- */}
          {isOwner ? (
            <>
              <div className="mt-8 p-5 rounded-2xl bg-white border border-slate-200">
                <p className="font-semibold text-slate-900">This is your report.</p>
                {item.status !== 'returned' ? (
                  <>
                    <p className="mt-1 text-sm text-slate-500">
                      {isLost ? 'Got your item back?' : 'Handed it over to the owner?'} Mark it so others know.
                    </p>
                    <button
                      onClick={markReturned}
                      disabled={updating}
                      className="mt-4 w-full py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 disabled:opacity-60"
                    >
                      {updating ? 'Updating...' : '✅ Mark as returned'}
                    </button>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-emerald-700">Marked as returned 🎉</p>
                )}
              </div>
              {!isLost && <ClaimsManager item={item} onItemChange={setItem} />}
            </>
          ) : item.status === 'returned' ? (
            <div className="mt-8 p-5 rounded-2xl bg-white border border-slate-200">
              <p className="font-semibold text-emerald-700">🎉 This item has been returned to its owner.</p>
            </div>
          ) : isLost ? (
            <div className="mt-8 p-5 rounded-2xl bg-white border border-slate-200">
              <p className="font-semibold text-slate-900">Have you found this item?</p>
              <p className="mt-1 text-sm text-slate-500">Report it as found so the owner can claim it.</p>
              <Link
                to="/report-found"
                className="mt-4 block text-center w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
              >
                I found this
              </Link>
            </div>
          ) : (
            <ClaimSection item={item} />
          )}
        </div>
      </div>
    </div>
  )
}