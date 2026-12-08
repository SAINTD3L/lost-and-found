import { Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ReportItem from './pages/ReportItem'
import Search from './pages/Search'
import ItemDetails from './pages/ItemDetails'
import MyActivity from './pages/MyActivity'
import AdminDashboard from './pages/AdminDashboard'

function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <div className="text-6xl">🧭</div>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">Looks like this page got lost too.</p>
      <Link to="/" className="inline-block mt-6 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">
        Go home
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/search" element={<Search />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route
            path="/report-lost"
            element={<ProtectedRoute><ReportItem key="lost" type="lost" /></ProtectedRoute>}
          />
          <Route
            path="/report-found"
            element={<ProtectedRoute><ReportItem key="found" type="found" /></ProtectedRoute>}
          />
          <Route
            path="/my-activity"
            element={<ProtectedRoute><MyActivity /></ProtectedRoute>}
          />
          <Route
            path="/admin"
            element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}