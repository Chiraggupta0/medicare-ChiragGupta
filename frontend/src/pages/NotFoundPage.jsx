import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getHomePathForRole } from '../components/ProtectedRoute'

export default function NotFoundPage() {
  const { user } = useAuth()
  const home = user ? getHomePathForRole(user.role) : '/login'

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="text-center max-w-md bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="text-5xl font-extrabold text-brand-700">404</div>
        <h1 className="text-xl font-bold text-slate-900 mt-3">Page Not Found</h1>
        <p className="text-sm text-slate-500 mt-2">
          The page you are looking for doesn&apos;t exist or you don&apos;t have permission to view it.
        </p>
        <Link
          to={home}
          className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800"
        >
          Go Back Home
        </Link>
      </div>
    </div>
  )
}
