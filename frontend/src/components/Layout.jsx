import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Calendar,
  Search,
  FileText,
  Pill,
  FlaskConical,
  UserCircle,
  LogOut,
  Menu,
  X,
  Users,
  Stethoscope,
  ClipboardList,
  ShoppingCart,
  PlusSquare,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Avatar } from './UI'

const NAV_BY_ROLE = {
  PATIENT: [
    { to: '/patient', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/patient/appointments', label: 'My Appointments', icon: Calendar },
    { to: '/patient/doctors', label: 'Find Doctors', icon: Search },
    { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/patient/lab-tests', label: 'Lab Tests', icon: FlaskConical },
    { to: '/patient/pharmacy', label: 'Pharmacy', icon: Pill },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ],
  DOCTOR: [
    { to: '/doctor', label: "Today's Queue", icon: LayoutDashboard, end: true },
    { to: '/doctor/appointments', label: 'All Appointments', icon: Calendar },
    { to: '/doctor/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/profile', label: 'Profile & Timings', icon: UserCircle },
  ],
  PHARMACIST: [
    { to: '/pharmacist', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/pharmacist/medicines', label: 'Medicine Stock', icon: Pill },
    { to: '/pharmacist/orders', label: 'Orders', icon: ClipboardList },
    { to: '/pharmacist/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/pharmacist/labs', label: 'Lab Bookings', icon: FlaskConical },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ],
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/doctors', label: 'Doctors', icon: Stethoscope },
    { to: '/admin/patients', label: 'Patients', icon: Users },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
    { to: '/admin/prescriptions', label: 'Prescriptions', icon: FileText },
    { to: '/admin/pharmacy', label: 'Medicines & Orders', icon: Pill },
    { to: '/admin/labs', label: 'Lab Tests', icon: FlaskConical },
    { to: '/profile', label: 'Settings', icon: UserCircle },
  ],
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const { totalCount } = useCart()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const navItems = NAV_BY_ROLE[user?.role] || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-brand-900 text-white w-64">
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <PlusSquare className="w-6 h-6 text-emerald-400" />
          <div>
            <div className="font-bold text-lg tracking-tight leading-none">MediCare</div>
            <div className="text-[11px] text-emerald-200/80 mt-0.5 capitalize">
              {user?.role?.toLowerCase()} Portal
            </div>
          </div>
        </div>
        <button className="lg:hidden text-white/70" onClick={() => setDrawerOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.to === '/patient/pharmacy' && totalCount > 0 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-400 text-brand-900 font-semibold">
                  {totalCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3 px-2">
          <Avatar name={user?.name} size="sm" />
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-xs text-emerald-200/70 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium text-white transition-colors"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0 no-print">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-50">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between no-print">
          <button onClick={() => setDrawerOpen(true)} className="p-1.5 rounded-lg hover:bg-slate-100">
            <Menu className="w-6 h-6 text-slate-700" />
          </button>
          <div className="font-bold text-brand-700 flex items-center gap-1.5">
            <PlusSquare className="w-5 h-5" /> MediCare
          </div>
          {user?.role === 'PATIENT' ? (
            <button
              onClick={() => navigate('/patient/pharmacy')}
              className="relative p-1.5 rounded-lg hover:bg-slate-100"
            >
              <ShoppingCart className="w-5 h-5 text-slate-700" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-600 text-white text-[10px] flex items-center justify-center">
                  {totalCount}
                </span>
              )}
            </button>
          ) : (
            <div className="w-6" />
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
