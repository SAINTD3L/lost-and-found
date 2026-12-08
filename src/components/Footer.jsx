import { Link } from 'react-router-dom'
import { APP_NAME } from '../config'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-bold text-slate-900">
          <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white grid place-items-center text-sm">🔍</span>
          {APP_NAME}
        </div>
        <nav className="flex gap-6 text-sm text-slate-500">
          <Link to="/search" className="hover:text-slate-900">Search</Link>
          <Link to="/report-lost" className="hover:text-slate-900">Report Lost</Link>
          <Link to="/report-found" className="hover:text-slate-900">Report Found</Link>
        </nav>
        <p className="text-sm text-slate-400">© {new Date().getFullYear()} {APP_NAME}. Built for RSU students.</p>
      </div>
    </footer>
  )
}