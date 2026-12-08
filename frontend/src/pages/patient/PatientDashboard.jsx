import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Bell,
  Calendar,
  FileText,
  FlaskConical,
  Pill,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { Avatar, EmptyState, LoadingSkeleton, StatusBadge } from '../../components/UI'

export default function PatientDashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notifOpen, setNotifOpen] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await api.get('/dashboard/patient')
      setData(res.data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load dashboard'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleCancelNext = async (apptId) => {
    if (!window.confirm('Cancel this upcoming appointment?')) return
    try {
      await api.put(`/appointments/${apptId}/cancel`)
      showToast('Appointment cancelled')
      load()
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to cancel'), 'error')
    }
  }

  if (loading) return <LoadingSkeleton rows={6} />

  const firstName = (user?.name || 'Patient').split(' ')[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Namaste, {firstName}</h1>
          <p className="text-sm text-slate-500">Here&apos;s your health summary for today</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium hover:bg-emerald-100"
          >
            <Bell className="w-4 h-4 text-brand-700" />
            <span>{data?.notifications?.length || 0} notifications</span>
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-30">
              <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Notifications</div>
              {data?.notifications?.length ? (
                <ul className="space-y-2 text-sm text-slate-700">
                  {data.notifications.map((n, idx) => (
                    <li key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                      {n}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">No new notifications</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Upcoming</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.upcomingAppointments ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">appointments</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Prescriptions</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.activePrescriptions ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">active</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Lab Reports</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{data?.labReportsReady ?? 0}</div>
          <div className="text-xs text-slate-400 mt-1">ready</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Medicines</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">
            ₹{Number(data?.medicineSpendThisMonth || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-400 mt-1">this month</div>
        </div>
      </div>

      {/* Next Appointment + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Next Appointment</h2>
          {data?.nextAppointment ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar name={data.nextAppointment.doctorName} size="lg" />
                <div>
                  <div className="text-lg font-bold text-slate-900">{data.nextAppointment.doctorName}</div>
                  <div className="text-sm text-slate-500">
                    {data.nextAppointment.doctorSpecialization} •{' '}
                    <span className="font-medium text-slate-700">
                      {data.nextAppointment.appointmentDate} at {String(data.nextAppointment.slotTime).slice(0, 5)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">Reason: {data.nextAppointment.reason}</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => navigate('/patient/appointments')}
                  className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-medium"
                >
                  View Details
                </button>
                <button
                  onClick={() => navigate('/patient/appointments')}
                  className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium"
                >
                  Reschedule
                </button>
                <button
                  onClick={() => handleCancelNext(data.nextAppointment.id)}
                  className="px-4 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3 text-slate-600 text-sm">
                <Clock className="w-5 h-5 text-slate-400" />
                No upcoming appointments scheduled.
              </div>
              <button
                onClick={() => navigate('/patient/doctors')}
                className="px-4 py-2 rounded-xl bg-brand-700 text-white text-sm font-medium"
              >
                Book Now
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-brand-800 text-white rounded-2xl p-6">
          <h2 className="text-base font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/patient/doctors')}
              className="flex items-center gap-2 p-3 rounded-xl bg-white text-brand-900 font-semibold text-xs sm:text-sm hover:bg-emerald-50"
            >
              <Plus className="w-4 h-4 text-brand-700" /> Book Appointment
            </button>
            <button
              onClick={() => navigate('/patient/lab-tests')}
              className="flex items-center gap-2 p-3 rounded-xl bg-white text-brand-900 font-semibold text-xs sm:text-sm hover:bg-emerald-50"
            >
              <FlaskConical className="w-4 h-4 text-brand-700" /> Book Lab Test
            </button>
            <button
              onClick={() => navigate('/patient/pharmacy')}
              className="flex items-center gap-2 p-3 rounded-xl bg-white text-brand-900 font-semibold text-xs sm:text-sm hover:bg-emerald-50"
            >
              <Pill className="w-4 h-4 text-brand-700" /> Order Medicine
            </button>
            <button
              onClick={() => navigate('/patient/lab-tests')}
              className="flex items-center gap-2 p-3 rounded-xl bg-white text-brand-900 font-semibold text-xs sm:text-sm hover:bg-emerald-50"
            >
              <FileText className="w-4 h-4 text-brand-700" /> Download Report
            </button>
          </div>
        </div>
      </div>

      {/* Recent Visits & Prescriptions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Visits &amp; Appointments</h2>
          <button
            onClick={() => navigate('/patient/appointments')}
            className="text-sm text-brand-700 font-medium hover:underline inline-flex items-center gap-1"
          >
            View all <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {data?.recentVisits?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Doctor</th>
                  <th className="py-3 pr-4">Reason</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentVisits.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => navigate('/patient/appointments')}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-3.5 pr-4 font-medium text-slate-800">{v.appointmentDate}</td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-slate-900">{v.doctorName}</div>
                      <div className="text-xs text-slate-400">{v.doctorSpecialization}</div>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600 max-w-xs truncate">{v.reason}</td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="py-3.5 text-right">
                      {v.hasPrescription ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate('/patient/prescriptions')
                          }}
                          className="text-xs font-semibold text-brand-700 hover:underline"
                        >
                          View Rx
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Calendar}
            title="No visits yet"
            description="Book your first appointment with a specialist."
          />
        )}
      </div>
    </div>
  )
}
