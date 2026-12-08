import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { CATEGORIES, CAMPUS_LOCATIONS } from '../config'

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent'

const today = new Date().toISOString().split('T')[0]

const emptyForm = {
  title: '',
  category: '',
  description: '',
  location: '',
  date_occurred: today,
  verification_question: '',
  current_location: '',
}

export default function ReportItem({ type }) {
  const isLost = type === 'lost'
  const { user } = useAuth()

  const [form, setForm] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  function handleImage(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB.')
      return
    }
    setError('')
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  function removeImage() {
    setImageFile(null)
    setPreview(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.category) {
      setError('Please choose a category.')
      return
    }

    setLoading(true)

    // 1. Upload the photo (if any)
    let image_url = null
    if (imageFile) {
      const ext = imageFile.name.split('.').pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('item-images')
        .upload(path, imageFile)

      if (uploadError) {
        setLoading(false)
        setError('Image upload failed: ' + uploadError.message)
        return
      }
      image_url = supabase.storage.from('item-images').getPublicUrl(path).data.publicUrl
    }

    // 2. Save the report
    const { error: insertError } = await supabase.from('items').insert({
      user_id: user.id,
      type,
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      location: form.location.trim(),
      date_occurred: form.date_occurred,
      image_url,
      verification_question: isLost ? null : form.verification_question.trim(),
      current_location: isLost ? null : form.current_location.trim(),
    })

    setLoading(false)

    if (insertError) {
      setError(insertError.message)
      return
    }

    setSuccess(true)
  }

  function reportAnother() {
    setForm(emptyForm)
    removeImage()
    setSuccess(false)
  }

  // ---------- SUCCESS SCREEN ----------
  if (success) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 grid place-items-center text-4xl">✅</div>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          {isLost ? 'Lost item reported!' : 'Thank you for reporting!'}
        </h1>
        <p className="mt-2 text-slate-500">
          {isLost
            ? "We'll show it to everyone searching. Check back to see if someone has found it."
            : 'The owner can now find it and claim it by answering your verification question.'}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/search" className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
            Browse items
          </Link>
          <button onClick={reportAnother} className="px-6 py-3 rounded-xl border border-slate-300 font-semibold hover:bg-slate-100">
            Report another
          </button>
        </div>
      </div>
    )
  }

  // ---------- FORM ----------
  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            isLost ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {isLost ? 'LOST ITEM' : 'FOUND ITEM'}
        </span>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          {isLost ? 'Report something you lost' : 'Report something you found'}
        </h1>
        <p className="mt-2 text-slate-500">
          {isLost
            ? 'The more details you give, the easier it is for a finder to recognise it.'
            : "Describe it in general terms. Keep one detail secret, so only the real owner can answer your verification question."}
        </p>
      </div>

      {error && <div className="mb-6 p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 md:p-8 rounded-2xl border border-slate-200">
        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Category</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c.value}
                onClick={() => setForm({ ...form, category: c.value })}
                className={`p-3 rounded-xl border text-sm font-medium transition ${
                  form.category === c.value
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="text-2xl">{c.icon}</div>
                <div className="mt-1">{c.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Item name</label>
          <input
            required
            value={form.title}
            onChange={update('title')}
            className={inputClass}
            placeholder={isLost ? 'e.g. Black Tecno Spark 10' : 'e.g. Black Android phone'}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={update('description')}
            className={inputClass}
            placeholder={
              isLost
                ? 'Colour, brand, case, stickers, scratches, anything that makes it unique'
                : 'General description only. Don\'t reveal everything.'
            }
          />
        </div>

        {/* Location + Date */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {isLost ? 'Where did you lose it?' : 'Where did you find it?'}
            </label>
            <input
              required
              list="campus-locations"
              value={form.location}
              onChange={update('location')}
              className={inputClass}
              placeholder="Start typing..."
            />
            <datalist id="campus-locations">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {isLost ? 'When did you lose it?' : 'When did you find it?'}
            </label>
            <input
              type="date"
              required
              max={today}
              value={form.date_occurred}
              onChange={update('date_occurred')}
              className={inputClass}
            />
          </div>
        </div>

        {/* Found-only fields */}
        {!isLost && (
          <>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Where is the item now?</label>
              <input
                required
                value={form.current_location}
                onChange={update('current_location')}
                className={inputClass}
                placeholder="e.g. With me / Dropped at Security Unit"
              />
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <label className="block text-sm font-semibold text-amber-900 mb-1">🔒 Verification question</label>
              <p className="text-xs text-amber-800 mb-2">
                Ask something only the real owner would know. Anyone who claims this item must answer it.
              </p>
              <input
                required
                value={form.verification_question}
                onChange={update('verification_question')}
                className={inputClass}
                placeholder="e.g. What is the lock screen picture?"
              />
            </div>
          </>
        )}

        {/* Photo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Photo <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Preview" className="w-full h-64 object-cover rounded-xl border border-slate-200" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-3 right-3 px-3 py-1 rounded-lg bg-white/90 text-sm font-medium shadow hover:bg-white"
              >
                Remove
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center h-40 rounded-xl border-2 border-dashed border-slate-300 cursor-pointer hover:bg-slate-50">
              <span className="text-3xl">📷</span>
              <span className="mt-2 text-sm text-slate-500">Tap to upload a photo (max 5MB)</span>
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </label>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 rounded-xl text-white font-semibold disabled:opacity-60 ${
            isLost ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-600 hover:bg-emerald-700'
          }`}
        >
          {loading ? 'Submitting...' : isLost ? 'Report lost item' : 'Report found item'}
        </button>
      </form>
    </div>
  )
}