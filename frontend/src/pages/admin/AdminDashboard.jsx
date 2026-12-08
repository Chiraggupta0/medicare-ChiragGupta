import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts'
import { Download, AlertTriangle } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import { LoadingSkeleton, StatusBadge } from '../../components/UI'

const PIE_COLORS = ['#0f5c4d', '#10b981', '#0ea5e9', '#f59e0b', '#6366f1', '#ec4899']

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard/admin')
      .then((res) => setData(res.data))
      .catch((err) => showToast(getErrorMessage(err, 'Failed to load admin overview'), 'error'))
      .finally(() => setLoading(false))
  }, [])

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/dashboard/admin/export', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'medicare_report.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
      showToast('CSV report exported!')
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to export report'), 'error')
    }
  }

  if (loading) return <LoadingSkeleton rows={6} />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
          <p className="text-sm text-slate-500">Hospital performance at a glance — 100% live database metrics</p>
        </div>
        <button
          onClick={handleExportCsv}
          className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Export Report (CSV)
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Total Patients</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.totalPatients ?? 0}</div>
          <div className="text-xs text-emerald-600 mt-1">Registered profiles</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Doctors</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.totalDoctors ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">{data?.activeDoctors ?? 0} active &amp; available</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Total Appointments</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.totalAppointments ?? 0}</div>
          <div className="text-xs text-brand-700 font-semibold mt-1">Today: {data?.todayAppointments ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Total Revenue</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">
            ₹{Number(data?.totalRevenue || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Consult ₹{Number(data?.consultationRevenue || 0).toLocaleString('en-IN')} + Pharmacy ₹
            {Number(data?.pharmacyRevenue || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Appointments — Last 7 Days</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.appointmentsLast7Days || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f5c4d" radius={[6, 6, 0, 0]} name="Appointments" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Appointments by Department</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.patientsByDepartment || []}
                  dataKey="count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {(data?.patientsByDepartment || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {(data?.patientsByDepartment || []).map((d, idx) => (
              <div key={d.department} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                <span>
                  {d.department} ({d.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue Trend */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Consultation Revenue Trend (Last 7 Days)</h2>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data?.appointmentsLast7Days || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} name="Revenue (₹)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">Latest Appointments</h2>
            <button
              onClick={() => navigate('/admin/appointments')}
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              View all →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2 pr-3">Patient</th>
                  <th className="py-2 pr-3">Doctor</th>
                  <th className="py-2 pr-3">Date &amp; Time</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(data?.latestAppointments || []).map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{a.patientName}</td>
                    <td className="py-2.5 pr-3 text-slate-600">{a.doctorName}</td>
                    <td className="py-2.5 pr-3 text-slate-500">
                      {a.appointmentDate} {String(a.slotTime).slice(0, 5)}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Low-Stock Medicines
              </h2>
              <button
                onClick={() => navigate('/admin/pharmacy')}
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                Manage
              </button>
            </div>
            {(data?.lowStockMedicines || []).length === 0 ? (
              <p className="text-xs text-slate-500">All medicines stocked adequately.</p>
            ) : (
              <div className="space-y-2">
                {data.lowStockMedicines.map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-amber-50/70">
                    <span className="font-semibold text-slate-800">{m.name}</span>
                    <span className="font-bold text-red-600">{m.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Recent Registrations</h2>
            <div className="space-y-2">
              {(data?.recentRegistrations || []).map((u) => (
                <div key={u.userId} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50">
                  <div>
                    <div className="font-semibold text-slate-800">{u.name}</div>
                    <div className="text-slate-400">{u.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-brand-700 font-semibold">{u.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
