import { useEffect, useState } from 'react'
import { CheckCircle, Clock, FileText, Users, XCircle } from 'lucide-react'
import api, { getErrorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { Avatar, EmptyState, LoadingSkeleton, StatusBadge } from '../../components/UI'
import PrescriptionEditorModal from '../../components/PrescriptionEditorModal'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const { showToast } = useToast()

  const [dashboard, setDashboard] = useState(null)
  const [queueDate, setQueueDate] = useState(new Date().toISOString().split('T')[0])
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [rxAppt, setRxAppt] = useState(null)

  const load = async (dateStr = queueDate) => {
    setLoading(true)
    try {
      const [dashRes, queueRes] = await Promise.all([
        api.get('/dashboard/doctor'),
        api.get('/appointments/queue', { params: { date: dateStr } }),
      ])
      setDashboard(dashRes.data)
      setQueue(queueRes.data)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to load doctor queue'), 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(queueDate)
  }, [queueDate])

  const updateStatus = async (apptId, status) => {
    try {
      await api.patch(`/appointments/${apptId}/status`, { status })
      showToast(`Appointment marked ${status}`)
      load(queueDate)
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to update status'), 'error')
    }
  }

  if (loading && !dashboard) return <LoadingSkeleton rows={6} />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1>
          <p className="text-sm text-slate-500">
            {user?.specialization} • Manage today&apos;s patient queue and prescriptions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-600">Queue Date:</label>
          <input
            type="date"
            value={queueDate}
            onChange={(e) => setQueueDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
          />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Today&apos;s Appointments</div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{dashboard?.todayTotal ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Waiting in Queue</div>
          <div className="text-3xl font-bold text-amber-600 mt-1">{dashboard?.todayWaiting ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Completed Today</div>
          <div className="text-3xl font-bold text-emerald-700 mt-1">{dashboard?.todayCompleted ?? 0}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Total Patients Seen
          </div>
          <div className="text-3xl font-bold text-slate-900 mt-1">{dashboard?.totalPatientsSeen ?? 0}</div>
        </div>
      </div>

      {/* Queue List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Patient Queue — {queueDate} ({queue.length})
          </h2>
        </div>

        {queue.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No appointments in queue"
            description="No patients scheduled for this date."
          />
        ) : (
          <div className="space-y-3">
            {queue.map((appt) => (
              <div
                key={appt.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3.5">
                  <Avatar name={appt.patientName} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{appt.patientName}</span>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <strong>{String(appt.slotTime).slice(0, 5)}</strong> • {appt.reason}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      Age: {appt.patientAge || '—'} • Blood: {appt.patientBloodGroup || '—'} • Ph: {appt.patientPhone || '—'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {appt.status === 'CONFIRMED' && (
                    <>
                      <button
                        onClick={() => updateStatus(appt.id, 'COMPLETED')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Complete
                      </button>
                      <button
                        onClick={() => updateStatus(appt.id, 'NO_SHOW')}
                        className="px-3 py-1.5 rounded-xl border border-amber-300 text-amber-700 hover:bg-amber-50 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> No-show
                      </button>
                    </>
                  )}
                  {appt.status !== 'CANCELLED' && (
                    <button
                      onClick={() => setRxAppt(appt)}
                      className="px-3.5 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {appt.hasPrescription ? 'Edit Rx' : 'Write Rx'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <PrescriptionEditorModal
        appointment={rxAppt}
        open={!!rxAppt}
        onClose={() => setRxAppt(null)}
        onSaved={() => load(queueDate)}
      />
    </div>
  )
}
