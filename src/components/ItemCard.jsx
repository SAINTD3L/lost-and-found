import { Link } from 'react-router-dom'
import { getCategory, timeAgo } from '../lib/helpers'

export default function ItemCard({ item }) {
  const cat = getCategory(item.category)
  const isLost = item.type === 'lost'

  return (
    <Link
      to={`/items/${item.id}`}
      className="group block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition"
    >
      {/* Image */}
      <div className="relative h-48 bg-slate-100 overflow-hidden">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        ) : (
          <div className="w-full h-full grid place-items-center text-6xl">{cat.icon}</div>
        )}

        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold text-white ${
            isLost ? 'bg-red-600' : 'bg-emerald-600'
          }`}
        >
          {isLost ? 'LOST' : 'FOUND'}
        </span>

        {item.status !== 'open' && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white">
            {item.status === 'returned' ? 'RETURNED' : 'CLAIMED'}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="p-4">
        <p className="text-xs font-medium text-slate-400">
          {cat.icon} {cat.label}
        </p>
        <h3 className="mt-1 font-semibold text-slate-900 truncate">{item.title}</h3>
        <div className="mt-2 flex items-center justify-between text-sm text-slate-500">
          <span className="truncate">📍 {item.location}</span>
          <span className="shrink-0 ml-2">{timeAgo(item.created_at)}</span>
        </div>
      </div>
    </Link>
  )
}