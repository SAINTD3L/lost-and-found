import { whatsappLink } from '../lib/helpers'

export default function ContactCard({ label, name, phone }) {
  return (
    <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
      <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">{label}</p>
      <p className="mt-1 font-semibold text-slate-900">{name}</p>
      <p className="text-sm text-slate-600">{phone}</p>
      <div className="mt-3 flex gap-2">
        <a
          href={`tel:${phone}`}
          className="flex-1 text-center py-2 rounded-lg bg-white border border-slate-300 text-sm font-medium hover:bg-slate-50"
        >
          📞 Call
        </a>
        <a
          href={whatsappLink(phone)}
          target="_blank"
          rel="noreferrer"
          className="flex-1 text-center py-2 rounded-lg bg-[#25D366] text-white text-sm font-medium hover:opacity-90"
        >
          💬 WhatsApp
        </a>
      </div>
    </div>
  )
}