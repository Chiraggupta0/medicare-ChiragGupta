import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  PlusSquare,
  User,
  Stethoscope,
  ShieldCheck,
  Pill,
  ChevronRight,
  Eye,
  EyeOff,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { getErrorMessage } from '../api/client'
import { getHomePathForRole } from '../components/ProtectedRoute'
import { Modal } from '../components/UI'

const ROLES = [
  { key: 'PATIENT', label: 'Patient', desc: 'Book slots, Rx & lab tests', icon: User, demoEmail: 'priya@medicare.in', demoPass: 'patient123' },
  { key: 'DOCTOR', label: 'Doctor', desc: "Today's queue & prescriptions", icon: Stethoscope, demoEmail: 'dr.rao@medicare.in', demoPass: 'doctor123' },
  { key: 'ADMIN', label: 'Admin', desc: 'Hospital analytics & staff', icon: ShieldCheck, demoEmail: 'admin@medicare.in', demoPass: 'admin123' },
  { key: 'PHARMACIST', label: 'Pharmacist', desc: 'Medicine stock & orders', icon: Pill, demoEmail: 'pharma@medicare.in', demoPass: 'pharma123' },
]

export default function LoginPage() {
  const { login, register } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [selectedRole, setSelectedRole] = useState('PATIENT')
  const [showPassword, setShowPassword] = useState(false)
  const [forgotOpen, setForgotOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    gender: 'Female',
    bloodGroup: 'B+',
  })

  const fillDemo = (roleObj) => {
    setMode('login')
    setSelectedRole(roleObj.key)
    setError('')
    setForm((prev) => ({
      ...prev,
      email: roleObj.demoEmail,
      password: roleObj.demoPass,
    }))
  }

  const validate = () => {
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return 'Please enter a valid email address'
    }
    if (!form.password || form.password.length < 6) {
      return 'Password must be at least 6 characters'
    }
    if (mode === 'register') {
      if (!form.name.trim() || form.name.trim().length < 2) return 'Full name is required'
      if (!/^[6-9]\d{9}$/.test(form.phone.trim())) return 'Enter a valid 10-digit Indian mobile number'
      if (form.age !== '' && (Number(form.age) < 0 || Number(form.age) > 150)) return 'Age must be between 0 and 150'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErr = validate()
    if (validationErr) {
      setError(validationErr)
      return
    }
    setError('')
    setSubmitting(true)
    try {
      if (mode === 'login') {
        const loggedUser = await login(form.email.trim(), form.password, selectedRole)
        showToast(`Welcome back, ${loggedUser.name}!`)
        navigate(getHomePathForRole(loggedUser.role), { replace: true })
      } else {
        const loggedUser = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
          age: form.age ? Number(form.age) : null,
          gender: form.gender,
          bloodGroup: form.bloodGroup,
        })
        showToast('Account created! Welcome to MediCare.')
        navigate(getHomePathForRole(loggedUser.role), { replace: true })
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Authentication failed'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-slate-200">
        {/* Left Role Selection Panel */}
        <div className="md:col-span-5 bg-brand-800 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <PlusSquare className="w-7 h-7 text-emerald-300" />
              <span className="text-xl font-bold tracking-tight">MediCare</span>
            </div>
            <h1 className="text-3xl font-bold leading-tight">
              Your health,
              <br />
              organised.
            </h1>
            <p className="text-emerald-100/80 text-sm mt-2">
              Appointments, prescriptions &amp; pharmacy stock in one secure portal.
            </p>

            <div className="mt-8 space-y-3">
              {ROLES.map((r) => {
                const Icon = r.icon
                const active = selectedRole === r.key && mode === 'login'
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => {
                      setMode('login')
                      setSelectedRole(r.key)
                      setError('')
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-white text-brand-900 border-white shadow-md'
                        : 'bg-white/10 text-white border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl ${
                        active ? 'bg-brand-100 text-brand-700' : 'bg-white/10 text-emerald-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm">{r.label}</div>
                      <div className={`text-xs truncate ${active ? 'text-slate-500' : 'text-emerald-100/75'}`}>
                        {r.desc}
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${active ? 'text-brand-700' : 'text-white/60'}`} />
                  </button>
                )
              })}
            </div>
          </div>

          <p className="text-xs text-emerald-200/70 mt-8">
            Role-based JWT authentication • PostgreSQL backed
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === 'login' ? 'Welcome back' : 'Create Patient Account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === 'login'
                ? `Sign in as ${selectedRole.toLowerCase()} to continue to MediCare`
                : 'Register as a patient to book doctors, prescriptions & lab tests'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Priya Patel"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone (10 digits) *</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                    <input
                      type="number"
                      min="0"
                      max="150"
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="28"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email address *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password *</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs text-brand-700 hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm pr-10 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <div className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700">
                  {selectedRole}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold text-sm transition-colors disabled:opacity-60 shadow-sm"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In →'
                : 'Register as Patient →'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-slate-600">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register')
                    setError('')
                  }}
                  className="text-brand-700 font-semibold hover:underline"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setError('')
                  }}
                  className="text-brand-700 font-semibold hover:underline"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {/* Demo Accounts Quick-Fill */}
          <div className="mt-6 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
            <div className="text-xs font-semibold text-emerald-900 mb-2">
              Demo Accounts (click any role to autofill):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ROLES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  onClick={() => fillDemo(r)}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 text-xs font-medium text-emerald-900 transition-colors text-center"
                >
                  {r.label}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-emerald-800/80 mt-2">
              admin@medicare.in / admin123 • dr.rao@medicare.in / doctor123 • priya@medicare.in / patient123 • pharma@medicare.in / pharma123
            </div>
          </div>
        </div>
      </div>

      <Modal open={forgotOpen} title="Password Reset" onClose={() => setForgotOpen(false)}>
        <p className="text-sm text-slate-600">
          For security, please contact the Hospital Admin at{' '}
          <span className="font-semibold text-slate-900">admin@medicare.in</span> or log in and change your password from{' '}
          <strong>Profile &amp; Settings</strong>.
        </p>
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => setForgotOpen(false)}
            className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-medium"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  )
}
